"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/context/auth-context";

import { toast } from "sonner";
import { motion } from "framer-motion";
import {
  CircularScoreCard,
  MetricFactorCard,
  ScoreTrendChart,
} from "@/components/score";
import { MOCK_JOURNEY_SCORE } from "@/lib/constants/mock-score-data";
import { Badge, Button } from "@/components/ui";
import { ShieldCheck, RefreshCw, Navigation } from "lucide-react";
import Link from "next/link";
import { ROUTES } from "@/lib/constants";

export default function JourneyScorePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/auth/sign-in");
    }
  }, [user, loading, router]);

  const [scoreData, setScoreData] = useState(MOCK_JOURNEY_SCORE);
  const [isRefreshing, setIsRefreshing] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--color-background)]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[var(--color-primary)]"></div>
        <p className="mt-4 text-xs text-[var(--color-text-secondary)]">Verifying safety credentials...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }


  const handleRefresh = () => {
    setIsRefreshing(true);
    toast.loading("Analyzing live route safety telemetry...", { duration: 1200 });
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success("Journey Score updated! Conditions remain optimal.");
    }, 1200);
  };

  const handleFindRestStop = () => {
    toast.success("Locating nearest rest stops & electric charging stations on your route...");
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Page Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="primary" dot>
              Live Telemetry Engine
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--color-text-primary)] tracking-tight">
            Journey Score Engine
          </h1>
          <p className="text-xs sm:text-sm text-[var(--color-text-secondary)]">
            Continuous safety analysis measuring road surface quality, traffic density, weather risk, and driver focus.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="soft"
            size="md"
            onClick={handleRefresh}
            loading={isRefreshing}
            className="gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh Telemetry
          </Button>

          <Button variant="primary" size="md" asChild className="gap-2 shadow-xs">
            <Link href={ROUTES.NAVIGATION}>
              <Navigation className="h-4 w-4" />
              View Navigation Map
            </Link>
          </Button>
        </div>
      </div>

      {/* Hero Grid: Circular Score Card */}
      <div className="w-full">
        <CircularScoreCard
          score={scoreData.overallScore}
          grade={scoreData.grade}
          summary={scoreData.summary}
        />
      </div>

      {/* 6 Sub-Metric Factors Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[var(--color-text-primary)]">
            Safety Dimension Factors ({scoreData.factors.length} Monitored)
          </h2>
          <Badge variant="outline" className="text-xs">
            Updated 1 min ago
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {scoreData.factors.map((factor, idx) => (
            <MetricFactorCard key={factor.id} factor={factor} delay={idx * 0.08} />
          ))}
        </div>
      </div>

      {/* 60-Minute Trend Line Chart */}
      <ScoreTrendChart trendHistory={scoreData.trendHistory} />
    </div>
  );
}
