"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  CheckCircle2,
  Hammer,
  Heart,
  Home,
  Info,
  Lock,
  Pencil,
  Search,
  Sprout,
  Sparkles,
  Tractor,
  User,
  GraduationCap,
  type LucideIcon,
} from "lucide-react";
import type { UserProfile } from "@/lib/types";
import { clearProfile, getPath, saveProfile, setPath } from "@/lib/profile-store";
import {
  isEmpty,
  isSkippable,
  pruneProfile,
  validateQuestion,
  visibleFields,
  visibleQuestions,
  type Field,
} from "@/lib/questionnaire";
import { Logo } from "./Logo";

const ROLE_ICONS: Record<string, LucideIcon> = {
  student: GraduationCap,
  farmer: Tractor,
  business: Briefcase,
  worker: Hammer,
  unemployed: Search,
  homemaker: Home,
  retired: Heart,
  general: User,
};

const ANALYZE_STEPS = [
  "Reading your profile",
  "Checking age, income and location rules",
  "Comparing against scheme requirements",
  "Preparing your explanations",
];

export function Wizard({ initial, hasSaved }: { initial: UserProfile; hasSaved: boolean }) {
  const router = useRouter();
  const [draft, setDraft] = useState<UserProfile>(initial);
  const [saved, setSaved] = useState(hasSaved);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [analyzing, setAnalyzing] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const questions = useMemo(() => visibleQuestions(draft), [draft]);
  const isReview = step >= questions.length;
  const question = isReview ? null : questions[step];
  const total = questions.length + 1;
  const percent = Math.round((Math.min(step, total - 1) / (total - 1)) * 100);

  useEffect(() => {
    headingRef.current?.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  function setValue(path: string, value: unknown) {
    setDraft((d) => setPath(d, path, value));
    setErrors((e) => {
      if (!e[path]) return e;
      const { [path]: removed, ...rest } = e;
      void removed;
      return rest;
    });
  }

  function next() {
    if (!question) return;
    const errs = validateQuestion(question, draft);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setStep((s) => s + 1);
  }

  function skip() {
    if (!question) return;
    let d = draft;
    for (const f of question.fields) d = setPath(d, f.path, undefined);
    setDraft(d);
    setErrors({});
    setStep((s) => s + 1);
  }

  function back() {
    setErrors({});
    setStep((s) => Math.max(0, s - 1));
  }

  function submit() {
    const finalProfile: UserProfile = { ...pruneProfile(draft), completedAt: new Date().toISOString() };
    saveProfile(finalProfile);
    setAnalyzing(true);
    window.setTimeout(() => router.push("/results"), 3200);
  }

  function startFresh() {
    clearProfile();
    setSaved(false);
    setDraft({ roles: [] });
    setStep(0);
  }

  if (analyzing) return <Analyzing />;

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50 to-[#f8faff]">
      <header className="border-b border-slate-200/70 bg-white/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <Link href="/" className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">
            Exit
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
        {/* Progress */}
        <div className="mb-6" aria-live="polite">
          <div className="flex items-center justify-between text-sm font-semibold text-slate-600">
            <span>{isReview ? "Review" : `Step ${step + 1} of ${total - 1}`}</span>
            <span>{percent}%</span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Assessment progress">
            <div className="h-full rounded-full bg-brand-600 transition-all duration-500" style={{ width: `${percent}%` }} />
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-soft sm:p-8" key={isReview ? "review" : question!.id}>
          {isReview ? (
            <Review draft={draft} onEdit={(i) => setStep(i)} />
          ) : (
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                next();
              }}
              className="animate-fade-up"
            >
              <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-extrabold tracking-tight text-brand-950 outline-none sm:text-3xl">
                {question!.title}
              </h1>
              <p className="mt-3 flex gap-2 rounded-xl bg-brand-50 p-3 text-sm leading-relaxed text-brand-900">
                <Info className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden />
                <span>
                  <strong>Why we ask: </strong>
                  {question!.why}
                </span>
              </p>

              <div className="mt-6 space-y-6">
                {visibleFields(question!, draft).map((f) => (
                  <FieldInput key={f.path} field={f} value={getPath(draft, f.path)} error={errors[f.path]} onChange={(v) => setValue(f.path, v)} />
                ))}
              </div>

              <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex gap-3">
                  {step > 0 && (
                    <button type="button" onClick={back} className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-base font-bold text-slate-700 hover:bg-slate-50">
                      <ArrowLeft className="size-4" aria-hidden /> Back
                    </button>
                  )}
                  {isSkippable(question!, draft) && (
                    <button type="button" onClick={skip} className="min-h-12 rounded-xl px-4 text-base font-semibold text-slate-600 hover:bg-slate-100">
                      Skip
                    </button>
                  )}
                </div>
                <button type="submit" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-700 px-8 text-base font-bold text-white shadow-soft transition hover:bg-brand-800">
                  Next <ArrowRight className="size-4" aria-hidden />
                </button>
              </div>
            </form>
          )}

          {isReview && (
            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button type="button" onClick={back} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-base font-bold text-slate-700 hover:bg-slate-50">
                <ArrowLeft className="size-4" aria-hidden /> Back
              </button>
              <button type="button" onClick={submit} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-8 text-base font-bold text-white shadow-soft transition hover:bg-emerald-700">
                <Sparkles className="size-5" aria-hidden /> Find my schemes
              </button>
            </div>
          )}
        </div>

        <div className="mt-5 flex flex-col items-center gap-2 text-center text-xs text-slate-500">
          <p className="inline-flex items-center gap-1.5">
            <Lock className="size-3.5" aria-hidden /> Your answers stay on this device. We never ask for Aadhaar or bank account numbers.
          </p>
          {saved && step === 0 && (
            <p>
              We pre-filled your previous answers.{" "}
              <button type="button" onClick={startFresh} className="font-bold text-brand-700 underline">
                Clear and start fresh
              </button>
            </p>
          )}
        </div>
      </main>
    </div>
  );
}

