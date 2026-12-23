'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Sun, Moon } from 'lucide-react';
import { LogoMark } from './Logo';
import { useTheme } from './ThemeProvider';

const PRIMARY_LINKS = [
  { href: '/', label: 'Route' },
  { href: '/upwork', label: 'Upwork' },
  { href: '/fiverr', label: 'Fiverr' },
  { href: '/stripe', label: 'Stripe' },
  { href: '/wise', label: 'Wise' },
];

const MOBILE_LINKS = [
  { href: '/', label: 'The Money Route' },
  { href: '/upwork', label: 'Upwork earnings' },
  { href: '/fiverr', label: 'Fiverr earnings' },
  { href: '/freelancer', label: 'Freelancer.com earnings' },
  { href: '/deel', label: 'Deel contractor payout' },
  { href: '/stripe', label: 'Stripe fees' },
  { href: '/wise', label: 'Wise transfers' },
  { href: '/paypal', label: 'PayPal fees' },
  { href: '/payoneer', label: 'Payoneer withdrawal' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname === `${href}/`;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-[#1E3552] bg-[#F6F8FB]/92 dark:bg-[#07111F]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand wordmark only (single line) */}
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#0B1A2D] dark:text-[#F0F5FA] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-500"
          aria-label="NetNomad home"
        >
          <LogoMark className="h-7 w-7 shrink-0" />
          <span className="font-[family-name:var(--font-display)]">NetNomad</span>
        </Link>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7">
          {PRIMARY_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors underline-offset-8 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-500 ${
                  active
                    ? 'text-[#047857] dark:text-[#34D399] underline decoration-2'
                    : 'text-slate-600 dark:text-[#94A9C2] hover:text-[#0B1A2D] dark:hover:text-[#F0F5FA]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (plus mobile menu button on small viewports) */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/quote"
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#047857] hover:bg-[#065F46] dark:bg-[#34D399] dark:hover:bg-[#10B981] px-4 py-2 text-sm font-semibold text-white dark:text-[#042318] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
          >
            What to charge
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-lg border border-slate-300 dark:border-[#1E3552] text-[#0B1A2D] dark:text-[#F0F5FA] hover:bg-slate-100 dark:hover:bg-[#12243B] transition-colors"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-[#1E3552] bg-white dark:bg-[#0B1626] px-4 py-4">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {MOBILE_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium transition-colors ${
                    active
                      ? 'bg-emerald-50 dark:bg-[#112A36] text-[#047857] dark:text-[#34D399]'
                      : 'text-[#0B1A2D] dark:text-[#E2ECF7] hover:bg-slate-100 dark:hover:bg-[#12243B]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/quote"
              onClick={() => setMenuOpen(false)}
              className="mt-2 flex min-h-[44px] items-center justify-center rounded-lg bg-[#047857] dark:bg-[#34D399] px-4 text-sm font-semibold text-white dark:text-[#042318]"
            >
              What should I charge?
            </Link>
            <div className="mt-3 pt-3 border-t border-slate-200 dark:border-[#1E3552] flex items-center justify-between px-3">
              <span className="text-sm text-slate-600 dark:text-[#94A9C2]">Appearance</span>
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 dark:border-[#1E3552] px-3 text-sm font-medium text-[#0B1A2D] dark:text-[#F0F5FA]"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-4 w-4 text-amber-400" />
                    <span>Light mode</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4 text-slate-700" />
                    <span>Night flight</span>
                  </>
                )}
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
