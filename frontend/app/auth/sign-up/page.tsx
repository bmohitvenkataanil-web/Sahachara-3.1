"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Compass, Mail, Lock, User, ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { Button, Card, Input, Separator } from "@/components/ui";
import { APP_NAME, ROUTES } from "@/lib/constants";
import { useAuth } from "@/lib/context/auth-context";
import { toast } from "sonner";

export default function SignUpPage() {
  const router = useRouter();
  const { signUp } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      toast.error("Please complete all fields.");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    try {
      await signUp(email, password, name);
      toast.success("Account created! Welcome to Sahachaara.");
      router.push(ROUTES.DASHBOARD);
    } catch (err: any) {
      console.error(err);
      toast.error(err?.message || "Sign up failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--color-background)] relative overflow-hidden">
      {/* Background ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(circle at 80% 20%, rgba(124,156,245,0.2) 0%, transparent 50%), " +
            "radial-gradient(circle at 20% 80%, rgba(184,168,255,0.2) 0%, transparent 50%)",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Brand Header */}
        <div className="text-center mb-8">
          <Link href={ROUTES.HOME} className="inline-flex items-center gap-2 group mb-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-primary)] text-white shadow-md group-hover:scale-105 transition-transform">
              <Compass className="h-6 w-6" />
            </span>
            <span className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
              {APP_NAME}
            </span>
          </Link>
          <h1 className="text-xl font-semibold text-[var(--color-text-primary)]">Create Your Free Account</h1>
          <p className="text-xs text-[var(--color-text-secondary)] mt-1">
            Join thousands of travelers using Sahachaara as their journey companion.
          </p>
        </div>

        <Card glass className="p-6 sm:p-8 shadow-[var(--shadow-lg)]">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1">
                Full Name
              </label>
              <Input
                type="text"
                placeholder="Alex Morgan"
                value={name}
                onChange={(e) => setName(e.target.value)}
                leftIcon={<User className="h-4 w-4" />}
                required
              />
            </div>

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

            <div>
              <label className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1">
                Password
              </label>
              <Input
                type="password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                leftIcon={<Lock className="h-4 w-4" />}
                required
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input type="checkbox" id="terms" required className="h-4 w-4 accent-[var(--color-primary)] rounded" />
              <label htmlFor="terms" className="text-xs text-[var(--color-text-secondary)]">
                I agree to the Terms of Service & Privacy Policy
              </label>
            </div>

            <Button variant="primary" size="lg" className="w-full mt-2" loading={loading} type="submit">
              Get Started Free
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-[var(--color-text-secondary)]">
            Already have an account?{" "}
            <Link href={ROUTES.AUTH.SIGN_IN} className="font-semibold text-[var(--color-primary)] hover:underline">
              Sign in
            </Link>
          </p>
        </Card>
      </motion.div>
    </div>
  );
}
