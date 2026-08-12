# Sahachaara — Firestore Database Schema

> Complete Firestore hierarchy documentation for the AI-powered women's safety platform.

---

## Collection Hierarchy Overview

```
firestore-root/
│
├── incidents/{incidentId}                          # AI-processed safety incidents
│   ├── media/{mediaId}                             # Images, videos, evidence
│   └── audit_trail/{auditId}                       # Verification & modification log
│
├── safety_zones/{zoneId}                           # Geographic grid safety scores
│
├── road_scores/{roadId}                            # Road segment safety scores
│
├── police_updates/{updateId}                       # Official advisories & alerts
│
├── emergency_services/{serviceId}                  # Hospitals, police, SHE Teams
│
├── rss_logs/{logId}                                # RSS article deduplication
│
├── ai_processed/{processedId}                      # Raw AI extraction staging
│
├── user_reports/{reportId}                         # Crowdsourced anonymous reports
│   └── votes/{userId}                              # Upvote/downvote tracking
│
├── route_history/{routeId}                         # User route analytics (private)
│
├── analytics/{dateId}                              # Daily aggregated statistics
│   └── city_breakdowns/{cityId}                    # Per-city breakdown
│
└── system_config/{configId}                        # Routing engine weights
```

---

## 1. `incidents` Collection

**Purpose:** Store every AI-processed safety incident from RSS feeds, police alerts, government advisories, SHE Team notifications, user reports, and IoT sources.

**Document ID:** Auto-generated UUID or `inc_{timestamp}_{geohash6}`

### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `incidentId` | `string` | ✅ | Unique incident identifier (matches document ID) |
| `title` | `string` | ✅ | Short incident title (e.g., "Stalking reported near Jubilee Hills") |
| `summary` | `string` | ✅ | 1-2 sentence AI-generated summary |
| `description` | `string` | ❌ | Full incident description / article text |
| `category` | `string` | ✅ | Enum: `Harassment`, `Stalking`, `Assault`, `Kidnapping Attempt`, `Eve Teasing`, `Unsafe Area`, `Robbery`, `Sexual Assault`, `Police Alert`, `Suspicious Activity`, `Poor Lighting`, `Domestic Violence`, `Cyber Harassment`, `Other` |
| `severity` | `number` | ✅ | Integer 1-10 (1 = low, 10 = critical) |
| `confidenceScore` | `number` | ✅ | AI confidence 0.0-1.0 |
| `verified` | `boolean` | ✅ | Admin-verified flag (default: `false`) |
| `verifiedBy` | `string` | ❌ | Admin UID who verified |
| `verifiedAt` | `timestamp` | ❌ | When verification occurred |
| `source` | `string` | ✅ | Source name (e.g., "Times of India", "Hyderabad Police", "SHE Team") |
| `sourceURL` | `string` | ❌ | Original article / alert URL |
| `sourceType` | `string` | ✅ | Enum: `rss_news`, `police_alert`, `government_advisory`, `she_team`, `user_report`, `iot_sensor`, `social_media` |
| `latitude` | `number` | ✅ | Incident latitude (-90 to 90) |
| `longitude` | `number` | ✅ | Incident longitude (-180 to 180) |
| `geohash` | `string` | ✅ | Geohash string (precision 9 for ~5m accuracy) |
| `locationName` | `string` | ❌ | Human-readable location (e.g., "Jubilee Hills Road No. 36") |
| `city` | `string` | ✅ | City name (e.g., "Hyderabad") |
| `state` | `string` | ❌ | State name (e.g., "Telangana") |
| `country` | `string` | ❌ | Country code (default: "IN") |
| `reportedAt` | `timestamp` | ✅ | When the incident was reported/occurred |
| `createdAt` | `timestamp` | ✅ | Firestore document creation time |
| `updatedAt` | `timestamp` | ❌ | Last modification timestamp |
| `expiresAt` | `timestamp` | ❌ | TTL — when this incident should be archived |
| `tags` | `array<string>` | ❌ | Searchable tags (e.g., `["night", "isolated", "repeat-offender"]`) |
| `aiProcessedRef` | `reference` | ❌ | Document reference to `ai_processed/{id}` |
| `linkedZoneRef` | `reference` | ❌ | Document reference to `safety_zones/{id}` |
| `duplicateOf` | `string` | ❌ | If duplicate, references the original `incidentId` |

### Subcollection: `incidents/{id}/media`

| Field | Type | Description |
|-------|------|-------------|
| `mediaId` | `string` | Unique media identifier |
| `type` | `string` | `image`, `video`, `audio`, `document` |
| `url` | `string` | Firebase Storage URL |
| `thumbnailUrl` | `string` | Compressed thumbnail URL |
| `uploadedBy` | `string` | Uploader UID or "ai_service" |
| `uploadedAt` | `timestamp` | Upload timestamp |
| `verified` | `boolean` | Content verification flag |

