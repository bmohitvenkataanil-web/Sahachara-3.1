"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Compass,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Calendar,
  HeartHandshake,
  Clock,
  Navigation,
  CloudSun,
  ShieldAlert,
} from "lucide-react";
import { Button, Card, Badge } from "@/components/ui";
import { Navbar, Footer } from "@/components/layout";
import { APP_NAME, ROUTES } from "@/lib/constants";

const MISSION_STAGES = [
  {
    stage: "BEFORE THE TRIP",
    title: "Intelligent Trip Preparation",
    description: "Curated packing lists, route safety scores, fatigue forecasts, and weather intelligence tailored for Indian highway corridors.",
    icon: Calendar,
    color: "bg-[var(--color-primary)]/15 text-[var(--color-primary)]",
  },
  {
    stage: "DURING THE TRIP",
    title: "Proactive Road Sentinel",
    description: "Real-time turn-by-turn guidance, monsoon hazard alerts, rest stop recommendations, and one-tap emergency SOS broadcast.",
    icon: Compass,
    color: "bg-[var(--color-pastel-lavender)]/25 text-[#7C3AED]",
  },
  {
    stage: "AFTER THE TRIP",
    title: "Memories & Driver Insights",
    description: "Automated journey timeline creation, fuel & toll expense breakdown, personal travel logs, and driver fatigue history.",
    icon: HeartHandshake,
    color: "bg-[var(--color-pastel-mint)]/25 text-[#0D9488]",
  },
];

const FEATURES = [
  {
    title: "Real-Time Safety & Peace of Mind",
    description: "Continuous telemetry tracking road surface, weather risk, and traffic flow.",
    icon: ShieldCheck,
    badge: "Protection",
    badgeVariant: "score" as const,
  },
  {
    title: "Ambient AI Travel Companion",
    description: "Subtle guidance suggesting rest stops, eco routes, and weather advisories.",
    icon: Sparkles,
    badge: "AI Native",
    badgeVariant: "ai" as const,
  },
  {
    title: "Indian Road Intelligence",
    description: "Built specifically for Indian expressways, speed bumps, and corridor conditions.",
    icon: Navigation,
    badge: "Nav-First",
    badgeVariant: "nav" as const,
  },
  {
    title: "24/7 Emergency Sentinel",
    description: "One-tap emergency SOS, local ER directory, and roadside mechanic dispatch.",
    icon: ShieldAlert,
    badge: "Reliable",
    badgeVariant: "emergency" as const,
  },
];

