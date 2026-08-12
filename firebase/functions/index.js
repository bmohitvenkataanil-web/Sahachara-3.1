/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * Sahachaara — Cloud Functions for Firebase
 * AI-Powered Women's Safety Platform
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * Functions:
 *   1. onIncidentCreated       — Firestore trigger: updates zones + roads + dedup + notify
 *   2. expireOldIncidents      — Scheduled: every 6 hours — archive expired incidents
 *   3. aggregateDailyAnalytics — Scheduled: midnight IST — daily stats aggregation
 *   4. recalculateRoadScores   — Scheduled: every 2 hours — batch road score recomputation
 *   5. detectDuplicateIncident — Callable: n8n calls before insertion to check for duplicates
 *   6. notifyNearbyUsers       — Internal: FCM notifications for high-severity incidents
 */

const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue, Timestamp } = require("firebase-admin/firestore");
const { getMessaging } = require("firebase-admin/messaging");
const ngeohash = require("ngeohash");

// ─── Initialize Firebase Admin ───────────────────────────────────────────────
initializeApp();
const db = getFirestore();

// ─── Constants ───────────────────────────────────────────────────────────────
const COLLECTIONS = {
  INCIDENTS: "incidents",
  SAFETY_ZONES: "safety_zones",
  ROAD_SCORES: "road_scores",
  POLICE_UPDATES: "police_updates",
  EMERGENCY_SERVICES: "emergency_services",
  RSS_LOGS: "rss_logs",
  AI_PROCESSED: "ai_processed",
  USER_REPORTS: "user_reports",
  ROUTE_HISTORY: "route_history",
  ANALYTICS: "analytics",
  SYSTEM_CONFIG: "system_config",
};

const GEOHASH_PRECISION = {
  INCIDENT: 9,        // ~5m accuracy
  ZONE: 6,            // ~1.2km × 600m grid
  ROAD_SEGMENT: 7,    // ~150m accuracy
  NEARBY_SEARCH: 6,   // ~1.2km radius
  NOTIFICATION: 6,    // ~1.2km notification radius
};

// ═══════════════════════════════════════════════════════════════════════════════
// 1. onIncidentCreated — Firestore Trigger
// ═══════════════════════════════════════════════════════════════════════════════
/**
 * Triggered when a new document is created in the `incidents` collection.
 * Performs:
 *   a) Update the corresponding safety_zone (increment counts, recalculate score)
 *   b) Update road_scores for nearby road segments
 *   c) Check for duplicate incidents (geohash + time proximity)
 *   d) Send FCM push notifications for high-severity verified incidents
 */
exports.onIncidentCreated = onDocumentCreated(
  {
    document: `${COLLECTIONS.INCIDENTS}/{incidentId}`,
    region: "asia-south1",
    memory: "512MiB",
    timeoutSeconds: 120,
  },
  async (event) => {
    const snapshot = event.data;
    if (!snapshot) {
      console.log("No data in incident document. Skipping.");
      return null;
    }

    const incident = snapshot.data();
    const incidentId = event.params.incidentId;

    console.log(`[onIncidentCreated] Processing incident: ${incidentId}`);
    console.log(`  Category: ${incident.category}, Severity: ${incident.severity}`);
    console.log(`  Location: ${incident.latitude}, ${incident.longitude}`);

    try {
      // Run all sub-tasks concurrently
      await Promise.all([
        updateSafetyZone(incident),
        updateNearbyRoadScores(incident),
        checkAndMarkDuplicate(incidentId, incident),
        conditionallyNotifyUsers(incidentId, incident),
      ]);

      console.log(`[onIncidentCreated] Successfully processed incident: ${incidentId}`);
    } catch (error) {
      console.error(`[onIncidentCreated] Error processing incident ${incidentId}:`, error);
      // Write error to audit trail subcollection
      await snapshot.ref.collection("audit_trail").add({
        action: "processing_error",
        performedBy: "cloud_function",
        timestamp: FieldValue.serverTimestamp(),
        notes: `Error: ${error.message}`,
      });
    }

    return null;
  }
);

/**
 * Update the safety zone that contains this incident.
 * Creates the zone if it doesn't exist yet.
 */
