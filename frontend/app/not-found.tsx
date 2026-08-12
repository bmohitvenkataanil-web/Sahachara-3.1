"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Compass, MapPinOff, ArrowLeft } from "lucide-react";
import { Button, Card } from "@/components/ui";
import { ROUTES } from "@/lib/constants";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--color-background)]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md text-center"
      >
        <Card glass className="p-8 space-y-6 shadow-[var(--shadow-lg)]">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
            <MapPinOff className="h-8 w-8" />
          </div>

          <div className="space-y-2">
            <h1 className="text-4xl font-extrabold text-[var(--color-text-primary)]">404</h1>
            <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">Journey Destination Not Found</h2>
            <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
              The page or route you are looking for has taken a detour or does not exist.
            </p>
          </div>

          <div className="pt-2 flex flex-col gap-2">
            <Button variant="primary" size="md" className="w-full" asChild>
              <Link href={ROUTES.DASHBOARD}>
                <Compass className="h-4 w-4" />
                Go to Dashboard
              </Link>
            </Button>
            <Button variant="ghost" size="md" className="w-full" asChild>
              <Link href={ROUTES.HOME}>
                <ArrowLeft className="h-4 w-4" />
                Back to Home Page
              </Link>
            </Button>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
