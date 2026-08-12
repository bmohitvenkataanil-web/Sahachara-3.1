"use client";

import React from "react";
import { Menu, Search, Bell, Sparkles, Navigation } from "lucide-react";
import { Input, ThemeToggle, UserProfileDropdown, Button, Badge } from "@/components/ui";
import { cn } from "@/lib/utils";

export interface DashboardHeaderProps {
  onMobileMenuToggle: () => void;
  className?: string;
}

export function DashboardHeader({ onMobileMenuToggle, className }: DashboardHeaderProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[var(--color-border)] bg-[var(--glass-bg)] backdrop-blur-xl px-4 sm:px-6 transition-all duration-200",
        className
      )}
    >
      {/* Left section: Mobile menu trigger + Quick Search */}
      <div className="flex items-center gap-3 flex-1 max-w-lg">
        <button
          onClick={onMobileMenuToggle}
          className="md:hidden flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:bg-[var(--color-background-sec)] hover:text-[var(--color-text-primary)] transition-all shadow-2xs"
          aria-label="Open sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="relative w-full hidden sm:block">
          <Input
            placeholder="Search destination, highway alerts, or AI companion... (Ctrl+K)"
            leftIcon={<Search className="h-4 w-4 text-[var(--color-text-muted)]" />}
            className="h-10 text-xs rounded-full bg-[var(--color-background-sec)] border-[var(--color-border)]/60 focus:border-[var(--color-primary)] focus:bg-[var(--color-surface)] shadow-2xs"
          />
        </div>
      </div>

      {/* Right section: Live Status Chip + Notification Bell + Theme Toggle + User Profile */}
      <div className="flex items-center gap-2.5">
        <Badge variant="nav" dot className="hidden lg:flex px-3 py-1 text-[11px] shadow-2xs">
          <Navigation className="h-3 w-3 mr-1" />
          Active Road Intelligence
        </Badge>

        {/* Notification Bell */}
        <Button
          variant="ghost"
          size="icon"
          className="relative rounded-full text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-background-sec)] border border-transparent hover:border-[var(--color-border)] transition-all"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-[var(--color-primary)] ring-2 ring-[var(--color-surface)] animate-pulse" />
        </Button>

        {/* Theme Toggle */}
        <ThemeToggle />

        <div className="h-5 w-px bg-[var(--color-border)] mx-1" />

        {/* User Profile Dropdown */}
        <UserProfileDropdown />
      </div>
    </header>
  );
}