### Subcollection: `incidents/{id}/audit_trail`

| Field | Type | Description |
|-------|------|-------------|
| `action` | `string` | `created`, `verified`, `updated`, `flagged`, `archived` |
| `performedBy` | `string` | UID of actor |
| `timestamp` | `timestamp` | Action timestamp |
| `previousValues` | `map` | Snapshot of changed fields before modification |
| `notes` | `string` | Audit notes |

### Example Document

```json
{
  "incidentId": "inc_20260808_tdr8fb",
  "title": "Stalking incident reported near Jubilee Hills",
  "summary": "A 28-year-old woman reported being followed by an unknown individual near Jubilee Hills Road No. 36 at approximately 9:30 PM.",
  "description": "The victim reported that a man on a motorcycle followed her for approximately 2 km...",
  "category": "Stalking",
  "severity": 7,
  "confidenceScore": 0.89,
  "verified": true,
  "verifiedBy": "admin_uid_001",
  "verifiedAt": "2026-08-08T05:00:00Z",
  "source": "Hyderabad Police",
  "sourceURL": "https://hyderabadpolice.gov.in/alerts/2026/08/stalking-jubilee-hills",
  "sourceType": "police_alert",
  "latitude": 17.4325,
  "longitude": 78.4073,
  "geohash": "tdr8fb2kq",
  "locationName": "Jubilee Hills Road No. 36, near KBR Park",
  "city": "Hyderabad",
  "state": "Telangana",
  "country": "IN",
  "reportedAt": "2026-08-07T21:30:00Z",
  "createdAt": "2026-08-08T04:15:00Z",
  "updatedAt": "2026-08-08T05:00:00Z",
  "expiresAt": "2026-09-07T04:15:00Z",
  "tags": ["night", "isolated-road", "motorcycle", "repeat-area"],
  "aiProcessedRef": "/ai_processed/ai_20260808_001",
  "linkedZoneRef": "/safety_zones/zone_tdr8fb",
  "duplicateOf": null
}
```

---

## 2. `safety_zones` Collection

**Purpose:** Geographic grid cells representing aggregated safety scores for areas. Each zone covers a fixed-radius region used for heatmap generation and real-time safety lookups.

**Document ID:** `zone_{geohash6}` (precision-6 geohash ≈ 1.2km × 600m)

### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `zoneId` | `string` | ✅ | Unique zone identifier (matches document ID) |
| `geohash` | `string` | ✅ | Geohash of zone center (precision 6) |
| `centerLatitude` | `number` | ✅ | Center latitude of the zone |
| `centerLongitude` | `number` | ✅ | Center longitude of the zone |
| `radius` | `number` | ✅ | Effective radius in meters (default: 500) |
| `city` | `string` | ✅ | City this zone belongs to |
| `state` | `string` | ❌ | State |
| `incidentCount` | `number` | ✅ | Total incidents in this zone (rolling 90 days) |
| `incidentCount7d` | `number` | ✅ | Incidents in last 7 days |
| `incidentCount30d` | `number` | ✅ | Incidents in last 30 days |
| `womenSafetyScore` | `number` | ✅ | Composite score 0-100 (100 = safest) |
| `crimeDensity` | `number` | ✅ | Incidents per square km |
| `lightingScore` | `number` | ✅ | Lighting adequacy 0-100 |
| `cctvCoverage` | `number` | ✅ | CCTV coverage score 0-100 |
| `policePresence` | `number` | ✅ | Police visibility score 0-100 |
| `safeCorridor` | `boolean` | ✅ | Whether this zone is a designated safe corridor |
| `topCategories` | `array<map>` | ❌ | Top 3 incident categories with counts |
| `lastUpdated` | `timestamp` | ✅ | Last recalculation time |
| `lastIncidentAt` | `timestamp` | ❌ | Most recent incident timestamp |

### Example Document

```json
{
  "zoneId": "zone_tdr8fb",
  "geohash": "tdr8fb",
  "centerLatitude": 17.4325,
  "centerLongitude": 78.4073,
  "radius": 500,
  "city": "Hyderabad",
  "state": "Telangana",
  "incidentCount": 23,
  "incidentCount7d": 3,
  "incidentCount30d": 9,
  "womenSafetyScore": 62,
  "crimeDensity": 4.7,
  "lightingScore": 55,
  "cctvCoverage": 40,
  "policePresence": 70,
  "safeCorridor": false,
  "topCategories": [
    { "category": "Stalking", "count": 8 },
    { "category": "Eve Teasing", "count": 6 },
    { "category": "Poor Lighting", "count": 5 }
  ],
  "lastUpdated": "2026-08-08T04:00:00Z",
  "lastIncidentAt": "2026-08-07T21:30:00Z"
}
```

