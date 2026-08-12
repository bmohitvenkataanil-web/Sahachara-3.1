import {
  EmergencyContact,
  NearbyFacility,
  MedicalProfile,
  BreakdownOption,
} from "@/lib/types/emergency";

export const MOCK_EMERGENCY_CONTACTS: EmergencyContact[] = [
  {
    id: "contact-112",
    name: "National Emergency Helpline",
    relation: "Police / Ambulance / Fire",
    phone: "112",
    type: "official",
    isPrimary: true,
  },
  {
    id: "contact-tourist-police",
    name: "Tourist Police Emergency Desk",
    relation: "Multilingual Police Support",
    phone: "+81 3-3581-4321",
    type: "official",
  },
  {
    id: "contact-spouse",
    name: "Sarah Morgan",
    relation: "Spouse (Primary ICE Contact)",
    phone: "+1 555-019-2834",
    type: "personal",
    isPrimary: true,
  },
  {
    id: "contact-doctor",
    name: "Dr. Robert Hayes",
    relation: "Family Physician",
    phone: "+1 555-014-4920",
    type: "personal",
  },
];

export const MOCK_NEARBY_HOSPITALS: NearbyFacility[] = [
  {
    id: "hosp-1",
    name: "Kyoto University Hospital Emergency Center",
    type: "hospital",
    address: "54 Shogoin Kawahara-cho, Sakyo Ward, Kyoto",
    phone: "+81 75-751-3111",
    distance: "1.4 km",
    openStatus: "Open 24/7 ER",
    rating: 4.8,
    coordinates: { lat: 35.0186, lng: 135.7761 },
  },
  {
    id: "hosp-2",
    name: "Gion International Medical Clinic",
    type: "hospital",
    address: "294 Gionmachi Kitagawa, Higashiyama Ward, Kyoto",
    phone: "+81 75-531-0088",
    distance: "2.8 km",
    openStatus: "Open 24/7 ER & Pharmacy",
    rating: 4.7,
    coordinates: { lat: 35.0037, lng: 135.7772 },
  },
];

export const MOCK_NEARBY_POLICE: NearbyFacility[] = [
  {
    id: "pol-1",
    name: "Kyoto Central Police Station",
    type: "police",
    address: "Shinmachidori, Shimogyo Ward, Kyoto",
    phone: "+81 75-352-0110",
    distance: "0.9 km",
    openStatus: "Open 24/7 Patrol Base",
    rating: 4.9,
    coordinates: { lat: 34.9950, lng: 135.7570 },
  },
  {
    id: "pol-2",
    name: "Higashiyama Koban Safety Station",
    type: "police",
    address: "Higashiyama Ward Avenue, Kyoto",
    phone: "+81 75-541-0110",
    distance: "1.8 km",
    openStatus: "Open 24/7",
    rating: 4.6,
    coordinates: { lat: 35.0005, lng: 135.7720 },
  },
];

export const MOCK_NEARBY_MECHANICS: NearbyFacility[] = [
  {
    id: "mech-1",
    name: "FastTow 24/7 Roadside Rescue & EV Charge",
    type: "mechanic",
    address: "Minami-ku Highway Service Bay, Kyoto",
    phone: "+81 800-888-9900",
    distance: "2.1 km",
    openStatus: "24/7 Rapid Response (15m ETA)",
    rating: 4.9,
    coordinates: { lat: 34.9750, lng: 135.7500 },
  },
  {
    id: "mech-2",
    name: "Express Auto & Motorcycle Repair",
    type: "mechanic",
    address: "Kujo Street 12, Kyoto",
    phone: "+81 75-681-4455",
    distance: "3.5 km",
    openStatus: "Open 08:00 – 22:00",
    rating: 4.5,
    coordinates: { lat: 34.9780, lng: 135.7600 },
  },
];

export const MOCK_MEDICAL_PROFILE: MedicalProfile = {
  userName: "Alex Morgan",
  bloodGroup: "O+ Positive",
  allergies: ["Penicillin", "Peanuts"],
  medicalConditions: ["Mild Asthma"],
  insurance: {
    provider: "Global Travel Care International",
    policyNumber: "GTC-88942-X99",
    emergencyPhone: "+1 800-555-9911",
  },
  emergencyNotes: "Carries inhaler in outer jacket pocket. Organ donor registered.",
  primaryDoctor: "Dr. Robert Hayes (+1 555-014-4920)",
  organDonor: true,
};

export const MOCK_BREAKDOWN_OPTIONS: BreakdownOption[] = [
  {
    id: "b-flat-tire",
    title: "Flat Tire Service",
    description: "On-site tire replacement or puncture repair",
    iconName: "Disc",
    estimatedWait: "15-20 min",
    hotline: "1-800-TOW-911",
  },
  {
    id: "b-jump-start",
    title: "Battery Jump-Start / EV Charge",
    description: "Portable battery booster or emergency mobile charge",
    iconName: "Zap",
    estimatedWait: "10-15 min",
    hotline: "1-800-JUMP-EV",
  },
  {
    id: "b-towing",
    title: "Flatbed Towing Service",
    description: "Towing to nearest certified service center",
    iconName: "Truck",
    estimatedWait: "20-25 min",
    hotline: "1-800-[TOWING]",
  },
  {
    id: "b-engine",
    title: "Engine Overheat & Coolant",
    description: "Coolant refill & engine safety diagnostic",
    iconName: "Flame",
    estimatedWait: "15 min",
    hotline: "1-800-RESCUE-1",
  },
];
