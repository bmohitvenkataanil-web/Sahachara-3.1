/** Application-wide constants */

export const APP_NAME = "Sahachaara" as const;
export const APP_TAGLINE = "Your AI Travel Companion" as const;
export const APP_DESCRIPTION =
  "An AI-powered travel companion that supports you before, during, and after every journey." as const;

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8001";

/** Named application routes */
export const ROUTES = {
  HOME: "/",
  AUTH: {
    SIGN_IN: "/auth/sign-in",
    SIGN_UP: "/auth/sign-up",
    FORGOT_PASSWORD: "/auth/forgot-password",
  },
  DASHBOARD: "/dashboard",
  NAVIGATION: "/navigation",
  PLANNER: "/planner",
  JOURNEY_SCORE: "/journey-score",
  EMERGENCY: "/emergency",
  TRIPS: {
    LIST: "/planner",
    NEW: "/planner",
    DETAIL: (id: string) => `/planner?id=${id}`,
  },
  COMPANION: "/companion",
  PROFILE: "/profile",
  SETTINGS: "/settings",
} as const;

/** Navigation links shown in the Navbar */
export const NAV_LINKS = [
  { label: "Features", href: "/#features" },
  { label: "Planner", href: "/planner" },
  { label: "Navigation", href: "/navigation" },
  { label: "Score Engine", href: "/journey-score" },
  { label: "Emergency SOS", href: "/emergency" },
] as const;
