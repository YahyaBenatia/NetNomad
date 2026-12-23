import React from 'react';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import { InfoPageShell } from '../../components/InfoPageShell';
import { FEE_SOURCES, SITE_CONFIG } from '../../config/fees';
import { buildPageMetadata } from '../../lib/seo';

export const metadata = buildPageMetadata({
  title: 'About NetNomad — Honest Cross-Border Fee Calculators',
  description:
    'Why NetNomad exists, how sample fees are clearly flagged until verified, and how freelancers paid across borders in Morocco use it for free.',
  path: '/about',
});

export default function AboutPage() {
  return (
    <InfoPageShell
      kicker="About"
      title="About NetNomad"
      summary={`${SITE_CONFIG.tagline}. Built so freelancers paid from abroad never get surprised by hidden conversion spreads or stacked withdrawal fees.`}
      updatedDate="2026-12-23"
    >
      <section className="space-y-3">
        <h2 className="text-xl font-bold text-[#0B1A2D] dark:text-[#F0F5FA]">
          Why we built this
        </h2>
        <p>
          Getting paid across borders rarely takes just one fee. A client invoice often passes
          through a freelance marketplace, then a payout wallet, and finally a currency conversion
          into Moroccan dirhams (MAD), euros (EUR), or dollars (USD). Seeing only the headline
          percentage hides the real amount that arrives in your bank account.
        </p>
        <p>
          NetNomad puts every stop on one clear screen — called{' '}
          <Link href="/" className="font-semibold text-[#047857] dark:text-[#34D399] hover:underline">
            The Money Route
          </Link>{' '}
          — so you can compare two routes side by side and quote clients with confidence.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-[#0B1A2D] dark:text-[#F0F5FA]">
          How fee accuracy works
        </h2>
        <p>
          Every fee percentage, fixed withdrawal charge, exchange rate, source URL, and check date
          lives inside a single configuration file (<code className="font-mono text-xs">config/fees.ts</code>).
          Until an entry is personally checked against the official fee page and marked verified,
          NetNomad visibly labels it as <strong>Sample value, not verified</strong>.
        </p>
        <ul className="mt-3 space-y-2 rounded-xl border border-slate-200 dark:border-[#1E3552] bg-white dark:bg-[#0D1B2E] p-5 text-sm">
          {Object.values(FEE_SOURCES).map((src) => (
            <li key={src.name} className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-[#0B1A2D] dark:text-[#F0F5FA]">{src.name}</span>
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-500 dark:text-[#8BA2BE]">
                  Checked {src.lastChecked} · {src.verified ? 'Verified' : 'Sample value'}
                </span>
                <a
                  href={src.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#047857] dark:text-[#34D399] hover:underline"
                >
                  <span>Source</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-[#0B1A2D] dark:text-[#F0F5FA]">
          Fast, private, and free to use
        </h2>
        <p>
          NetNomad has no user accounts, no backend database, and no server storage of your income
          numbers. Every calculation runs right in your browser. Shareable links only encode the
          numbers you choose to put into the URL.
        </p>
      </section>
    </InfoPageShell>
  );
}
