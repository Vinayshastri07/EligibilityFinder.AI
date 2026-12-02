import type { Scheme } from "@/lib/types";

export const DOCS = {
  aadhaar: "Aadhaar card",
  income: "Income certificate",
  caste: "Caste certificate (where applicable)",
  residence: "Residence / domicile certificate",
  bank: "Bank passbook (account in your own name)",
  land: "Land records (Record of Rights / Khata / Patta)",
  studentId: "Student ID or bonafide certificate",
  marks: "Previous year marksheet",
  disability: "Disability certificate / UDID card",
  photo: "Passport-size photograph",
  age: "Age proof (birth certificate / school certificate)",
  ration: "Ration card",
  minority: "Minority community declaration",
  fees: "Fee receipt / admission letter",
  businessReg: "Business registration (e.g., Udyam)",
  projectReport: "Project report / business plan",
  mobile: "Mobile number linked to Aadhaar",
} as const;

type Defaults =
  | "country"
  | "otherConditions"
  | "whoCannotApply"
  | "lastVerifiedAt"
  | "dataStatus"
  | "createdAt"
  | "updatedAt"
  | "keywords"
  | "beneficiaryCategories";

export type SchemeInput = Omit<Scheme, Defaults> & Partial<Pick<Scheme, Defaults>>;

/** Fills in defaults. Every demo record is marked as unverified by default. */
export function defineScheme(input: SchemeInput): Scheme {
  return {
    country: "India",
    otherConditions: [],
    whoCannotApply: [],
    keywords: [],
    beneficiaryCategories: [],
    lastVerifiedAt: null,
    dataStatus: "demo_unverified",
    createdAt: "2026-01-10T00:00:00.000Z",
    updatedAt: "2026-01-10T00:00:00.000Z",
    ...input,
  };
}
