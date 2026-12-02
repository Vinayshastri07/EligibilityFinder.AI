import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ResultsView } from "@/components/ResultsView";
import { getAllSchemes } from "@/data";

export const metadata: Metadata = {
  title: "Your results",
  description: "Schemes you are eligible for, potentially eligible for, or not eligible for.",
};

export default function ResultsPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6">
        <ResultsView schemes={getAllSchemes()} />
      </main>
      <Footer />
    </>
  );
}