async function updateSafetyZone(incident) {
  const zoneGeohash = ngeohash.encode(
    incident.latitude,
    incident.longitude,
    GEOHASH_PRECISION.ZONE
  );
  const zoneId = `zone_${zoneGeohash}`;
  const zoneRef = db.collection(COLLECTIONS.SAFETY_ZONES).doc(zoneId);

  await db.runTransaction(async (transaction) => {
    const zoneDoc = await transaction.get(zoneRef);

    if (zoneDoc.exists) {
      const zoneData = zoneDoc.data();
      const newIncidentCount = (zoneData.incidentCount || 0) + 1;
      const newCount7d = (zoneData.incidentCount7d || 0) + 1;
      const newCount30d = (zoneData.incidentCount30d || 0) + 1;

      // Recalculate women's safety score (simple decay model)
      // Higher incident count → lower score; severity amplifies the effect
      const severityPenalty = incident.severity * 2;
      const newScore = Math.max(
        0,
        Math.min(100, (zoneData.womenSafetyScore || 50) - severityPenalty / newIncidentCount)
      );

      // Recalculate crime density (incidents per sq km)
      // Zone radius is typically 500m → area ≈ π × 0.5² ≈ 0.785 km²
      const zoneAreaKm2 = Math.PI * Math.pow((zoneData.radius || 500) / 1000, 2);
      const newCrimeDensity = newIncidentCount / zoneAreaKm2;

      // Build top categories
      const topCategories = zoneData.topCategories || [];
      const existingCat = topCategories.find((c) => c.category === incident.category);
      if (existingCat) {
        existingCat.count += 1;
      } else {
        topCategories.push({ category: incident.category, count: 1 });
      }
      topCategories.sort((a, b) => b.count - a.count);
      const top3 = topCategories.slice(0, 3);

      transaction.update(zoneRef, {
        incidentCount: newIncidentCount,
        incidentCount7d: newCount7d,
        incidentCount30d: newCount30d,
        womenSafetyScore: Math.round(newScore),
        crimeDensity: Math.round(newCrimeDensity * 10) / 10,
        topCategories: top3,
        lastUpdated: FieldValue.serverTimestamp(),
        lastIncidentAt: incident.reportedAt || FieldValue.serverTimestamp(),
      });
    } else {
      // Create new zone
      const center = ngeohash.decode(zoneGeohash);
      const initialScore = Math.max(0, 100 - incident.severity * 5);
      const radius = 500; // meters
      const areaKm2 = Math.PI * Math.pow(radius / 1000, 2);

      transaction.set(zoneRef, {
        zoneId: zoneId,
        geohash: zoneGeohash,
        centerLatitude: center.latitude,
        centerLongitude: center.longitude,
        radius: radius,
        city: incident.city || "Unknown",
        state: incident.state || "",
        incidentCount: 1,
        incidentCount7d: 1,
        incidentCount30d: 1,
        womenSafetyScore: initialScore,
        crimeDensity: Math.round((1 / areaKm2) * 10) / 10,
        lightingScore: 50,   // Default — updated by separate data pipeline
        cctvCoverage: 50,    // Default
        policePresence: 50,  // Default
        safeCorridor: false,
        topCategories: [{ category: incident.category, count: 1 }],
        lastUpdated: FieldValue.serverTimestamp(),
        lastIncidentAt: incident.reportedAt || FieldValue.serverTimestamp(),
      });
    }
  });

  console.log(`[updateSafetyZone] Updated zone: ${zoneId}`);
}

/**
 * Update road_scores for road segments near this incident.
 * Increments recentIncidents count and adjusts scores.
 */
