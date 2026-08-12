import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  [
    "inline-flex items-center gap-1.5 rounded-full px-3 py-1",
    "text-xs font-semibold leading-none tracking-tight",
    "transition-all duration-200",
    "select-none shadow-2xs",
  ],
  {
    variants: {
      variant: {
        default: "bg-[var(--color-background-sec)] text-[var(--color-text-primary)] border border-[var(--color-border)]/50",
        primary: "bg-[var(--color-primary)]/15 text-[var(--color-primary)] font-bold",
        nav: "bg-[var(--color-nav-blue)]/20 text-[#3B66FF] dark:text-[var(--color-nav-blue)] font-bold",
        ai: "bg-[var(--color-pastel-lavender)]/25 text-[#6B46C1] dark:text-[var(--color-pastel-lavender)] font-bold",
        score: "bg-[var(--color-pastel-mint)]/25 text-[#0D9488] dark:text-[var(--color-pastel-mint)] font-bold",
        weather: "bg-[var(--color-pastel-sky)]/25 text-[#0284C7] dark:text-[var(--color-pastel-sky)] font-bold",
        emergency: "bg-[var(--color-danger)]/20 text-[var(--color-danger)] font-bold",
        hazard: "bg-[var(--color-warning)]/25 text-[#B45309] dark:text-[var(--color-warning)] font-bold",
        stop: "bg-[var(--color-pastel-peach)]/30 text-[#C2410C] dark:text-[var(--color-pastel-peach)] font-bold",
        secondary: "bg-[var(--color-pastel-lavender)]/20 text-[var(--color-pastel-lavender)] font-bold",
        accent: "bg-[var(--color-pastel-mint)]/20 text-[var(--color-pastel-mint)] font-bold",
        success: "bg-[var(--color-success)]/20 text-[var(--color-success)] font-bold",
        warning: "bg-[var(--color-warning)]/20 text-[#B45309] dark:text-[var(--color-warning)] font-bold",
        danger: "bg-[var(--color-danger)]/20 text-[var(--color-danger)] font-bold",
        outline: "border border-[var(--color-border)] text-[var(--color-text-secondary)] bg-transparent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  /** Optional dot indicator */
  dot?: boolean;
}

function Badge({ className, variant, dot = false, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props}>
      {dot && (
        <span
          className="inline-block h-1.5 w-1.5 rounded-full bg-current animate-pulse"
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}

export { Badge, badgeVariants };
