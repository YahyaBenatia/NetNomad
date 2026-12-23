import React from 'react';
import { PayoneerCalculator } from '../../components/PayoneerCalculator';
import { PAYONEER_GUIDE } from '../../content/guides';
import { buildFaqSchema, buildPageMetadata } from '../../lib/seo';

export const metadata = buildPageMetadata({
  title: 'Payoneer Withdrawal Fee Calculator (Morocco MAD)',
  description:
    'See how much lands in your Moroccan bank from Payoneer after marketplace, ACH, or card receiving fees and the hidden exchange-rate markup.',
  path: '/payoneer',
});

export default function PayoneerPage() {
  const faqJsonLd = buildFaqSchema(PAYONEER_GUIDE.faqs);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <PayoneerCalculator />
    </>
  );
}