async function updateNearbyRoadScores(incident) {
  const incidentGeohash = ngeohash.encode(
    incident.latitude,
    incident.longitude,
    GEOHASH_PRECISION.ROAD_SEGMENT
  );

  // Query road segments in the same geohash cell and neighbors
  const neighbors = ngeohash.neighbors(incidentGeohash);
  const searchHashes = [incidentGeohash, ...Object.values(neighbors)];

  const batch = db.batch();
  let updatedCount = 0;

  for (const hash of searchHashes) {
    const roadsSnapshot = await db
      .collection(COLLECTIONS.ROAD_SCORES)
      .where("geohash", ">=", hash)
      .where("geohash", "<", hash + "\uf8ff")
      .limit(10)
      .get();

    roadsSnapshot.forEach((roadDoc) => {
      const roadData = roadDoc.data();
      const newRecentIncidents = (roadData.recentIncidents || 0) + 1;

      // Degrade safety scores based on incident severity
      const severityFactor = incident.severity / 10;
      const degradation = severityFactor * 5; // Max 5-point degradation per incident

      const newAvgScore = Math.max(0, (roadData.averageSafetyScore || 50) - degradation);
      const newWomenScore = Math.max(0, (roadData.womenSafetyScore || 50) - degradation * 1.2);
      const newNightScore = Math.max(0, (roadData.nightSafetyScore || 50) - degradation * 1.5);

      batch.update(roadDoc.ref, {
        recentIncidents: newRecentIncidents,
        averageSafetyScore: Math.round(newAvgScore),
        womenSafetyScore: Math.round(newWomenScore),
        nightSafetyScore: Math.round(newNightScore),
        updatedAt: FieldValue.serverTimestamp(),
      });

      updatedCount++;
    });
  }

  if (updatedCount > 0) {
    await batch.commit();
  }

  console.log(`[updateNearbyRoadScores] Updated ${updatedCount} road segments`);
}

/**
 * Check if this incident is a duplicate of an existing one.
 * Criteria: same geohash prefix (precision 7) + within 48-hour window + similar category.
 */
async function checkAndMarkDuplicate(incidentId, incident) {
  // Load config for duplicate detection thresholds
  const configDoc = await db
    .collection(COLLECTIONS.SYSTEM_CONFIG)
    .doc("severity_thresholds")
    .get();

  const config = configDoc.exists ? configDoc.data().thresholds : {};
  const timeWindowHours = config.duplicate_time_window_hours || 48;

  const incidentGeohash = incident.geohash || ngeohash.encode(
    incident.latitude,
    incident.longitude,
    GEOHASH_PRECISION.ROAD_SEGMENT
  );
  const searchPrefix = incidentGeohash.substring(0, 7);

  // Calculate time window
  const reportedAt = incident.reportedAt?.toDate
    ? incident.reportedAt.toDate()
    : new Date(incident.reportedAt);
  const windowStart = new Date(reportedAt.getTime() - timeWindowHours * 60 * 60 * 1000);

  // Query for potential duplicates
  const duplicatesSnapshot = await db
    .collection(COLLECTIONS.INCIDENTS)
    .where("geohash", ">=", searchPrefix)
    .where("geohash", "<", searchPrefix + "\uf8ff")
    .where("category", "==", incident.category)
    .where("reportedAt", ">=", Timestamp.fromDate(windowStart))
    .limit(5)
    .get();

  for (const doc of duplicatesSnapshot.docs) {
    if (doc.id === incidentId) continue; // Skip self

    const existing = doc.data();

    // Simple title similarity check (Jaccard on words)
    const similarity = calculateTitleSimilarity(incident.title, existing.title);
    if (similarity > 0.6) {
      // Mark as duplicate
      await db.collection(COLLECTIONS.INCIDENTS).doc(incidentId).update({
        duplicateOf: doc.id,
      });

      // Add audit trail entry
      await db
        .collection(COLLECTIONS.INCIDENTS)
        .doc(incidentId)
        .collection("audit_trail")
        .add({
          action: "flagged",
          performedBy: "cloud_function",
          timestamp: FieldValue.serverTimestamp(),
          notes: `Potential duplicate of ${doc.id} (similarity: ${(similarity * 100).toFixed(1)}%)`,
        });

      console.log(
        `[checkAndMarkDuplicate] Incident ${incidentId} flagged as duplicate of ${doc.id}`
      );
      return;
    }
  }

  console.log(`[checkAndMarkDuplicate] No duplicates found for ${incidentId}`);
}

/**
 * Calculate word-level Jaccard similarity between two titles.
 */
