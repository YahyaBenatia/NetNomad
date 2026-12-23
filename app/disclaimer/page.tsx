import React from 'react';
import { ExternalLink } from 'lucide-react';
import { InfoPageShell } from '../../components/InfoPageShell';
import { FEE_SOURCES } from '../../config/fees';
import { buildPageMetadata } from '../../lib/seo';

export const metadata = buildPageMetadata({
  title: 'Disclaimer — Independent Tool | NetNomad',
  description:
    'NetNomad is an independent website and is not affiliated with, endorsed by, or sponsored by Upwork, Fiverr, Freelancer.com, Deel, Stripe, Wise, PayPal, or Payoneer.',
  path: '/disclaimer',
});

export default function DisclaimerPage() {
  return (
    <InfoPageShell
      kicker="Disclaimer"
      title="Independent tool disclaimer"
      summary="NetNomad is an independent project built for freelancers. It is not affiliated with, endorsed by, or sponsored by Upwork, Fiverr, Freelancer.com, Deel, Stripe, Wise, PayPal, or Payoneer."
      updatedDate="2026-12-23"
    >
      <section className="space-y-3">
        <h2 className="text-xl font-bold text-[#0B1A2D] dark:text-[#F0F5FA]">
          No affiliation or trademark ownership
        </h2>
        <p>
          &ldquo;Upwork&rdquo;, &ldquo;Fiverr&rdquo;, &ldquo;Freelancer.com&rdquo;,
          &ldquo;Deel&rdquo;, &ldquo;Stripe&rdquo;, &ldquo;Wise&rdquo;, &ldquo;PayPal&rdquo;, and
          &ldquo;Payoneer&rdquo; are trademarks and registered service marks belonging to their
          respective owners. Their names are used on NetNomad solely to identify the services whose
          public fee structures freelancers compare.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-[#0B1A2D] dark:text-[#F0F5FA]">
          Sample values vs. official rates
        </h2>
        <p>
          Any fee or exchange rate labeled <strong>Sample value, not verified</strong> is a
          placeholder estimate meant to demonstrate how costs add up across stops. Actual exchange
          rates change every minute, and each provider may change fees without notice.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-[#0B1A2D] dark:text-[#F0F5FA]">
          Check official fee pages directly
        </h2>
        <ul className="space-y-2.5 text-sm">
          {Object.values(FEE_SOURCES).map((src) => (
            <li key={src.name}>
              <a
                href={src.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-[#047857] dark:text-[#34D399] hover:underline underline-offset-4"
              >
                <span>{src.officialLabel}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </InfoPageShell>
  );
}
