import React from 'react';
import { InfoPageShell } from '../../components/InfoPageShell';
import { SITE_CONFIG } from '../../config/fees';
import { buildPageMetadata } from '../../lib/seo';

export const metadata = buildPageMetadata({
  title: 'Privacy Policy — Cookies & Google Ads | NetNomad',
  description:
    'Read how NetNomad handles browser storage, calculator inputs, cookies, and Google advertising on this free static website.',
  path: '/privacy',
});

export default function PrivacyPage() {
  return (
    <InfoPageShell
      kicker="Legal"
      title="Privacy Policy"
      summary="NetNomad is designed to stay lightweight and private. This page explains what happens with your inputs, browser preferences, cookies, and advertising."
      updatedDate="2026-12-23"
    >
      <section className="space-y-3">
        <h2 className="text-xl font-bold text-[#0B1A2D] dark:text-[#F0F5FA]">
          1. Calculator inputs stay in your browser
        </h2>
        <p>
          We do not require login, accounts, or personal details to use any calculator. Every
          amount, fee setting, and exchange rate you type is processed locally inside your web
          browser and is never sent to or stored in a NetNomad database.
        </p>
        <p>
          If you use the <strong>Share link</strong> feature inside The Money Route, the chosen
          amount, currencies, routes, and rate are placed in the page URL query string so you can
          copy and share it yourself.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-[#0B1A2D] dark:text-[#F0F5FA]">
          2. Local browser storage
        </h2>
        <p>
          NetNomad stores only one preference in your browser&apos;s local storage: your chosen
          display theme (Night flight dark mode or light mode). You can clear this anytime in your
          browser settings.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-[#0B1A2D] dark:text-[#F0F5FA]">
          3. Cookies and Google Ads
        </h2>
        <p>
          To keep NetNomad free, pages include reserved advertising spaces that may serve ads from
          third-party vendors, including Google AdSense.
        </p>
        <ul className="list-disc space-y-2 ps-5">
          <li>
            Third-party vendors, including Google, use cookies to serve ads based on a user&apos;s
            prior visits to this website or other websites.
          </li>
          <li>
            Google&apos;s use of advertising cookies enables it and its partners to serve ads to
            users based on their visit to NetNomad and/or other sites on the Internet.
          </li>
          <li>
            You may opt out of personalized advertising by visiting{' '}
            <a
              href="https://adssettings.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#047857] dark:text-[#34D399] underline underline-offset-4"
            >
              Google Ads Settings
            </a>{' '}
            or by visiting{' '}
            <a
              href="https://www.aboutads.info/choices/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#047857] dark:text-[#34D399] underline underline-offset-4"
            >
              aboutads.info
            </a>
            .
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-[#0B1A2D] dark:text-[#F0F5FA]">
          4. External links
        </h2>
        <p>
          NetNomad links directly to official pricing and help pages on Upwork, Fiverr,
          Freelancer.com, Deel, Stripe, Wise, PayPal, Payoneer, Bank Al-Maghrib, and the European
          Central Bank. Those websites follow their own privacy policies and cookie notices.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-[#0B1A2D] dark:text-[#F0F5FA]">
          5. Questions about this policy
        </h2>
        <p>
          If you have any questions about privacy or cookies on NetNomad, email{' '}
          <a
            href={`mailto:${SITE_CONFIG.contactEmail}`}
            className="font-medium text-[#047857] dark:text-[#34D399] underline underline-offset-4"
          >
            {SITE_CONFIG.contactEmail}
          </a>
          .
        </p>
      </section>
    </InfoPageShell>
  );
}
