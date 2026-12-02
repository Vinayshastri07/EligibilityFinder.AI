"use client";

import { useProfile } from "@/lib/profile-store";
import { Wizard } from "./Wizard";

export function AssessmentClient() {
  const { profile, ready } = useProfile();

  if (!ready) {
    return (
      <div className="grid min-h-screen place-items-center" aria-busy="true">
        <div className="size-10 animate-spin rounded-full border-4 border-brand-200 border-t-brand-700" role="status" aria-label="Loading" />
      </div>
    );
  }
  return <Wizard initial={profile ?? { roles: [] }} hasSaved={Boolean(profile)} />;
}
