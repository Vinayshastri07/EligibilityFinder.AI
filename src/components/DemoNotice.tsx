import { Info } from "lucide-react";

export function DemoNotice({ children }: { children?: React.ReactNode }) {
  return (
    <div className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900" role="note">
      <Info className="mt-0.5 size-5 shrink-0 text-amber-600" aria-hidden />
      <p className="leading-relaxed">
        {children ?? (
          <>
            <strong>Sample data notice.</strong> This version uses a demonstration dataset. Every scheme is marked
            “unverified”, amounts and dates are approximate, and NGO / private listings are fictional. Always confirm
            details on the official website before applying.
          </>
        )}
      </p>
    </div>
  );
}
