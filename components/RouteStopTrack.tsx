'use client';

import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ArrowDown, Landmark, Send, Wallet, Briefcase } from 'lucide-react';
import { formatMoney, type RouteResult, type RouteStop } from '../lib/calculator';

interface RouteStopTrackProps {
  result: RouteResult;
  replayKey: number;
  compact?: boolean;
  label?: string;
  isWinner?: boolean;
  winnerText?: string;
}

function StopIcon({ id }: { id: RouteStop['id'] }) {
  const cls = 'h-4 w-4';
  if (id === 'client') return <Send className={cls} aria-hidden="true" />;
  if (id === 'platform') return <Briefcase className={cls} aria-hidden="true" />;
  if (id === 'payout') return <Wallet className={cls} aria-hidden="true" />;
  return <Landmark className={cls} aria-hidden="true" />;
}

export function RouteStopTrack({
  result,
  replayKey,
  compact = false,
  label,
  isWinner = false,
  winnerText,
}: RouteStopTrackProps) {
  const baseUsd = result.grossUsd > 0 ? result.grossUsd : 1;

  return (
    <div
      className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
        isWinner
          ? 'border-[#047857] dark:border-[#34D399] bg-emerald-50/50 dark:bg-[#0B2228]'
          : 'border-slate-200 dark:border-[#1E3552] bg-white dark:bg-[#0D1B2E]'
      }`}
    >
      {/* Top route summary line */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-[#1E3552]">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          {label && (
            <span className="font-semibold text-[#0B1A2D] dark:text-[#F0F5FA]">{label}</span>
          )}
          {label && <span className="text-slate-400" aria-hidden="true">·</span>}
          <span className="text-slate-600 dark:text-[#94A9C2]">
            {result.stops[1]?.title} → {result.stops[2]?.title} → Your bank
          </span>
        </div>
        {isWinner && winnerText && (
          <span className="text-xs font-semibold text-[#047857] dark:text-[#34D399]">
            {winnerText}
          </span>
        )}
      </div>

      {/* Animated stop-by-stop journey */}
      <div
        className={`mt-4 grid grid-cols-1 gap-3 ${
          compact ? 'sm:grid-cols-2' : 'lg:grid-cols-4'
        }`}
      >
        {result.stops.map((stop, idx) => {
          const remainingRatio = Math.max(0, Math.min(100, (stop.amountAfterUsd / baseUsd) * 100));
          const isFinal = stop.id === 'bank';
          const hasFee = stop.feeUsd > 0;

          return (
            <motion.div
              key={`${stop.id}-${replayKey}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.32,
                delay: idx * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="relative flex flex-col justify-between rounded-xl border border-slate-200/80 dark:border-[#1E3552] bg-slate-50/70 dark:bg-[#0A1626] p-3.5"
            >
              {/* Header row */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-[#C8D6E5]">
                    <span className="text-[#047857] dark:text-[#34D399]">
                      <StopIcon id={stop.id} />
                    </span>
                    <span>{stop.title}</span>
                  </div>
                  <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-[#7E94B0]">
                    {idx + 1}/4
                  </span>
                </div>

                {/* Peeling fee line */}
                <div className="mt-2.5 min-h-[34px]">
                  {hasFee ? (
                    <motion.div
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.25, delay: idx * 0.08 + 0.1 }}
                    >
                      <p className="font-mono text-xs font-semibold tabular-nums text-[#B45309] dark:text-[#F59E0B]">
                        −{formatMoney(stop.feeOutput, result.outputCurrency)}
                        {result.outputCurrency !== 'USD' && (
                          <span className="ms-1.5 font-normal text-slate-500 dark:text-[#8BA2BE]">
                            (−{formatMoney(stop.feeUsd, 'USD')})
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-600 dark:text-[#8BA2BE]">
                        {stop.feeLabel}
                      </p>
                    </motion.div>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-[#7E94B0]">
                      {stop.feeLabel}
                    </p>
                  )}
                </div>
              </div>

              {/* Remaining amount + shrinking bar */}
              <div className="mt-2.5 pt-2.5 border-t border-slate-200/80 dark:border-[#1B304B]">
                <p className="text-[11px] text-slate-500 dark:text-[#7E94B0]">
                  {isFinal ? 'Lands in bank' : 'Still left'}
                </p>
                <p
                  className={`mt-0.5 font-mono text-base font-bold tabular-nums ${
                    isFinal
                      ? 'text-[#047857] dark:text-[#34D399]'
                      : 'text-[#0B1A2D] dark:text-[#F0F5FA]'
                  }`}
                >
                  {formatMoney(stop.amountAfterOutput, result.outputCurrency)}
                </p>

                {/* Visual bar showing money remaining vs peeled away */}
                <div
                  className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-amber-500/25 dark:bg-amber-500/20"
                  aria-label={`${Math.round(remainingRatio)}% remaining after ${stop.title}`}
                >
                  <motion.div
                    initial={{ scaleX: 1 }}
                    animate={{ scaleX: Math.max(0, Math.min(1, remainingRatio / 100)) }}
                    transition={{
                      duration: 0.45,
                      delay: idx * 0.08 + 0.06,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    style={{ transformOrigin: 'left center' }}
                    className="h-full w-full rounded-full bg-[#047857] dark:bg-[#34D399]"
                  />
                </div>
                <p className="mt-1 font-mono text-[11px] tabular-nums text-slate-500 dark:text-[#8BA2BE]">
                  {remainingRatio.toFixed(1)}% remaining
                </p>
              </div>

              {/* Subtle directional connector arrow on desktop 4-stop strip */}
              {!compact && idx < 3 && (
                <span
                  aria-hidden="true"
                  className="hidden lg:flex absolute -right-[13px] top-1/2 z-10 h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-slate-300 dark:border-[#2A476A] bg-white dark:bg-[#0D1B2E] text-slate-500 dark:text-[#94A9C2]"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              )}
              {!compact && idx < 3 && (
                <span
                  aria-hidden="true"
                  className="flex lg:hidden absolute -bottom-[11px] left-1/2 z-10 h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full border border-slate-300 dark:border-[#2A476A] bg-white dark:bg-[#0D1B2E] text-slate-500 dark:text-[#94A9C2]"
                >
                  <ArrowDown className="h-3 w-3" />
                </span>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Big final landing number */}
      <div className="mt-4 flex flex-col gap-3 border-t border-slate-200 dark:border-[#1E3552] pt-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-slate-600 dark:text-[#94A9C2]">
            Estimated payout landing in your bank
          </p>
          <p
            data-testid={label ? `net-${label.toLowerCase().replace(/\s+/g, '-')}` : 'net-total'}
            className="mt-1 font-[family-name:var(--font-display)] text-3xl sm:text-4xl font-bold tracking-tight tabular-nums text-[#047857] dark:text-[#34D399]"
          >
            {formatMoney(result.netOutput, result.outputCurrency)}
          </p>
          {result.outputCurrency !== 'USD' && (
            <p className="mt-1 font-mono text-xs tabular-nums text-slate-500 dark:text-[#8BA2BE]">
              About {formatMoney(result.netUsd, 'USD')} before local bank conversion
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm sm:text-end">
          <div>
            <p className="text-xs text-slate-500 dark:text-[#8BA2BE]">Total fees peeled off</p>
            <p className="font-mono font-semibold tabular-nums text-[#B45309] dark:text-[#F59E0B]">
              −{formatMoney(result.totalFeesOutput, result.outputCurrency)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-[#8BA2BE]">You keep</p>
            <p className="font-mono font-semibold tabular-nums text-[#0B1A2D] dark:text-[#F0F5FA]">
              {result.keepPercent.toFixed(1)}%
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
