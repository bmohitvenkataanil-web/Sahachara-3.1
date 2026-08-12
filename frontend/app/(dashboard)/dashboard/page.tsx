"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Compass,
  Plus,
  MapPin,
  Calendar,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Search,
  CloudSun,
  Radio,
  Navigation,
  Lightbulb,
  ShieldAlert,
  Wind,
  Eye,
  Thermometer,
} from "lucide-react";
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
  Modal,
  Input,
} from "@/components/ui";
import { ROUTES } from "@/lib/constants";
import { toast } from "sonner";

const QUICK_ACTIONS = [
  {
    label: "Live Navigation",
    href: ROUTES.NAVIGATION,
    icon: Navigation,
    badge: "GPS Active",
    badgeVariant: "nav" as const,
    accentBg: "bg-[var(--color-nav-blue)]/20 text-[#2563EB] dark:text-[var(--color-nav-blue)]",
    desc: "Turn-by-turn Indian road intelligence",
  },
  {
    label: "Journey Score",
    href: ROUTES.JOURNEY_SCORE,
    icon: ShieldCheck,
    badge: "94/100",
    badgeVariant: "score" as const,
    accentBg: "bg-[var(--color-pastel-mint)]/30 text-[#0D9488] dark:text-[var(--color-pastel-mint)]",
    desc: "Fatigue & route risk analyzer",
  },
  {
    label: "Smart Trip Planner",
    href: ROUTES.PLANNER,
    icon: Compass,
    badge: "AI Powered",
    badgeVariant: "stop" as const,
    accentBg: "bg-[var(--color-pastel-peach)]/35 text-[#C2410C] dark:text-[var(--color-pastel-peach)]",
    desc: "Itineraries, budget & checklists",
  },
  {
    label: "Emergency SOS",
    href: ROUTES.EMERGENCY,
    icon: Radio,
    badge: "24/7 SOS",
    badgeVariant: "emergency" as const,
    accentBg: "bg-[var(--color-danger)]/20 text-[var(--color-danger)]",
    desc: "Instant broadcast & breakdown support",
  },
];

const RECENT_TRIPS = [
  {
    id: "trip-1",
    destination: "Bengaluru → Mysuru Expressway",
    dates: "Today, 4:30 PM",
    status: "Active Route",
    statusVariant: "success" as const,
    companionStatus: "Weather clear, toll traffic normal",
    image: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "trip-2",
    destination: "Western Ghats & Coorg Corridor",
    dates: "Next Weekend",
    status: "Planned",
    statusVariant: "primary" as const,
    companionStatus: "Route Safety Score: 96/100",
    image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80",
  },
];

const AI_SUGGESTIONS = [
  {
    id: "s1",
    title: "Eco Corridor Recommended",
    desc: "Save 14% fuel on NH44 bypass with fewer speed bumps.",
    icon: Sparkles,
    color: "bg-[var(--color-pastel-lavender)]/30 text-[#7C3AED]",
  },
  {
    id: "s2",
    title: "Monsoon Hazard Advisory",
    desc: "Intermittent rain predicted near Shiradi Ghat in 3 hours.",
    icon: CloudSun,
    color: "bg-[var(--color-pastel-sky)]/30 text-[#0284C7]",
  },
];