---

## 3. `road_scores` Collection

**Purpose:** Store computed safety scores for individual road segments, used by the routing engine to pick safer paths.

**Document ID:** `road_{city}_{encodedRoadName}_{segmentIndex}` or `road_{geohash7}_{index}`

### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `roadId` | `string` | ✅ | Unique road segment identifier |
| `roadName` | `string` | ✅ | Human-readable road name |
| `city` | `string` | ✅ | City |
| `state` | `string` | ❌ | State |
| `geohash` | `string` | ✅ | Geohash of segment midpoint (precision 7) |
| `polyline` | `string` | ✅ | Encoded polyline of the road segment |
| `startLat` | `number` | ✅ | Segment start latitude |
| `startLng` | `number` | ✅ | Segment start longitude |
| `endLat` | `number` | ✅ | Segment end latitude |
| `endLng` | `number` | ✅ | Segment end longitude |
| `lengthKm` | `number` | ✅ | Segment length in kilometers |
| `averageSafetyScore` | `number` | ✅ | Overall safety score 0-100 |
| `womenSafetyScore` | `number` | ✅ | Women-specific safety score 0-100 |
| `nightSafetyScore` | `number` | ✅ | Nighttime safety score 0-100 |
| `lightingScore` | `number` | ✅ | Street lighting score 0-100 |
| `trafficScore` | `number` | ✅ | Traffic density score 0-100 (higher = busier = potentially safer) |
| `policePatrol` | `boolean` | ✅ | Known police patrol route |
| `cctvCoverage` | `number` | ✅ | CCTV coverage score 0-100 |
| `recentIncidents` | `number` | ✅ | Incidents on this segment in last 30 days |
| `recentIncidentRefs` | `array<reference>` | ❌ | References to recent incident documents |
| `linkedZoneRef` | `reference` | ❌ | Reference to the parent safety_zone |
| `updatedAt` | `timestamp` | ✅ | Last recalculation time |

### Example Document

```json
{
  "roadId": "road_hyd_jubilee_hills_rd36_001",
  "roadName": "Jubilee Hills Road No. 36",
  "city": "Hyderabad",
  "state": "Telangana",
  "geohash": "tdr8fb2",
  "polyline": "m~}nAcxe{MgBkC_CmD",
  "startLat": 17.4310,
  "startLng": 78.4050,
  "endLat": 17.4340,
  "endLng": 78.4095,
  "lengthKm": 0.65,
  "averageSafetyScore": 58,
  "womenSafetyScore": 52,
  "nightSafetyScore": 35,
  "lightingScore": 40,
  "trafficScore": 60,
  "policePatrol": true,
  "cctvCoverage": 30,
  "recentIncidents": 4,
  "recentIncidentRefs": [
    "/incidents/inc_20260808_tdr8fb",
    "/incidents/inc_20260805_tdr8fb"
  ],
  "linkedZoneRef": "/safety_zones/zone_tdr8fb",
  "updatedAt": "2026-08-08T04:00:00Z"
}
```

---

## 4. `police_updates` Collection

**Purpose:** Official police and government advisories, SHE Team announcements, and public safety notices.

**Document ID:** Auto-generated or `pu_{source}_{timestamp}`

### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `updateId` | `string` | ✅ | Unique update identifier |
| `title` | `string` | ✅ | Advisory title |
| `description` | `string` | ✅ | Full advisory text |
| `type` | `string` | ✅ | `advisory`, `alert`, `patrol_update`, `she_team_update`, `curfew`, `event_security` |
| `priority` | `string` | ✅ | `low`, `medium`, `high`, `critical` |
| `source` | `string` | ✅ | Issuing authority |
| `sourceURL` | `string` | ❌ | Official link |
| `city` | `string` | ✅ | Applicable city |
| `state` | `string` | ❌ | Applicable state |
| `latitude` | `number` | ❌ | Location (if area-specific) |
| `longitude` | `number` | ❌ | Location |
| `geohash` | `string` | ❌ | Geohash if location-specific |
| `affectedArea` | `string` | ❌ | Description of affected area |
| `publishedAt` | `timestamp` | ✅ | Original publication time |
| `expiresAt` | `timestamp` | ❌ | Advisory expiry |
| `createdAt` | `timestamp` | ✅ | Document creation time |
| `active` | `boolean` | ✅ | Whether advisory is currently active |
| `contactNumber` | `string` | ❌ | Emergency contact for this advisory |

### Example Document

