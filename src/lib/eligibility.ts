import {
  EDUCATION_LABELS,
  EDUCATION_ORDER,
  HOUSING_LABELS,
  INCOME_BRACKETS,
  INTEREST_BY_BENEFIT,
  LAND_LABELS,
  ROLE_LABELS,
  SOCIAL_CATEGORY_LABELS,
  STUDENT_LEVEL_LABELS,
  TURNOVER_BRACKETS,
  type IncomeBracket,
} from "./options";
import type {
  Criterion,
  CriterionStatus,
  EligibilityStatus,
  EducationLevel,
  MatchResult,
  Scheme,
  UserProfile,
} from "./types";

/**
 * Rule-based eligibility engine.
 *
 * Every structured rule on a scheme becomes one Criterion that is evaluated on its own:
 *   pass    -> the profile satisfies it
 *   fail    -> the profile definitely does not satisfy it  (=> scheme is NOT eligible)
 *   unknown -> not enough information to decide             (=> scheme is POTENTIALLY eligible)
 *
 * AI is never used to decide eligibility. The match percentage is the share of checked
 * criteria that pass, so it is derived only from real, known rules.
 */

const lakh = (n: number) =>
  n >= 10000000
    ? `₹${+(n / 10000000).toFixed(2)} crore`
    : n >= 100000
      ? `₹${+(n / 100000).toFixed(2)} lakh`
      : `₹${n.toLocaleString("en-IN")}`;

function bracketVsLimit(bracket: IncomeBracket, limit: number): CriterionStatus {
  if (bracket.max <= limit) return "pass";
  if (bracket.min >= limit) return "fail";
  return "unknown"; // limit falls inside the bracket the user chose
}

function educationIndex(level: EducationLevel | undefined): number {
  return level ? EDUCATION_ORDER.indexOf(level) : -1;
}

/** Highest education completed — asked directly, or inferred from the student's current level. */
function completedEducation(profile: UserProfile): EducationLevel | undefined {
  if (profile.education) return profile.education;
  switch (profile.student?.level) {
    case "school_1_8":
      return "none";
    case "school_9_10":
      return "primary";
    case "school_11_12":
    case "diploma_iti":
      return "secondary";
    case "undergraduate":
      return "higher_secondary";
    case "postgraduate":
      return "graduate";
    case "doctorate":
      return "postgraduate";
    default:
      return undefined;
  }
}

