import React from 'react';
import { AlertTriangle, ExternalLink } from 'lucide-react';

interface UnverifiedBannerProps {
  verified: boolean;
  lastChecked: string;
  sourceUrl: string;
  sourceLabel: string;
}

export function UnverifiedBanner({
  verified,
  lastChecked,
  sourceUrl,
  sourceLabel,
}: UnverifiedBannerProps) {
  if (verified) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-[#1E3552] pb-4 text-xs text-slate-600 dark:text-[#94A9C2]">
        <span>
          Fee schedule checked <strong className="font-semibold text-[#0B1A2D] dark:text-[#F0F5FA]">{lastChecked}</strong>
        </span>
        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-medium text-[#047857] dark:text-[#34D399] hover:underline underline-offset-4"
        >
          <span>{sourceLabel}</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    );
  }

  return (
    <div
      role="note"
      className="rounded-xl border border-amber-400/50 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-500/10 px-4 py-2.5 text-sm text-amber-950 dark:text-amber-100"
    >
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start sm:items-center gap-2">
          <AlertTriangle
            className="mt-0.5 sm:mt-0 h-4 w-4 shrink-0 text-[#B45309] dark:text-[#F59E0B]"
            aria-hidden="true"
          />
          <p className="text-xs leading-relaxed text-amber-900/90 dark:text-amber-100/85">
            <strong className="font-semibold text-[#92400E] dark:text-[#FCD34D]">
              Sample value, not verified
            </strong>
            <span className="mx-1.5 opacity-60" aria-hidden="true">·</span>
            Estimates until verified in{' '}
            <code className="font-mono text-[11px]">config/fees.ts</code> (last checked{' '}
            {lastChecked}).
          </p>
        </div>
        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 self-start sm:self-center whitespace-nowrap shrink-0 text-xs font-semibold text-[#92400E] dark:text-[#FCD34D] underline underline-offset-4 hover:opacity-80"
        >
          <span>{sourceLabel}</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
