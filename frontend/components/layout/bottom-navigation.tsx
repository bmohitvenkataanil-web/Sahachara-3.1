"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Home, Compass, Sparkles, MapPin, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";

export function BottomNavigation() {
  const pathname = usePathname();

  const NAV_ITEMS = [
    { label: "Home", href: ROUTES.DASHBOARD, icon: Home },
    { label: "Navigate", href: ROUTES.NAVIGATION, icon: Compass, badge: "Map" },
    { label: "Assistant", href: ROUTES.COMPANION, icon: Sparkles, badge: "AI" },
    { label: "Journey", href: ROUTES.PLANNER, icon: MapPin },
    { label: "Profile", href: ROUTES.SETTINGS, icon: User },
  ];

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-md md:hidden">
      <nav className="flex items-center justify-around p-2 rounded-[var(--radius-bottom-sheet)] bg-[var(--glass-bg)] border border-[var(--glass-border)] backdrop-blur-xl shadow-[var(--shadow-lg)]">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== ROUTES.DASHBOARD && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex flex-col items-center justify-center py-1.5 px-3 rounded-[var(--radius-button)] text-xs font-semibold transition-all duration-200",
                isActive
                  ? "text-[var(--color-primary)] font-bold"
                  : "text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
              )}
            >
              <Icon className={cn("h-5 w-5 transition-transform", isActive && "scale-110 text-[var(--color-primary)]")} />
              <span className="text-[10px] mt-1 tracking-tight">{item.label}</span>

              {/* Active animated pill indicator */}
              {isActive && (
                <motion.div
                  layoutId="bottomNavIndicator"
                  className="absolute inset-0 rounded-[var(--radius-button)] bg-[var(--color-primary)]/12 -z-10"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