function buildCriteria(profile: UserProfile, scheme: Scheme): Criterion[] {
  const criteria: Criterion[] = [];
  const add = (key: string, label: string, status: CriterionStatus, detail: string) =>
    criteria.push({ key, label, status, detail });
  const has = (role: UserProfile["roles"][number]) => profile.roles.includes(role);

  // ---- Age ----
  if (scheme.ageMin !== undefined || scheme.ageMax !== undefined) {
    const { ageMin: min, ageMax: max } = scheme;
    const label =
      min !== undefined && max !== undefined
        ? `Age ${min}–${max} years`
        : min !== undefined
          ? `Age ${min} years or above`
          : `Age up to ${max} years`;
    if (profile.age === undefined) add("age", label, "unknown", "Your age was not provided.");
    else if (min !== undefined && profile.age < min)
      add("age", label, "fail", `You are ${profile.age}; the minimum age is ${min}.`);
    else if (max !== undefined && profile.age > max)
      add("age", label, "fail", `You are ${profile.age}; the maximum age is ${max}.`);
    else add("age", label, "pass", `Your age (${profile.age}) is within the allowed range.`);
  }

  // ---- Income ----
  if (scheme.incomeLimit !== undefined) {
    const label = `Annual family income up to ${lakh(scheme.incomeLimit)}`;
    const bracket = INCOME_BRACKETS.find((b) => b.id === profile.incomeBracket);
    if (!bracket) add("income", label, "unknown", "Your family income was not provided.");
    else {
      const s = bracketVsLimit(bracket, scheme.incomeLimit);
      add(
        "income",
        label,
        s,
        s === "pass"
          ? `Your income range (${bracket.label}) is within the limit.`
          : s === "fail"
            ? `Your income range (${bracket.label}) is above the limit.`
            : `Your income range (${bracket.label}) straddles the limit — an exact certificate is needed.`,
      );
    }
  }

  // ---- Location ----
  if (scheme.state) {
    const label = `Resident of ${scheme.state}`;
    if (!profile.state) add("state", label, "unknown", "Your state was not provided.");
    else if (profile.state === scheme.state)
      add("state", label, "pass", `You live in ${scheme.state}.`);
    else add("state", label, "fail", `This scheme is only for ${scheme.state}; you selected ${profile.state}.`);
  }
  if (scheme.area) {
    const label = `${scheme.area === "rural" ? "Rural" : "Urban"} resident`;
    if (!profile.area) add("area", label, "unknown", "You did not say whether you live in a rural or urban area.");
    else if (profile.area === scheme.area) add("area", label, "pass", `You live in a ${scheme.area} area.`);
    else add("area", label, "fail", `This scheme is for ${scheme.area} residents.`);
  }

  // ---- Gender ----
  if (scheme.genders?.length) {
    const label = `Gender: ${scheme.genders.join(" / ")}`;
    if (!profile.gender) add("gender", label, "unknown", "Gender was not provided (it is optional).");
    else if (scheme.genders.includes(profile.gender)) add("gender", label, "pass", "You meet the gender criterion.");
    else add("gender", label, "fail", `This scheme is meant for ${scheme.genders.join(" / ")} applicants.`);
  }

  // ---- Occupation / role ----
  if (scheme.occupations?.length) {
    const label = `Occupation: ${scheme.occupations.map((r) => ROLE_LABELS[r]).join(" or ")}`;
    const hit = scheme.occupations.find((r) => has(r));
    if (hit) add("occupation", label, "pass", `You described yourself as: ${ROLE_LABELS[hit]}.`);
    else add("occupation", label, "fail", "None of the roles you selected match this scheme.");
  }

  // ---- Education (completed) ----
  if (scheme.educationMin) {
    const label = `Education: ${EDUCATION_LABELS[scheme.educationMin]} or higher`;
    const done = completedEducation(profile);
    if (!done) add("education", label, "unknown", "Your education level was not provided.");
    else if (educationIndex(done) >= educationIndex(scheme.educationMin))
      add("education", label, "pass", `Your education (${EDUCATION_LABELS[done]}) meets the requirement.`);
    else add("education", label, "fail", `Your education (${EDUCATION_LABELS[done]}) is below the requirement.`);
  }

  // ---- Social category ----
  if (scheme.socialCategories?.length) {
    const label = `Category: ${scheme.socialCategories.map((c) => SOCIAL_CATEGORY_LABELS[c]).join(" / ")}`;
    if (!profile.socialCategory) add("category", label, "unknown", "Your category was not provided (it is optional).");
    else if (scheme.socialCategories.includes(profile.socialCategory))
      add("category", label, "pass", "Your category matches.");
    else add("category", label, "fail", "Your category is not covered by this scheme.");
  }
  if (scheme.minorityRequired) {
    const label = "Belongs to a notified minority community";
    if (!profile.minority) add("minority", label, "unknown", "Minority status was not provided (it is optional).");
    else if (profile.minority === "yes") add("minority", label, "pass", "You indicated minority community status.");
    else add("minority", label, "fail", "You indicated you are not from a notified minority community.");
  }
  if (scheme.priorityGroup) {
    const { categories, genders } = scheme.priorityGroup;
    const label = `Priority group: ${[...categories.map((c) => SOCIAL_CATEGORY_LABELS[c]), ...genders.map((g) => (g === "female" ? "Women" : g))].join(" / ")}`;
    const catMatch = profile.socialCategory ? categories.includes(profile.socialCategory) : undefined;
    const genderMatch = profile.gender ? genders.includes(profile.gender) : undefined;
    if (catMatch || genderMatch) add("priority", label, "pass", "You belong to a priority group for this scheme.");
    else if (catMatch === undefined || genderMatch === undefined)
      add("priority", label, "unknown", "Your category or gender was not provided (both optional).");
    else add("priority", label, "fail", "You do not belong to the priority groups for this scheme.");
  }

  // ---- Disability ----
  if (scheme.disability) {
    const min = scheme.disability.minPercent;
    const label = min ? `Disability of ${min}% or more` : "Person with disability";
    if (!profile.disability) add("disability", label, "unknown", "Disability status was not provided (it is optional).");
    else if (profile.disability === "no") add("disability", label, "fail", "You indicated no disability.");
    else if (min && profile.disabilityPercent === undefined)
      add("disability", label, "unknown", "Your disability percentage was not provided.");
    else if (min && (profile.disabilityPercent as number) < min)
      add("disability", label, "fail", `Your disability (${profile.disabilityPercent}%) is below the ${min}% requirement.`);
    else add("disability", label, "pass", "Your disability status meets the requirement.");
  }

  // ---- Marital status ----
  if (scheme.maritalStatuses?.length) {
    const label = `Marital status: ${scheme.maritalStatuses.join(" / ")}`;
    if (!profile.maritalStatus) add("marital", label, "unknown", "Marital status was not provided.");
    else if (scheme.maritalStatuses.includes(profile.maritalStatus)) add("marital", label, "pass", "Your marital status matches.");
    else add("marital", label, "fail", "Your marital status does not match this scheme.");
  }

  // ---- Housing ----
  if (scheme.housing?.length) {
    const label = scheme.housing.map((h) => HOUSING_LABELS[h]).join(" or ");
    if (!profile.housing) add("housing", label, "unknown", "Your housing situation was not provided.");
    else if (scheme.housing.includes(profile.housing)) add("housing", label, "pass", "Your housing situation matches.");
    else add("housing", label, "fail", `You said: ${HOUSING_LABELS[profile.housing]}.`);
  }

  // ---- Bank account ----
  if (scheme.requiresBankAccount) {
    const label = "Has a bank account";
    if (!profile.bankAccount) add("bank", label, "unknown", "You did not say whether you have a bank account.");
    else if (profile.bankAccount === "yes") add("bank", label, "pass", "You have a bank account.");
    else add("bank", label, "fail", "A bank account is required — you may be able to open a Jan Dhan account first.");
  }

  // ---- Student rules (only when the user is a student) ----
  if (scheme.student && has("student")) {
    const s = profile.student ?? {};
    if (scheme.student.levels?.length) {
      const label = `Course level: ${scheme.student.levels.map((l) => STUDENT_LEVEL_LABELS[l]).join(", ")}`;
      if (!s.level) add("student-level", label, "unknown", "Your current course was not provided.");
      else if (scheme.student.levels.includes(s.level)) add("student-level", label, "pass", `Your course (${STUDENT_LEVEL_LABELS[s.level]}) is covered.`);
      else add("student-level", label, "fail", `Your course (${STUDENT_LEVEL_LABELS[s.level]}) is not covered.`);
    }
    if (scheme.student.institutionTypes?.length) {
      const label = `Institution: ${scheme.student.institutionTypes.join(" / ")}`;
      if (!s.institution) add("student-inst", label, "unknown", "Institution type was not provided.");
      else if (scheme.student.institutionTypes.includes(s.institution)) add("student-inst", label, "pass", "Your institution type is covered.");
      else add("student-inst", label, "fail", "Your institution type is not covered.");
    }
    if (scheme.student.minPercentage !== undefined) {
      const label = `At least ${scheme.student.minPercentage}% in the last exam`;
      if (s.percentage === undefined) add("student-marks", label, "unknown", "Your marks were not provided (optional).");
      else if (s.percentage >= scheme.student.minPercentage) add("student-marks", label, "pass", `Your score (${s.percentage}%) meets the requirement.`);
      else add("student-marks", label, "fail", `Your score (${s.percentage}%) is below ${scheme.student.minPercentage}%.`);
    }
  }

  // ---- Farmer rules (only when the user is a farmer) ----
  if (scheme.farmer && has("farmer")) {
    const f = profile.farmer ?? {};
    const rule = scheme.farmer;
    if (rule.landOwnership?.length) {
      const label = `Land status: ${rule.landOwnership.map((l) => LAND_LABELS[l]).join(" / ")}`;
      if (!f.landOwnership) add("land-status", label, "unknown", "Your land ownership status was not provided.");
      else if (rule.landOwnership.includes(f.landOwnership)) add("land-status", label, "pass", `You are: ${LAND_LABELS[f.landOwnership]}.`);
      else add("land-status", label, "fail", `You are: ${LAND_LABELS[f.landOwnership]}.`);
    }
    if (rule.minAcres !== undefined || rule.maxAcres !== undefined) {
      const label =
        rule.minAcres !== undefined && rule.maxAcres !== undefined
          ? `Landholding ${rule.minAcres}–${rule.maxAcres} acres`
          : rule.maxAcres !== undefined
            ? `Landholding up to ${rule.maxAcres} acres`
            : `Landholding of at least ${rule.minAcres} acres`;
      if (f.landAcres === undefined) add("land-size", label, "unknown", "Landholding size was not provided.");
      else if (rule.maxAcres !== undefined && f.landAcres > rule.maxAcres) add("land-size", label, "fail", `Your land (${f.landAcres} acres) is above the limit.`);
      else if (rule.minAcres !== undefined && f.landAcres < rule.minAcres) add("land-size", label, "fail", `Your land (${f.landAcres} acres) is below the minimum.`);
      else add("land-size", label, "pass", `Your land (${f.landAcres} acres) is within range.`);
    }
    if (rule.registrationRequired) {
      const label = "Registered farmer";
      if (!f.registered) add("farmer-reg", label, "unknown", "Farmer registration status was not provided.");
      else if (f.registered === "yes") add("farmer-reg", label, "pass", "You are a registered farmer.");
      else add("farmer-reg", label, "fail", "Farmer registration is required.");
    }
  }

  // ---- Business rules (only when the user is a business owner) ----
  if (scheme.business && has("business")) {
    const b = profile.business ?? {};
    const rule = scheme.business;
    if (rule.types?.length) {
      const label = `Business type: ${rule.types.join(" / ")}`;
      if (!b.type) add("biz-type", label, "unknown", "Business type was not provided.");
      else if (rule.types.includes(b.type)) add("biz-type", label, "pass", `Your business type (${b.type}) is covered.`);
      else add("biz-type", label, "fail", `Your business type (${b.type}) is not covered.`);
    }
    if (rule.registeredRequired) {
      const label = "Registered business";
      if (!b.registered) add("biz-reg", label, "unknown", "Business registration status was not provided.");
      else if (b.registered === "yes") add("biz-reg", label, "pass", "Your business is registered.");
      else add("biz-reg", label, "fail", "Business registration is required.");
    }
    if (rule.maxAgeYears !== undefined) {
      const label = `Business age up to ${rule.maxAgeYears} years`;
      if (b.ageYears === undefined) add("biz-age", label, "unknown", "Business age was not provided.");
      else if (b.ageYears <= rule.maxAgeYears) add("biz-age", label, "pass", `Your business (${b.ageYears} yrs) is within the age limit.`);
      else add("biz-age", label, "fail", `Your business (${b.ageYears} yrs) is older than allowed.`);
    }
    if (rule.maxEmployees !== undefined) {
      const label = `Up to ${rule.maxEmployees} employees`;
      if (b.employees === undefined) add("biz-emp", label, "unknown", "Number of employees was not provided.");
      else if (b.employees <= rule.maxEmployees) add("biz-emp", label, "pass", "Your headcount is within the limit.");
      else add("biz-emp", label, "fail", "Your headcount is above the limit.");
    }
    if (rule.maxTurnover !== undefined) {
      const label = `Annual turnover up to ${lakh(rule.maxTurnover)}`;
      const bracket = TURNOVER_BRACKETS.find((t) => t.id === b.turnover);
      if (!bracket) add("biz-turnover", label, "unknown", "Annual turnover was not provided.");
      else {
        const s = bracketVsLimit(bracket, rule.maxTurnover);
        add("biz-turnover", label, s, s === "pass" ? "Your turnover is within the limit." : s === "fail" ? "Your turnover is above the limit." : "Your turnover bracket straddles the limit.");
      }
    }
  }

  // ---- Worker rules (only when the user is a worker) ----
  if (scheme.workerTypes?.length && has("worker")) {
    const label = `Worker type: ${scheme.workerTypes.join(" / ")}`;
    const t = profile.worker?.type;
    if (!t) add("worker-type", label, "unknown", "Type of work was not provided.");
    else if (scheme.workerTypes.includes(t)) add("worker-type", label, "pass", "Your type of work is covered.");
    else add("worker-type", label, "fail", "Your type of work is not covered (for example, salaried workers with EPFO/ESIC).");
  }

  return criteria;
}