```json
{
  "updateId": "pu_hypolice_20260808_001",
  "title": "Increased patrolling near HITEC City during IT corridor night shifts",
  "description": "Hyderabad Police has deployed additional patrol vehicles along the HITEC City – Madhapur corridor from 8 PM to 6 AM following recent reports of eve teasing...",
  "type": "patrol_update",
  "priority": "medium",
  "source": "Hyderabad City Police",
  "sourceURL": "https://hyderabadpolice.gov.in/updates/2026/08/patrol-hitec-city",
  "city": "Hyderabad",
  "state": "Telangana",
  "latitude": 17.4435,
  "longitude": 78.3772,
  "geohash": "tdr8e9",
  "affectedArea": "HITEC City to Madhapur stretch",
  "publishedAt": "2026-08-08T02:00:00Z",
  "expiresAt": "2026-08-15T06:00:00Z",
  "createdAt": "2026-08-08T04:30:00Z",
  "active": true,
  "contactNumber": "100"
}
```

---

## 5. `emergency_services` Collection

**Purpose:** Nearby hospitals, police stations, SHE Teams, women's helplines, and emergency contacts. Semi-static data updated periodically.

**Document ID:** `es_{type}_{city}_{index}` or `es_{osmId}`

### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `serviceId` | `string` | ✅ | Unique service identifier |
| `name` | `string` | ✅ | Facility name |
| `type` | `string` | ✅ | `hospital`, `police_station`, `she_team`, `women_helpline`, `fire_station`, `ambulance_service`, `ngo_shelter` |
| `latitude` | `number` | ✅ | Location latitude |
| `longitude` | `number` | ✅ | Location longitude |
| `geohash` | `string` | ✅ | Geohash (precision 7) |
| `city` | `string` | ✅ | City |
| `state` | `string` | ❌ | State |
| `address` | `string` | ❌ | Full address |
| `phone` | `string` | ❌ | Primary phone number |
| `alternatePhone` | `string` | ❌ | Secondary phone |
| `email` | `string` | ❌ | Email address |
| `operatingHours` | `string` | ❌ | e.g., "24/7" or "8 AM - 10 PM" |
| `is24x7` | `boolean` | ✅ | Whether open 24/7 |
| `hasWomenCell` | `boolean` | ❌ | Whether facility has a dedicated women's cell |
| `specializations` | `array<string>` | ❌ | e.g., `["trauma", "gynecology"]` |
| `rating` | `number` | ❌ | User rating 0-5 |
| `verified` | `boolean` | ✅ | Admin-verified |
| `lastVerifiedAt` | `timestamp` | ❌ | Last verification date |
| `createdAt` | `timestamp` | ✅ | Document creation time |
| `updatedAt` | `timestamp` | ❌ | Last update |

### Example Document

```json
{
  "serviceId": "es_she_team_hyd_001",
  "name": "SHE Team — Hyderabad Central Zone",
  "type": "she_team",
  "latitude": 17.3850,
  "longitude": 78.4867,
  "geohash": "tdr2z3p",
  "city": "Hyderabad",
  "state": "Telangana",
  "address": "Commissioner's Office, Purani Haveli, Hyderabad",
  "phone": "100",
  "alternatePhone": "9490617444",
  "email": "sheteam.hyd@tspolice.gov.in",
  "operatingHours": "24/7",
  "is24x7": true,
  "hasWomenCell": true,
  "specializations": ["stalking", "eve-teasing", "harassment", "domestic-violence"],
  "rating": 4.5,
  "verified": true,
  "lastVerifiedAt": "2026-07-15T00:00:00Z",
  "createdAt": "2026-01-01T00:00:00Z",
  "updatedAt": "2026-07-15T00:00:00Z"
}
```

---

## 6. `rss_logs` Collection

**Purpose:** Track processed RSS articles to prevent duplicate AI processing. The n8n automation checks this collection before processing any article.

**Document ID:** `rss_{articleHash}` (SHA-256 of article URL)

### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `logId` | `string` | ✅ | Matches document ID |
| `articleHash` | `string` | ✅ | SHA-256 hash of the article URL |
| `articleURL` | `string` | ✅ | Original article URL |
| `feedSource` | `string` | ✅ | RSS feed name (e.g., "TOI Crime", "NDTV India") |
| `articleTitle` | `string` | ✅ | Article headline |
| `processed` | `boolean` | ✅ | Whether AI processing completed |
| `duplicate` | `boolean` | ✅ | Whether this was detected as a duplicate |
| `duplicateOfHash` | `string` | ❌ | Hash of the original article if duplicate |
| `incidentRef` | `reference` | ❌ | Reference to created `incidents/{id}` document |
| `processingDurationMs` | `number` | ❌ | AI processing time in milliseconds |
| `extractedCategory` | `string` | ❌ | Category extracted by AI |
| `extractedLocation` | `string` | ❌ | Location extracted by AI |
| `timestamp` | `timestamp` | ✅ | When this article was processed |
| `articlePublishedAt` | `timestamp` | ❌ | Original article publication date |
| `error` | `string` | ❌ | Error message if processing failed |