function calculateTitleSimilarity(title1, title2) {
  if (!title1 || !title2) return 0;

  const words1 = new Set(title1.toLowerCase().split(/\s+/).filter((w) => w.length > 2));
  const words2 = new Set(title2.toLowerCase().split(/\s+/).filter((w) => w.length > 2));

  const intersection = new Set([...words1].filter((w) => words2.has(w)));
  const union = new Set([...words1, ...words2]);

  return union.size === 0 ? 0 : intersection.size / union.size;
}

/**
 * Send FCM push notifications for high-severity verified incidents.
 * Only triggers if severity ≥ 7 and the incident is verified.
 */
async function conditionallyNotifyUsers(incidentId, incident) {
  // Load notification threshold from config
  const configDoc = await db
    .collection(COLLECTIONS.SYSTEM_CONFIG)
    .doc("severity_thresholds")
    .get();

  const config = configDoc.exists ? configDoc.data().thresholds : {};
  const notificationMinimum = config.notification_minimum || 7;

  if (incident.severity < notificationMinimum) {
    console.log(
      `[notifyNearbyUsers] Severity ${incident.severity} below threshold ${notificationMinimum}. Skipping.`
    );
    return;
  }

  if (!incident.verified) {
    console.log("[notifyNearbyUsers] Incident not verified. Skipping notification.");
    return;
  }

  // Build notification payload
  const payload = {
    notification: {
      title: `⚠️ Safety Alert: ${incident.category}`,
      body: incident.summary || incident.title,
    },
    data: {
      incidentId: incidentId,
      category: incident.category,
      severity: String(incident.severity),
      latitude: String(incident.latitude),
      longitude: String(incident.longitude),
      type: "safety_alert",
    },
    topic: `safety_alerts_${incident.city?.toLowerCase().replace(/\s+/g, "_") || "general"}`,
  };

  try {
    const messaging = getMessaging();
    const response = await messaging.send(payload);
    console.log(`[notifyNearbyUsers] FCM sent successfully: ${response}`);

    // Also send to geohash-based topic for nearby users
    const geoTopic = `geo_${incident.geohash?.substring(0, GEOHASH_PRECISION.NOTIFICATION) || "unknown"}`;
    const geoPayload = { ...payload, topic: geoTopic };
    await messaging.send(geoPayload);
    console.log(`[notifyNearbyUsers] Geo-targeted FCM sent to topic: ${geoTopic}`);
  } catch (error) {
    // FCM errors are non-critical — log but don't throw
    console.warn(`[notifyNearbyUsers] FCM send failed: ${error.message}`);
  }
}


// ═══════════════════════════════════════════════════════════════════════════════
// 2. expireOldIncidents — Scheduled (every 6 hours)
// ═══════════════════════════════════════════════════════════════════════════════
/**
 * Queries incidents where `expiresAt < now()` and either soft-deletes or
 * archives them. Runs every 6 hours to manage data lifecycle.
 */
exports.expireOldIncidents = onSchedule(
  {
    schedule: "every 6 hours",
    region: "asia-south1",
    memory: "512MiB",
    timeoutSeconds: 300,
  },
  async (event) => {
    console.log("[expireOldIncidents] Starting scheduled cleanup...");

    const now = Timestamp.now();
    const batchSize = 200;
    let totalExpired = 0;
    let hasMore = true;

    while (hasMore) {
      const expiredSnapshot = await db
        .collection(COLLECTIONS.INCIDENTS)
        .where("expiresAt", "<=", now)
        .limit(batchSize)
        .get();

      if (expiredSnapshot.empty) {
        hasMore = false;
        break;
      }

      const batch = db.batch();

      for (const doc of expiredSnapshot.docs) {
        const incident = doc.data();

        // Option A: Soft-delete (mark as expired, keep for analytics)
        batch.update(doc.ref, {
          _expired: true,
          _expiredAt: FieldValue.serverTimestamp(),
        });

        // Option B (alternative): Move to archive collection
        // const archiveRef = db.collection("incidents_archive").doc(doc.id);
        // batch.set(archiveRef, { ...incident, _archivedAt: FieldValue.serverTimestamp() });
        // batch.delete(doc.ref);

        // Add audit trail
        const auditRef = doc.ref.collection("audit_trail").doc();
        batch.set(auditRef, {
          action: "archived",
          performedBy: "cloud_function",
          timestamp: FieldValue.serverTimestamp(),
          notes: `TTL expired. Original expiresAt: ${incident.expiresAt?.toDate?.()?.toISOString() || "unknown"}`,
        });

        totalExpired++;
      }

      await batch.commit();
      console.log(`[expireOldIncidents] Batch committed: ${expiredSnapshot.size} incidents`);

      // If we got less than batchSize, there are no more
      if (expiredSnapshot.size < batchSize) {
        hasMore = false;
      }
    }

    console.log(`[expireOldIncidents] Total expired: ${totalExpired}`);
    return null;
  }
);


