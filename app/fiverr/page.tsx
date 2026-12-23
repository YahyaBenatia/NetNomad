import React from 'react';
import { FiverrCalculator } from '../../components/FiverrCalculator';
import { FIVERR_GUIDE } from '../../content/guides';
import { buildFaqSchema, buildPageMetadata } from '../../lib/seo';

export const metadata = buildPageMetadata({
  title: 'Fiverr Earnings Calculator (MAD, USD, EUR)',
  description:
    'Calculate your real Fiverr seller payout after commission, Payoneer or PayPal transfer fees, and exchange-rate spreads into Moroccan dirhams or euros.',
  path: '/fiverr',
});

export default function FiverrPage() {
  const faqJsonLd = buildFaqSchema(FIVERR_GUIDE.faqs);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <FiverrCalculator />
    </>
  );
}
