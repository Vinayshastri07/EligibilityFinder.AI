import Link from "next/link";
import {
  Accessibility,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Eye,
  FileCheck2,
  GraduationCap,
  Hammer,
  Heart,
  Home,
  Landmark,
  Lock,
  MapPin,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tractor,
  UserRound,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HeroPreview } from "@/components/HeroPreview";
import { SchemeCard } from "@/components/SchemeCard";
import { DemoNotice } from "@/components/DemoNotice";
import { getAllSchemes, getPopularSchemes } from "@/data";

export const revalidate = 3600;

const AUDIENCES: { label: string; desc: string; tag: string; icon: LucideIcon }[] = [
  { label: "Students", desc: "Scholarships, education loans", tag: "scholarship", icon: GraduationCap },
  { label: "Farmers", desc: "Income support, insurance, credit", tag: "agriculture", icon: Tractor },
  { label: "Women", desc: "Pensions, cash support, enterprise", tag: "women", icon: UserRound },
  { label: "Senior citizens", desc: "Pensions and health cover", tag: "senior", icon: Heart },
  { label: "Persons with disabilities", desc: "Pensions and scholarships", tag: "disability", icon: Accessibility },
  { label: "Unemployed & job seekers", desc: "Skills, apprenticeships, work", tag: "employment", icon: Search },
  { label: "Entrepreneurs", desc: "Loans, subsidies, seed funds", tag: "business", icon: Briefcase },
  { label: "Workers & labourers", desc: "Pension and welfare cover", tag: "financial", icon: Hammer },
  { label: "Rural citizens", desc: "Housing and rural employment", tag: "housing", icon: Home },
  { label: "Low-income families", desc: "Healthcare and assistance", tag: "healthcare", icon: Users },
];

const STEPS = [
  { n: 1, title: "Tell us about yourself", desc: "Answer a few simple questions. We only ask what is needed, and every question explains why.", icon: ClipboardList },
  { n: 2, title: "We find schemes matching your profile", desc: "Our rule-based engine checks your answers against each scheme's published criteria.", icon: Sparkles },
  { n: 3, title: "Discover your benefits and apply officially", desc: "See clear reasons for every result, then continue on the official government website.", icon: FileCheck2 },
];

const FEATURES: { title: string; desc: string; icon: LucideIcon }[] = [
  { title: "Adaptive questions", desc: "Students, farmers, business owners and others each see only the questions that matter to them.", icon: ClipboardList },
  { title: "Rule-based matching", desc: "Every age, income, location and category rule is checked individually — never guessed by AI.", icon: ShieldCheck },
  { title: "Clear explanations", desc: "See why you qualify, what failed, and what information is still missing.", icon: Eye },
  { title: "Plain-language search", desc: "Type “subsidy for solar panels” or “pension for seniors” and get relevant schemes.", icon: Search },
  { title: "Official links only", desc: "Applications always happen on the official website — we never collect forms for you.", icon: Landmark },
  { title: "Built for mobile", desc: "Large tap targets, light pages and simple language for smartphones and slow networks.", icon: Smartphone },
];

const FAQS = [
  { q: "Is EligibilityFinder.AI a government website?", a: "No. We are an independent tool that helps you discover schemes. Every scheme links to its official website, where you apply." },
  { q: "Does “Eligible” mean I will get the benefit?", a: "No. It means your answers meet every rule we could check automatically. Only the official authority can approve an application after verifying your documents." },
  { q: "Do I need to create an account?", a: "No. You can complete the assessment and see your results as a guest. Your answers are kept on your own device." },
  { q: "What personal information do you collect?", a: "Only what is needed to compare with scheme rules, such as age, state and income range. We never ask for Aadhaar numbers or bank account numbers, and we don't ask you to upload documents." },
  { q: "Is the scheme data accurate?", a: "This version uses sample data that is clearly marked unverified. In the full product each scheme shows its official source and the date it was last verified, and outdated listings are flagged." },
  { q: "Can I skip questions?", a: "Yes. Sensitive or optional questions have a Skip button. Skipped answers simply mean some schemes will show as “potentially eligible” until you add that information." },
];

