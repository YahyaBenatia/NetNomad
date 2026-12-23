import React from 'react';
import { FreelancerCalculator } from '../../components/FreelancerCalculator';
import { FREELANCER_GUIDE } from '../../content/guides';
import { buildFaqSchema, buildPageMetadata } from '../../lib/seo';

export const metadata = buildPageMetadata({
  title: 'Freelancer.com Earnings Calculator (MAD, USD, EUR)',
  description:
    'See what really lands in your account from Freelancer.com projects after the 10% fee or $5 minimum, Payoneer/PayPal/Wise withdrawal, and FX spread.',
  path: '/freelancer',
});

export default function FreelancerPage() {
  const faqJsonLd = buildFaqSchema(FREELANCER_GUIDE.faqs);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <FreelancerCalculator />
    </>
  );
}
