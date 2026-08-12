import * as React from "react";
import { cn } from "@/lib/utils";

/* ─── Card Root (24px Corner Radius Design System) ─────────────────────────── */
export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Enable hover elevation effect */
  hoverable?: boolean;
  /** Use glassmorphism surface with backdrop blur */
  glass?: boolean;
  /** Accent border color theme */
  accent?: "none" | "primary" | "nav" | "ai" | "score" | "weather" | "emergency" | "warning";
  /** Card visual variant */
  variant?: "default" | "glass" | "elevated" | "outlined" | "interactive";
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, hoverable = false, glass = false, accent = "none", variant = "default", ...props }, ref) => {
    const isGlass = glass || variant === "glass";
    const isElevated = variant === "elevated";
    const isOutlined = variant === "outlined";
    const isInteractive = hoverable || variant === "interactive";

    return (
      <div
        ref={ref}
        className={cn(
          // Base card with 24px radius
          "rounded-[24px] border border-[var(--color-border)]",
          "bg-[var(--color-surface)] shadow-[var(--shadow-card)]",
          "transition-all duration-220 ease-out",
          // Accent Border Highlights
          accent === "primary" && "border-[var(--color-primary)]/30",
          accent === "nav" && "border-[var(--color-nav-blue)]/30",
          accent === "ai" && "border-[var(--color-pastel-lavender)]/50",
          accent === "score" && "border-[var(--color-pastel-mint)]/50",
          accent === "weather" && "border-[var(--color-pastel-sky)]/50",
          accent === "emergency" && "border-[var(--color-danger)]/30",
          accent === "warning" && "border-[var(--color-warning)]/40",
          // Elevated
          isElevated && "shadow-[var(--shadow-md)] bg-[var(--color-surface-elevated)] border-transparent",
          // Outlined
          isOutlined && "shadow-none border-[var(--color-border)] bg-[var(--color-surface)]",
          // Interactive / Hoverable
          isInteractive && [
            "cursor-pointer",
            "hover:shadow-[var(--shadow-card-hover)]",
            "hover:-translate-y-1",
            "active:translate-y-0",
          ],
          // Glassmorphism with dark/light mode token support
          isGlass && [
            "bg-[var(--glass-bg)] backdrop-blur-xl",
            "border-[var(--glass-border)]",
          ],
          className
        )}
        {...props}
      />
    );
  }
);
Card.displayName = "Card";

/* ─── Card Header ───────────────────────────────────────────────────────────── */
const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex flex-col gap-1.5 p-6 sm:p-7", className)}
      {...props}
    />
  )
);
CardHeader.displayName = "CardHeader";

/* ─── Card Title ────────────────────────────────────────────────────────────── */
const CardTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn(
        "text-lg sm:text-xl font-bold leading-snug tracking-tight text-[var(--color-text-primary)]",
        className
      )}
      {...props}
    />
  )
);
CardTitle.displayName = "CardTitle";

/* ─── Card Description ──────────────────────────────────────────────────────── */
const CardDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    <p
      ref={ref}
      className={cn("text-xs sm:text-sm text-[var(--color-text-secondary)] leading-relaxed", className)}
      {...props}
    />
  )
);
CardDescription.displayName = "CardDescription";

/* ─── Card Content ──────────────────────────────────────────────────────────── */
const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("px-6 sm:px-7 pb-6 sm:pb-7", className)} {...props} />
  )
);
CardContent.displayName = "CardContent";

/* ─── Card Footer ───────────────────────────────────────────────────────────── */
const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "flex items-center px-6 sm:px-7 pb-6 sm:pb-7 pt-0 gap-3",
        className
      )}
      {...props}
    />
  )
);
CardFooter.displayName = "CardFooter";

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };
