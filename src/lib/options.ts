import type { FilterTag, Role, SchemeLevel, BenefitType } from "./types";

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
];

export interface IncomeBracket {
  id: string;
  label: string;
  min: number; // exclusive lower bound (income is above this)
  max: number; // inclusive upper bound
}

export const INCOME_BRACKETS: IncomeBracket[] = [
  { id: "lt1", label: "Up to ₹1 lakh", min: 0, max: 100000 },
  { id: "1to2.5", label: "₹1 lakh – ₹2.5 lakh", min: 100000, max: 250000 },
  { id: "2.5to5", label: "₹2.5 lakh – ₹5 lakh", min: 250000, max: 500000 },
  { id: "5to8", label: "₹5 lakh – ₹8 lakh", min: 500000, max: 800000 },
  { id: "8to12", label: "₹8 lakh – ₹12 lakh", min: 800000, max: 1200000 },
  { id: "gt12", label: "More than ₹12 lakh", min: 1200000, max: Number.POSITIVE_INFINITY },
];

export const TURNOVER_BRACKETS: IncomeBracket[] = [
  { id: "t1", label: "Up to ₹5 lakh", min: 0, max: 500000 },
  { id: "t2", label: "₹5 lakh – ₹20 lakh", min: 500000, max: 2000000 },
  { id: "t3", label: "₹20 lakh – ₹1 crore", min: 2000000, max: 10000000 },
  { id: "t4", label: "₹1 crore – ₹5 crore", min: 10000000, max: 50000000 },
  { id: "t5", label: "More than ₹5 crore", min: 50000000, max: Number.POSITIVE_INFINITY },
];

export const ROLE_LABELS: Record<Role, string> = {
  student: "Student",
  farmer: "Farmer",
  business: "Business owner",
  worker: "Worker / labourer",
  unemployed: "Unemployed / job seeker",
  homemaker: "Homemaker",
  retired: "Retired / senior citizen",
  general: "General citizen",
};

export const EDUCATION_ORDER = [
  "none",
  "primary",
  "secondary",
  "higher_secondary",
  "diploma",
  "graduate",
  "postgraduate",
] as const;

export const EDUCATION_LABELS: Record<string, string> = {
  none: "No formal schooling",
  primary: "Up to Class 8",
  secondary: "Class 10",
  higher_secondary: "Class 12",
  diploma: "Diploma / ITI",
  graduate: "Graduate",
  postgraduate: "Postgraduate or above",
};

export const STUDENT_LEVEL_LABELS: Record<string, string> = {
  school_1_8: "School (Class 1–8)",
  school_9_10: "School (Class 9–10)",
  school_11_12: "School (Class 11–12)",
  diploma_iti: "Diploma / ITI",
  undergraduate: "Undergraduate (college)",
  postgraduate: "Postgraduate",
  doctorate: "PhD / research",
};

export const SOCIAL_CATEGORY_LABELS: Record<string, string> = {
  general: "General",
  obc: "OBC",
  sc: "SC",
  st: "ST",
  ews: "EWS",
};

export const LAND_LABELS: Record<string, string> = {
  owner: "Landowner",
  tenant: "Tenant / sharecropper",
  landless: "No land (agricultural labourer)",
};

export const HOUSING_LABELS: Record<string, string> = {
  own_pucca: "Owns a pucca house",
  kutcha: "Lives in a kutcha / temporary house",
  no_house: "Does not own a house",
};

export const FILTER_TAGS: { id: FilterTag; label: string }[] = [
  { id: "scholarship", label: "Scholarships" },
  { id: "agriculture", label: "Agriculture" },
  { id: "financial", label: "Financial assistance" },
  { id: "education", label: "Education" },
  { id: "housing", label: "Housing" },
  { id: "healthcare", label: "Healthcare" },
  { id: "business", label: "Business" },
  { id: "employment", label: "Employment" },
  { id: "women", label: "Women" },
  { id: "senior", label: "Senior citizens" },
  { id: "disability", label: "Disability benefits" },
];

export const LEVEL_LABELS: Record<SchemeLevel, string> = {
  central: "Central government",
  state: "State government",
  ngo: "NGO",
  private: "Private organisation",
};

export const BENEFIT_TYPE_LABELS: Record<BenefitType, string> = {
  scholarship: "Scholarship",
  subsidy: "Subsidy",
  loan: "Loan",
  pension: "Pension",
  grant: "Grant",
  insurance: "Insurance",
  cash_transfer: "Cash transfer",
  healthcare: "Healthcare cover",
  housing: "Housing assistance",
  training: "Skill training",
  employment: "Employment",
  in_kind: "In-kind benefit",
};

export const INTEREST_OPTIONS = [
  { value: "scholarship", label: "Scholarships" },
  { value: "loan", label: "Loans" },
  { value: "subsidy", label: "Subsidies & grants" },
  { value: "pension", label: "Pension" },
  { value: "insurance", label: "Insurance & health cover" },
  { value: "housing", label: "Housing" },
  { value: "training", label: "Training & jobs" },
];

export const INTEREST_BY_BENEFIT: Record<BenefitType, string> = {
  scholarship: "scholarship",
  loan: "loan",
  subsidy: "subsidy",
  grant: "subsidy",
  cash_transfer: "subsidy",
  in_kind: "subsidy",
  pension: "pension",
  insurance: "insurance",
  healthcare: "insurance",
  housing: "housing",
  training: "training",
  employment: "training",
};
