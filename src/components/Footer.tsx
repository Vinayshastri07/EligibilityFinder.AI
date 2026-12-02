import Link from "next/link";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="bg-brand-950 text-slate-300">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
            Helping people discover government schemes, scholarships and benefits they may qualify for — and
            pointing them to the official websites to apply.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">Product</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="hover:text-white" href="/assessment">Check my eligibility</Link></li>
            <li><Link className="hover:text-white" href="/schemes">Explore schemes</Link></li>
            <li><Link className="hover:text-white" href="/results">My results</Link></li>
            <li><Link className="hover:text-white" href="/#how-it-works">How it works</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">Trust</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="hover:text-white" href="/#trust">Accuracy & transparency</Link></li>
            <li><Link className="hover:text-white" href="/privacy">Privacy</Link></li>
            <li><Link className="hover:text-white" href="/#faq">FAQ</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-6 text-xs leading-relaxed text-slate-400 sm:px-6">
          EligibilityFinder.AI is an independent screening tool and is not affiliated with any government
          body. Results are indicative and do not guarantee approval; final decisions rest with the official
          authority. Scheme data shown in this version is sample data and is marked unverified.
        </p>
      </div>
    </footer>
  );
}