### Example Document

```json
{
  "logId": "rss_a3f8c1d2e5b9",
  "articleHash": "a3f8c1d2e5b946f87d3c91a2e4b5f6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3",
  "articleURL": "https://timesofindia.indiatimes.com/city/hyderabad/woman-stalked-near-kbr-park/articleshow/12345678.cms",
  "feedSource": "Times of India — Hyderabad",
  "articleTitle": "Woman stalked near KBR Park, police register case",
  "processed": true,
  "duplicate": false,
  "duplicateOfHash": null,
  "incidentRef": "/incidents/inc_20260808_tdr8fb",
  "processingDurationMs": 2340,
  "extractedCategory": "Stalking",
  "extractedLocation": "KBR Park, Jubilee Hills, Hyderabad",
  "timestamp": "2026-08-08T04:15:00Z",
  "articlePublishedAt": "2026-08-07T22:00:00Z",
  "error": null
}
```

---

## 7. `ai_processed` Collection

**Purpose:** Store the raw AI extraction output before insertion into `incidents`. Serves as a staging area, debugging log, and data provenance record.

**Document ID:** `ai_{timestamp}_{index}`

### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `processedId` | `string` | ✅ | Unique identifier |
| `rawInput` | `string` | ✅ | Raw text/HTML fed to the AI model |
| `inputType` | `string` | ✅ | `rss_article`, `police_feed`, `user_report_text`, `iot_payload` |
| `aiModel` | `string` | ✅ | Model used (e.g., "gemini-3.5-flash") |
| `aiPromptVersion` | `string` | ✅ | Prompt template version for reproducibility |
| `extractedData` | `map` | ✅ | Structured extraction output (see below) |
| `confidenceScore` | `number` | ✅ | AI confidence 0.0-1.0 |
| `processingDurationMs` | `number` | ✅ | Time taken for AI extraction |
| `status` | `string` | ✅ | `pending`, `inserted`, `rejected`, `duplicate`, `error` |
| `incidentRef` | `reference` | ❌ | Reference to created incident (if `inserted`) |
| `rssLogRef` | `reference` | ❌ | Reference to `rss_logs/{id}` if from RSS |
| `rejectionReason` | `string` | ❌ | Why this extraction was rejected |
| `createdAt` | `timestamp` | ✅ | Processing timestamp |
| `expiresAt` | `timestamp` | ❌ | TTL for auto-cleanup (default: 90 days) |

### `extractedData` Map Structure

```json
{
  "title": "string",
  "summary": "string",
  "category": "string",
  "severity": 7,
  "latitude": 17.4325,
  "longitude": 78.4073,
  "locationName": "Jubilee Hills Road No. 36",
  "city": "Hyderabad",
  "state": "Telangana",
  "tags": ["night", "stalking"],
  "entities": {
    "victim_gender": "female",
    "suspect_description": "male, motorcycle",
    "time_of_day": "night"
  }
}
```

### Example Document

```json
{
  "processedId": "ai_20260808_001",
  "rawInput": "<article><h2>Woman stalked near KBR Park...</h2>...",
  "inputType": "rss_article",
  "aiModel": "gemini-3.5-flash",
  "aiPromptVersion": "v2.3.1",
  "extractedData": {
    "title": "Stalking incident reported near Jubilee Hills",
    "summary": "A 28-year-old woman reported being followed by an unknown individual...",
    "category": "Stalking",
    "severity": 7,
    "latitude": 17.4325,
    "longitude": 78.4073,
    "locationName": "Jubilee Hills Road No. 36, near KBR Park",
    "city": "Hyderabad",
    "state": "Telangana",
    "tags": ["night", "isolated-road", "motorcycle"],
    "entities": {
      "victim_gender": "female",
      "victim_age": 28,
      "suspect_description": "unknown male, black motorcycle",
      "time_of_day": "21:30"
    }
  },
  "confidenceScore": 0.89,
  "processingDurationMs": 2340,
  "status": "inserted",
  "incidentRef": "/incidents/inc_20260808_tdr8fb",
  "rssLogRef": "/rss_logs/rss_a3f8c1d2e5b9",
  "rejectionReason": null,
  "createdAt": "2026-08-08T04:15:00Z",
  "expiresAt": "2026-11-06T04:15:00Z"
}
```

---

## 8. `user_reports` Collection

**Purpose:** Anonymous crowdsourced reports from authenticated platform users. Includes moderation workflow, verification, media uploads, and community voting.