// ═══════════════════════════════════════════════════════════════════════════════
// 3. aggregateDailyAnalytics — Scheduled (midnight IST)
// ═══════════════════════════════════════════════════════════════════════════════
/**
 * Aggregates daily statistics from incidents, user_reports, and route_history.
 * Writes results to analytics/{YYYY-MM-DD} and its city_breakdowns subcollection.
 */
exports.aggregateDailyAnalytics = onSchedule(
  {
    schedule: "0 18 * * *",  // 00:00 IST = 18:30 UTC (using 18:00 for simplicity)
    timeZone: "Asia/Kolkata",
    region: "asia-south1",
    memory: "1GiB",
    timeoutSeconds: 540,
  },
  async (event) => {
    console.log("[aggregateDailyAnalytics] Starting daily aggregation...");

    // Calculate yesterday's date range (IST)
    const now = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const dateStr = yesterday.toISOString().split("T")[0]; // YYYY-MM-DD

    const dayStart = new Date(`${dateStr}T00:00:00+05:30`);
    const dayEnd = new Date(`${dateStr}T23:59:59+05:30`);
    const startTs = Timestamp.fromDate(dayStart);
    const endTs = Timestamp.fromDate(dayEnd);

    // ─── Count incidents ───
    const incidentsSnapshot = await db
      .collection(COLLECTIONS.INCIDENTS)
      .where("createdAt", ">=", startTs)
      .where("createdAt", "<=", endTs)
      .get();

    const incidentsByCategory = {};
    const incidentsBySeverity = { low_1_3: 0, medium_4_6: 0, high_7_9: 0, critical_10: 0 };
    const incidentsBySource = {};
    const incidentsByCity = {};
    let totalSeverity = 0;
    let totalConfidence = 0;
    let highSeverityCount = 0;
    let verifiedCount = 0;
    let duplicateCount = 0;

    incidentsSnapshot.forEach((doc) => {
      const data = doc.data();

      // Category breakdown
      incidentsByCategory[data.category] = (incidentsByCategory[data.category] || 0) + 1;

      // Severity breakdown
      const sev = data.severity || 0;
      totalSeverity += sev;
      if (sev >= 1 && sev <= 3) incidentsBySeverity.low_1_3++;
      else if (sev >= 4 && sev <= 6) incidentsBySeverity.medium_4_6++;
      else if (sev >= 7 && sev <= 9) incidentsBySeverity.high_7_9++;
      else if (sev === 10) incidentsBySeverity.critical_10++;
      if (sev >= 7) highSeverityCount++;

      // Source breakdown
      incidentsBySource[data.sourceType] = (incidentsBySource[data.sourceType] || 0) + 1;

      // City breakdown
      const city = data.city || "Unknown";
      incidentsByCity[city] = (incidentsByCity[city] || 0) + 1;

      // Confidence
      totalConfidence += data.confidenceScore || 0;

      // Verified
      if (data.verified) verifiedCount++;
      if (data.duplicateOf) duplicateCount++;
    });

    const totalIncidents = incidentsSnapshot.size;

    // ─── Count user reports ───
    const reportsSnapshot = await db
      .collection(COLLECTIONS.USER_REPORTS)
      .where("createdAt", ">=", startTs)
      .where("createdAt", "<=", endTs)
      .get();

    // ─── Count routes ───
    const routesSnapshot = await db
      .collection(COLLECTIONS.ROUTE_HISTORY)
      .where("timestamp", ">=", startTs)
      .where("timestamp", "<=", endTs)
      .get();

    let totalRouteScore = 0;
    let sosCount = 0;
    const uniqueUsers = new Set();

    routesSnapshot.forEach((doc) => {
      const data = doc.data();
      totalRouteScore += data.chosenRouteScore || 0;
      if (data.sosTriggered) sosCount++;
      if (data.userId) uniqueUsers.add(data.userId);
    });

    // ─── Write analytics document ───
    const analyticsRef = db.collection(COLLECTIONS.ANALYTICS).doc(dateStr);
    await analyticsRef.set({
      date: dateStr,
      totalIncidents,
      totalUserReports: reportsSnapshot.size,
      totalRoutesGenerated: routesSnapshot.size,
      incidentsByCategory,
      incidentsBySeverity,
      incidentsBySource,
      incidentsByCity,
      averageSeverity: totalIncidents > 0 ? Math.round((totalSeverity / totalIncidents) * 10) / 10 : 0,
      highSeverityCount,
      verifiedCount,
      duplicateCount,
      averageConfidenceScore:
        totalIncidents > 0 ? Math.round((totalConfidence / totalIncidents) * 100) / 100 : 0,
      averageRouteScore:
        routesSnapshot.size > 0
          ? Math.round((totalRouteScore / routesSnapshot.size) * 10) / 10
          : 0,
      sosTriggeredCount: sosCount,
      activeUsers: uniqueUsers.size,
      zonesUpdated: 0, // Will be updated by recalculateRoadScores
      createdAt: FieldValue.serverTimestamp(),
    });

    // ─── Write city breakdowns ───
    const cityBatch = db.batch();
    for (const [city, count] of Object.entries(incidentsByCity)) {
      const cityRef = analyticsRef.collection("city_breakdowns").doc(
        city.toLowerCase().replace(/\s+/g, "_")
      );

      // Find top category for this city
      const cityIncidents = [];
      incidentsSnapshot.forEach((doc) => {
        if ((doc.data().city || "Unknown") === city) {
          cityIncidents.push(doc.data());
        }
      });

      const cityCatCount = {};
      let citySevSum = 0;
      cityIncidents.forEach((inc) => {
        cityCatCount[inc.category] = (cityCatCount[inc.category] || 0) + 1;
        citySevSum += inc.severity || 0;
      });

      const topCategory = Object.entries(cityCatCount).sort((a, b) => b[1] - a[1])[0];

      cityBatch.set(cityRef, {
        city,
        totalIncidents: count,
        topCategory: topCategory ? topCategory[0] : "None",
        averageSeverity:
          cityIncidents.length > 0
            ? Math.round((citySevSum / cityIncidents.length) * 10) / 10
            : 0,
        safetyScoreChange: 0, // Requires previous day comparison — computed separately
        hotspotZones: [], // Populated by zone recalculation
      });
    }
    await cityBatch.commit();

    console.log(
      `[aggregateDailyAnalytics] Completed for ${dateStr}: ${totalIncidents} incidents, ${reportsSnapshot.size} reports, ${routesSnapshot.size} routes`
    );
    return null;
  }
);


