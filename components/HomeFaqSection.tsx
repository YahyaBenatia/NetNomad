'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FaqItem } from '../lib/seo';

export function HomeFaqSection({ faqs }: { faqs: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="mt-6 divide-y divide-slate-200 dark:divide-[#1E3552] border-y border-slate-200 dark:border-[#1E3552]">
      {faqs.map((faq, idx) => {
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
  );
}
