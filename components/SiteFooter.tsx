import React from 'react';
import Link from 'next/link';
import { LogoMark } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import { SITE_CONFIG } from '../config/fees';

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-slate-200 dark:border-[#1E3552] bg-white/70 dark:bg-[#050D18]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#0B1A2D] dark:text-[#F0F5FA]"
            >
              <LogoMark className="h-7 w-7" />
              <span className="font-[family-name:var(--font-display)]">{SITE_CONFIG.name}</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-[#94A9C2]">
              {SITE_CONFIG.tagline}. Free fee calculators built for cross-border freelancers,
              especially in Morocco.
            </p>
            <div className="mt-5">
              <ThemeToggle compact />
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[#0B1A2D] dark:text-[#F0F5FA]">
              Calculators
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600 dark:text-[#94A9C2]">
              <li>
                <Link href="/" className="hover:text-[#047857] dark:hover:text-[#34D399] transition-colors">
                  The Money Route
                </Link>
              </li>
              <li>
                <Link href="/upwork" className="hover:text-[#047857] dark:hover:text-[#34D399] transition-colors">
                  Upwork earnings
                </Link>
              </li>
              <li>
                <Link href="/fiverr" className="hover:text-[#047857] dark:hover:text-[#34D399] transition-colors">
                  Fiverr earnings
                </Link>
              </li>
              <li>
                <Link href="/freelancer" className="hover:text-[#047857] dark:hover:text-[#34D399] transition-colors">
                  Freelancer.com
                </Link>
              </li>
              <li>
                <Link href="/deel" className="hover:text-[#047857] dark:hover:text-[#34D399] transition-colors">
                  Deel payout
                </Link>
              </li>
              <li>
                <Link href="/stripe" className="hover:text-[#047857] dark:hover:text-[#34D399] transition-colors">
                  Stripe fees
                </Link>
              </li>
              <li>
                <Link href="/wise" className="hover:text-[#047857] dark:hover:text-[#34D399] transition-colors">
                  Wise transfers
                </Link>
              </li>
              <li>
                <Link href="/paypal" className="hover:text-[#047857] dark:hover:text-[#34D399] transition-colors">
                  PayPal fees
                </Link>
              </li>
              <li>
                <Link href="/payoneer" className="hover:text-[#047857] dark:hover:text-[#34D399] transition-colors">
                  Payoneer withdrawal
                </Link>
              </li>
              <li>
                <Link href="/quote" className="hover:text-[#047857] dark:hover:text-[#34D399] transition-colors">
                  What should I charge?
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[#0B1A2D] dark:text-[#F0F5FA]">
              Information
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600 dark:text-[#94A9C2]">
              <li>
                <Link href="/about" className="hover:text-[#047857] dark:hover:text-[#34D399] transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#047857] dark:hover:text-[#34D399] transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="hover:text-[#047857] dark:hover:text-[#34D399] transition-colors">
                  Disclaimer
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#047857] dark:hover:text-[#34D399] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#047857] dark:hover:text-[#34D399] transition-colors">
                  Terms of Use
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[#0B1A2D] dark:text-[#F0F5FA]">
              Languages & Independence
            </h2>
            <p className="mt-3 text-sm text-slate-600 dark:text-[#94A9C2]">
              English (active) <span aria-hidden="true">·</span> Français (planned){' '}
              <span aria-hidden="true">·</span> العربية RTL (planned)
            </p>
            <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-[#7E94B0]">
              Independent tool. Not affiliated with, endorsed by, or sponsored by Upwork, Fiverr,
              Freelancer.com, Deel, Stripe, Wise, PayPal, or Payoneer.
            </p>
            <p className="mt-3 text-xs text-slate-500 dark:text-[#7E94B0]">
              <a
                href={`mailto:${SITE_CONFIG.contactEmail}`}
                className="underline underline-offset-4 hover:text-[#0B1A2D] dark:hover:text-[#F0F5FA]"
              >
                {SITE_CONFIG.contactEmail}
              </a>
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-slate-200 dark:border-[#1E3552] pt-6 text-xs text-slate-500 dark:text-[#7E94B0] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {SITE_CONFIG.name}. All rights reserved.</p>
          <p>Runs fully in your browser · No account or server storage required</p>
        </div>
      </div>
    </footer>
  );
}
