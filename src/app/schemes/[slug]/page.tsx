import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  Check,
  ExternalLink,
  FileText,
  Landmark,
  Mail,
  Phone,
  ShieldCheck,
  X,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { MatchPanel } from "@/components/MatchPanel";
import { ApplicationBadge, UnverifiedBadge } from "@/components/Badges";
import { getSchemeBySlug } from "@/data";
import { describeConditions } from "@/lib/eligibility";
import { BENEFIT_TYPE_LABELS, LEVEL_LABELS } from "@/lib/options";
import { formatDate, getApplicationState, isUnverified } from "@/lib/scheme-utils";

// Rendered per request so "open / closed" is always computed against today's date.
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const scheme = getSchemeBySlug(slug);
  return scheme ? { title: scheme.name, description: scheme.description } : { title: "Scheme not found" };
}

export default async function SchemePage({ params }: Params) {
  const { slug } = await params;
  const scheme = getSchemeBySlug(slug);
  if (!scheme) notFound();

  const now = new Date();
  const appState = getApplicationState(scheme, now);
  const conditions = describeConditions(scheme);
  const unverified = isUnverified(scheme, now);
  const fictional = scheme.dataStatus === "fictional_demo";

  const faqs = [
    ...(scheme.faqs ?? []),
    {
      q: "Does a positive result mean I will receive this benefit?",
      a: "No. EligibilityFinder.AI compares your answers with the published rules as a screening aid. Only the official authority can approve an application after verifying your documents.",
    },
    {
      q: "Can I apply for more than one scheme at the same time?",
      a: "Often yes, but some schemes do not allow you to receive more than one benefit for the same purpose. Check each scheme's official guidelines before applying.",
    },
    {
      q: "How current is this information?",
      a: unverified
        ? "This listing has not been verified by our team and is sample data in this version. Treat every figure and date as approximate and confirm on the official website."
        : `This listing was last verified on ${formatDate(scheme.lastVerifiedAt)}.`,
    },
  ];

  const facts: [string, string][] = [
    ["Provider", LEVEL_LABELS[scheme.level] + (scheme.state ? ` · ${scheme.state}` : "")],
    ["Benefit type", BENEFIT_TYPE_LABELS[scheme.benefitType]],
    ["Benefit", scheme.benefitAmount],
    ["Deadline", scheme.applicationDeadline ? formatDate(scheme.applicationDeadline) : scheme.deadlineNote ?? "Not specified"],
    ["Last verified", scheme.lastVerifiedAt ? formatDate(scheme.lastVerifiedAt) : "Never"],
    ["Last updated", formatDate(scheme.updatedAt)],
  ];

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6">
        <Link href="/schemes" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline">
          <ArrowLeft className="size-4" aria-hidden /> All schemes
        </Link>

        <header className="mt-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-soft sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-800">{scheme.category}</span>
            <ApplicationBadge state={appState} />
            {unverified && <UnverifiedBadge fictional={fictional} />}
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-brand-950 sm:text-4xl">{scheme.name}</h1>
          <p className="mt-2 flex items-center gap-2 text-slate-600">
            <Landmark className="size-5 shrink-0" aria-hidden /> {scheme.department} · {scheme.organisation}
          </p>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-slate-700">{scheme.description}</p>
        </header>

        {unverified && (
          <div className="mt-4 flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900" role="alert">
            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-600" aria-hidden />
            <p className="leading-relaxed">
              {fictional ? (
                <>
                  <strong>This is a fictional demo listing.</strong> It does not describe a real programme and there is nothing to apply for.
                </>
              ) : (
                <>
                  <strong>Unverified information.</strong> This is sample data that has not been verified by our team. Amounts, limits and dates
                  may be outdated or approximate. Confirm everything on the official website before you act.
                </>
              )}
            </p>
          </div>
        )}

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          <aside className="order-first space-y-5 lg:order-last">
            <MatchPanel scheme={scheme} />
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
              <a
                href={scheme.applicationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-base font-bold text-white shadow-soft transition hover:bg-emerald-700"
              >
                Start Official Application <ExternalLink className="size-4" aria-hidden />
              </a>
              <p className="mt-2 text-center text-xs text-slate-500">
                Opens the official website in a new tab. We never collect applications on your behalf.
              </p>
              <dl className="mt-5 divide-y divide-slate-100 text-sm">
                {facts.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 py-2.5">
                    <dt className="text-slate-500">{k}</dt>
                    <dd className="text-right font-semibold text-slate-800">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>

          <div className="space-y-8">
            <Section title="Benefits">
              <ul className="space-y-2">
                {scheme.benefits.map((b) => (
                  <li key={b} className="flex gap-2.5 text-slate-700">
                    <Check className="mt-1 size-4 shrink-0 text-emerald-600" aria-hidden /> {b}
                  </li>
                ))}
              </ul>
              <p className="mt-4 rounded-xl bg-brand-50 p-3.5 font-bold text-brand-900">{scheme.benefitAmount}</p>
            </Section>

            <Section title="Who can apply">
              {conditions.length ? (
                <ul className="space-y-2">
                  {conditions.map((c) => (
                    <li key={c} className="flex gap-2.5 text-slate-700">
                      <Check className="mt-1 size-4 shrink-0 text-emerald-600" aria-hidden /> {c}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-slate-600">No specific conditions are listed. Check the official source.</p>
              )}
            </Section>

            {scheme.whoCannotApply.length > 0 && (
              <Section title="Who cannot apply">
                <ul className="space-y-2">
                  {scheme.whoCannotApply.map((c) => (
                    <li key={c} className="flex gap-2.5 text-slate-700">
                      <X className="mt-1 size-4 shrink-0 text-red-600" aria-hidden /> {c}
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            <Section title="Documents you may need">
              <ul className="grid gap-2 sm:grid-cols-2">
                {scheme.documents.map((d) => (
                  <li key={d} className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                    <FileText className="mt-0.5 size-4 shrink-0 text-brand-600" aria-hidden /> {d}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-slate-500">Never upload documents to unofficial websites. We do not ask for them.</p>
            </Section>

            <Section title="How to apply">
              <ol className="space-y-4">
                {scheme.applicationSteps.map((s, i) => (
                  <li key={s} className="flex gap-3.5">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-700 text-sm font-extrabold text-white">{i + 1}</span>
                    <span className="pt-1 text-slate-700">{s}</span>
                  </li>
                ))}
              </ol>
            </Section>

            <Section title="Dates & deadlines">
              <div className="flex flex-wrap items-center gap-3 text-slate-700">
                <CalendarClock className="size-5 text-brand-600" aria-hidden />
                <ApplicationBadge state={appState} />
                <span>
                  {scheme.applicationDeadline
                    ? `Deadline: ${formatDate(scheme.applicationDeadline)}`
                    : scheme.deadlineNote ?? "No deadline published in our data."}
                </span>
              </div>
              {scheme.applicationStartDate && (
                <p className="mt-2 text-sm text-slate-600">Applications open: {formatDate(scheme.applicationStartDate)}</p>
              )}
            </Section>

            {scheme.contact && (
              <Section title="Contact">
                <ul className="space-y-2 text-slate-700">
                  {scheme.contact.helpline && (
                    <li className="flex gap-2.5"><Phone className="mt-1 size-4 text-brand-600" aria-hidden /> {scheme.contact.helpline}</li>
                  )}
                  {scheme.contact.phone && (
                    <li className="flex gap-2.5"><Phone className="mt-1 size-4 text-brand-600" aria-hidden /> {scheme.contact.phone}</li>
                  )}
                  {scheme.contact.email && (
                    <li className="flex gap-2.5"><Mail className="mt-1 size-4 text-brand-600" aria-hidden /> {scheme.contact.email}</li>
                  )}
                </ul>
              </Section>
            )}

            <Section title="Frequently asked questions">
              <div className="divide-y divide-slate-100">
                {faqs.map((f) => (
                  <details key={f.q} className="group py-3">
                    <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-4 font-bold text-slate-900">
                      {f.q}
                      <span className="text-xl text-brand-600 transition group-open:rotate-45" aria-hidden>+</span>
                    </summary>
                    <p className="pb-2 pt-1 leading-relaxed text-slate-600">{f.a}</p>
                  </details>
                ))}
              </div>
            </Section>

            <Section title="Sources & verification">
              <ul className="space-y-2 text-sm">
                <li>
                  <a href={scheme.officialWebsite} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:underline">
                    Official website <ExternalLink className="size-3.5" aria-hidden />
                  </a>
                </li>
                <li>
                  <a href={scheme.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:underline">
                    Information source <ExternalLink className="size-3.5" aria-hidden />
                  </a>
                </li>
              </ul>
              <p className="mt-3 flex items-start gap-2 text-sm text-slate-600">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-slate-400" aria-hidden />
                Last verified: {scheme.lastVerifiedAt ? formatDate(scheme.lastVerifiedAt) : "never (sample data)"} · Last updated:{" "}
                {formatDate(scheme.updatedAt)}
              </p>
            </Section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
      <h2 className="mb-4 text-xl font-extrabold text-brand-950">{title}</h2>
      {children}
    </section>
  );
}
