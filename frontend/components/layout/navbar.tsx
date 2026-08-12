"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Compass } from "lucide-react";
import { Button, ThemeToggle } from "@/components/ui";
import { cn } from "@/lib/utils";
import { APP_NAME, NAV_LINKS, ROUTES } from "@/lib/constants";

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  /* Detect scroll to apply floating glass effect */
  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  /* Close mobile menu on route change */
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50",
          "transition-all duration-300 ease-in-out",
          scrolled
            ? "bg-[var(--color-surface)]/80 backdrop-blur-md border-b border-[var(--color-border)] shadow-[var(--shadow-sm)]"
            : "bg-transparent"
        )}
      >
        <nav
          className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
          aria-label="Main navigation"
        >
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <Link
              href={ROUTES.HOME}
              className="flex items-center gap-2.5 group"
              aria-label={`${APP_NAME} home`}
            >
              <span
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)]",
                  "bg-[var(--color-primary)] text-white shadow-[var(--shadow-sm)]",
                  "transition-transform duration-200 group-hover:scale-105"
                )}
              >
                <Compass className="h-5 w-5" strokeWidth={2} />
              </span>
              <span className="text-lg font-semibold tracking-tight text-[var(--color-text-primary)]">
                {APP_NAME}
              </span>
            </Link>

            {/* Desktop Nav Links */}
            <ul className="hidden md:flex items-center gap-1" role="list">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      "px-4 py-2 rounded-[var(--radius-md)] text-sm font-medium",
                      "transition-all duration-200",
                      pathname === link.href
                        ? "bg-[var(--color-muted)] text-[var(--color-text-primary)]"
                        : "text-[var(--color-text-secondary)] hover:bg-[var(--color-muted)] hover:text-[var(--color-text-primary)]"
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Desktop CTAs & Theme Toggle */}
            <div className="hidden md:flex items-center gap-2">
              <ThemeToggle />
              <Button variant="ghost" size="md" asChild>
                <Link href={ROUTES.AUTH.SIGN_IN}>Sign in</Link>
              </Button>
              <Button variant="primary" size="md" asChild>
                <Link href={ROUTES.AUTH.SIGN_UP}>Get started</Link>
              </Button>
            </div>

            {/* Mobile Actions */}
            <div className="flex items-center gap-2 md:hidden">
              <ThemeToggle />
              <button
                id="mobile-menu-toggle"
                className={cn(
                  "flex items-center justify-center h-9 w-9 rounded-[var(--radius-md)]",
                  "text-[var(--color-text-secondary)] hover:bg-[var(--color-muted)]",
                  "transition-colors duration-200"
                )}
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((o) => !o)}
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className={cn(
              "fixed top-16 left-0 right-0 z-40 md:hidden",
              "bg-[var(--color-surface)]/95 backdrop-blur-md border-b border-[var(--color-border)]",
              "shadow-[var(--shadow-md)] px-4 py-4"
            )}
          >
            <ul className="flex flex-col gap-1" role="list">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      "block px-4 py-2.5 rounded-[var(--radius-md)] text-sm font-medium",
                      "transition-colors duration-200",
                      pathname === link.href
                        ? "bg-[var(--color-muted)] text-[var(--color-text-primary)]"
                        : "text-[var(--color-text-secondary)] hover:bg-[var(--color-muted)] hover:text-[var(--color-text-primary)]"
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-col gap-2">
              <Button variant="soft" size="md" className="w-full" asChild>
                <Link href={ROUTES.AUTH.SIGN_IN}>Sign in</Link>
              </Button>
              <Button variant="primary" size="md" className="w-full" asChild>
                <Link href={ROUTES.AUTH.SIGN_UP}>Get started</Link>
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
