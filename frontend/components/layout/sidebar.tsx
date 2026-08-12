"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Compass,
  LayoutDashboard,
  Navigation,
  ShieldCheck,
  Radio,
  MapPin,
  MessageSquare,
  Settings,
  User,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { APP_NAME, ROUTES } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/context/auth-context";
import { useRouter } from "next/navigation";
import { toast } from "sonner";


export interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

interface NavSection {
  title: string;
  items: {
    label: string;
    href: string;
    icon: React.ElementType;
    badge?: string;
    badgeVariant?: "nav" | "ai" | "score" | "emergency" | "warning" | "stop" | "primary" | "default";
    accentColor: string;
    iconBg: string;
  }[];
}

const NAV_GROUPS: NavSection[] = [
  {
    title: "Journey",
    items: [
      {
        label: "Live Navigation",
        href: ROUTES.NAVIGATION,
        icon: Navigation,
        badge: "Live",
        badgeVariant: "nav",
        accentColor: "text-[var(--color-nav-blue)]",
        iconBg: "bg-[var(--color-nav-blue)]/15 text-[var(--color-nav-blue)]",
      },
      {
        label: "Trip Planner",
        href: ROUTES.TRIPS.LIST,
        icon: MapPin,
        badge: "Smart",
        badgeVariant: "stop",
        accentColor: "text-[#E07A5F]",
        iconBg: "bg-[var(--color-pastel-peach)]/30 text-[#C2410C]",
      },
    ],
  },
  {
    title: "Intelligence & Safety",
    items: [
      {
        label: "Journey Score",
        href: ROUTES.JOURNEY_SCORE,
        icon: ShieldCheck,
        badge: "94",
        badgeVariant: "score",
        accentColor: "text-[#0D9488]",
        iconBg: "bg-[var(--color-pastel-mint)]/25 text-[#0D9488]",
      },
      {
        label: "AI Companion",
        href: ROUTES.COMPANION,
        icon: MessageSquare,
        badge: "AI",
        badgeVariant: "ai",
        accentColor: "text-[#7C3AED]",
        iconBg: "bg-[var(--color-pastel-lavender)]/30 text-[#7C3AED]",
      },
      {
        label: "Emergency SOS",
        href: ROUTES.EMERGENCY,
        icon: Radio,
        badge: "SOS",
        badgeVariant: "emergency",
        accentColor: "text-[var(--color-danger)]",
        iconBg: "bg-[var(--color-danger)]/15 text-[var(--color-danger)]",
      },
    ],
  },
  {
    title: "Account",
    items: [
      {
        label: "Profile",
        href: ROUTES.PROFILE,
        icon: User,
        accentColor: "text-[var(--color-text-secondary)]",
        iconBg: "bg-[var(--color-background-sec)] text-[var(--color-text-secondary)]",
      },
      {
        label: "Settings",
        href: ROUTES.SETTINGS,
        icon: Settings,
        accentColor: "text-[var(--color-text-secondary)]",
        iconBg: "bg-[var(--color-background-sec)] text-[var(--color-text-secondary)]",
      },
    ],
  },
];

export function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useAuth();

  const handleSignOut = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      await signOut();
      toast.success("Signed out successfully.");
      router.push(ROUTES.AUTH.SIGN_IN);
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to sign out. Please try again.");
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4 overflow-y-auto custom-scrollbar">
      {/* Brand Header */}
      <div>
        <div className="flex h-14 items-center justify-between px-2 mb-6 border-b border-[var(--color-border)]/60 pb-3">
          <Link href={ROUTES.NAVIGATION} className="flex items-center gap-3 group">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-nav-blue)] text-white shadow-sm group-hover:scale-105 transition-all">
              <Compass className="h-5 w-5" />
            </div>
            {!collapsed && (
              <div className="flex flex-col">
                <span className="text-base font-extrabold tracking-tight text-[var(--color-text-primary)] leading-tight">
                  {APP_NAME}
                </span>
                <span className="text-[10px] font-medium text-[var(--color-text-muted)] tracking-wide uppercase">
                  Mobility Intelligence
                </span>
              </div>
            )}
          </Link>

          {/* Desktop collapse toggle */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden md:flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-background-sec)] hover:text-[var(--color-text-primary)] transition-all shadow-2xs"
            title={collapsed ? "Expand navigation" : "Collapse navigation"}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* Grouped Nav Rail Sections */}
        <div className="space-y-6">
          {NAV_GROUPS.map((group) => (
            <div key={group.title} className="space-y-1.5">
              {!collapsed && (
                <div className="px-3 text-[10px] font-bold uppercase tracking-widest text-[var(--color-text-muted)] mb-2">
                  {group.title}
                </div>
              )}
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  pathname === item.href ||
                  (item.href !== ROUTES.DASHBOARD && pathname.startsWith(item.href));

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium transition-all duration-200 group relative",
                      isActive
                        ? "bg-[var(--color-surface)] shadow-[var(--shadow-sm)] border border-[var(--color-border)] text-[var(--color-text-primary)] font-semibold"
                        : "text-[var(--color-text-secondary)] hover:bg-[var(--color-background-sec)] hover:text-[var(--color-text-primary)]"
                    )}
                    title={collapsed ? item.label : undefined}
                  >
                    <div
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-all duration-200",
                        item.iconBg,
                        isActive && "scale-105 shadow-xs"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </div>

                    {!collapsed && <span className="truncate flex-1">{item.label}</span>}

                    {/* Badge */}
                    {!collapsed && item.badge && (
                      <Badge
                        variant={item.badgeVariant || "default"}
                        className="ml-auto text-[10px] px-2 py-0.5"
                      >
                        {item.badge === "AI" && <Sparkles className="h-2.5 w-2.5 mr-0.5 inline text-purple-500" />}
                        {item.badge}
                      </Badge>
                    )}

                    {/* Active Accent Indicator */}
                    {isActive && (
                      <motion.div
                        layoutId="activeNavTab"
                        className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[var(--color-primary)]"
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Footer Promo / Sign Out */}
      <div className="pt-6 border-t border-[var(--color-border)]/60 mt-6">
        {!collapsed && (
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[var(--color-pastel-lavender)]/15 to-[var(--color-pastel-sky)]/15 border border-[var(--color-pastel-lavender)]/30 mb-3">
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="h-4 w-4 text-[var(--color-primary)]" />
              <span className="text-xs font-bold text-[var(--color-text-primary)]">Ambient AI Companion</span>
            </div>
            <p className="text-[11px] text-[var(--color-text-secondary)] leading-relaxed">
              Real-time route intelligence & safe road alerts on standby.
            </p>
          </div>
        )}

        <button
          onClick={handleSignOut}
          className={cn(
            "flex w-full items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium text-[var(--color-danger)] hover:bg-[var(--color-danger)]/10 transition-colors text-left cursor-pointer border-0 bg-transparent"
          )}
          title={collapsed ? "Sign Out" : undefined}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--color-danger)]/10 text-[var(--color-danger)]">
            <LogOut className="h-4 w-4" />
          </div>
          {!collapsed && <span>Sign Out</span>}
        </button>

      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar Rail */}
      <aside
        className={cn(
          "hidden md:block fixed top-0 left-0 bottom-0 z-30 bg-[var(--color-surface)] border-r border-[var(--color-border)] transition-all duration-300 ease-in-out shadow-xs",
          collapsed ? "w-20" : "w-68"
        )}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs md:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="fixed top-0 left-0 bottom-0 z-50 w-72 bg-[var(--color-surface)] border-r border-[var(--color-border)] md:hidden shadow-[var(--shadow-lg)]"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
