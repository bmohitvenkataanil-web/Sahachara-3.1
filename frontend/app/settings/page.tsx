"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

import { useTheme } from "next-themes";
import { toast } from "sonner";
import { User, Sun, Moon, Laptop, Bell, Shield, Check, Compass } from "lucide-react";
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Input,
  Separator,
  Badge,
} from "@/components/ui";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/context/auth-context";

const SETTINGS_TABS = [
  { id: "profile", label: "Profile Details", icon: User },
  { id: "appearance", label: "Appearance & Theme", icon: Sun },
  { id: "notifications", label: "Notifications & Alerts", icon: Bell },
  { id: "security", label: "Security & Privacy", icon: Shield },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("appearance");
  const { theme, setTheme } = useTheme();
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/auth/sign-in");
    }
  }, [user, loading, router]);


  // Form state dynamically loaded from Firebase Auth
  const [name, setName] = useState(user?.displayName || "Explorer");
  const [email, setEmail] = useState(user?.email || "");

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



  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Settings updated successfully!");
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      <div className="space-y-2">
        <Badge variant="primary" dot className="px-3.5 py-1 text-xs">
          Sahachaara Preferences
        </Badge>
        <h1 className="text-3xl font-extrabold text-[var(--color-text-primary)] tracking-tight">
          System Settings
        </h1>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Manage your mobility profile, dark/light theme, emergency alerts, and account security.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Settings Tab Menu */}
        <div className="space-y-2">
          {SETTINGS_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all text-left cursor-pointer",
                  isActive
                    ? "bg-[var(--color-surface)] text-[var(--color-primary)] shadow-[var(--shadow-sm)] border border-[var(--color-border)]"
                    : "text-[var(--color-text-secondary)] hover:bg-[var(--color-background-sec)] hover:text-[var(--color-text-primary)]"
                )}
              >
                <div
                  className={cn(
                    "h-8 w-8 rounded-xl flex items-center justify-center transition-all",
                    isActive
                      ? "bg-[var(--color-primary)]/15 text-[var(--color-primary)]"
                      : "bg-[var(--color-background-sec)] text-[var(--color-text-muted)]"
                  )}
                >
                  <Icon className="h-4 w-4" />
                </div>
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="md:col-span-3 space-y-6">
          {/* Profile Tab */}
          {activeTab === "profile" && (
            <Card className="rounded-[24px]">
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
                <CardDescription>Personal details and travel companion parameters.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <form onSubmit={handleSave} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1.5">
                        Full Name
                      </label>
                      <Input value={name} onChange={(e) => setName(e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1.5">
                        Email Address
                      </label>
                      <Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1.5">
                      Preferred Travel Corridor Region
                    </label>
                    <Input defaultValue="India (National Highways & Expressways)" />
                  </div>
                  <div className="pt-4 flex justify-end">
                    <Button variant="primary" size="md" type="submit" className="rounded-full px-6">
                      Save Changes
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Appearance Tab */}
          {activeTab === "appearance" && (
            <Card className="rounded-[24px]">
              <CardHeader>
                <CardTitle>Appearance & Theme</CardTitle>
                <CardDescription>Choose between Light Mode and Night Drive Dark Mode.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="text-sm font-bold text-[var(--color-text-primary)] mb-4">
                    Visual Theme Engine
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Light theme selector */}
                    <button
                      onClick={() => setTheme("light")}
                      className={cn(
                        "flex flex-col items-center gap-3 p-5 rounded-[24px] border text-left transition-all cursor-pointer",
                        theme === "light"
                          ? "border-[var(--color-primary)] bg-[var(--color-primary)]/10 ring-2 ring-[var(--color-primary)]/30 shadow-[var(--shadow-sm)]"
                          : "border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-background-sec)]"
                      )}
                    >
                      <div className="h-12 w-12 rounded-full bg-[var(--color-pastel-yellow)]/40 text-amber-600 flex items-center justify-center">
                        <Sun className="h-6 w-6" />
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-bold text-[var(--color-text-primary)]">Light Mode</p>
                        <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">Neutral canvas & soft pastels</p>
                      </div>
                      {theme === "light" && <Check className="h-5 w-5 text-[var(--color-primary)] mt-1" />}
                    </button>

                    {/* Dark theme selector */}
                    <button
                      onClick={() => setTheme("dark")}
                      className={cn(
                        "flex flex-col items-center gap-3 p-5 rounded-[24px] border text-left transition-all cursor-pointer",
                        theme === "dark"
                          ? "border-[var(--color-primary)] bg-[var(--color-primary)]/10 ring-2 ring-[var(--color-primary)]/30 shadow-[var(--shadow-sm)]"
                          : "border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-background-sec)]"
                      )}
                    >
                      <div className="h-12 w-12 rounded-full bg-[var(--color-pastel-sky)]/30 text-[var(--color-primary)] flex items-center justify-center">
                        <Moon className="h-6 w-6" />
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-bold text-[var(--color-text-primary)]">Night Drive</p>
                        <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">Calm dark slate theme</p>
                      </div>
                      {theme === "dark" && <Check className="h-5 w-5 text-[var(--color-primary)] mt-1" />}
                    </button>

                    {/* System theme selector */}
                    <button
                      onClick={() => setTheme("system")}
                      className={cn(
                        "flex flex-col items-center gap-3 p-5 rounded-[24px] border text-left transition-all cursor-pointer",
                        theme === "system"
                          ? "border-[var(--color-primary)] bg-[var(--color-primary)]/10 ring-2 ring-[var(--color-primary)]/30 shadow-[var(--shadow-sm)]"
                          : "border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-background-sec)]"
                      )}
                    >
                      <div className="h-12 w-12 rounded-full bg-[var(--color-background-sec)] text-[var(--color-text-secondary)] flex items-center justify-center">
                        <Laptop className="h-6 w-6" />
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-bold text-[var(--color-text-primary)]">System Auto</p>
                        <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">Match device OS mode</p>
                      </div>
                      {theme === "system" && <Check className="h-5 w-5 text-[var(--color-primary)] mt-1" />}
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Notifications Tab */}
          {activeTab === "notifications" && (
            <Card className="rounded-[24px]">
              <CardHeader>
                <CardTitle>Notification Preferences</CardTitle>
                <CardDescription>Choose how Sahachaara alerts you during your journey.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-bold text-[var(--color-text-primary)]">Weather & Road Safety Alerts</p>
                    <p className="text-xs text-[var(--color-text-secondary)]">Proactive alerts before and during trips</p>
                  </div>
                  <input type="checkbox" defaultChecked className="h-5 w-5 accent-[var(--color-primary)] rounded cursor-pointer" />
                </div>
                <Separator />
                <div className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-bold text-[var(--color-text-primary)]">Emergency Sentinel Status</p>
                    <p className="text-xs text-[var(--color-text-secondary)]">Automated SOS broadcasts and contact alerts</p>
                  </div>
                  <input type="checkbox" defaultChecked className="h-5 w-5 accent-[var(--color-primary)] rounded cursor-pointer" />
                </div>
                <div className="pt-4 flex justify-end">
                  <Button variant="primary" size="md" onClick={handleSave} className="rounded-full px-6">
                    Save Preferences
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Security Tab */}
          {activeTab === "security" && (
            <Card className="rounded-[24px]">
              <CardHeader>
                <CardTitle>Security & Privacy</CardTitle>
                <CardDescription>Manage password and account privacy options.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1.5">
                    Current Password
                  </label>
                  <Input type="password" placeholder="••••••••" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1.5">
                      New Password
                    </label>
                    <Input type="password" placeholder="••••••••" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[var(--color-text-secondary)] mb-1.5">
                      Confirm New Password
                    </label>
                    <Input type="password" placeholder="••••••••" />
                  </div>
                </div>
                <div className="pt-4 flex justify-end">
                  <Button variant="primary" size="md" onClick={handleSave} className="rounded-full px-6">
                    Update Password
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
