import Link from "next/link";
import { ArrowLeft, Construction } from "lucide-react";

interface PlaceholderPageProps {
  stepNumber: string;
  title: string;
  description: string;
}

export default function PlaceholderPage({
  stepNumber,
  title,
  description,
}: PlaceholderPageProps) {
  return (
    <section className="py-20 bg-brand-cloud">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-violet/10 text-brand-violet text-xs font-bold uppercase tracking-wider">
          <Construction className="w-4 h-4" />
          Page {stepNumber} — Scheduled Next
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-brand-navy">
          {title}
        </h1>
        <p className="text-slate-600 text-base leading-relaxed">{description}</p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-gradient text-white text-sm font-semibold shadow-glow hover:opacity-95 transition-opacity"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to 01. Home
          </Link>
        </div>
      </div>
    </section>
  );
}