**Document ID:** Auto-generated UUID

### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `reportId` | `string` | ✅ | Unique report identifier |
| `userId` | `string` | ✅ | Auth UID of the reporter |
| `anonymous` | `boolean` | ✅ | Whether the report is anonymous (default: `true`) |
| `category` | `string` | ✅ | Same enum as incidents |
| `severity` | `number` | ✅ | 1-10 |
| `title` | `string` | ❌ | Optional report title |
| `description` | `string` | ✅ | User's description of what happened |
| `latitude` | `number` | ✅ | Location latitude |
| `longitude` | `number` | ✅ | Location longitude |
| `geohash` | `string` | ✅ | Geohash (precision 9) |
| `locationName` | `string` | ❌ | User-provided location name |
| `city` | `string` | ❌ | Detected or user-provided city |
| `mediaURLs` | `array<string>` | ❌ | Firebase Storage URLs for evidence |
| `mediaThumbnails` | `array<string>` | ❌ | Thumbnail URLs |
| `moderationStatus` | `string` | ✅ | `pending`, `approved`, `rejected`, `flagged` |
| `moderatedBy` | `string` | ❌ | Admin UID who moderated |
| `moderatedAt` | `timestamp` | ❌ | Moderation timestamp |
| `moderationNotes` | `string` | ❌ | Admin moderation notes |
| `verificationStatus` | `string` | ✅ | `unverified`, `verified`, `false_report` |
| `upvoteCount` | `number` | ✅ | Community upvotes (default: 0) |
| `downvoteCount` | `number` | ✅ | Community downvotes (default: 0) |
| `linkedIncidentRef` | `reference` | ❌ | Reference to `incidents/{id}` if promoted to incident |
| `createdAt` | `timestamp` | ✅ | Report creation time |
| `updatedAt` | `timestamp` | ❌ | Last update |

### Subcollection: `user_reports/{id}/votes`

| Field | Type | Description |
|-------|------|-------------|
| Document ID | `string` | The voter's UID (ensures 1 vote per user) |
| `voteType` | `string` | `upvote` or `downvote` |
| `votedAt` | `timestamp` | Vote timestamp |

### Example Document

```json
{
  "reportId": "ur_9f3a7b2c",
  "userId": "user_uid_abc123",
  "anonymous": true,
  "category": "Poor Lighting",
  "severity": 4,
  "title": "Broken streetlights on Gachibowli flyover road",
  "description": "3 consecutive streetlights are not working on the road below Gachibowli flyover. Very dark and isolated at night.",
  "latitude": 17.4401,
  "longitude": 78.3489,
  "geohash": "tdr8dpxqy",
  "locationName": "Gachibowli Flyover Underpass",
  "city": "Hyderabad",
  "mediaURLs": [
    "gs://sahachaara-prod.appspot.com/reports/ur_9f3a7b2c/photo1.jpg"
  ],
  "mediaThumbnails": [
    "gs://sahachaara-prod.appspot.com/reports/ur_9f3a7b2c/photo1_thumb.jpg"
  ],
  "moderationStatus": "approved",
  "moderatedBy": "admin_uid_001",
  "moderatedAt": "2026-08-08T06:00:00Z",
  "moderationNotes": "Verified via Google Street View. Streetlight outage confirmed.",
  "verificationStatus": "verified",
  "upvoteCount": 14,
  "downvoteCount": 1,
  "linkedIncidentRef": "/incidents/inc_20260808_tdr8dp",
  "createdAt": "2026-08-07T19:00:00Z",
  "updatedAt": "2026-08-08T06:00:00Z"
}
```

---

## 9. `route_history` Collection

**Purpose:** Store generated routes for analytics. Tracks which routes users took, safety scores, avoided incidents, and travel metrics. Private to each user.

**Document ID:** Auto-generated UUID

### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `routeId` | `string` | ✅ | Unique route identifier |
| `userId` | `string` | ✅ | Auth UID of the user |
| `origin` | `map` | ✅ | `{ name, latitude, longitude }` |
| `destination` | `map` | ✅ | `{ name, latitude, longitude }` |
| `originGeohash` | `string` | ✅ | Geohash of origin |
| `destinationGeohash` | `string` | ✅ | Geohash of destination |
| `chosenRouteScore` | `number` | ✅ | Safety score of the route taken (0-100) |
| `alternativeScores` | `array<number>` | ❌ | Safety scores of alternative routes |
| `avoidedIncidents` | `number` | ✅ | Count of incidents the route avoided |
| `avoidedIncidentRefs` | `array<reference>` | ❌ | References to avoided incidents |
| `routePolyline` | `string` | ✅ | Encoded polyline of the route |
| `distanceKm` | `number` | ✅ | Total distance |
| `travelTime` | `number` | ✅ | Estimated travel time in minutes |
| `transportMode` | `string` | ✅ | `driving`, `walking`, `transit`, `cycling` |
| `timeOfDay` | `string` | ✅ | `morning`, `afternoon`, `evening`, `night` |
| `completedSuccessfully` | `boolean` | ❌ | Whether journey was completed |
| `sosTriggered` | `boolean` | ❌ | Whether SOS was triggered during journey |
| `feedbackRating` | `number` | ❌ | User feedback on route safety (1-5) |
| `timestamp` | `timestamp` | ✅ | Route creation time |

