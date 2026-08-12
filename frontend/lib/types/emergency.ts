export type EmergencyContactType = "personal" | "official";

export interface EmergencyContact {
  id: string;
  name: string;
  relation: string;
  phone: string;
  type: EmergencyContactType;
  isPrimary?: boolean;
}

export type FacilityType = "hospital" | "police" | "mechanic";

export interface NearbyFacility {
  id: string;
  name: string;
  type: FacilityType;
  address: string;
  phone: string;
  distance: string;
  openStatus: string;
  rating?: number;
  coordinates: { lat: number; lng: number };
}

export interface MedicalInsuranceInfo {
  provider: string;
  policyNumber: string;
  emergencyPhone: string;
}

export interface MedicalProfile {
  userName: string;
  bloodGroup: string;
  allergies: string[];
  medicalConditions: string[];
  insurance: MedicalInsuranceInfo;
  emergencyNotes: string;
  primaryDoctor?: string;
  organDonor: boolean;
}

export interface BreakdownOption {
  id: string;
  title: string;
  description: string;
  iconName: string;
  estimatedWait: string;
  hotline: string;
}
