import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2.5 whitespace-nowrap",
    "rounded-[var(--radius-button)] text-sm font-semibold tracking-tight",
    "transition-all duration-200 ease-out",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2",
    "disabled:pointer-events-none disabled:opacity-50",
    "select-none cursor-pointer",
  ],
  {
    variants: {
      variant: {
        /** Primary — Soft Blue gradient / solid (#6B8CFF) main CTA */
        primary: [
          "bg-[var(--color-primary)] text-white shadow-[var(--shadow-sm)]",
          "hover:bg-[#5A7BEE] hover:shadow-[var(--shadow-md)] hover:-translate-y-0.5",
          "active:translate-y-0 active:scale-[0.98]",
        ],
        /** Secondary — Outlined surface card style */
        secondary: [
          "border border-[var(--color-border)] text-[var(--color-text-primary)] bg-[var(--color-surface)] shadow-xs",
          "hover:bg-[var(--color-background-sec)] hover:border-[var(--color-primary)]/40 hover:-translate-y-0.5",
          "active:translate-y-0 active:scale-[0.98]",
        ],
        /** Ghost — Backgroundless text button */
        ghost: [
          "text-[var(--color-text-secondary)] bg-transparent",
          "hover:bg-[var(--color-background-sec)] hover:text-[var(--color-text-primary)]",
          "active:scale-[0.98]",
        ],
        /** Soft Muted Surface */
        soft: [
          "bg-[var(--color-background-sec)] text-[var(--color-text-primary)] border border-[var(--color-border)]/60",
          "hover:bg-[var(--color-border)]/40 hover:-translate-y-0.5",
          "active:translate-y-0 active:scale-[0.98]",
        ],
        /** Floating Action Button (FAB) */
        fab: [
          "bg-[var(--color-surface)] text-[var(--color-text-primary)] border border-[var(--color-border)] shadow-[var(--shadow-lg)] backdrop-blur-md",
          "hover:bg-[var(--color-primary)] hover:text-white hover:border-[var(--color-primary)] hover:scale-105",
          "active:scale-95",
        ],
        /** AI Assistant Pastel Lavender Accent */
        ai: [
          "bg-gradient-to-r from-[var(--color-pastel-lavender)] to-[#9B88FF] text-white shadow-[var(--shadow-sm)]",
          "hover:shadow-[var(--shadow-md)] hover:-translate-y-0.5",
          "active:translate-y-0 active:scale-[0.98]",
        ],
        /** Warning / Amber Accent */
        warning: [
          "bg-[var(--color-warning)] text-slate-900 shadow-[var(--shadow-sm)] font-bold",
          "hover:brightness-105 hover:-translate-y-0.5",
          "active:translate-y-0 active:scale-[0.98]",
        ],
        /** Danger / Emergency SOS Coral Accent */
        danger: [
          "bg-[var(--color-danger)] text-white shadow-[var(--shadow-sm)] font-bold",
          "hover:brightness-105 hover:shadow-[var(--shadow-md)] hover:-translate-y-0.5",
          "active:translate-y-0 active:scale-[0.98]",
        ],
        unstyled: "",
      },
      size: {
        sm: "h-9 px-4 text-xs min-h-[36px]",
        md: "h-11 px-5 text-sm min-h-[44px]",
        lg: "h-12 px-6 text-base min-h-[48px]",
        xl: "h-14 px-8 text-lg font-bold min-h-[56px]",
        icon: "h-11 w-11 p-0 rounded-[var(--radius-button)] shrink-0 min-h-[44px] min-w-[44px]",
        "icon-sm": "h-9 w-9 p-0 rounded-[var(--radius-button)] shrink-0 min-h-[36px] min-w-[36px]",
        map: "h-12 w-12 p-0 rounded-[var(--radius-map-control)] shadow-[var(--shadow-md)] shrink-0 min-h-[48px] min-w-[48px]",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading = false, children, disabled, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        disabled={disabled || loading}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      >
        {loading ? (
          <>
            <span
              className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
              aria-hidden="true"
            />
            <span className="sr-only">Loading…</span>
            {children}
          </>
        ) : (
          children
        )}
      </Comp>
    );
  }
);

Button.displayName = "Button";

export { Button, buttonVariants };
