"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { AlertTriangle, RefreshCw, Compass } from "lucide-react";
import { Button, Card } from "@/components/ui";
import { ROUTES } from "@/lib/constants";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Sahachaara application error boundary:", error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--color-background)]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md text-center"
      >
        <Card glass className="p-8 space-y-6 shadow-[var(--shadow-lg)] border-[var(--color-danger)]/30">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-danger)]/10 text-[var(--color-danger)]">
            <AlertTriangle className="h-8 w-8" />
          </div>

          <div className="space-y-2">
            <h1 className="text-xl font-bold text-[var(--color-text-primary)]">Something Went Wrong</h1>
            <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
              An unexpected issue occurred while loading this view. Your trip data is safe.
            </p>
          </div>

          <div className="pt-2 flex flex-col gap-2">
            <Button variant="primary" size="md" className="w-full" onClick={() => reset()}>
              <RefreshCw className="h-4 w-4" />
              Try Again
            </Button>
            <Button variant="ghost" size="md" className="w-full" asChild>
              <Link href={ROUTES.DASHBOARD}>
                <Compass className="h-4 w-4" />
                Return to Dashboard
              </Link>
            </Button>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
