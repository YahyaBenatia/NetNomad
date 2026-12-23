import React from 'react';
import { UpworkCalculator } from '../../components/UpworkCalculator';
import { UPWORK_GUIDE } from '../../content/guides';
import { buildFaqSchema, buildPageMetadata } from '../../lib/seo';

export const metadata = buildPageMetadata({
  title: 'Upwork Earnings Calculator (MAD, USD, EUR)',
  description:
    'Estimate what you really keep from Upwork contracts after service fees, Payoneer or PayPal withdrawals, Direct to Local Bank, and currency conversion.',
  path: '/upwork',
});

export default function UpworkPage() {
  const faqJsonLd = buildFaqSchema(UPWORK_GUIDE.faqs);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <UpworkCalculator />
    </>
  );
}
