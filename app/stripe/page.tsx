import React from 'react';
import { StripeCalculator } from '../../components/StripeCalculator';
import { STRIPE_GUIDE } from '../../content/guides';
import { buildFaqSchema, buildPageMetadata } from '../../lib/seo';

export const metadata = buildPageMetadata({
  title: 'Stripe Fee Calculator (MAD, USD, EUR)',
  description:
    'Estimate Stripe card processing fees, international card surcharges, currency conversion spreads, and bank payout amounts for cross-border freelancers.',
  path: '/stripe',
});

export default function StripePage() {
  const faqJsonLd = buildFaqSchema(STRIPE_GUIDE.faqs);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <StripeCalculator />
    </>
  );
}
