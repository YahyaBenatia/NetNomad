import React from 'react';
import { Mail } from 'lucide-react';
import { InfoPageShell } from '../../components/InfoPageShell';
import { SITE_CONFIG } from '../../config/fees';
import { buildPageMetadata } from '../../lib/seo';

export const metadata = buildPageMetadata({
  title: 'Contact NetNomad — Report a Fee Update or Bug',
  description:
    'Spot a changed Upwork, Fiverr, PayPal, or Payoneer fee? Email NetNomad directly to report an update, suggest a payout route, or ask a question.',
  path: '/contact',
});

export default function ContactPage() {
  return (
    <InfoPageShell
      kicker="Contact"
      title="Get in touch"
      summary="Spotted a fee change on Upwork, Fiverr, PayPal, or Payoneer? Let us know so we can check the official pricing page and keep the config accurate."
    >
      <div className="rounded-2xl border border-slate-200 dark:border-[#1E3552] bg-white dark:bg-[#0D1B2E] p-6">
        <div className="flex items-start gap-3">
          <Mail className="mt-1 h-5 w-5 shrink-0 text-[#047857] dark:text-[#34D399]" aria-hidden="true" />
          <div>
            <h2 className="text-lg font-bold text-[#0B1A2D] dark:text-[#F0F5FA]">
              Direct email
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-[#A3B6CC]">
              Because NetNomad has no backend server or database, sending an email directly is the
              fastest way to reach us:
            </p>
            <p className="mt-3">
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}?subject=NetNomad%20feedback`}
                className="font-mono text-base font-semibold text-[#047857] dark:text-[#34D399] underline underline-offset-4 hover:opacity-85"
              >
                {SITE_CONFIG.contactEmail}
              </a>
            </p>
          </div>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-[#0B1A2D] dark:text-[#F0F5FA]">
          Helpful details when reporting a fee update
        </h2>
        <ul className="list-disc space-y-2 ps-5">
          <li>The platform or wallet name (Upwork, Fiverr, PayPal, or Payoneer).</li>
          <li>The official pricing or help page URL where you saw the fee.</li>
          <li>Your withdrawal currency and country (for example, USD to MAD in Morocco).</li>
          <li>Whether the fee is a percentage, a flat charge, or an exchange-rate spread.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-bold text-[#0B1A2D] dark:text-[#F0F5FA]">
          Important note
        </h2>
        <p>
          NetNomad cannot access your Upwork, Fiverr, PayPal, or Payoneer account or help resolve
          held payments. Please contact those companies directly for account-specific support.
        </p>
      </section>
    </InfoPageShell>
  );
}
