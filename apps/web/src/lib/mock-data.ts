export type RankedDoctor = {
  name: string;
  specialty: string;
  tags: string;
  etaMin: number;
};

export const rankedDoctors: RankedDoctor[] = [
  {
    name: "Dr. R. Fernandes",
    specialty: "Cardiology",
    tags: "Speaks Hindi, Konkani · 4.8★",
    etaMin: 12,
  },
  {
    name: "Dr. A. Bhatt",
    specialty: "Cardiology",
    tags: "Speaks English, Gujarati · 4.6★",
    etaMin: 20,
  },
  {
    name: "Dr. S. Menon",
    specialty: "General + Cardiac interest",
    tags: "4.7★",
    etaMin: 8,
  },
];

export const patientHistory = {
  name: "Meera Iyer",
  phone: "+91 98•••• 4021",
  age: 34,
  allergies: ["Penicillin"],
  chronic: "Hypertension (2019–)",
  lastVisit: "General Physician, 6 mo ago",
  conditions: "Hypertension, controlled",
  medications: "Amlodipine 5mg OD",
  insurance: "Star Health — network active",
  language: "Hindi, Konkani",
};

export const weeklyTrend = [
  { week: "W1", accepted: 74, onTime: 79 },
  { week: "W2", accepted: 76, onTime: 77 },
  { week: "W3", accepted: 75, onTime: 83 },
  { week: "W4", accepted: 79, onTime: 80 },
  { week: "W5", accepted: 80, onTime: 85 },
  { week: "W6", accepted: 82, onTime: 84 },
  { week: "W7", accepted: 83, onTime: 88 },
  { week: "W8", accepted: 85, onTime: 89 },
];

export const funnel = [
  { label: "Contact started", value: 2140, pct: 100 },
  { label: "Patient identified", value: 2054, pct: 96 },
  { label: "Symptoms triaged", value: 1948, pct: 91 },
  { label: "Doctor selected", value: 1819, pct: 85 },
  { label: "Appointment confirmed", value: 1755, pct: 82 },
];

export const kpis = [
  {
    label: "Median time to confirmed appointment",
    value: "6.4",
    unit: "min",
    delta: "↓ 0.8 min vs last month",
    trend: "up" as const,
    spark: [20, 18, 22, 14, 16, 9, 10],
  },
  {
    label: "Interaction / allergy catch rate",
    value: "99.6",
    unit: "%",
    delta: "↑ 0.2pt vs last month",
    trend: "up" as const,
    spark: [12, 13, 10, 11, 8, 7, 6],
  },
  {
    label: "Patient satisfaction (CSAT)",
    value: "4.6",
    unit: "/5",
    delta: "↑ 0.1 vs last month",
    trend: "up" as const,
    spark: [18, 16, 17, 12, 13, 10, 9],
  },
  {
    label: "Doctor reassignment rate",
    value: "3.1",
    unit: "%",
    delta: "↑ 0.4pt vs last month",
    trend: "down" as const,
    spark: [10, 11, 9, 13, 12, 15, 16],
  },
];

type DeliveryFlag = "cold" | "controlled";

export const deliveryQueue: {
  id: string;
  patient: string;
  route: string;
  flags: DeliveryFlag[];
}[] = [
  {
    id: "AMZ-88213",
    patient: "Meera Iyer",
    route: "MedPlus Pharmacy → Bandra West",
    flags: ["cold"],
  },
  {
    id: "AMZ-88214",
    patient: "R. Krishnan",
    route: "Apollo Pharmacy → Andheri East",
    flags: ["controlled"],
  },
  {
    id: "AMZ-88215",
    patient: "S. Pillai",
    route: "MedPlus Pharmacy → Khar",
    flags: [],
  },
];