// ═══════════════════════════════════════════════════════════════════════════════
// 4. recalculateRoadScores — Scheduled (every 2 hours)
// ═══════════════════════════════════════════════════════════════════════════════
/**
 * Batch recomputes road_scores based on recent incidents in their vicinity.
 * Uses a sliding 30-day window for incident weighting.
 */
exports.recalculateRoadScores = onSchedule(
  {
    schedule: "every 2 hours",
    region: "asia-south1",
    memory: "1GiB",
    timeoutSeconds: 540,
  },
  async (event) => {
    console.log("[recalculateRoadScores] Starting batch recalculation...");

    // Load routing weights from system_config
    const weightsDoc = await db
      .collection(COLLECTIONS.SYSTEM_CONFIG)
      .doc("routing_weights")
      .get();

    const weights = weightsDoc.exists ? weightsDoc.data().weights : {
      incidentSeverity: 0.30,
      incidentDensity: 0.20,
      lightingScore: 0.15,
      cctvCoverage: 0.10,
      policePresence: 0.10,
      trafficDensity: 0.08,
      timeOfDay: 0.05,
      weatherImpact: 0.02,
    };

    const decayHours = weightsDoc.exists
      ? weightsDoc.data().recentIncidentDecayHours || 72
      : 72;

    // Process road segments in batches
    const batchSize = 200;
    let lastDoc = null;
    let totalUpdated = 0;
    let hasMore = true;

    while (hasMore) {
      let query = db
        .collection(COLLECTIONS.ROAD_SCORES)
        .orderBy("roadId")
        .limit(batchSize);

      if (lastDoc) {
        query = query.startAfter(lastDoc);
      }

      const roadsSnapshot = await query.get();

      if (roadsSnapshot.empty) {
        hasMore = false;
        break;
      }

      const writeBatch = db.batch();

      for (const roadDoc of roadsSnapshot.docs) {
        const road = roadDoc.data();
        const roadGeohash = road.geohash;

        if (!roadGeohash) continue;

        // Count recent incidents near this road segment
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const nearbyIncidents = await db
          .collection(COLLECTIONS.INCIDENTS)
          .where("geohash", ">=", roadGeohash)
          .where("geohash", "<", roadGeohash + "\uf8ff")
          .where("reportedAt", ">=", Timestamp.fromDate(thirtyDaysAgo))
          .limit(50)
          .get();

        let weightedSeveritySum = 0;
        const incidentRefs = [];
        const now = Date.now();

        nearbyIncidents.forEach((incDoc) => {
          const inc = incDoc.data();
          const reportedAt = inc.reportedAt?.toDate?.() || new Date();
          const ageHours = (now - reportedAt.getTime()) / (1000 * 60 * 60);

          // Time decay: recent incidents weight more
          const decay = Math.max(0, 1 - ageHours / (decayHours * 10));
          weightedSeveritySum += (inc.severity || 5) * decay;
          incidentRefs.push(db.collection(COLLECTIONS.INCIDENTS).doc(incDoc.id));
        });

        const incidentCount = nearbyIncidents.size;

        // Compute composite scores
        const severityFactor = incidentCount > 0 ? weightedSeveritySum / incidentCount : 0;
        const densityPenalty = Math.min(50, incidentCount * 3);

        const baseScore = 100;
        const avgScore = Math.max(0, Math.round(
          baseScore
          - severityFactor * weights.incidentSeverity * 100
          - densityPenalty * weights.incidentDensity
          + (road.lightingScore || 50) * weights.lightingScore
          + (road.cctvCoverage || 50) * weights.cctvCoverage
          + (road.policePatrol ? 10 : 0) * weights.policePresence
          + (road.trafficScore || 50) * weights.trafficDensity * 0.5
        ));

        // Women's safety: extra penalty for women-targeted categories
        const womenCategories = ["Stalking", "Eve Teasing", "Sexual Assault", "Harassment"];
        let womenPenalty = 0;
        nearbyIncidents.forEach((incDoc) => {
          const inc = incDoc.data();
          if (womenCategories.includes(inc.category)) {
            womenPenalty += (inc.severity || 5) * 1.5;
          }
        });
        const womenScore = Math.max(0, Math.round(avgScore - womenPenalty));

        // Night safety: extra penalty for night-time incidents
        let nightPenalty = 0;
        nearbyIncidents.forEach((incDoc) => {
          const inc = incDoc.data();
          const reportedAt = inc.reportedAt?.toDate?.() || new Date();
          const hour = reportedAt.getHours();
          if (hour >= 20 || hour <= 5) {
            nightPenalty += (inc.severity || 5) * 1.3;
          }
        });
        const nightScore = Math.max(0, Math.round(avgScore - nightPenalty));

        writeBatch.update(roadDoc.ref, {
          recentIncidents: incidentCount,
          recentIncidentRefs: incidentRefs.slice(0, 10), // Store max 10 refs
          averageSafetyScore: avgScore,
          womenSafetyScore: womenScore,
          nightSafetyScore: nightScore,
          updatedAt: FieldValue.serverTimestamp(),
        });

        totalUpdated++;
      }

      await writeBatch.commit();
      lastDoc = roadsSnapshot.docs[roadsSnapshot.docs.length - 1];

      if (roadsSnapshot.size < batchSize) {
        hasMore = false;
      }
    }

    console.log(`[recalculateRoadScores] Updated ${totalUpdated} road segments`);
    return null;
  }
);


