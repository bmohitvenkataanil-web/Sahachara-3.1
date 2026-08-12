"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sidebar, DashboardHeader, BottomNavigation } from "@/components/layout";
import { AmbientAiAssistant } from "@/components/assistant/ambient-ai-assistant";
import { useAuth } from "@/lib/context/auth-context";
import { cn } from "@/lib/utils";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/auth/sign-in");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--color-background)]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[var(--color-primary)]"></div>
        <p className="mt-4 text-xs text-[var(--color-text-secondary)]">Verifying safety credentials...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[var(--color-background)] relative pb-20 md:pb-0">

      {/* Ambient Proactive AI Assistant */}
      <AmbientAiAssistant />

      {/* Sidebar Navigation */}
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      {/* Main Content Area */}
      <div
        className={cn(
          "flex flex-col min-h-screen transition-all duration-300 ease-in-out",
          collapsed ? "md:pl-16" : "md:pl-64"
        )}
      >
        {/* Sticky Header */}
        <DashboardHeader onMobileMenuToggle={() => setMobileOpen(true)} />

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Floating 5-Tab Bottom Navigation for Mobile & Tablet */}
      <BottomNavigation />
    </div>
  );
}