const HOW_IT_WORKS = [
  { step: "01", title: "Select Destination", desc: "Enter your destination or highway corridor. Sahachaara crafts your route safety profile." },
  { step: "02", title: "Review AI Strategies", desc: "Choose between Fastest, Safest, Scenic, or Eco-Friendly route profiles." },
  { step: "03", title: "Travel with Calm", desc: "Enjoy floating navigation with active weather alerts and driver fatigue monitoring." },
];

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 overflow-x-hidden bg-[var(--color-background)]">
        {/* ─── HERO SECTION ────────────────────────────────────────────── */}
        <section className="relative flex min-h-[85vh] items-center justify-center pt-28 pb-16 px-4 sm:px-6 lg:px-8">
          {/* Ambient soft glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{
              background:
                "radial-gradient(ellipse 70% 50% at 50% 10%, rgba(107,140,255,0.18) 0%, transparent 70%), " +
                "radial-gradient(ellipse 50% 40% at 80% 80%, rgba(184,168,255,0.15) 0%, transparent 60%)",
            }}
          />

          <div className="relative z-10 mx-auto max-w-4xl text-center space-y-8">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4 }}
              className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-nav-blue)] text-white shadow-[var(--shadow-lg)]"
            >
              <Compass className="h-10 w-10" strokeWidth={1.75} />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="flex justify-center"
            >
              <Badge variant="nav" dot className="px-4 py-1.5 text-xs shadow-2xs">
                AI Navigation & Journey Intelligence Platform
              </Badge>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="space-y-4"
            >
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-[var(--color-text-primary)] leading-[1.1]">
                Not just navigation. <br />
                <span className="text-[var(--color-primary)]">Your companion</span> throughout every journey.
              </h1>
              <p className="text-base sm:text-xl text-[var(--color-text-secondary)] leading-relaxed max-w-2xl mx-auto font-normal">
                Sahachaara combines intelligent navigation, AI assistance, weather intelligence, emergency support, and driver wellbeing into one calm experience.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
            >
              <Button size="xl" variant="primary" asChild className="w-full sm:w-auto shadow-md rounded-full px-8 gap-2">
                <Link href={ROUTES.NAVIGATION}>
                  Launch Live Map
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
              <Button size="xl" variant="secondary" asChild className="w-full sm:w-auto rounded-full px-8">
                <Link href={ROUTES.NAVIGATION}>Launch Live Map</Link>
              </Button>
            </motion.div>
          </div>
        </section>

        {/* ─── MISSION / 3 STAGES SECTION ─────────────────────────────── */}
        <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-[var(--color-border)]/60">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-widest text-[var(--color-primary)]">
              Full Lifecycle Companion
            </h2>
            <p className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--color-text-primary)]">
              Support Before, During, and After Every Drive
            </p>
            <p className="text-sm sm:text-base text-[var(--color-text-secondary)]">
              Most navigation apps vanish once you arrive. Sahachaara stays by your side throughout.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {MISSION_STAGES.map((stage, idx) => {
              const Icon = stage.icon;
              return (
                <motion.div
                  key={stage.stage}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.15, duration: 0.4 }}
                >
                  <Card hoverable className="h-full p-8 flex flex-col justify-between space-y-6 rounded-[24px]">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold tracking-wider uppercase text-[var(--color-text-secondary)] bg-[var(--color-background-sec)] px-3 py-1 rounded-full border border-[var(--color-border)]/60">
                          {stage.stage}
                        </span>
                        <div className={`h-12 w-12 rounded-full flex items-center justify-center ${stage.color}`}>
                          <Icon className="h-6 w-6" />
                        </div>
                      </div>
                      <h3 className="text-xl font-bold text-[var(--color-text-primary)] tracking-tight">
                        {stage.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[var(--color-text-secondary)] leading-relaxed">
                        {stage.description}
                      </p>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* ─── FEATURE HIGHLIGHTS GRID ─────────────────────────────────── */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-[var(--color-surface)] rounded-[24px] my-12 border border-[var(--color-border)] shadow-[var(--shadow-card)]">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-widest text-[var(--color-primary)]">
              Designed for Confidence
            </h2>
            <p className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--color-text-primary)]">
              Built Specifically for Indian Roads
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title} hoverable className="p-6 space-y-4 rounded-[24px]">
                  <div className="flex items-center justify-between">
                    <div className="h-12 w-12 rounded-full bg-[var(--color-primary)]/15 text-[var(--color-primary)] flex items-center justify-center">
                      <Icon className="h-6 w-6" />
                    </div>
                    <Badge variant={feature.badgeVariant} className="text-[10px]">
                      {feature.badge}
                    </Badge>
                  </div>
                  <h3 className="text-base font-bold text-[var(--color-text-primary)]">
                    {feature.title}
                  </h3>
                  <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                    {feature.description}
                  </p>
                </Card>
              );
            })}
          </div>
        </section>

        {/* ─── HOW IT WORKS ───────────────────────────────────────────── */}
        <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-widest text-[var(--color-primary)]">
              Simple & Calm
            </h2>
            <p className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--color-text-primary)]">
              How Sahachaara Works
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {HOW_IT_WORKS.map((item) => (
              <Card key={item.step} hoverable className="space-y-4 p-7 rounded-[24px]">
                <span className="text-3xl font-black text-[var(--color-primary)]">
                  {item.step}
                </span>
                <h3 className="text-lg font-bold text-[var(--color-text-primary)]">{item.title}</h3>
                <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">{item.desc}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* ─── FINAL CTA BANNER ───────────────────────────────────────── */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center">
          <Card glass accent="primary" className="p-10 sm:p-14 space-y-6 shadow-[var(--shadow-lg)] rounded-[28px]">
            <Badge variant="nav" dot className="mx-auto px-4 py-1">
              Ready for your next journey?
            </Badge>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-[var(--color-text-primary)] tracking-tight">
              Experience Sahachaara Today
            </h2>
            <p className="text-base sm:text-lg text-[var(--color-text-secondary)] max-w-xl mx-auto">
              Transform how you explore Indian roads with a companion that keeps you confident from departure to return.
            </p>
            <div className="pt-2 flex justify-center gap-4">
              <Button size="lg" variant="primary" asChild className="rounded-full px-8">
                <Link href={ROUTES.NAVIGATION}>
                  Launch Live Map
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </Card>
        </section>
      </main>
      <Footer />
    </>
  );
}