// ═══════════════════════════════════════════════════════════════════════════════
// 5. detectDuplicateIncident — Callable Function
// ═══════════════════════════════════════════════════════════════════════════════
/**
 * Called by n8n before inserting a new incident. Checks for potential duplicates
 * based on geohash proximity, time window, and title similarity.
 *
 * Request payload:
 *   { title, category, latitude, longitude, reportedAt }
 *
 * Response:
 *   { isDuplicate: boolean, duplicateId: string|null, similarity: number }
 */
exports.detectDuplicateIncident = onCall(
  {
    region: "asia-south1",
    memory: "256MiB",
    timeoutSeconds: 30,
  },
  async (request) => {
    // Verify the caller has AI service or admin role
    if (
      !request.auth ||
      (request.auth.token.role !== "ai_service" && request.auth.token.role !== "admin")
    ) {
      throw new HttpsError(
        "permission-denied",
        "Only AI service accounts and admins can call this function."
      );
    }

    const { title, category, latitude, longitude, reportedAt } = request.data;

    if (!title || !category || latitude == null || longitude == null) {
      throw new HttpsError(
        "invalid-argument",
        "Required fields: title, category, latitude, longitude"
      );
    }

    // Load config
    const configDoc = await db
      .collection(COLLECTIONS.SYSTEM_CONFIG)
      .doc("severity_thresholds")
      .get();
    const config = configDoc.exists ? configDoc.data().thresholds : {};
    const timeWindowHours = config.duplicate_time_window_hours || 48;

    // Generate geohash for spatial matching
    const geohash = ngeohash.encode(latitude, longitude, GEOHASH_PRECISION.ROAD_SEGMENT);
    const searchPrefix = geohash.substring(0, 6); // Broader search at precision 6

    // Time window
    const reportedDate = reportedAt ? new Date(reportedAt) : new Date();
    const windowStart = new Date(reportedDate.getTime() - timeWindowHours * 60 * 60 * 1000);

    // Query for potential duplicates
    const candidates = await db
      .collection(COLLECTIONS.INCIDENTS)
      .where("geohash", ">=", searchPrefix)
      .where("geohash", "<", searchPrefix + "\uf8ff")
      .where("category", "==", category)
      .where("reportedAt", ">=", Timestamp.fromDate(windowStart))
      .limit(10)
      .get();

    let bestMatch = null;
    let bestSimilarity = 0;

    candidates.forEach((doc) => {
      const existing = doc.data();
      const similarity = calculateTitleSimilarity(title, existing.title);
      if (similarity > bestSimilarity) {
        bestSimilarity = similarity;
        bestMatch = doc.id;
      }
    });

    const isDuplicate = bestSimilarity > 0.6;

    console.log(
      `[detectDuplicateIncident] Check: "${title.substring(0, 50)}..." → ` +
      `isDuplicate: ${isDuplicate}, similarity: ${(bestSimilarity * 100).toFixed(1)}%`
    );

    return {
      isDuplicate,
      duplicateId: isDuplicate ? bestMatch : null,
      similarity: Math.round(bestSimilarity * 100) / 100,
      candidatesChecked: candidates.size,
    };
  }
);


// ═══════════════════════════════════════════════════════════════════════════════
// 6. Utility: Geohash helpers (exported for testing)
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Get all geohash cells within a radius of a center point.
 * Used by the Python integration layer via callable functions.
 */
exports.getNearbyCells = onCall(
  {
    region: "asia-south1",
    memory: "128MiB",
    timeoutSeconds: 10,
  },
  async (request) => {
    const { latitude, longitude, precision } = request.data;

    if (latitude == null || longitude == null) {
      throw new HttpsError("invalid-argument", "Required: latitude, longitude");
    }

    const prec = precision || GEOHASH_PRECISION.NEARBY_SEARCH;
    const centerHash = ngeohash.encode(latitude, longitude, prec);
    const neighbors = ngeohash.neighbors(centerHash);

    return {
      center: centerHash,
      neighbors: neighbors,
      allCells: [centerHash, ...Object.values(neighbors)],
    };
  }
);