function FieldInput({ field, value, error, onChange }: { field: Field; value: unknown; error?: string; onChange: (v: unknown) => void }) {
  const id = `f-${field.path}`;
  const errId = `${id}-err`;
  const isRoles = field.path === "roles";

  return (
    <div>
      {field.label && (
        <label htmlFor={field.type === "single" || field.type === "multi" ? undefined : id} id={`${id}-label`} className="mb-2 block text-base font-bold text-slate-800">
          {field.label}
          {field.required && <span className="text-red-600" aria-hidden> *</span>}
        </label>
      )}

      {(field.type === "single" || field.type === "multi") && (
        <div
          role={field.type === "single" ? "radiogroup" : "group"}
          aria-labelledby={field.label ? `${id}-label` : undefined}
          aria-describedby={error ? errId : undefined}
          className={`grid gap-3 ${isRoles ? "sm:grid-cols-2" : (field.options?.length ?? 0) <= 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}
        >
          {field.options?.map((o) => {
            const selected = field.type === "single" ? value === o.value : Array.isArray(value) && value.includes(o.value);
            const Icon = isRoles ? ROLE_ICONS[o.value] : undefined;
            return (
              <button
                key={o.value}
                type="button"
                role={field.type === "single" ? "radio" : "checkbox"}
                aria-checked={selected}
                onClick={() => {
                  if (field.type === "single") onChange(selected ? undefined : o.value);
                  else {
                    const arr = Array.isArray(value) ? (value as string[]) : [];
                    onChange(selected ? arr.filter((v) => v !== o.value) : [...arr, o.value]);
                  }
                }}
                className={`flex min-h-14 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-base font-semibold transition ${
                  selected ? "border-brand-600 bg-brand-50 text-brand-900" : "border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:bg-slate-50"
                }`}
              >
                {Icon && (
                  <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${selected ? "bg-brand-700 text-white" : "bg-slate-100 text-slate-600"}`}>
                    <Icon className="size-5" aria-hidden />
                  </span>
                )}
                <span className="flex-1">{o.label}</span>
                <span className={`grid size-6 shrink-0 place-items-center rounded-full ${field.type === "multi" ? "rounded-md" : ""} border-2 ${selected ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300"}`}>
                  {selected && <Check className="size-4" aria-hidden />}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {field.type === "select" && (
        <select
          id={id}
          value={(value as string) ?? ""}
          onChange={(e) => onChange(e.target.value || undefined)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errId : undefined}
          className="h-14 w-full rounded-2xl border-2 border-slate-200 bg-white px-4 text-base font-semibold text-slate-800 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
        >
          <option value="">Select…</option>
          {field.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )}

      {(field.type === "number" || field.type === "text") && (
        <div className="relative">
          <input
            id={id}
            type={field.type === "number" ? "number" : "text"}
            inputMode={field.type === "number" ? "decimal" : "text"}
            min={field.min}
            max={field.max}
            step={field.integer ? 1 : "any"}
            value={value === undefined || value === null ? "" : String(value)}
            placeholder={field.placeholder}
            onChange={(e) => {
              const raw = e.target.value;
              if (field.type === "number") onChange(raw === "" ? undefined : Number(raw));
              else onChange(raw === "" ? undefined : raw);
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errId : undefined}
            autoComplete="off"
            className={`h-14 w-full rounded-2xl border-2 bg-white px-4 text-lg font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:ring-4 ${
              error ? "border-red-400 focus:border-red-500 focus:ring-red-100" : "border-slate-200 focus:border-brand-500 focus:ring-brand-100"
            } ${field.unit ? "pr-20" : ""}`}
          />
          {field.unit && <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">{field.unit}</span>}
        </div>
      )}

      {error && (
        <p id={errId} role="alert" className="mt-2 text-sm font-semibold text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

function answerText(field: Field, value: unknown): string | null {
  if (isEmpty(value)) return null;
  const labelFor = (v: string) => field.options?.find((o) => o.value === v)?.label ?? v;
  if (Array.isArray(value)) return value.map((v) => labelFor(String(v))).join(", ");
  if (field.type === "number") return `${value}${field.unit ? ` ${field.unit}` : ""}`;
  return labelFor(String(value));
}

function Review({ draft, onEdit }: { draft: UserProfile; onEdit: (index: number) => void }) {
  const questions = visibleQuestions(draft);
  return (
    <div className="animate-fade-up">
      <h1 className="text-2xl font-extrabold tracking-tight text-brand-950 sm:text-3xl">Review your answers</h1>
      <p className="mt-2 text-slate-600">Check everything looks right. Anything you skipped is treated as “unknown”, so schemes needing it will show as potentially eligible.</p>
      <div className="mt-6 divide-y divide-slate-100 rounded-2xl border border-slate-200">
        {questions.map((q, i) => {
          const rows = visibleFields(q, draft).map((f) => ({ f, text: answerText(f, getPath(draft, f.path)) }));
          return (
            <div key={q.id} className="flex items-start justify-between gap-4 p-4">
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900">{q.title}</p>
                <ul className="mt-1 space-y-0.5 text-sm">
                  {rows.map(({ f, text }) => (
                    <li key={f.path} className={text ? "text-slate-700" : "text-slate-400"}>
                      {f.label && rows.length > 1 ? <span className="text-slate-500">{f.label.replace(/\s*\(.*\)\s*$/, "")}: </span> : null}
                      {text ?? "Skipped"}
                    </li>
                  ))}
                </ul>
              </div>
              <button type="button" onClick={() => onEdit(i)} className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg px-3 text-sm font-bold text-brand-700 hover:bg-brand-50" aria-label={`Edit: ${q.title}`}>
                <Pencil className="size-3.5" aria-hidden /> Edit
              </button>
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-xs leading-relaxed text-slate-500">
        By continuing you agree that your answers are used only to compare against scheme rules, on this device. Results are a screening aid, not an approval from any government body.
      </p>
    </div>
  );
}

function Analyzing() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setActive((a) => Math.min(a + 1, ANALYZE_STEPS.length)), 750);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-b from-brand-50 to-[#f8faff] px-4" role="status" aria-live="polite">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-lift">
        <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-brand-700 text-white">
          <Sprout className="size-8 animate-pulse" aria-hidden />
        </div>
        <h1 className="mt-5 text-2xl font-extrabold text-brand-950">Analysing your profile…</h1>
        <p className="mt-1 text-sm text-slate-600">Applying each scheme&apos;s rules to your answers.</p>
        <ul className="mt-6 space-y-3 text-left">
          {ANALYZE_STEPS.map((s, i) => (
            <li key={s} className={`flex items-center gap-3 text-sm font-semibold transition ${i <= active ? "text-slate-800" : "text-slate-400"}`}>
              {i < active ? (
                <CheckCircle2 className="size-5 text-emerald-600" aria-hidden />
              ) : (
                <span className={`size-5 rounded-full border-2 ${i === active ? "animate-spin border-brand-600 border-t-transparent" : "border-slate-300"}`} aria-hidden />
              )}
              {s}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