### Example Document

```json
{
  "routeId": "rt_20260808_abc123_001",
  "userId": "user_uid_abc123",
  "origin": {
    "name": "HITEC City Metro Station",
    "latitude": 17.4485,
    "longitude": 78.3770
  },
  "destination": {
    "name": "Gachibowli Stadium",
    "latitude": 17.4256,
    "longitude": 78.3497
  },
  "originGeohash": "tdr8e9m",
  "destinationGeohash": "tdr8dpx",
  "chosenRouteScore": 78,
  "alternativeScores": [65, 72],
  "avoidedIncidents": 3,
  "avoidedIncidentRefs": [
    "/incidents/inc_20260807_tdr8dp",
    "/incidents/inc_20260806_tdr8e8"
  ],
  "routePolyline": "m~}nAcxe{MgBkC_CmD...",
  "distanceKm": 5.2,
  "travelTime": 18,
  "transportMode": "driving",
  "timeOfDay": "night",
  "completedSuccessfully": true,
  "sosTriggered": false,
  "feedbackRating": 4,
  "timestamp": "2026-08-08T21:15:00Z"
}
```

---

## 10. `analytics` Collection

**Purpose:** Daily aggregated statistics for dashboard reporting, trend analysis, and platform KPIs.

**Document ID:** `YYYY-MM-DD` (date string)

### Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `date` | `string` | ✅ | Date string (matches document ID) |
| `totalIncidents` | `number` | ✅ | New incidents on this day |
| `totalUserReports` | `number` | ✅ | New user reports on this day |
| `totalRoutesGenerated` | `number` | ✅ | Routes generated on this day |
| `incidentsByCategory` | `map<string, number>` | ✅ | Count per category |
| `incidentsBySeverity` | `map<string, number>` | ✅ | Count per severity bracket |
| `incidentsBySource` | `map<string, number>` | ✅ | Count per source type |
| `incidentsByCity` | `map<string, number>` | ✅ | Count per city |
| `averageSeverity` | `number` | ✅ | Mean severity of all incidents |
| `highSeverityCount` | `number` | ✅ | Incidents with severity ≥ 7 |
| `verifiedCount` | `number` | ✅ | Incidents verified by admins |
| `duplicateCount` | `number` | ✅ | Duplicate detections |
| `averageConfidenceScore` | `number` | ✅ | Mean AI confidence |
| `averageRouteScore` | `number` | ✅ | Mean route safety score |
| `sosTriggeredCount` | `number` | ✅ | SOS events triggered |
| `activeUsers` | `number` | ✅ | Unique users active |
| `zonesUpdated` | `number` | ✅ | Safety zones recalculated |
| `createdAt` | `timestamp` | ✅ | Aggregation timestamp |

### Subcollection: `analytics/{date}/city_breakdowns`

| Field | Type | Description |
|-------|------|-------------|
| `city` | `string` | City name |
| `totalIncidents` | `number` | Incidents in this city on this day |
| `topCategory` | `string` | Most common category |
| `averageSeverity` | `number` | Mean severity for this city |
| `safetyScoreChange` | `number` | Change in average safety score vs previous day |
| `hotspotZones` | `array<string>` | Zone IDs with highest incident density |

### Example Document

```json
{
  "date": "2026-08-07",
  "totalIncidents": 147,
  "totalUserReports": 23,
  "totalRoutesGenerated": 892,
  "incidentsByCategory": {
    "Harassment": 31,
    "Stalking": 22,
    "Eve Teasing": 19,
    "Assault": 12,
    "Poor Lighting": 18,
    "Unsafe Area": 15,
    "Suspicious Activity": 11,
    "Police Alert": 8,
    "Robbery": 5,
    "Other": 6
  },
  "incidentsBySeverity": {
    "low_1_3": 42,
    "medium_4_6": 67,
    "high_7_9": 33,
    "critical_10": 5
  },
  "incidentsBySource": {
    "rss_news": 68,
    "police_alert": 25,
    "she_team": 12,
    "user_report": 23,
    "government_advisory": 9,
    "social_media": 10
  },
  "incidentsByCity": {
    "Hyderabad": 52,
    "Bangalore": 38,
    "Delhi": 31,
    "Mumbai": 26
  },
  "averageSeverity": 5.2,
  "highSeverityCount": 38,
  "verifiedCount": 89,
  "duplicateCount": 12,
  "averageConfidenceScore": 0.82,
  "averageRouteScore": 71.5,
  "sosTriggeredCount": 2,
  "activeUsers": 1247,
  "zonesUpdated": 312,
  "createdAt": "2026-08-08T00:05:00Z"
}
```

