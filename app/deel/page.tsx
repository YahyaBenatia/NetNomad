import React from 'react';
import { DeelCalculator } from '../../components/DeelCalculator';
import { DEEL_GUIDE } from '../../content/guides';
import { buildFaqSchema, buildPageMetadata } from '../../lib/seo';

export const metadata = buildPageMetadata({
  title: 'Deel Contractor Payout Calculator (MAD, USD, EUR)',
  description:
    'Estimate your net Deel contractor payout across local bank transfer, Wise, Payoneer, or PayPal withdrawals including FX conversion to MAD, USD, or EUR.',
  path: '/deel',
});

export default function DeelPage() {
  const faqJsonLd = buildFaqSchema(DEEL_GUIDE.faqs);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <DeelCalculator />
    </>
  );
}
