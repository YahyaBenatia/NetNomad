import React from 'react';
import { QuoteCalculator } from '../../components/QuoteCalculator';
import { QUOTE_GUIDE } from '../../content/guides';
import { buildFaqSchema, buildPageMetadata } from '../../lib/seo';

export const metadata = buildPageMetadata({
  title: 'What Should I Charge? Reverse Freelance Calculator',
  description:
    'Enter the exact MAD, USD, or EUR you want to keep in your bank account and calculate the exact price to quote after Upwork, Fiverr, PayPal, or Payoneer fees.',
  path: '/quote',
});

export default function QuotePage() {
  const faqJsonLd = buildFaqSchema(QUOTE_GUIDE.faqs);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <QuoteCalculator />
    </>
  );
}
