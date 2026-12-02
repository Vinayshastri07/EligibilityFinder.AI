import { getPath } from "./profile-store";
import {
  EDUCATION_LABELS,
  INCOME_BRACKETS,
  INDIAN_STATES,
  INTEREST_OPTIONS,
  ROLE_LABELS,
  STUDENT_LEVEL_LABELS,
  TURNOVER_BRACKETS,
} from "./options";
import type { UserProfile } from "./types";

// The questionnaire is pure data + small predicates, so it can later be
// translated (i18n keys), loaded from a CMS, or driven by voice.

export type FieldType = "single" | "multi" | "number" | "text" | "select";

export interface Option {
  value: string;
  label: string;
  hint?: string;
}

export interface Field {
  path: string; // dot path into UserProfile
  label?: string;
  type: FieldType;
  options?: Option[];
  required?: boolean;
  placeholder?: string;
  min?: number;
  max?: number;
  unit?: string;
  integer?: boolean;
  showIf?: (p: UserProfile) => boolean;
}

export interface Question {
  id: string;
  title: string;
  why: string;
  fields: Field[];
  showIf?: (p: UserProfile) => boolean;
}

const yesNo: Option[] = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];

const isRole = (role: UserProfile["roles"][number]) => (p: UserProfile) => p.roles.includes(role);

export const ROLE_OPTIONS: Option[] = (Object.keys(ROLE_LABELS) as (keyof typeof ROLE_LABELS)[]).map((r) => ({
  value: r,
  label: ROLE_LABELS[r],
}));

