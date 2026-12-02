import type { Metadata } from "next";
import { AssessmentClient } from "@/components/AssessmentClient";

export const metadata: Metadata = {
  title: "Check my eligibility",
  description: "Answer a few simple questions and discover the schemes that match your profile. No sign-up needed.",
};

export default function AssessmentPage() {
  return <AssessmentClient />;
}
