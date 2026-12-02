import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How EligibilityFinder.AI handles your information.",
};

const POINTS = [
  { t: "Anonymous by default", d: "You can complete the assessment without an account. In this version your answers are saved only in your own browser (local storage) and are never sent to a server." },
  { t: "Only what is needed", d: "We ask for details such as age, state and income range because scheme rules use them. Sensitive questions (category, disability, gender) are optional and can be skipped." },
  { t: "No sensitive identifiers", d: "We never ask for Aadhaar numbers or bank account numbers, and we do not ask you to upload documents." },
  { t: "You are in control", d: "Use “Clear and start fresh” in the assessment, or clear your browser data, to delete your saved answers at any time." },
  { t: "No selling of data", d: "We do not sell your data and will never show it to other users." },
  { t: "Coming with accounts", d: "When sign-in is added, profiles will be protected with database row-level security, and you will be able to delete your profile permanently." },
];

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 pb-20 pt-12 sm:px-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-brand-950 sm:text-4xl">Privacy</h1>
        <p className="mt-3 text-lg text-slate-600">Plain-language summary of how we treat your information in this version of EligibilityFinder.AI.</p>
        <div className="mt-8 space-y-4">
          {POINTS.map((p) => (
            <section key={p.t} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
              <h2 className="text-lg font-extrabold text-brand-950">{p.t}</h2>
              <p className="mt-1.5 leading-relaxed text-slate-600">{p.d}</p>
            </section>
          ))}
        </div>
        <p className="mt-8 text-sm text-slate-500">
          This summary is informational and not legal advice. A full privacy policy will be published before public launch.
        </p>
      </main>
      <Footer />
    </>
  );
}
