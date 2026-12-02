// Core domain types for EligibilityFinder.AI.
// These mirror the planned Supabase/Postgres schema so the local demo data can be
// swapped for a database later without touching the matching engine.

export type Role =
  | "student"
  | "farmer"
  | "business"
  | "worker"
  | "unemployed"
  | "homemaker"
  | "retired"
  | "general";

export type Gender = "female" | "male" | "other";
export type SocialCategory = "general" | "obc" | "sc" | "st" | "ews";
export type StudentLevel =
  | "school_1_8"
  | "school_9_10"
  | "school_11_12"
  | "diploma_iti"
  | "undergraduate"
  | "postgraduate"
  | "doctorate";
export type EducationLevel =
  | "none"
  | "primary"
  | "secondary"
  | "higher_secondary"
  | "diploma"
  | "graduate"
  | "postgraduate";
export type MaritalStatus = "single" | "married" | "widowed" | "divorced";
export type Housing = "own_pucca" | "kutcha" | "no_house";
export type Area = "rural" | "urban";
export type YesNo = "yes" | "no";
export type Institution = "government" | "aided" | "private";
export type LandOwnership = "owner" | "tenant" | "landless";
export type WorkerType = "unorganised" | "construction" | "organised" | "gig";

export interface UserProfile {
  name?: string;
  roles: Role[];
  age?: number;
  state?: string;
  district?: string;
  area?: Area;
  gender?: Gender;
  incomeBracket?: string;
  socialCategory?: SocialCategory;
  minority?: YesNo;
  disability?: YesNo;
  disabilityPercent?: number;
  maritalStatus?: MaritalStatus;
  education?: EducationLevel;
  bankAccount?: YesNo;
  housing?: Housing;
  interests?: string[];
  student?: {
    level?: StudentLevel;
    institution?: Institution;
    percentage?: number;
    seekingScholarship?: YesNo;
  };
  farmer?: {
    landOwnership?: LandOwnership;
    landAcres?: number;
    farmingType?: string;
    registered?: YesNo;
  };
  business?: {
    type?: string;
    registered?: YesNo;
    ageYears?: number;
    employees?: number;
    turnover?: string;
    needs?: string[];
  };
  worker?: { type?: WorkerType };
  completedAt?: string;
}

export type SchemeLevel = "central" | "state" | "ngo" | "private";
export type BenefitType =
  | "scholarship"
  | "subsidy"
  | "loan"
  | "pension"
  | "grant"
  | "insurance"
  | "cash_transfer"
  | "healthcare"
  | "housing"
  | "training"
  | "employment"
  | "in_kind";
export type ApplicationStatus = "open" | "closed" | "upcoming" | "rolling" | "unknown";
export type FilterTag =
  | "scholarship"
  | "agriculture"
  | "financial"
  | "education"
  | "housing"
  | "healthcare"
  | "business"
  | "employment"
  | "women"
  | "senior"
  | "disability";
export type DataStatus = "demo_unverified" | "fictional_demo" | "verified";

export interface Scheme {
  id: string;
  slug: string;
  name: string;
  description: string;
  department: string;
  organisation: string;
  level: SchemeLevel;
  category: string;
  subcategory?: string;
  tags: FilterTag[];
  country: string;
  state?: string;
  district?: string;
  beneficiaryCategories: string[];
  keywords: string[];

  // Structured eligibility rules (evaluated by the rule engine)
  ageMin?: number;
  ageMax?: number;
  incomeLimit?: number; // annual family income, INR
  genders?: Gender[];
  occupations?: Role[]; // any-of
  educationMin?: EducationLevel;
  area?: Area;
  socialCategories?: SocialCategory[]; // any-of
  minorityRequired?: boolean;
  disability?: { minPercent?: number };
  maritalStatuses?: MaritalStatus[];
  housing?: Housing[]; // any-of
  requiresBankAccount?: boolean;
  priorityGroup?: { categories: SocialCategory[]; genders: Gender[] }; // any-of
  student?: { levels?: StudentLevel[]; institutionTypes?: Institution[]; minPercentage?: number };
  farmer?: {
    landOwnership?: LandOwnership[];
    minAcres?: number;
    maxAcres?: number;
    registrationRequired?: boolean;
  };
  business?: {
    registeredRequired?: boolean;
    maxAgeYears?: number;
    maxEmployees?: number;
    maxTurnover?: number; // INR
    types?: string[];
  };
  workerTypes?: WorkerType[];
  /** Conditions that cannot be checked automatically (shown as "verify officially"). */
  otherConditions: string[];
  whoCannotApply: string[];

  benefits: string[];
  benefitAmount: string;
  /** Rough annual INR value used only for sorting; 0 when not a cash value. */
  benefitValue: number;
  benefitType: BenefitType;
  documents: string[];
  applicationSteps: string[];
  applicationStartDate?: string;
  applicationDeadline?: string;
  deadlineNote?: string;
  applicationStatus: ApplicationStatus;

  officialWebsite: string;
  applicationUrl: string;
  sourceUrl: string;
  contact?: { phone?: string; email?: string; helpline?: string; address?: string };
  lastVerifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
  dataStatus: DataStatus;
  faqs?: { q: string; a: string }[];
}

export type CriterionStatus = "pass" | "fail" | "unknown";

export interface Criterion {
  key: string;
  label: string;
  status: CriterionStatus;
  detail: string;
}

export type EligibilityStatus = "eligible" | "potential" | "not_eligible";

export interface MatchResult {
  schemeId: string;
  status: EligibilityStatus;
  matchPercentage: number;
  matchedConditions: Criterion[];
  failedConditions: Criterion[];
  missingInformation: Criterion[];
  explanation: string;
  interestMatch: boolean;
}
