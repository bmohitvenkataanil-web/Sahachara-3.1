"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Compass, Mail, Lock, ArrowRight, CheckCircle2 } from "lucide-react";
import { Button, Card, Input, Separator } from "@/components/ui";
import { APP_NAME, ROUTES } from "@/lib/constants";
import { useAuth } from "@/lib/context/auth-context";
import { toast } from "sonner";

export default function SignInPage() {
  const router = useRouter();
  const { signIn, signInWithGoogle } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please fill in both email and password.");
      return;
    }
    setLoading(true);
    try {
      await signIn(email, password);
      toast.success("Welcome back to Sahachaara!");
      router.push(ROUTES.DASHBOARD);
    } catch (err: any) {
      console.error(err);
      toast.error(err?.message || "Sign in failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--color-background)] relative overflow-hidden">
      {/* Soft background ambient gradient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(circle at 20% 20%, rgba(124,156,245,0.2) 0%, transparent 50%), " +
            "radial-gradient(circle at 80% 80%, rgba(184,168,255,0.2) 0%, transparent 50%)",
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
          <h1 className="text-xl font-semibold text-[var(--color-text-primary)]">Welcome Back</h1>
          <p className="text-xs text-[var(--color-text-secondary)] mt-1">
            Sign in to access your trip companion & itineraries.
          </p>
        </div>

        {/* Card Form Container */}
        <Card glass className="p-6 sm:p-8 shadow-[var(--shadow-lg)]">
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

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-[var(--color-text-secondary)]">
                  Password
                </label>
                <Link
                  href={ROUTES.AUTH.FORGOT_PASSWORD}
                  className="text-xs text-[var(--color-primary)] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <Input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                leftIcon={<Lock className="h-4 w-4" />}
                required
              />
            </div>

            <Button variant="primary" size="lg" className="w-full mt-2" loading={loading} type="submit">
              Sign In
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <Separator label="or continue with" className="my-6" />

          {/* Demo Social Login Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="soft"
              size="md"
              type="button"
              onClick={async () => {
                try {
                  await signInWithGoogle();
                  toast.success("Welcome to Sahachaara!");
                  router.push(ROUTES.DASHBOARD);
                } catch (err: any) {
                  console.error(err);
                  toast.error(err?.message || "Google sign in failed.");
                }
              }}
            >
              Google
            </Button>
            <Button
              variant="soft"
              size="md"
              type="button"
              onClick={() => {
                toast.success("Signed in with Apple (Demo)");
                router.push(ROUTES.DASHBOARD);
              }}
            >
              Apple
            </Button>
          </div>

          <p className="mt-6 text-center text-xs text-[var(--color-text-secondary)]">
            Don&apos;t have an account?{" "}
            <Link href={ROUTES.AUTH.SIGN_UP} className="font-semibold text-[var(--color-primary)] hover:underline">
              Sign up free
            </Link>
          </p>
        </Card>

      </motion.div>
    </div>
  );
}
