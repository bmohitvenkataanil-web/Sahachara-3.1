"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  ChevronUp,
  Shield,
  Hospital,
  Building2,
  Fuel,
  PhoneCall,
  Wifi,
  WifiOff,
  Clock,
  MapPin,
  RefreshCw,
  AlertCircle,
  AlertTriangle,
} from "lucide-react";
import { RouteOption, LatLng } from "@/lib/types/navigation";
import { useJourneySupport } from "@/lib/hooks/use-journey-support";
import { Badge, Card } from "@/components/ui";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export interface ExpandableJourneySupportProps {
  activeRoute: RouteOption;
  currentPosition: LatLng;
  className?: string;
  defaultExpanded?: boolean;
}

export function ExpandableJourneySupport({
  activeRoute,
  currentPosition,
  className,
  defaultExpanded = false,
}: ExpandableJourneySupportProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const {
    status,
    data,
    nearestHospital,
    nearestPolice,
    nearestFuel,
    emergencyNumbers,
    isOnline,
    refresh,
    safetyConfidence,
    reportRoadCondition,
  } = useJourneySupport(activeRoute, currentPosition);

  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportCategory, setReportCategory] = useState("lighting");
  const [reportSeverity, setReportSeverity] = useState(3);
  const [reportDesc, setReportDesc] = useState("");
  const [submittingReport, setSubmittingReport] = useState(false);

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReport(true);
    try {
      const success = await reportRoadCondition(reportCategory, reportSeverity, reportDesc);
      if (success) {
        toast.success("Road observation reported successfully!");
        setReportModalOpen(false);
        setReportDesc("");
        setReportSeverity(3);
      } else {
        toast.error("Failed to submit road condition report.");
      }
    } catch (err) {
      toast.error("An error occurred during submission.");
    } finally {
      setSubmittingReport(false);
    }
  };

  const safetyRating = safetyConfidence?.overallConfidence || "INSUFFICIENT DATA";

  return (
    <Card
      glass
      className={cn(
        "rounded-[24px] border border-[var(--color-border)]/80 shadow-[var(--shadow-card)] overflow-hidden transition-all",
        className
      )}
    >
      {/* ─── EXPANDABLE HEADER BUTTON (Route Info ▼ / ▲) ─────────────────────────── */}
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        aria-expanded={isExpanded}
        aria-label={isExpanded ? "Collapse Route Info & Journey Support" : "Expand Route Info & Journey Support"}
        className="w-full flex items-center justify-between px-4 py-3 bg-[var(--color-surface)] hover:bg-[var(--color-background-sec)] transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-full bg-[var(--color-primary)]/15 text-[var(--color-primary)] flex items-center justify-center font-bold">
            <Shield className="h-4 w-4" />
          </div>
          <div className="text-left">
            <span className="text-xs font-bold text-[var(--color-text-primary)] block">
              Route Info {isExpanded ? "▲" : "▼"}
            </span>
            <span className="text-[10px] text-[var(--color-text-secondary)] font-medium">
              {activeRoute.duration} • {activeRoute.distance} • Support Included
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap justify-end">
          {/* Safety Confidence Badge */}
          {safetyRating === "HIGH" && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              🟢 HIGH Confidence
            </span>
          )}
          {safetyRating === "MODERATE" && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              🟡 MODERATE Confidence
            </span>
          )}
          {safetyRating === "LOW" && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
              🔴 LOW Confidence
            </span>
          )}
          {safetyRating === "INSUFFICIENT DATA" && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-gray-500/10 text-gray-500 dark:text-gray-400 border border-gray-500/20">
              ⚪ INSUFFICIENT DATA
            </span>
          )}

          {/* Quick status dot pill */}
          {status === "live" && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live
            </span>
          )}
          {status === "cached" && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              Saved
            </span>
          )}

          <div className="p-1 rounded-full text-[var(--color-text-secondary)]">
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </div>
        </div>
      </button>

      {/* ─── EXPANDABLE BODY PANEL ──────────────────────────────────────────────── */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="border-t border-[var(--color-border)]/60 p-4 space-y-4 bg-[var(--color-background)]/50"
          >
            {/* Safety Confidence Assessment Panel */}
            <div className="p-3.5 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)]/60 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--color-text-muted)] flex items-center gap-1">
                  <Shield className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                  Safety Confidence Assessment
                </span>
                <span className="text-xs font-bold text-[var(--color-primary)]">
                  Score: {safetyConfidence ? `${safetyConfidence.overallScore}%` : "N/A"}
                </span>
              </div>

              <div className="flex flex-col gap-1.5 text-xs text-[var(--color-text-secondary)]">
                {safetyConfidence?.reasons && safetyConfidence.reasons.length > 0 ? (
                  safetyConfidence.reasons.map((r, i) => {
                    const isCheck = r.startsWith("✓");
                    const isWarn = r.startsWith("⚠");
                    return (
                      <div key={i} className="flex items-center gap-2 font-medium">
                        {isCheck && <span className="text-emerald-600 dark:text-emerald-400 font-bold shrink-0">✓</span>}
                        {isWarn && <span className="text-amber-500 dark:text-amber-400 font-bold shrink-0">⚠</span>}
                        {!isCheck && !isWarn && <span className="text-[var(--color-text-muted)] shrink-0">•</span>}
                        <span>{r.replace(/^[✓⚠•]\s*/, "")}</span>
                      </div>
                    );
                  })
                ) : (
                  <div className="flex items-center gap-2 font-medium text-[var(--color-text-muted)] animate-pulse">
                    <span>Analyzing route safety indicators...</span>
                  </div>
                )}
              </div>

              {/* Report Road Condition CTA */}
              <div className="pt-2 border-t border-[var(--color-border)]/40 flex justify-end">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setReportModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-extrabold bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary)]/90 hover:shadow-xs transition-all cursor-pointer"
                >
                  📢 Report Road Condition
                </button>
              </div>
            </div>

            {/* Gandipet Safety Intelligence Panel (Demo Dataset) */}
            {safetyConfidence?.gandipet_demo?.isActive && (
              <div className={`p-4 rounded-2xl border bg-[var(--color-surface)]/80 space-y-3 shadow-md ${
                safetyConfidence.gandipet_demo.riskLevel === "HIGH" ? "border-red-500/40" :
                safetyConfidence.gandipet_demo.riskLevel === "ELEVATED" ? "border-orange-500/40" :
                safetyConfidence.gandipet_demo.riskLevel === "MODERATE" ? "border-amber-500/40" :
                "border-emerald-500/40"
              }`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-[var(--color-primary)] flex items-center gap-1.5">
                    🛡️ GANDIPET SAFETY INTELLIGENCE
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-black tracking-wider ${
                    safetyConfidence.gandipet_demo.riskLevel === "HIGH" ? "bg-red-500/10 text-red-500" :
                    safetyConfidence.gandipet_demo.riskLevel === "ELEVATED" ? "bg-orange-500/10 text-orange-500" :
                    safetyConfidence.gandipet_demo.riskLevel === "MODERATE" ? "bg-amber-500/10 text-amber-500" :
                    "bg-emerald-500/10 text-emerald-500"
                  }`}>
                    {safetyConfidence.gandipet_demo.riskLevel} RISK
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs py-1 border-y border-[var(--color-border)]/40">
                  <div>
                    <span className="text-[10px] text-[var(--color-text-muted)] block font-bold uppercase">Safety Score</span>
                    <span className="font-extrabold text-[var(--color-text-primary)]">{safetyConfidence.gandipet_demo.safetyConfidence}/100</span>
                  </div>
                  <div className="border-l border-[var(--color-border)]/40 pl-3">
                    <span className="text-[10px] text-[var(--color-text-muted)] block font-bold uppercase">Time Window</span>
                    <span className="font-extrabold text-[var(--color-text-primary)]">{safetyConfidence.gandipet_demo.timeWindow}</span>
                  </div>
                </div>

                <div className="text-xs font-semibold leading-relaxed text-[var(--color-text-secondary)]">
                  {safetyConfidence.gandipet_demo.warningMessage}
                </div>

                {/* Why this warning? Expandable Evidence */}
                <div className="space-y-1.5 pt-1">
                  <details className="group">
                    <summary className="text-[11px] font-black uppercase tracking-wider text-[var(--color-primary)] cursor-pointer list-none flex items-center gap-1 select-none">
                      <span className="transition-transform group-open:rotate-90">▶</span> Why this warning?
                    </summary>
                    <div className="mt-2 space-y-2 pl-2 border-l-2 border-[var(--color-border)]/60 max-h-48 overflow-y-auto">
                      {safetyConfidence.gandipet_demo.evidence?.map((item: any, idx: number) => (
                        <div key={idx} className="text-[11px] space-y-0.5 border-b border-[var(--color-border)]/20 pb-1.5 last:border-b-0">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[var(--color-text-primary)] capitalize">{item.category.replace(/_/g, " ")}</span>
                            <span className="text-[9px] font-extrabold text-[var(--color-text-muted)] uppercase shrink-0">{item.sourceType.replace(/_/g, " ")}</span>
                          </div>
                          <div className="text-[var(--color-text-muted)] flex flex-wrap gap-x-2 gap-y-0.5">
                            <span>Loc: {item.location}</span>
                            <span>Date: {item.date}</span>
                            {item.time && item.time !== "UNKNOWN" && <span>Time: {item.time}</span>}
                            <span>Conf: {Math.round(item.confidence * 100)}%</span>
                          </div>
                          <p className="text-[10px] text-[var(--color-text-secondary)] leading-normal mt-1">{item.description}</p>
                        </div>
                      ))}
                    </div>
                  </details>
                </div>

                {/* Disclaimer */}
                <div className="text-[9px] text-[var(--color-text-muted)] leading-relaxed bg-[var(--color-surface)] p-2 rounded-xl border border-[var(--color-border)]/40 italic font-medium">
                  {safetyConfidence.gandipet_demo.disclaimer}
                </div>
              </div>
            )}

            {/* ETA & Distance Metric Bar */}
            <div className="grid grid-cols-2 gap-2 p-3 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)]/60 text-xs">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[var(--color-primary)]" />
                <div>
                  <span className="text-[10px] text-[var(--color-text-muted)] block uppercase font-bold">ETA</span>
                  <span className="font-bold text-[var(--color-text-primary)]">{activeRoute.eta} ({activeRoute.duration})</span>
                </div>
              </div>
              <div className="flex items-center gap-2 border-l border-[var(--color-border)]/60 pl-3">
                <MapPin className="h-4 w-4 text-[var(--color-primary)]" />
                <div>
                  <span className="text-[10px] text-[var(--color-text-muted)] block uppercase font-bold">Distance</span>
                  <span className="font-bold text-[var(--color-text-primary)]">{activeRoute.distance}</span>
                </div>
              </div>
            </div>

            {/* 🛡️ Journey Support Section Header */}
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-[var(--color-primary)]" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-primary)]">
                  Journey Support
                </h4>
              </div>

              <button
                type="button"
                onClick={refresh}
                title="Refresh Journey Support Data"
                className="p-1 rounded-full text-[var(--color-text-muted)] hover:text-[var(--color-primary)] hover:bg-[var(--color-surface)] transition-colors cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Status Indicator Banner */}
            <div className="text-xs">
              {status === "loading" && (
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[var(--color-surface)] text-[var(--color-text-secondary)]">
                  <RefreshCw className="h-3.5 w-3.5 text-[var(--color-primary)] animate-spin" />
                  <span className="font-medium">⏳ Preparing journey support...</span>
                </div>
              )}

              {status === "live" && (
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 font-medium">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>🟢 Live information</span>
                  </div>
                  {data?.cachedAt && (
                    <span className="text-[10px] opacity-75">Updated {new Date(data.cachedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                  )}
                </div>
              )}

              {status === "cached" && (
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20 font-medium">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                    <span>🟠 Using saved journey information</span>
                  </div>
                  <span className="text-[10px] opacity-75">Saved for this journey</span>
                </div>
              )}

              {status === "offline_no_cache" && (
                <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20 space-y-1">
                  <div className="flex items-center gap-2 font-bold">
                    <WifiOff className="h-3.5 w-3.5" />
                    <span>🟠 Offline</span>
                  </div>
                  <p className="text-[11px] opacity-90 leading-tight">
                    Journey support information could not be downloaded because you&apos;re currently offline.
                  </p>
                </div>
              )}

              {status === "no_data" && (
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[var(--color-surface)] text-[var(--color-text-secondary)] font-medium">
                  <AlertCircle className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
                  <span>⚪ No support information available</span>
                </div>
              )}

              {(status === "error" || status === "unavailable") && (
                <div className="flex flex-col gap-1 p-2.5 rounded-xl bg-[var(--color-surface)] text-[var(--color-text-secondary)] font-medium w-full">
                  <div className="flex items-center gap-2 font-semibold">
                    <AlertCircle className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
                    <span>⚪ Support information temporarily unavailable</span>
                  </div>
                  {(data as any)?.message && (
                    <span className="text-[10px] pl-5.5 text-[var(--color-text-muted)] italic leading-tight block">
                      Cause: {(data as any).message}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* 🏥 Hospital, 🚓 Police, ⛽ Fuel Category Support Cards */}
            <div className="space-y-2">
              {/* Hospital */}
              <div className="p-3 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)]/60 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-red-500/15 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0 font-bold">
                    🏥
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[var(--color-text-muted)] uppercase tracking-wider block">
                      Hospital
                    </span>
                    <span className="font-bold text-[var(--color-text-primary)] block truncate max-w-[200px] sm:max-w-[280px]">
                      {nearestHospital ? nearestHospital.name : "No nearby hospital found"}
                    </span>
                  </div>
                </div>

                {nearestHospital && (
                  <Badge variant="outline" className="text-[11px] font-bold shrink-0 bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30">
                    {nearestHospital.formattedDistance}
                  </Badge>
                )}
              </div>

              {/* Police */}
              <div className="p-3 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)]/60 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 font-bold">
                    🚓
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[var(--color-text-muted)] uppercase tracking-wider block">
                      Police
                    </span>
                    <span className="font-bold text-[var(--color-text-primary)] block truncate max-w-[200px] sm:max-w-[280px]">
                      {nearestPolice ? nearestPolice.name : "No nearby police station found"}
                    </span>
                  </div>
                </div>

                {nearestPolice && (
                  <Badge variant="outline" className="text-[11px] font-bold shrink-0 bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30">
                    {nearestPolice.formattedDistance}
                  </Badge>
                )}
              </div>

              {/* Fuel */}
              <div className="p-3 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)]/60 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 font-bold">
                    ⛽
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[var(--color-text-muted)] uppercase tracking-wider block">
                      Fuel
                    </span>
                    <span className="font-bold text-[var(--color-text-primary)] block truncate max-w-[200px] sm:max-w-[280px]">
                      {nearestFuel ? nearestFuel.name : "No nearby fuel station found"}
                    </span>
                  </div>
                </div>

                {nearestFuel && (
                  <Badge variant="outline" className="text-[11px] font-bold shrink-0 bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30">
                    {nearestFuel.formattedDistance}
                  </Badge>
                )}
              </div>
            </div>

            {/* 🚨 Emergency Numbers Section (ALWAYS VISIBLE) */}
            <div className="pt-2 border-t border-[var(--color-border)]/60 space-y-2">
              <div className="flex items-center justify-between">
                <h5 className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                  Emergency Numbers (Always Available)
                </h5>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {emergencyNumbers.map((emerg) => (
                  <a
                    key={emerg.number}
                    href={`tel:${emerg.number}`}
                    aria-label={`Call ${emerg.label} at ${emerg.number}`}
                    className="p-2.5 rounded-2xl bg-[var(--color-surface)] hover:bg-[var(--color-danger)]/15 border border-[var(--color-border)]/60 hover:border-[var(--color-danger)]/40 flex items-center justify-between text-xs transition-all group cursor-pointer"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span className="text-sm font-bold">{emerg.icon}</span>
                      <div className="truncate">
                        <span className="font-extrabold text-[var(--color-danger)] block text-xs">
                          {emerg.number}
                        </span>
                        <span className="text-[10px] text-[var(--color-text-secondary)] group-hover:text-[var(--color-text-primary)] block truncate font-medium">
                          {emerg.label}
                        </span>
                      </div>
                    </div>
                    <PhoneCall className="h-3.5 w-3.5 text-[var(--color-danger)] opacity-70 group-hover:opacity-100 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Report Road Condition Modal Overlay */}
      <AnimatePresence>
        {reportModalOpen && (
          <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4" onClick={() => setReportModalOpen(false)}>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[24px] p-6 shadow-2xl relative space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[var(--color-border)]/60 pb-3">
                <h3 className="text-sm font-extrabold text-[var(--color-text-primary)] flex items-center gap-2">
                  📢 Report Road Condition
                </h3>
                <button
                  type="button"
                  onClick={() => setReportModalOpen(false)}
                  className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] text-sm font-bold p-1 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSubmitReport} className="space-y-3.5 text-xs">
                {/* Category */}
                <div className="space-y-1">
                  <label className="font-bold text-[var(--color-text-secondary)] block">Category</label>
                  <select
                    value={reportCategory}
                    onChange={(e) => setReportCategory(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-background-sec)] text-[var(--color-text-primary)] font-medium outline-none focus:border-[var(--color-primary)]"
                  >
                    <option value="lighting">Poor lighting</option>
                    <option value="damage">Road damage / Pothole</option>
                    <option value="flooding">Flooding / Waterlogging</option>
                    <option value="accident">Accident</option>
                    <option value="blocked">Road blocked</option>
                    <option value="connectivity">No network / connectivity</option>
                    <option value="isolated">Isolated / low-support area</option>
                    <option value="other">Other hazard</option>
                  </select>
                </div>

                {/* Severity */}
                <div className="space-y-1">
                  <label className="font-bold text-[var(--color-text-secondary)] block">Severity (1 = Low, 5 = Critical)</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((sev) => (
                      <button
                        key={sev}
                        type="button"
                        onClick={() => setReportSeverity(sev)}
                        className={cn(
                          "flex-1 py-2 rounded-xl border font-bold text-center transition-all cursor-pointer",
                          reportSeverity === sev
                            ? "bg-[var(--color-primary)] text-white border-[var(--color-primary)] ring-2 ring-[var(--color-primary)]/20"
                            : "bg-[var(--color-background-sec)] text-[var(--color-text-secondary)] border-[var(--color-border)] hover:border-[var(--color-primary)]/40"
                        )}
                      >
                        {sev}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-1">
                  <label className="font-bold text-[var(--color-text-secondary)] block">Optional Description</label>
                  <textarea
                    rows={3}
                    value={reportDesc}
                    onChange={(e) => setReportDesc(e.target.value)}
                    placeholder="Provide a short description of the road condition..."
                    className="w-full p-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-background-sec)] text-[var(--color-text-primary)] font-medium outline-none focus:border-[var(--color-primary)] resize-none"
                  />
                </div>

                {/* Buttons */}
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setReportModalOpen(false)}
                    className="flex-1 py-2.5 rounded-full border border-[var(--color-border)] hover:bg-[var(--color-background-sec)] font-bold text-center transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingReport}
                    className="flex-1 py-2.5 rounded-full bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary)]/90 font-bold text-center transition-all cursor-pointer disabled:opacity-50"
                  >
                    {submittingReport ? "Submitting..." : "Submit Report"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </Card>
  );
}
