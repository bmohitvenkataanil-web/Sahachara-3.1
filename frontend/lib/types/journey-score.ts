export type ScoreGrade = "Excellent" | "Good" | "Moderate" | "Caution";

export interface MetricFactor {
  id: string;
  name: string; // e.g. "Road Quality"
  score: number; // 0 - 100
  status: string; // e.g. "Smooth Asphalt"
  icon: string;
  description: string;
  recommendation?: string;
  statusVariant: "success" | "primary" | "warning" | "danger";
}

export interface ScoreTrendItem {
  timeLabel: string; // e.g. "10:00"
  score: number;
}

export interface DriverAlertnessState {
  score: number; // 95/100
  continuousDriveMinutes: number; // 45 min
  recommendedRestInMinutes: number; // 75 min
  fatigueLevel: "Optimal" | "Mild" | "Fatigued";
  lastRestStop: string;
}

export interface JourneyScoreData {
  overallScore: number; // 94
  grade: ScoreGrade;
  summary: string;
  factors: MetricFactor[];
  trendHistory: ScoreTrendItem[];
  driverAlertness?: DriverAlertnessState;
}