---

## 11. `system_config` Collection

**Purpose:** Store routing engine weights, scoring parameters, and platform-wide configuration. Changes here affect real-time safety calculations.

**Document ID:** Named configuration keys

### Documents

#### `routing_weights`

```json
{
  "configId": "routing_weights",
  "description": "Weights used by the safety-aware routing engine",
  "weights": {
    "incidentSeverity": 0.30,
    "incidentDensity": 0.20,
    "lightingScore": 0.15,
    "cctvCoverage": 0.10,
    "policePresence": 0.10,
    "trafficDensity": 0.08,
    "timeOfDay": 0.05,
    "weatherImpact": 0.02
  },
  "nightMultiplier": 1.5,
  "recentIncidentDecayHours": 72,
  "maxIncidentAgeForScoring": 90,
  "version": "2.3.0",
  "updatedAt": "2026-08-01T00:00:00Z",
  "updatedBy": "admin_uid_001"
}
```

#### `severity_thresholds`

```json
{
  "configId": "severity_thresholds",
  "description": "Severity classification thresholds",
  "thresholds": {
    "notification_minimum": 7,
    "auto_verify_confidence": 0.95,
    "duplicate_time_window_hours": 48,
    "duplicate_radius_km": 0.5,
    "incident_ttl_days": 30,
    "critical_incident_ttl_days": 90,
    "max_user_reports_per_day": 10,
    "report_auto_approve_upvotes": 5
  },
  "version": "1.2.0",
  "updatedAt": "2026-08-01T00:00:00Z",
  "updatedBy": "admin_uid_001"
}
```

#### `ai_processing`

```json
{
  "configId": "ai_processing",
  "description": "AI processing pipeline configuration",
  "settings": {
    "primary_model": "gemini-3.5-flash",
    "fallback_model": "gemini-3.5-flash-lite",
    "prompt_version": "v2.3.1",
    "min_confidence_for_insert": 0.60,
    "min_confidence_for_auto_verify": 0.95,
    "max_retries": 3,
    "timeout_seconds": 30,
    "batch_size": 50,
    "categories": [
      "Harassment", "Stalking", "Assault", "Kidnapping Attempt",
      "Eve Teasing", "Unsafe Area", "Robbery", "Sexual Assault",
      "Police Alert", "Suspicious Activity", "Poor Lighting",
      "Domestic Violence", "Cyber Harassment", "Other"
    ]
  },
  "version": "2.3.1",
  "updatedAt": "2026-08-01T00:00:00Z",
  "updatedBy": "admin_uid_001"
}
```

#### `geohash_config`

```json
{
  "configId": "geohash_config",
  "description": "Geohash precision levels for different use cases",
  "precisions": {
    "incident_storage": 9,
    "safety_zone_grid": 6,
    "road_segment_index": 7,
    "nearby_search_prefix": 6,
    "heatmap_resolution": 5,
    "city_level": 4,
    "notification_radius": 6
  },
  "neighbor_expansion_levels": {
    "nearby_500m": 7,
    "nearby_2km": 6,
    "nearby_10km": 5
  },
  "version": "1.0.0",
  "updatedAt": "2026-08-01T00:00:00Z"
}
```

---

## Document References Summary

| Source Collection | Reference Field | Target Collection | Relationship |
|-------------------|----------------|-------------------|-------------|
| `incidents` | `aiProcessedRef` | `ai_processed` | 1:1 — provenance |
| `incidents` | `linkedZoneRef` | `safety_zones` | N:1 — zone membership |
| `rss_logs` | `incidentRef` | `incidents` | 1:1 — created incident |
| `ai_processed` | `incidentRef` | `incidents` | 1:1 — created incident |
| `ai_processed` | `rssLogRef` | `rss_logs` | 1:1 — source article |
| `user_reports` | `linkedIncidentRef` | `incidents` | 1:1 — promoted to incident |
| `road_scores` | `recentIncidentRefs` | `incidents` | N:M — related incidents |
| `road_scores` | `linkedZoneRef` | `safety_zones` | N:1 — zone membership |
| `route_history` | `avoidedIncidentRefs` | `incidents` | N:M — avoided incidents |
