import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

interface InfoPageShellProps {
  kicker: string;
  title: string;
  summary: string;
  updatedDate?: string;
  children: React.ReactNode;
}

export function InfoPageShell({
  kicker,
  title,
  summary,
  updatedDate,
  children,
}: InfoPageShellProps) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 sm:py-14">
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#047857] dark:text-[#34D399] hover:underline underline-offset-4"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to The Money Route</span>
        </Link>
        <ThemeToggle compact />
      </div>

      <header className="mt-8 border-b border-slate-200 dark:border-[#1E3552] pb-8">
        <p className="text-sm font-medium text-[#047857] dark:text-[#34D399]">{kicker}</p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1A2D] dark:text-[#F0F5FA]">
          {title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-[#A3B6CC]">
          {summary}
        </p>
        {updatedDate && (
          <p className="mt-3 text-xs text-slate-500 dark:text-[#8BA2BE]">
            Last updated: {updatedDate}
          </p>
        )}
      </header>

      <div className="mt-8 space-y-6 text-[15px] leading-relaxed text-slate-700 dark:text-[#C0D0E2]">
        {children}
      </div>
    </article>
  );
}
