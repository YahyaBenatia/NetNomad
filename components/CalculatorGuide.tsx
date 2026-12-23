'use client';

import React, { useState } from 'react';
import { ChevronDown, ExternalLink } from 'lucide-react';
import type { CalculatorGuideContent } from '../content/guides';
import { AdSlot } from './AdSlot';

interface CalculatorGuideProps {
  guide: CalculatorGuideContent;
  sourceUrl: string;
  sourceLabel: string;
  lastChecked: string;
  verified: boolean;
  adSlotId: string;
}

export function CalculatorGuide({
  guide,
  sourceUrl,
  sourceLabel,
  lastChecked,
  verified,
  adSlotId,
}: CalculatorGuideProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-12">
      <AdSlot slotId={adSlotId} placement="mid-page" />

      <section className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
        <div className="lg:col-span-6 space-y-4">
          <h2 className="text-2xl font-bold tracking-tight text-[#0B1A2D] dark:text-[#F0F5FA]">
            {guide.howItWorksTitle}
          </h2>
          <div className="space-y-3.5 text-[15px] leading-relaxed text-slate-700 dark:text-[#B4C5D8]">
            {guide.howItWorksParagraphs.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
          <div className="pt-3 text-sm text-slate-600 dark:text-[#94A9C2]">
            <a
              href={sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-[#047857] dark:text-[#34D399] hover:underline underline-offset-4"
            >
              <span>Official fee page: {sourceLabel}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <span className="mx-2 text-slate-400" aria-hidden="true">·</span>
            <span>
              Last checked {lastChecked} ({verified ? 'Verified' : 'Sample value, not verified'})
            </span>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-[#1E3552] bg-white dark:bg-[#0D1B2E] p-6">
          <h3 className="text-lg font-bold text-[#0B1A2D] dark:text-[#F0F5FA]">
            {guide.workedExampleTitle}
          </h3>
          <p className="mt-2 text-sm text-slate-600 dark:text-[#94A9C2]">
            {guide.workedExampleIntro}
          </p>
          <dl className="mt-5 divide-y divide-slate-200 dark:divide-[#1E3552] text-sm">
            {guide.workedExampleRows.map((row, idx) => (
              <div key={idx} className="flex items-center justify-between gap-4 py-3">
                <dt
                  className={
                    row.kind === 'net'
                      ? 'font-semibold text-[#0B1A2D] dark:text-[#F0F5FA]'
                      : 'text-slate-600 dark:text-[#B4C5D8]'
                  }
                >
                  {row.label}
                </dt>
                <dd
                  className={`font-mono tabular-nums whitespace-nowrap shrink-0 font-semibold ${
                    row.kind === 'fee'
                      ? 'text-[#B45309] dark:text-[#F59E0B]'
                      : row.kind === 'net'
                        ? 'text-[#047857] dark:text-[#34D399]'
                        : 'text-[#0B1A2D] dark:text-[#F0F5FA]'
                  }`}
                >
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-xs leading-relaxed text-slate-500 dark:text-[#7E94B0]">
            {guide.workedExampleNote}
          </p>
        </div>
      </section>

      <section aria-labelledby="faq-heading" className="border-t border-slate-200 dark:border-[#1E3552] pt-10">
        <h2
          id="faq-heading"
          className="text-2xl font-bold tracking-tight text-[#0B1A2D] dark:text-[#F0F5FA]"
        >
          Frequently asked questions
        </h2>
        <div className="mt-6 divide-y divide-slate-200 dark:divide-[#1E3552] border-y border-slate-200 dark:border-[#1E3552]">
          {guide.faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={faq.question}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full min-h-[52px] items-center justify-between gap-4 py-4 text-start text-[15px] font-semibold text-[#0B1A2D] dark:text-[#F0F5FA] hover:text-[#047857] dark:hover:text-[#34D399] transition-colors"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-500 dark:text-[#94A9C2] transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <p className="pb-4 pe-8 text-sm leading-relaxed text-slate-600 dark:text-[#B4C5D8]">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