export const QUESTIONS: Question[] = [
  {
    id: "roles",
    title: "Which of these describe you?",
    why: "This decides which questions we ask next. Pick everything that applies — you can be a student and a farmer at the same time.",
    fields: [{ path: "roles", type: "multi", required: true, options: ROLE_OPTIONS }],
  },
  {
    id: "about",
    title: "Tell us a little about you",
    why: "Many schemes have age limits. Your name is optional and is only used to greet you on your results.",
    fields: [
      { path: "name", label: "Your name (optional)", type: "text", placeholder: "e.g. Asha" },
      { path: "age", label: "Your age", type: "number", required: true, min: 0, max: 120, integer: true, unit: "years", placeholder: "e.g. 19" },
    ],
  },
  {
    id: "location",
    title: "Where do you live?",
    why: "Schemes differ by state, and some are only for rural or urban residents. We never ask for your full address.",
    fields: [
      { path: "state", label: "State / Union Territory", type: "select", required: true, options: INDIAN_STATES.map((s) => ({ value: s, label: s })) },
      { path: "district", label: "District (optional)", type: "text", placeholder: "e.g. Mysuru" },
      {
        path: "area",
        label: "Area type",
        type: "single",
        options: [
          { value: "rural", label: "Village / rural" },
          { value: "urban", label: "Town / city" },
        ],
      },
    ],
  },
  {
    id: "gender",
    title: "What is your gender?",
    why: "Only used for schemes that are designed for a specific gender. You can skip this.",
    fields: [
      {
        path: "gender",
        type: "single",
        options: [
          { value: "female", label: "Female" },
          { value: "male", label: "Male" },
          { value: "other", label: "Other" },
        ],
      },
    ],
  },
  {
    id: "income",
    title: "What is your annual family income?",
    why: "Many scholarships and welfare schemes have an income ceiling. A range is enough — we do not need exact figures or documents.",
    fields: [{ path: "incomeBracket", type: "single", options: INCOME_BRACKETS.map((b) => ({ value: b.id, label: b.label })) }],
  },
  {
    id: "category",
    title: "Social category and community",
    why: "Some schemes are reserved for SC, ST, OBC, EWS or minority communities. This is sensitive, so it is optional and stays on your device.",
    fields: [
      {
        path: "socialCategory",
        label: "Category",
        type: "single",
        options: [
          { value: "general", label: "General" },
          { value: "obc", label: "OBC" },
          { value: "sc", label: "SC" },
          { value: "st", label: "ST" },
          { value: "ews", label: "EWS" },
        ],
      },
      { path: "minority", label: "Do you belong to a notified minority community?", type: "single", options: yesNo },
    ],
  },
  {
    id: "disability",
    title: "Do you have a disability?",
    why: "Disability benefits and scholarships need this. It is optional and used only for matching.",
    fields: [
      { path: "disability", type: "single", options: yesNo },
      { path: "disabilityPercent", label: "Disability percentage on your certificate, if known", type: "number", min: 0, max: 100, unit: "%", showIf: (p) => p.disability === "yes", placeholder: "e.g. 60" },
    ],
  },
  {
    id: "marital",
    title: "What is your marital status?",
    why: "Needed for schemes such as widow pensions. Only asked when it may be relevant to you.",
    showIf: (p) => p.gender !== "male" || (p.age ?? 0) >= 60,
    fields: [
      {
        path: "maritalStatus",
        type: "single",
        options: [
          { value: "single", label: "Unmarried" },
          { value: "married", label: "Married" },
          { value: "widowed", label: "Widowed" },
          { value: "divorced", label: "Divorced / separated" },
        ],
      },
    ],
  },
  // ---- Student ----
  {
    id: "student-course",
    title: "What are you studying now?",
    why: "Scholarships are tied to the level of your course and the type of institution.",
    showIf: isRole("student"),
    fields: [
      { path: "student.level", label: "Current course / class", type: "single", required: true, options: Object.entries(STUDENT_LEVEL_LABELS).map(([value, label]) => ({ value, label })) },
      {
        path: "student.institution",
        label: "Institution type",
        type: "single",
        options: [
          { value: "government", label: "Government" },
          { value: "aided", label: "Government-aided" },
          { value: "private", label: "Private" },
        ],
      },
    ],
  },
  {
    id: "student-academic",
    title: "Academic performance",
    why: "Merit-based scholarships ask for a minimum percentage in your last exam.",
    showIf: isRole("student"),
    fields: [
      { path: "student.percentage", label: "Percentage in your last exam (optional)", type: "number", min: 0, max: 100, unit: "%", placeholder: "e.g. 78" },
      { path: "student.seekingScholarship", label: "Are you looking for a scholarship?", type: "single", options: yesNo },
    ],
  },
  // ---- Farmer ----
  {
    id: "farmer-land",
    title: "Tell us about your farmland",
    why: "Farm schemes depend on whether you own the land, rent it, or work on others' land.",
    showIf: isRole("farmer"),
    fields: [
      { path: "farmer.landOwnership", label: "Land status", type: "single", required: true, options: [
        { value: "owner", label: "I own agricultural land" },
        { value: "tenant", label: "I cultivate rented land / sharecrop" },
        { value: "landless", label: "I have no land (agricultural labourer)" },
      ] },
      { path: "farmer.landAcres", label: "Landholding size (optional)", type: "number", min: 0, max: 10000, unit: "acres", showIf: (p) => p.farmer?.landOwnership === "owner" || p.farmer?.landOwnership === "tenant", placeholder: "e.g. 2" },
    ],
  },
  {
    id: "farmer-farming",
    title: "What kind of farming do you do?",
    why: "Helps us recognise relevant schemes. Farmer registration is often needed to receive benefits.",
    showIf: isRole("farmer"),
    fields: [
      { path: "farmer.farmingType", label: "Type of farming", type: "single", options: [
        { value: "crops", label: "Crops" },
        { value: "horticulture", label: "Fruits / vegetables" },
        { value: "livestock", label: "Dairy / livestock" },
        { value: "fisheries", label: "Fisheries" },
        { value: "mixed", label: "Mixed" },
      ] },
      { path: "farmer.registered", label: "Are you registered as a farmer with your state?", type: "single", options: yesNo },
    ],
  },
  // ---- Business ----
  {
    id: "business-basics",
    title: "Tell us about your business",
    why: "Business schemes look at the type, registration, age and size of the enterprise.",
    showIf: isRole("business"),
    fields: [
      { path: "business.type", label: "Business type", type: "single", required: true, options: [
        { value: "manufacturing", label: "Manufacturing" },
        { value: "services", label: "Services" },
        { value: "trading", label: "Trading / retail" },
        { value: "startup", label: "Technology / startup" },
        { value: "other", label: "Other" },
      ] },
      { path: "business.registered", label: "Is the business registered (e.g. Udyam)?", type: "single", options: yesNo },
    ],
  },
  {
    id: "business-size",
    title: "How big is your business?",
    why: "Loan and subsidy limits are often tied to turnover, age and number of employees.",
    showIf: isRole("business"),
    fields: [
      { path: "business.ageYears", label: "Business age (years, optional)", type: "number", min: 0, max: 100, unit: "years", placeholder: "e.g. 1" },
      { path: "business.employees", label: "Number of employees (optional)", type: "number", min: 0, max: 100000, integer: true, placeholder: "e.g. 3" },
      { path: "business.turnover", label: "Annual turnover (optional)", type: "single", options: TURNOVER_BRACKETS.map((b) => ({ value: b.id, label: b.label })) },
    ],
  },
  {
    id: "business-needs",
    title: "What kind of support does your business need?",
    why: "We use this to rank the most useful schemes first. Pick all that apply.",
    showIf: isRole("business"),
    fields: [
      { path: "business.needs", type: "multi", options: [
        { value: "loan", label: "Loan" },
        { value: "subsidy", label: "Subsidy" },
        { value: "grant", label: "Grant" },
        { value: "training", label: "Training" },
      ] },
    ],
  },
  // ---- Worker ----
  {
    id: "worker-type",
    title: "What kind of work do you do?",
    why: "Pension and welfare schemes for workers depend on the type of work.",
    showIf: isRole("worker"),
    fields: [
      { path: "worker.type", type: "single", options: [
        { value: "unorganised", label: "Unorganised sector (daily wage, vendor, domestic work)" },
        { value: "construction", label: "Construction worker" },
        { value: "gig", label: "Gig / platform worker" },
        { value: "organised", label: "Salaried (EPFO / ESIC covered)" },
      ] },
    ],
  },
  // ---- Everyone ----
  {
    id: "education",
    title: "What is your highest education?",
    why: "Some job, skill and apprenticeship programmes need a minimum qualification.",
    showIf: (p) => !p.roles.includes("student"),
    fields: [{ path: "education", type: "single", options: Object.entries(EDUCATION_LABELS).map(([value, label]) => ({ value, label })) }],
  },
  {
    id: "practical",
    title: "A few practical details",
    why: "Most benefits are paid into a bank account, and housing schemes depend on your current home. We never ask for account numbers.",
    fields: [
      { path: "bankAccount", label: "Do you have a bank account in your name?", type: "single", options: yesNo },
      { path: "housing", label: "Your housing situation", type: "single", options: [
        { value: "own_pucca", label: "I own a pucca (permanent) house" },
        { value: "kutcha", label: "I live in a kutcha / temporary house" },
        { value: "no_house", label: "I do not own a house" },
      ] },
    ],
  },
  {
    id: "interests",
    title: "What kind of help are you looking for?",
    why: "We will show the most relevant schemes first. You will still see everything you may qualify for.",
    fields: [{ path: "interests", type: "multi", options: INTEREST_OPTIONS }],
  },
];

