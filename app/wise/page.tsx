import React from 'react';
import { WiseCalculator } from '../../components/WiseCalculator';
import { WISE_GUIDE } from '../../content/guides';
import { buildFaqSchema, buildPageMetadata } from '../../lib/seo';

export const metadata = buildPageMetadata({
  title: 'Wise Transfer & Fee Calculator (MAD, USD, EUR)',
  description:
    'Calculate how much you keep on Wise after receiving fees, transfer charges, and low mid-market currency conversion spreads when moving USD or EUR to MAD.',
  path: '/wise',
});

export default function WisePage() {
  const faqJsonLd = buildFaqSchema(WISE_GUIDE.faqs);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <WiseCalculator />
    </>
  );
}
