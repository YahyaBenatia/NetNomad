import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { MoneyRoute } from '../components/MoneyRoute';
import { AdSlot } from '../components/AdSlot';
import { HomeFaqSection } from '../components/HomeFaqSection';
import { HOME_FAQS } from '../content/guides';
import { buildFaqSchema, buildPageMetadata, buildWebAppSchema } from '../lib/seo';

export const metadata = buildPageMetadata({
  title: 'NetNomad — Freelancer Fee & Payout Calculators',
  description:
    'Trace Upwork, Fiverr, Freelancer.com, Deel, Stripe, Wise, PayPal, and Payoneer fees in MAD, USD, or EUR. Compare two payout routes side by side.',
  path: '/',
});

const CALCULATOR_CARDS = [
  {
    href: '/upwork',
    index: '01',
    title: 'Upwork earnings',
    description:
      'Break down the service fee, Payoneer, Wise, or PayPal transfer, Direct to Local Bank, and currency gap.',
    meta: 'Contract to bank',
  },
  {
    href: '/fiverr',
    index: '02',
    title: 'Fiverr earnings',
    description:
      'See what remains after Fiverr commission, withdrawal fee, and exchange-rate conversion to MAD.',
    meta: 'Gig order to bank',
  },
  {
    href: '/freelancer',
    index: '03',
    title: 'Freelancer.com earnings',
    description:
      'Factor in the 10% project fee (or $5 minimum), withdrawal method, and final conversion rate.',
    meta: 'Project to bank',
  },
  {
    href: '/deel',
    index: '04',
    title: 'Deel contractor payout',
    description:
      'Compare local bank, Wise, Payoneer, and PayPal withdrawals from your Deel contractor balance.',
    meta: 'Payroll to bank',
  },
  {
    href: '/stripe',
    index: '05',
    title: 'Stripe fees',
    description:
      'Estimate card processing, international card surcharges, and FX conversion on direct client payments.',
    meta: 'Card payment',
  },
  {
    href: '/wise',
    index: '06',
    title: 'Wise transfers',
    description:
      'Check low mid-market FX conversion spreads and transfer charges when receiving USD or EUR.',
    meta: 'Multi-currency account',
  },
  {
    href: '/paypal',
    index: '07',
    title: 'PayPal fees',
    description:
      'Check international receiving fees, fixed charges, withdrawal cost, and conversion markup.',
    meta: 'Direct client invoice',
  },
  {
    href: '/payoneer',
    index: '08',
    title: 'Payoneer withdrawal',
    description:
      'Estimate what your Payoneer balance turns into after ACH or card receiving fees and FX spread.',
    meta: 'Wallet to bank',
  },
  {
    href: '/quote',
    index: '09',
    title: 'What should I charge?',
    description:
      'Start from the exact take-home amount you want in MAD, USD, or EUR and get the price to quote.',
    meta: 'Reverse calculator',
    highlight: true,
  },
];

export default function HomePage() {
  const webAppJsonLd = buildWebAppSchema();
  const faqJsonLd = buildFaqSchema(HOME_FAQS);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <MoneyRoute />

      {/* Dedicated calculator directory */}
      <section
        aria-labelledby="calculators-heading"
        className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="calculators-heading"
              className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1A2D] dark:text-[#F0F5FA]"
            >
              Every fee calculator in one place
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-[#94A9C2]">
              Pick a platform to inspect line-by-line fees, worked examples, and official fee links.
            </p>
          </div>
          <Link
            href="/about"
            className="text-sm font-medium text-[#047857] dark:text-[#34D399] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            How NetNomad checks fees
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CALCULATOR_CARDS.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className={`group flex flex-col justify-between rounded-2xl border p-6 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
                card.highlight
                  ? 'border-[#047857]/40 dark:border-[#34D399]/35 bg-emerald-50/50 dark:bg-[#0B2228] hover:border-[#047857] dark:hover:border-[#34D399]'
                  : 'border-slate-200 dark:border-[#1E3552] bg-white dark:bg-[#0D1B2E] hover:border-[#047857]/60 dark:hover:border-[#34D399]/50'
              }`}
            >
              <div>
                <p className="font-mono text-xs text-slate-500 dark:text-[#8BA2BE]">
                  {card.index} <span aria-hidden="true">·</span> {card.meta}
                </p>
                <h3 className="mt-2.5 text-xl font-bold text-[#0B1A2D] dark:text-[#F0F5FA] group-hover:text-[#047857] dark:group-hover:text-[#34D399] transition-colors">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#A3B6CC] max-w-xl">
                  {card.description}
                </p>
              </div>
              <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#047857] dark:text-[#34D399]">
                <span>Open calculator</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </div>
            </Link>
          ))}
        </div>

        {/* Fixed-size mid-page ad space */}
        <AdSlot slotId="home-mid-page" placement="mid-page" />

        {/* Home FAQ section */}
        <div className="border-t border-slate-200 dark:border-[#1E3552] pt-10">
          <h2 className="text-2xl font-bold tracking-tight text-[#0B1A2D] dark:text-[#F0F5FA]">
            Common questions
          </h2>
          <HomeFaqSection faqs={HOME_FAQS} />
        </div>
      </section>
    </>
  );
}
