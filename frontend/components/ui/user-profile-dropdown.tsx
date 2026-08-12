"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { User, Settings, LogOut, Compass, ChevronDown, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { ROUTES, APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

export interface UserProfileDropdownProps {
  userName?: string;
  userEmail?: string;
  avatarUrl?: string;
  className?: string;
}

export function UserProfileDropdown({
  userName = "Alex Morgan",
  userEmail = "alex.morgan@example.com",
  avatarUrl,
  className,
}: UserProfileDropdownProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const { theme, setTheme } = useTheme();
  const menuRef = React.useRef<HTMLDivElement>(null);

  // Close when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  return (
    <div ref={menuRef} className={cn("relative inline-block text-left", className)}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 p-1.5 rounded-full hover:bg-[var(--color-muted)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
        aria-expanded={isOpen}
        aria-label="User menu"
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={userName}
            className="h-8 w-8 rounded-full object-cover border border-[var(--color-border)]"
          />
        ) : (
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-primary)] text-xs font-semibold text-white shadow-xs">
            {initials}
          </div>
        )}
        <span className="hidden sm:inline-block text-sm font-medium text-[var(--color-text-primary)]">
          {userName}
        </span>
        <ChevronDown className={cn("h-4 w-4 text-[var(--color-text-secondary)] transition-transform duration-200", isOpen && "rotate-180")} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -4 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute right-0 mt-2 w-64 origin-top-right rounded-[var(--radius-lg)] bg-[var(--color-surface)] p-2 shadow-[var(--shadow-lg)] border border-[var(--color-border)] z-50"
          >
            {/* Header / Profile summary */}
            <div className="px-3 py-2.5 border-b border-[var(--color-border)] mb-1">
              <p className="text-sm font-semibold text-[var(--color-text-primary)] truncate">{userName}</p>
              <p className="text-xs text-[var(--color-text-secondary)] truncate">{userEmail}</p>
            </div>

            {/* Links */}
            <div className="py-1">
              <Link
                href={ROUTES.DASHBOARD}
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-sm rounded-[var(--radius-md)] text-[var(--color-text-primary)] hover:bg-[var(--color-muted)] transition-colors"
              >
                <Compass className="h-4 w-4 text-[var(--color-primary)]" />
                Dashboard
              </Link>
              <Link
                href={ROUTES.SETTINGS}
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-sm rounded-[var(--radius-md)] text-[var(--color-text-primary)] hover:bg-[var(--color-muted)] transition-colors"
              >
                <Settings className="h-4 w-4 text-[var(--color-text-secondary)]" />
                Settings
              </Link>
              <button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="w-full flex items-center justify-between px-3 py-2 text-sm rounded-[var(--radius-md)] text-[var(--color-text-primary)] hover:bg-[var(--color-muted)] transition-colors"
              >
                <span className="flex items-center gap-2.5">
                  {theme === "dark" ? (
                    <Sun className="h-4 w-4 text-amber-400" />
                  ) : (
                    <Moon className="h-4 w-4 text-indigo-400" />
                  )}
                  {theme === "dark" ? "Light Mode" : "Dark Mode"}
                </span>
              </button>
            </div>

            <div className="border-t border-[var(--color-border)] pt-1 mt-1">
              <Link
                href={ROUTES.AUTH.SIGN_IN}
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-sm rounded-[var(--radius-md)] text-[var(--color-danger)] hover:bg-[var(--color-danger)]/10 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
