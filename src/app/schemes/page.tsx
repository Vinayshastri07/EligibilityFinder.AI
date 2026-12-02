import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { DemoNotice } from "@/components/DemoNotice";
import { SchemeBrowser } from "@/components/SchemeBrowser";
import { getAllSchemes } from "@/data";

export const metadata: Metadata = {
  title: "Explore schemes",
  description: "Search and filter government, NGO and private schemes, scholarships, subsidies and benefits.",
};

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tag?: string }>;
}) {
  const { q, tag } = await searchParams;
  const schemes = getAllSchemes();

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6">
        <div className="mb-6 max-w-2xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-brand-950 sm:text-4xl">Explore schemes</h1>
          <p className="mt-2 text-slate-600">
            Search in plain language or browse by category. Complete the eligibility check to see which schemes you
            may qualify for.
          </p>
        </div>
        <div className="mb-6">
          <DemoNotice />
        </div>
        <SchemeBrowser schemes={schemes} mode="explore" initialQuery={q ?? ""} initialTag={tag ?? "all"} />
      </main>
      <Footer />
    </>
  );
}
