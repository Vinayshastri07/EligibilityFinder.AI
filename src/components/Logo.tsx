import Link from "next/link";
import { BadgeCheck } from "lucide-react";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="EligibilityFinder.AI home">
      <span className="grid size-9 place-items-center rounded-xl bg-brand-700 text-white shadow-soft">
        <BadgeCheck className="size-5" aria-hidden />
      </span>
      <span className={`text-lg font-extrabold tracking-tight ${light ? "text-white" : "text-brand-950"}`}>
        EligibilityFinder<span className={light ? "text-emerald-300" : "text-emerald-600"}>.AI</span>
      </span>
    </Link>
  );
}