export default function DashboardPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace(ROUTES.NAVIGATION);
  }, [router]);

  const [searchQuery, setSearchQuery] = useState("");
  const [newTripModalOpen, setNewTripModalOpen] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      toast.success(`Locating destination: ${searchQuery}`);
    }
  };

  return (
    <div className="space-y-10 max-w-7xl mx-auto pb-16">
      {/* 1. Welcoming Hero Banner with Large Destination Search */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[var(--color-surface)] via-[var(--color-background-sec)] to-[var(--color-surface)] p-8 sm:p-10 border border-[var(--color-border)] shadow-[var(--shadow-card)]"
      >
        {/* Soft background glow */}
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[var(--color-primary)]/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <Badge variant="nav" dot className="px-3.5 py-1 text-xs">
                Sahachaara Travel Companion Active
              </Badge>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[var(--color-text-primary)]">
                Good Afternoon, Explorer 👋
              </h1>
              <p className="text-sm sm:text-base text-[var(--color-text-secondary)] max-w-xl font-normal">
                Where are we travelling today? Maps, live weather intelligence, fatigue monitoring, and emergency support are ready.
              </p>
            </div>

            <Button
              variant="primary"
              size="lg"
              onClick={() => setNewTripModalOpen(true)}
              className="shadow-md gap-2 shrink-0 self-start md:self-auto"
            >
              <Plus className="h-4 w-4" />
              Plan New Trip
            </Button>
          </div>

          {/* Prominent Large Floating Destination Search Bar */}
          <form onSubmit={handleSearchSubmit} className="max-w-3xl w-full">
            <div className="relative flex items-center shadow-[var(--shadow-md)] rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] p-1.5 transition-all focus-within:border-[var(--color-primary)] focus-within:ring-2 focus-within:ring-[var(--color-primary)]/20">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] ml-1 shrink-0">
                <Search className="h-5 w-5" />
              </div>
              <input
                type="text"
                placeholder="Search any destination, highway, city, or emergency landmark in India..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent px-4 text-sm sm:text-base font-medium text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none"
              />
              <Button type="submit" variant="primary" size="md" className="rounded-full px-6 shrink-0 hidden sm:flex">
                Explore Route
              </Button>
            </div>
          </form>
        </div>
      </motion.div>

      {/* 2. Quick Actions Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-widest text-[var(--color-text-muted)]">
            Quick Actions
          </h2>
          <span className="text-xs font-semibold text-[var(--color-primary)]">4 Active Modules</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <motion.div key={action.label} whileHover={{ y: -3 }} transition={{ duration: 0.2 }}>
                <Card hoverable className="p-6 h-full flex flex-col justify-between space-y-4 group">
                  <Link href={action.href} className="block space-y-4">
                    <div className="flex items-center justify-between">
                      <div className={`h-12 w-12 rounded-full flex items-center justify-center ${action.accentBg} transition-transform group-hover:scale-110`}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <Badge variant={action.badgeVariant} className="text-[10px]">
                        {action.badge}
                      </Badge>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-[var(--color-text-primary)] group-hover:text-[var(--color-primary)] transition-colors">
                        {action.label}
                      </h3>
                      <p className="text-xs text-[var(--color-text-secondary)] mt-1 leading-relaxed">
                        {action.desc}
                      </p>
                    </div>
                  </Link>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 3. Main Dashboard Section: Recent Trips & Today's Weather / AI Suggestions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Recent Trips & Emergency Banner */}
        <div className="lg:col-span-2 space-y-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-[var(--color-text-primary)] tracking-tight">Recent & Upcoming Trips</h2>
                <p className="text-xs text-[var(--color-text-secondary)]">Saved itineraries & real-time travel corridors</p>
              </div>
              <Button variant="ghost" size="sm" asChild className="rounded-full">
                <Link href={ROUTES.PLANNER} className="gap-1 text-xs font-bold text-[var(--color-primary)]">
                  View All Trips
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {RECENT_TRIPS.map((trip) => (
                <Card key={trip.id} hoverable className="overflow-hidden group flex flex-col justify-between border-[var(--color-border)]">
                  <div>
                    <div className="h-40 w-full overflow-hidden relative bg-[var(--color-background-sec)]">
                      <img
                        src={trip.image}
                        alt={trip.destination}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 right-3">
                        <Badge variant={trip.statusVariant}>{trip.status}</Badge>
                      </div>
                    </div>

                    <CardHeader className="p-5 pb-2">
                      <CardTitle className="text-base font-bold group-hover:text-[var(--color-primary)] transition-colors">
                        {trip.destination}
                      </CardTitle>
                      <CardDescription className="flex items-center gap-1.5 text-xs">
                        <Calendar className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
                        {trip.dates}
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="px-5 pb-5">
                      <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-[var(--color-background-sec)] text-xs text-[var(--color-text-secondary)]">
                        <Sparkles className="h-4 w-4 text-[var(--color-primary)] shrink-0" />
                        <span className="truncate font-medium">{trip.companionStatus}</span>
                      </div>
                    </CardContent>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Emergency SOS Shortcut Banner */}
          <Card className="p-6 border-[var(--color-danger)]/30 bg-gradient-to-r from-[var(--color-danger)]/10 via-[var(--color-surface)] to-[var(--color-surface)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-full bg-[var(--color-danger)]/20 flex items-center justify-center text-[var(--color-danger)] shrink-0">
                <ShieldAlert className="h-7 w-7" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-bold text-[var(--color-text-primary)]">Emergency SOS & Roadside Sentinel</h4>
                <p className="text-xs text-[var(--color-text-secondary)]">Instant SOS dispatch, medical ID & 24/7 breakdown assistance</p>
              </div>
            </div>
            <Button variant="danger" size="md" asChild className="shrink-0 rounded-full px-6">
              <Link href={ROUTES.EMERGENCY}>Launch Emergency Hub</Link>
            </Button>
          </Card>
        </div>

        {/* Right 1 Col: Weather Intelligence & AI Suggestions */}
        <div className="space-y-8">
          {/* Weather Intelligence Card */}
          <Card glass accent="weather" className="p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-[var(--color-pastel-sky)]/30 flex items-center justify-center text-[#0284C7] dark:text-[var(--color-pastel-sky)]">
                  <CloudSun className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[var(--color-text-primary)]">Today's Weather</h3>
                  <p className="text-xs text-[var(--color-text-secondary)]">Bengaluru Highway Corridor</p>
                </div>
              </div>
              <span className="text-2xl font-black text-[var(--color-text-primary)]">27°C</span>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="p-3 rounded-2xl bg-[var(--color-background-sec)] text-center space-y-1">
                <Thermometer className="h-4 w-4 text-[var(--color-primary)] mx-auto" />
                <span className="block text-[10px] text-[var(--color-text-muted)]">Condition</span>
                <span className="block text-xs font-bold text-[var(--color-text-primary)] truncate">Clear Sky</span>
              </div>
              <div className="p-3 rounded-2xl bg-[var(--color-background-sec)] text-center space-y-1">
                <Eye className="h-4 w-4 text-[#0D9488] mx-auto" />
                <span className="block text-[10px] text-[var(--color-text-muted)]">Visibility</span>
                <span className="block text-xs font-bold text-[#0D9488]">10 km</span>
              </div>
              <div className="p-3 rounded-2xl bg-[var(--color-background-sec)] text-center space-y-1">
                <Wind className="h-4 w-4 text-[#0284C7] mx-auto" />
                <span className="block text-[10px] text-[var(--color-text-muted)]">Wind</span>
                <span className="block text-xs font-bold text-[var(--color-text-primary)] truncate">12 km/h</span>
              </div>
            </div>
          </Card>

          {/* AI Companion Suggestions */}
          <Card accent="ai" className="p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-[var(--color-pastel-lavender)]/30 flex items-center justify-center text-[#7C3AED]">
                  <Sparkles className="h-4 w-4" />
                </div>
                <h3 className="text-base font-bold text-[var(--color-text-primary)]">AI Travel Companion</h3>
              </div>
              <Badge variant="ai">Live Insights</Badge>
            </div>

            <div className="space-y-3">
              {AI_SUGGESTIONS.map((s) => (
                <div
                  key={s.id}
                  className="p-4 rounded-2xl bg-[var(--color-background-sec)] border border-[var(--color-border)]/60 space-y-1.5 transition-all hover:border-[var(--color-pastel-lavender)]/60"
                >
                  <p className="font-bold text-xs text-[var(--color-text-primary)] flex items-center gap-2">
                    <Lightbulb className="h-4 w-4 text-amber-500 shrink-0" />
                    {s.title}
                  </p>
                  <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed pl-6">
                    {s.desc}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Plan New Journey Modal */}
      <Modal
        isOpen={newTripModalOpen}
        onClose={() => setNewTripModalOpen(false)}
        title="Plan a New Journey"
        description="Sahachaara AI will assist you with route safety, packing, weather, and budget."
      >
        <div className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1.5">
              Destination City or Corridor
            </label>
            <Input placeholder="e.g. Mysuru, Coorg, Goa, Ladakh Expressway..." />
          </div>
          <div className="pt-4 flex justify-end gap-3">
            <Button variant="ghost" size="sm" onClick={() => setNewTripModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={() => setNewTripModalOpen(false)}>
              Start Planning
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
