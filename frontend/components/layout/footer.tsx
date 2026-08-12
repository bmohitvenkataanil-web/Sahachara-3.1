import React from "react";
import Link from "next/link";
import { Compass, Globe, Share2 } from "lucide-react";
import { Separator } from "@/components/ui";
import { cn } from "@/lib/utils";
import { APP_NAME, APP_TAGLINE, ROUTES } from "@/lib/constants";

const FOOTER_LINKS = {
  Product: [
    { label: "Features", href: "/#features" },
    { label: "How it Works", href: "/#how-it-works" },
    { label: "Pricing", href: "/pricing" },
  ],
  Company: [
    { label: "About", href: "/about" },
    { label: "Blog", href: "/blog" },
    { label: "Contact", href: "/contact" },
  ],
  Legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
  ],
} as const;

const SOCIAL_LINKS = [
  { label: "GitHub", href: "https://github.com", icon: Globe },
  { label: "Social", href: "https://twitter.com", icon: Share2 },
] as const;

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      className="bg-[var(--color-surface)] border-t border-[var(--color-border)]"
      aria-label="Site footer"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top section */}
        <div className="py-12 grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-5">
          {/* Brand column */}
          <div className="col-span-2 lg:col-span-2">
            <Link
              href={ROUTES.HOME}
              className="inline-flex items-center gap-2.5 group mb-4"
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
            <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed max-w-xs">
              {APP_TAGLINE}. Your trusted companion before, during, and after every journey.
            </p>
            <div className="mt-6 flex items-center gap-3">
              {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)]",
                    "bg-[var(--color-muted)] text-[var(--color-text-secondary)]",
                    "hover:bg-[var(--color-primary)] hover:text-white",
                    "transition-all duration-200"
                  )}
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(FOOTER_LINKS).map(([section, links]) => (
            <div key={section}>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[var(--color-text-secondary)] mb-4">
                {section}
              </h3>
              <ul className="flex flex-col gap-2.5" role="list">
                {links.map(({ label, href }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className={cn(
                        "text-sm text-[var(--color-text-secondary)]",
                        "hover:text-[var(--color-text-primary)]",
                        "transition-colors duration-200"
                      )}
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <Separator />

        {/* Bottom bar */}
        <div className="py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-[var(--color-text-secondary)]">
            © {currentYear} {APP_NAME}. All rights reserved.
          </p>
          <p className="text-xs text-[var(--color-text-secondary)]">
            Made with care for every traveller.
          </p>
        </div>
      </div>
    </footer>
  );
}
