'use client';

import React from 'react';
import { formatMoney, type StandaloneResult } from '../lib/calculator';
import type { PdfSummaryPayload } from '../lib/pdfExport';
import { CopyButton } from './CopyButton';
import { ExportPdfButton } from './ExportPdfButton';
import { AdSlot } from './AdSlot';

interface StandaloneResultPanelProps {
  title: string;
  result: StandaloneResult;
  copySummary: string;
  adSlotId: string;
  getPdfPayload?: () => PdfSummaryPayload;
}

export function StandaloneResultPanel({
  title,
  result,
  copySummary,
  adSlotId,
  getPdfPayload,
}: StandaloneResultPanelProps) {
  return (
    <div>
      <div className="rounded-2xl border border-slate-200 dark:border-[#1E3552] bg-white dark:bg-[#0D1B2E] p-6">
        <div className="flex flex-col gap-4 border-b border-slate-200 dark:border-[#1E3552] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-slate-600 dark:text-[#94A9C2]">
              {title}
            </p>
            <p
              data-testid="standalone-net-result"
              className="mt-1 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight tabular-nums text-[#047857] dark:text-[#34D399]"
            >
              {formatMoney(result.netOutput, result.outputCurrency)}
            </p>
            {result.outputCurrency !== 'USD' && (
              <p className="mt-1 font-mono text-xs tabular-nums text-slate-500 dark:text-[#8BA2BE]">
                {formatMoney(result.netUsd, 'USD')} USD equivalent
              </p>
            )}
          </div>

          <div className="flex items-center gap-6">
            <div>
              <p className="text-xs text-slate-500 dark:text-[#8BA2BE]">Total fees</p>
              <p className="font-mono text-base font-semibold tabular-nums text-[#B45309] dark:text-[#F59E0B]">
                −{formatMoney(result.totalFeesOutput, result.outputCurrency)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-[#8BA2BE]">You keep</p>
              <p className="font-mono text-base font-semibold tabular-nums text-[#0B1A2D] dark:text-[#F0F5FA]">
                {result.keepPercent.toFixed(1)}%
              </p>
            </div>
          </div>
        </div>

        {/* Line-by-line fee breakdown */}
        <dl className="mt-2 divide-y divide-slate-200 dark:divide-[#1E3552] text-sm">
          <div className="flex items-center justify-between gap-4 py-3.5">
            <dt className="font-medium text-[#0B1A2D] dark:text-[#F0F5FA]">
              Starting amount
            </dt>
            <dd className="font-mono font-semibold tabular-nums text-[#0B1A2D] dark:text-[#F0F5FA] whitespace-nowrap shrink-0">
              {formatMoney(result.grossInput, result.inputCurrency)}
            </dd>
          </div>

          {result.lines.map((line, i) => (
            <div key={i} className="flex items-start justify-between gap-4 py-3.5">
              <div>
                <dt className="font-medium text-slate-700 dark:text-[#D1DFEE]">
                  {line.label}
                </dt>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8BA2BE]">
                  {line.detail}
                  {!line.verified && (
                    <span className="ms-1.5 text-[#B45309] dark:text-[#F59E0B]">
                      · Sample value
                    </span>
                  )}
                </p>
              </div>
              <dd className="text-end font-mono tabular-nums whitespace-nowrap shrink-0">
                <span className="font-semibold text-[#B45309] dark:text-[#F59E0B]">
                  −{formatMoney(line.amountOutput, result.outputCurrency)}
                </span>
                {result.outputCurrency !== 'USD' && (
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-[#7E94B0]">
                    −{formatMoney(line.amountUsd, 'USD')}
                  </p>
                )}
              </dd>
            </div>
          ))}

          <div className="flex items-center justify-between gap-4 pt-4">
            <dt className="font-bold text-[#0B1A2D] dark:text-[#F0F5FA]">
              Estimated final payout
            </dt>
            <dd className="font-mono text-lg font-bold tabular-nums text-[#047857] dark:text-[#34D399] whitespace-nowrap shrink-0">
              {formatMoney(result.netOutput, result.outputCurrency)}
            </dd>
          </div>
        </dl>

        <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 dark:border-[#1E3552] pt-4">
          {getPdfPayload && <ExportPdfButton getPayload={getPdfPayload} />}
          <CopyButton text={copySummary} label="Copy breakdown" />
        </div>
      </div>

      {/* Fixed-size ad slot cleanly below the result card */}
      <AdSlot slotId={adSlotId} placement="below-result" />
    </div>
  );
}
