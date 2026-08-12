"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Compass, Mail, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Button, Card, Input } from "@/components/ui";
import { APP_NAME, ROUTES } from "@/lib/constants";
import { useAuth } from "@/lib/context/auth-context";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      await resetPassword(email);
      setSubmitted(true);
      toast.success("Password reset link sent to your email!");
    } catch (err: any) {
      console.error(err);
      toast.error(err?.message || "Failed to send reset email. Please try again.");
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--color-background)] relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          background: "radial-gradient(circle at 50% 50%, rgba(124,156,245,0.2) 0%, transparent 60%)",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="text-center mb-8">
          <Link href={ROUTES.HOME} className="inline-flex items-center gap-2 group mb-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-primary)] text-white shadow-md group-hover:scale-105 transition-transform">
              <Compass className="h-6 w-6" />
            </span>
            <span className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
              {APP_NAME}
            </span>
          </Link>
          <h1 className="text-xl font-semibold text-[var(--color-text-primary)]">Reset Your Password</h1>
          <p className="text-xs text-[var(--color-text-secondary)] mt-1">
            Enter your account email and we&apos;ll send you a password reset link.
          </p>
        </div>

        <Card glass className="p-6 sm:p-8 shadow-[var(--shadow-lg)]">
          {submitted ? (
            <div className="text-center space-y-4 py-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-success)]/20 text-emerald-600">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h2 className="text-base font-semibold text-[var(--color-text-primary)]">Check Your Email</h2>
              <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                We sent a password reset link to <strong className="text-[var(--color-text-primary)]">{email}</strong>.
              </p>
              <Button variant="soft" size="md" className="w-full" asChild>
                <Link href={ROUTES.AUTH.SIGN_IN}>
                  <ArrowLeft className="h-4 w-4" />
                  Back to Sign In
                </Link>
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1">
                  Email Address
                </label>
                <Input
                  type="email"
                  placeholder="alex@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  leftIcon={<Mail className="h-4 w-4" />}
                  required
                />
              </div>

              <Button variant="primary" size="lg" className="w-full mt-2" loading={loading} type="submit">
                Send Reset Link
              </Button>

              <div className="pt-2 text-center">
                <Link
                  href={ROUTES.AUTH.SIGN_IN}
                  className="inline-flex items-center gap-1.5 text-xs text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Sign In
                </Link>
              </div>
            </form>
          )}
        </Card>
      </motion.div>
    </div>
  );
}