export function visibleQuestions(profile: UserProfile): Question[] {
  return QUESTIONS.filter((q) => !q.showIf || q.showIf(profile));
}

export function visibleFields(question: Question, profile: UserProfile): Field[] {
  return question.fields.filter((f) => !f.showIf || f.showIf(profile));
}

/** A screen can be skipped when none of its visible fields are required. */
export function isSkippable(question: Question, profile: UserProfile): boolean {
  return visibleFields(question, profile).every((f) => !f.required);
}

export function isEmpty(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value === "string") return value.trim() === "";
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

/** Returns a map of field path -> error message. */
export function validateQuestion(question: Question, profile: UserProfile): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const field of visibleFields(question, profile)) {
    const value = getPath(profile, field.path);
    const name = field.label?.replace(/\s*\(.*\)\s*$/, "") ?? "This";
    if (field.required && isEmpty(value)) {
      errors[field.path] = field.type === "number" || field.type === "text" ? `${name} is required.` : "Please choose an option to continue.";
      continue;
    }
    if (field.type === "number" && !isEmpty(value)) {
      const n = value as number;
      if (Number.isNaN(n)) errors[field.path] = "Enter a valid number.";
      else if (field.min !== undefined && n < field.min) errors[field.path] = `Must be at least ${field.min}.`;
      else if (field.max !== undefined && n > field.max) errors[field.path] = `Must be ${field.max} or less.`;
      else if (field.integer && !Number.isInteger(n)) errors[field.path] = "Enter a whole number.";
    }
    if (field.type === "text" && typeof value === "string" && value.length > 80) {
      errors[field.path] = "Please keep this under 80 characters.";
    }
  }
  return errors;
}

/** Removes answers for screens that are no longer relevant (e.g. user un-selected "Student"). */
export function pruneProfile(profile: UserProfile): UserProfile {
  const next: UserProfile = { ...profile };
  if (!profile.roles.includes("student")) delete next.student;
  if (!profile.roles.includes("farmer")) delete next.farmer;
  if (!profile.roles.includes("business")) delete next.business;
  if (!profile.roles.includes("worker")) delete next.worker;
  if (profile.roles.includes("student")) delete next.education;
  if (next.disability !== "yes") delete next.disabilityPercent;
  if (next.farmer && next.farmer.landOwnership !== "owner" && next.farmer.landOwnership !== "tenant") {
    next.farmer = { ...next.farmer, landAcres: undefined };
  }
  return next;
}
