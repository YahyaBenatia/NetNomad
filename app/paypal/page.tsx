import React from 'react';
import { PayPalCalculator } from '../../components/PayPalCalculator';
import { PAYPAL_GUIDE } from '../../content/guides';
import { buildFaqSchema, buildPageMetadata } from '../../lib/seo';

export const metadata = buildPageMetadata({
  title: 'PayPal Fee Calculator for Morocco & Freelancers',
  description:
    'Break down PayPal international receiving fees, fixed charges, bank withdrawal cost, and currency conversion spread in MAD, USD, or EUR.',
  path: '/paypal',
});

export default function PayPalPage() {
  const faqJsonLd = buildFaqSchema(PAYPAL_GUIDE.faqs);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <PayPalCalculator />
    </>
  );
}