export default function HomePage() {
  const schemes = getAllSchemes();
  const popular = getPopularSchemes();
  const now = new Date();
  const stateCount = new Set(schemes.map((s) => s.state).filter(Boolean)).size;

  const stats = [
    { value: `${schemes.length}`, label: "Sample schemes in this demo" },
    { value: `${stateCount + 1}`, label: "States and central coverage" },
    { value: "12", label: "Beneficiary groups supported" },
    { value: "0", label: "Aadhaar or bank numbers asked" },
  ];

  return (
    <>
      <Navbar />
      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 via-white to-[#f8faff]">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
            <div className="animate-fade-up">
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-brand-800 shadow-soft ring-1 ring-brand-100">
                <Lock className="size-3.5 text-emerald-600" aria-hidden /> Free · No sign-up · Private by design
              </span>
              <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight text-brand-950 sm:text-5xl lg:text-6xl">
                Find Government Schemes You&apos;re Eligible For.
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
                Discover scholarships, subsidies, financial assistance, and benefits that match your profile. One simple assessment. Opportunities you may have never known existed.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/assessment" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-brand-700 px-8 text-base font-bold text-white shadow-lift transition hover:bg-brand-800">
                  Check My Eligibility <ArrowRight className="size-5" aria-hidden />
                </Link>
                <Link href="/schemes" className="inline-flex min-h-14 items-center justify-center rounded-2xl border border-slate-300 bg-white px-8 text-base font-bold text-slate-800 shadow-soft transition hover:border-brand-300 hover:bg-brand-50">
                  Explore Schemes
                </Link>
              </div>
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-slate-600">
                {["Takes about 2 minutes", "Official links only", "Skip any optional question"].map((t) => (
                  <li key={t} className="flex items-center gap-1.5">
                    <CheckCircle2 className="size-4 text-emerald-600" aria-hidden /> {t}
                  </li>
                ))}
              </ul>
            </div>
            <HeroPreview />
          </div>
        </section>

        {/* Stats */}
        <section className="border-y border-slate-200 bg-white" aria-label="Key facts">
          <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-10 text-center sm:px-6 md:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="text-4xl font-extrabold text-brand-800">{s.value}</dd>
                <p className="mt-1 text-sm font-medium text-slate-600" aria-hidden>{s.label}</p>
              </div>
            ))}
          </dl>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-20 mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <SectionHeading kicker="How it works" title="Three simple steps to your benefits" />
          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="relative rounded-3xl border border-slate-200 bg-white p-7 shadow-soft">
                <span className="grid size-12 place-items-center rounded-2xl bg-brand-700 text-white">
                  <s.icon className="size-6" aria-hidden />
                </span>
                <span className="absolute right-6 top-5 text-5xl font-extrabold text-brand-100" aria-hidden>{s.n}</span>
                <h3 className="mt-5 text-xl font-extrabold text-brand-950">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-slate-600">{s.desc}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Audiences */}
        <section className="bg-white py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeading kicker="Who it is for" title="Support for every stage of life" sub="You are not limited to one group — a person can be a student and a farmer at the same time." />
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {AUDIENCES.map((a) => (
                <Link key={a.label} href={`/schemes?tag=${a.tag}`} className="group rounded-2xl border border-slate-200 bg-[#f8faff] p-5 transition hover:-translate-y-0.5 hover:border-brand-300 hover:bg-white hover:shadow-lift">
                  <span className="grid size-11 place-items-center rounded-xl bg-white text-brand-700 shadow-soft transition group-hover:bg-brand-700 group-hover:text-white">
                    <a.icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="mt-4 text-base font-extrabold text-brand-950">{a.label}</h3>
                  <p className="mt-1 text-sm text-slate-600">{a.desc}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Popular schemes */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading align="left" kicker="Popular schemes" title="Schemes people look for most" />
            <Link href="/schemes" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:underline">
              View all schemes <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <div className="mt-6"><DemoNotice /></div>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {popular.map((s) => (
              <SchemeCard key={s.id} scheme={s} now={now} />
            ))}
          </div>
        </section>

        {/* Features */}
        <section className="bg-brand-950 py-20 text-white">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeading dark kicker="Features" title="Built to be simple, honest and fast" />
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => (
                <div key={f.title} className="rounded-2xl border border-white/10 bg-white/5 p-6">
                  <span className="grid size-11 place-items-center rounded-xl bg-white/10 text-emerald-300">
                    <f.icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="mt-4 text-lg font-extrabold">{f.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Trust */}
        <section id="trust" className="scroll-mt-20 mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <SectionHeading kicker="Trust & transparency" title="We never overpromise" sub="Finding the right scheme matters. So does telling you the truth about what we know." />
          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-7">
              <h3 className="flex items-center gap-2 text-lg font-extrabold text-emerald-900"><ShieldCheck className="size-5" aria-hidden /> What we do</h3>
              <ul className="mt-4 space-y-3 text-emerald-950">
                {[
                  "Check every eligibility rule individually using transparent logic.",
                  "Show the official source and last verified date for each scheme.",
                  "Flag unverified, outdated or closed schemes clearly.",
                  "Explain why you qualify, or why you do not.",
                  "Send you to the official website to apply.",
                ].map((t) => (
                  <li key={t} className="flex gap-2.5"><CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" aria-hidden /> {t}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-soft">
              <h3 className="flex items-center gap-2 text-lg font-extrabold text-brand-950"><Lock className="size-5" aria-hidden /> What we never do</h3>
              <ul className="mt-4 space-y-3 text-slate-700">
                {[
                  "Ask for your Aadhaar number or bank account number.",
                  "Ask you to upload sensitive documents.",
                  "Guarantee that you will receive a benefit.",
                  "Let AI decide your eligibility.",
                  "Sell your data or show it to other users.",
                ].map((t) => (
                  <li key={t} className="flex gap-2.5"><Wallet className="mt-0.5 size-5 shrink-0 text-brand-500" aria-hidden /> {t}</li>
                ))}
              </ul>
            </div>
          </div>
          <p className="mt-6 flex items-start gap-2 text-sm text-slate-600">
            <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
            Built for India first, with an architecture ready for more states, languages and countries. <Link href="/privacy" className="font-bold text-brand-700 hover:underline">Read our privacy approach</Link>.
          </p>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-20 bg-white py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <SectionHeading kicker="FAQ" title="Questions people ask" />
            <div className="mt-10 divide-y divide-slate-200 rounded-2xl border border-slate-200">
              {FAQS.map((f) => (
                <details key={f.q} className="group px-5 py-2">
                  <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-4 text-base font-bold text-slate-900">
                    {f.q}
                    <span className="text-2xl text-brand-600 transition group-open:rotate-45" aria-hidden>+</span>
                  </summary>
                  <p className="pb-4 leading-relaxed text-slate-600">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="rounded-3xl bg-gradient-to-br from-brand-800 to-brand-950 px-6 py-14 text-center text-white shadow-lift sm:px-12">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Ready to see what you may qualify for?</h2>
            <p className="mx-auto mt-3 max-w-xl text-brand-100">It takes about two minutes and no sign-up.</p>
            <Link href="/assessment" className="mt-8 inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-white px-8 text-base font-bold text-brand-900 shadow-soft transition hover:bg-brand-50">
              Check My Eligibility <ArrowRight className="size-5" aria-hidden />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

function SectionHeading({
  kicker,
  title,
  sub,
  dark = false,
  align = "center",
}: {
  kicker: string;
  title: string;
  sub?: string;
  dark?: boolean;
  align?: "center" | "left";
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className={`text-sm font-extrabold uppercase tracking-widest ${dark ? "text-emerald-300" : "text-emerald-600"}`}>{kicker}</p>
      <h2 className={`mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl ${dark ? "text-white" : "text-brand-950"}`}>{title}</h2>
      {sub && <p className={`mt-3 text-lg ${dark ? "text-slate-300" : "text-slate-600"}`}>{sub}</p>}
    </div>
  );
}