export function evaluateScheme(profile: UserProfile, scheme: Scheme): MatchResult {
  const criteria = buildCriteria(profile, scheme);
  const matched = criteria.filter((c) => c.status === "pass");
  const failed = criteria.filter((c) => c.status === "fail");
  const missing = criteria.filter((c) => c.status === "unknown");
  const status: EligibilityStatus = failed.length ? "not_eligible" : missing.length ? "potential" : "eligible";
  const matchPercentage = criteria.length ? Math.round((matched.length / criteria.length) * 100) : 100;

  return {
    schemeId: scheme.id,
    status,
    matchPercentage,
    matchedConditions: matched,
    failedConditions: failed,
    missingInformation: missing,
    explanation: buildExplanation(status, criteria.length, matched.length, failed, missing, scheme.otherConditions.length),
    interestMatch: matchesInterest(profile, scheme),
  };
}

function buildExplanation(
  status: EligibilityStatus,
  total: number,
  passed: number,
  failed: Criterion[],
  missing: Criterion[],
  manualChecks: number,
): string {
  if (status === "not_eligible") {
    return `Based on your answers, you do not meet ${failed.length === 1 ? "a required condition" : `${failed.length} required conditions`}: ${failed.map((f) => f.label).join("; ")}.`;
  }
  if (status === "potential") {
    return `You appear to qualify on ${passed} of ${total} checked conditions, but we need more information or official verification for: ${missing.map((m) => m.label).join("; ")}.`;
  }
  const manual = manualChecks
    ? ` ${manualChecks === 1 ? "One more condition" : `${manualChecks} more conditions`} can only be confirmed by the authority — see the key conditions.`
    : "";
  return (
    (total
      ? `Your answers meet all ${total} conditions we could check automatically.`
      : "This scheme has no automatically checkable conditions.") +
    manual +
    " Final approval depends on the official authority's verification."
  );
}

function matchesInterest(profile: UserProfile, scheme: Scheme): boolean {
  const wanted = new Set(profile.interests ?? []);
  profile.business?.needs?.forEach((n) => wanted.add(n === "grant" ? "subsidy" : n));
  if (profile.student?.seekingScholarship === "yes") wanted.add("scholarship");
  return wanted.has(INTEREST_BY_BENEFIT[scheme.benefitType]);
}

export function evaluateAll(profile: UserProfile, schemes: Scheme[]): Map<string, MatchResult> {
  const map = new Map<string, MatchResult>();
  for (const scheme of schemes) map.set(scheme.id, evaluateScheme(profile, scheme));
  return map;
}

/** Human-readable list of a scheme's eligibility conditions, generated from its rules. */
export function describeConditions(scheme: Scheme): string[] {
  // A profile holding every role makes all rule groups apply, giving a complete ordered label list.
  const labels = buildCriteria({ roles: ["student", "farmer", "business", "worker"] }, scheme).map(
    (c) => c.label,
  );
  return [...new Set([...labels, ...scheme.otherConditions])];
}
