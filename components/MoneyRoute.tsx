'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Share2, Check, RotateCw, Scale } from 'lucide-react';
import {
  FEE_SOURCES,
  SITE_CONFIG,
  type CurrencyCode,
  type PlatformId,
  type PayoutId,
} from '../config/fees';
import {
  DEFAULT_RATES,
  compareRoutes,
  decodeRouteShareQuery,
  encodeRouteShareQuery,
  formatMoney,
  getRatePerUsd,
  getRouteLabel,
  setRatePerUsd,
  type RateSet,
} from '../lib/calculator';
import { buildRoutePdfPayload } from '../lib/pdfExport';
import { CurrencySelect } from './CurrencySelect';
import { ExchangeRateInput } from './ExchangeRateInput';
import { RouteStopTrack } from './RouteStopTrack';
import { CopyButton } from './CopyButton';
import { ExportPdfButton } from './ExportPdfButton';
import { UnverifiedBanner } from './UnverifiedBanner';
import { AdSlot } from './AdSlot';
import { ThemeToggle } from './ThemeToggle';

const PLATFORM_OPTIONS: Array<{ id: PlatformId; label: string }> = [
  { id: 'upwork', label: 'Upwork' },
  { id: 'fiverr', label: 'Fiverr' },
  { id: 'freelancer', label: 'Freelancer.com' },
  { id: 'deel', label: 'Deel' },
  { id: 'direct', label: 'Direct client' },
];

const PAYOUT_OPTIONS: Array<{ id: PayoutId; label: string }> = [
  { id: 'payoneer', label: 'Payoneer' },
  { id: 'paypal', label: 'PayPal' },
  { id: 'wise', label: 'Wise' },
  { id: 'stripe', label: 'Stripe' },
  { id: 'direct_bank', label: 'Local bank' },
];

export function MoneyRoute() {
  const [amountInput, setAmountInput] = useState<string>(String(SITE_CONFIG.defaultInputAmount));
  const [inputCurrency, setInputCurrency] = useState<CurrencyCode>(SITE_CONFIG.defaultInputCurrency);
  const [outputCurrency, setOutputCurrency] = useState<CurrencyCode>(SITE_CONFIG.defaultOutputCurrency);

  const [platformA, setPlatformA] = useState<PlatformId>('upwork');
  const [payoutA, setPayoutA] = useState<PayoutId>('payoneer');

  const [compare, setCompare] = useState<boolean>(false);
  const [platformB, setPlatformB] = useState<PlatformId>('fiverr');
  const [payoutB, setPayoutB] = useState<PayoutId>('paypal');

  const [rates, setRates] = useState<RateSet>(DEFAULT_RATES);
  const [replayKey, setReplayKey] = useState<number>(0);
  const [shareCopied, setShareCopied] = useState<boolean>(false);

  // Restore shared link query params cleanly on the client so pages remain 100% static HTML
  useEffect(() => {
    if (typeof window === 'undefined' || !window.location.search) return;
    let cancelled = false;
    const parsed = decodeRouteShareQuery(window.location.search);
    const id = window.setTimeout(() => {
      if (cancelled) return;
      if (parsed.amount !== undefined) setAmountInput(String(parsed.amount));
      if (parsed.inputCurrency) setInputCurrency(parsed.inputCurrency);
      if (parsed.outputCurrency) setOutputCurrency(parsed.outputCurrency);
      if (parsed.platformA) setPlatformA(parsed.platformA);
      if (parsed.payoutA) setPayoutA(parsed.payoutA);
      if (parsed.platformB) setPlatformB(parsed.platformB);
      if (parsed.payoutB) setPayoutB(parsed.payoutB);
      if (parsed.compare !== undefined) setCompare(parsed.compare);
      if (
        parsed.usdToMad !== undefined ||
        parsed.eurToMad !== undefined ||
        parsed.inputPerUsd !== undefined ||
        parsed.outputPerUsd !== undefined
      ) {
        setRates((prev) => {
          const nextUsdToMad = parsed.usdToMad ?? prev.usdToMad;
          const nextEurToMad = parsed.eurToMad ?? prev.eurToMad;
          let updated: RateSet = {
            ...prev,
            usdToMad: nextUsdToMad,
            eurToMad: nextEurToMad,
            eurToUsd: Math.round((nextEurToMad / nextUsdToMad) * 1000) / 1000,
          };
          if (parsed.inputCurrency && parsed.inputPerUsd !== undefined) {
            updated = setRatePerUsd(updated, parsed.inputCurrency, parsed.inputPerUsd);
          }
          if (parsed.outputCurrency && parsed.outputPerUsd !== undefined) {
            updated = setRatePerUsd(updated, parsed.outputCurrency, parsed.outputPerUsd);
          }
          return updated;
        });
      }
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(id);
    };
  }, []);

  const numericAmount = useMemo(() => {
    const num = Number(amountInput);
    return Number.isFinite(num) && num >= 0 ? num : 0;
  }, [amountInput]);

  const comparison = useMemo(
    () =>
      compareRoutes(
        {
          grossAmount: numericAmount,
          inputCurrency,
          outputCurrency,
          platform: platformA,
          payout: payoutA,
          rates,
        },
        {
          grossAmount: numericAmount,
          inputCurrency,
          outputCurrency,
          platform: platformB,
          payout: payoutB,
          rates,
        },
      ),
    [numericAmount, inputCurrency, outputCurrency, platformA, payoutA, platformB, payoutB, rates],
  );

  const handleShareLink = async () => {
    const qs = encodeRouteShareQuery({
      amount: numericAmount,
      inputCurrency,
      outputCurrency,
      platformA,
      payoutA,
      platformB,
      payoutB,
      compare,
      usdToMad: rates.usdToMad,
      eurToMad: rates.eurToMad,
      inputPerUsd: getRatePerUsd(inputCurrency, rates),
      outputPerUsd: getRatePerUsd(outputCurrency, rates),
    });
    const url = `${window.location.origin}${window.location.pathname}?${qs}`;
    window.history.replaceState(null, '', `?${qs}`);

    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(textarea);
      }
    }
    setShareCopied(true);
    window.setTimeout(() => setShareCopied(false), 2400);
  };

  const copyText = useMemo(() => {
    const a = comparison.routeA;
    const lines = [
      `NetNomad — The Money Route`,
      `Client sends: ${formatMoney(a.grossAmount, a.inputCurrency)}`,
      `Route A: ${getRouteLabel(a.platform, a.payout)} → ${formatMoney(a.netOutput, a.outputCurrency)} (fees: −${formatMoney(a.totalFeesOutput, a.outputCurrency)}, keep ${a.keepPercent.toFixed(1)}%)`,
    ];
    if (compare) {
      const b = comparison.routeB;
      lines.push(
        `Route B: ${getRouteLabel(b.platform, b.payout)} → ${formatMoney(b.netOutput, b.outputCurrency)} (fees: −${formatMoney(b.totalFeesOutput, b.outputCurrency)}, keep ${b.keepPercent.toFixed(1)}%)`,
      );
      if (comparison.winner !== 'tie') {
        const winLabel = comparison.winner === 'a' ? 'Route A' : 'Route B';
        lines.push(`Better route: ${winLabel} (+${formatMoney(comparison.differenceOutput, outputCurrency)})`);
      }
    }
    lines.push('Note: sample fee values, check official fee pages before withdrawing.');
    return lines.join('\n');
  }, [comparison, compare, outputCurrency]);

  return (
    <section className="mx-auto max-w-6xl px-4 pt-5 pb-4 sm:px-6 lg:px-8 sm:pt-7">
      {/* Hero header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold text-[#047857] dark:text-[#34D399]">
            The Money Route · Cross-border payout calculator
          </p>
          <h1 className="mt-1.5 text-3xl sm:text-4xl lg:text-[40px] font-bold tracking-tight leading-[1.1] text-[#0B1A2D] dark:text-[#F0F5FA]">
            See what really lands in your account.
          </h1>
          <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-slate-600 dark:text-[#A3B6CC]">
            Trace every dollar or euro from client to bank in Morocco or abroad — watch each fee peel off live.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggle compact />
        </div>
      </div>

      {/* Unverified config warning */}
      <div className="mt-4">
        <UnverifiedBanner
          verified={false}
          lastChecked={FEE_SOURCES.upwork.lastChecked}
          sourceUrl={FEE_SOURCES.payoneer.officialUrl}
          sourceLabel="Check official fee pages"
        />
      </div>

      {/* Route input controls */}
      <div className="mt-4 rounded-2xl border border-slate-200 dark:border-[#1E3552] bg-white dark:bg-[#0D1B2E] p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12 items-end">
          {/* Amount input */}
          <div className="lg:col-span-3">
            <label
              htmlFor="route-amount"
              className="block text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]"
            >
              Client payment
            </label>
            <div className="mt-1 flex items-stretch gap-1.5">
              <input
                id="route-amount"
                type="number"
                min="0"
                step="10"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="w-full min-w-0 rounded-lg border border-slate-300 dark:border-[#243E5E] bg-slate-50 dark:bg-[#0A1626] px-3 py-2 font-mono text-base font-semibold tabular-nums text-[#0B1A2D] dark:text-[#F0F5FA] focus:border-emerald-500 focus:outline-none"
              />
              <CurrencySelect
                ariaLabel="Client payment currency"
                value={inputCurrency}
                onChange={setInputCurrency}
                compact
                className="shrink-0 bg-slate-50 dark:bg-[#0A1626]"
              />
            </div>
          </div>

          {/* Route A inline selector */}
          <div className="lg:col-span-4">
            <span className="block text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]">
              {compare ? 'Route A' : 'Route'}
            </span>
            <div className="mt-1 flex items-center gap-2">
              <label className="sr-only" htmlFor="platform-a">
                Platform for Route A
              </label>
              <select
                id="platform-a"
                value={platformA}
                onChange={(e) => {
                  setPlatformA(e.target.value as PlatformId);
                  setReplayKey((k) => k + 1);
                }}
                className="min-h-[40px] flex-1 min-w-0 rounded-lg border border-slate-300 dark:border-[#243E5E] bg-slate-50 dark:bg-[#0A1626] px-2.5 pe-6 text-sm font-medium text-[#0B1A2D] dark:text-[#F0F5FA] focus:border-emerald-500 focus:outline-none"
              >
                {PLATFORM_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <span className="text-slate-400 shrink-0" aria-hidden="true">→</span>
              <label className="sr-only" htmlFor="payout-a">
                Payout method for Route A
              </label>
              <select
                id="payout-a"
                value={payoutA}
                onChange={(e) => {
                  setPayoutA(e.target.value as PayoutId);
                  setReplayKey((k) => k + 1);
                }}
                className="min-h-[40px] flex-1 min-w-0 rounded-lg border border-slate-300 dark:border-[#243E5E] bg-slate-50 dark:bg-[#0A1626] px-2.5 pe-6 text-sm font-medium text-[#0B1A2D] dark:text-[#F0F5FA] focus:border-emerald-500 focus:outline-none"
              >
                {PAYOUT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Output currency selector */}
          <div className="lg:col-span-2">
            <label
              htmlFor="route-output-currency"
              className="block text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]"
            >
              Final currency
            </label>
            <div className="mt-1">
              <CurrencySelect
                id="route-output-currency"
                ariaLabel="Output payout currency"
                value={outputCurrency}
                onChange={setOutputCurrency}
                compact
                className="w-full"
              />
            </div>
          </div>

          {/* Compare & Replay toggles */}
          <div className="lg:col-span-3 flex flex-wrap items-center justify-start lg:justify-end gap-2">
            <button
              type="button"
              onClick={() => setCompare((prev) => !prev)}
              aria-pressed={compare}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
                compare
                  ? 'border-[#047857] dark:border-[#34D399] bg-emerald-50 dark:bg-[#0F2A2E] text-[#047857] dark:text-[#34D399]'
                  : 'border-slate-300 dark:border-[#243E5E] bg-white dark:bg-[#12243B] text-[#0B1A2D] dark:text-[#F0F5FA] hover:bg-slate-50 dark:hover:bg-[#1A3150]'
              }`}
            >
              <Scale className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{compare ? 'Single route' : 'Compare routes'}</span>
            </button>

            <button
              type="button"
              onClick={() => setReplayKey((k) => k + 1)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 dark:border-[#243E5E] bg-white dark:bg-[#12243B] px-3 py-1.5 text-xs font-medium text-[#0B1A2D] dark:text-[#F0F5FA] hover:bg-slate-50 dark:hover:bg-[#1A3150] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
            >
              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Replay</span>
            </button>
          </div>
        </div>

        {/* Route B selector (only when comparing) */}
        {compare && (
          <div className="mt-3.5 flex flex-wrap items-center gap-3 border-t border-slate-200 dark:border-[#1E3552] pt-3.5">
            <span className="text-xs font-semibold text-slate-700 dark:text-[#B4C5D8] min-w-[54px]">
              Route B
            </span>
            <label className="sr-only" htmlFor="platform-b">
              Platform for Route B
            </label>
            <select
              id="platform-b"
              value={platformB}
              onChange={(e) => {
                setPlatformB(e.target.value as PlatformId);
                setReplayKey((k) => k + 1);
              }}
              className="min-h-[38px] rounded-lg border border-slate-300 dark:border-[#243E5E] bg-slate-50 dark:bg-[#0A1626] px-3 pe-6 text-sm font-medium text-[#0B1A2D] dark:text-[#F0F5FA] focus:border-emerald-500 focus:outline-none"
            >
              {PLATFORM_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
            <span className="text-slate-400" aria-hidden="true">→</span>
            <label className="sr-only" htmlFor="payout-b">
              Payout method for Route B
            </label>
            <select
              id="payout-b"
              value={payoutB}
              onChange={(e) => {
                setPayoutB(e.target.value as PayoutId);
                setReplayKey((k) => k + 1);
              }}
              className="min-h-[38px] rounded-lg border border-slate-300 dark:border-[#243E5E] bg-slate-50 dark:bg-[#0A1626] px-3 pe-6 text-sm font-medium text-[#0B1A2D] dark:text-[#F0F5FA] focus:border-emerald-500 focus:outline-none"
            >
              {PAYOUT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Editable FX bar */}
        <div className="mt-3.5 flex flex-col gap-2.5 border-t border-slate-200 dark:border-[#1E3552] pt-3.5 sm:flex-row sm:items-center sm:justify-between">
          <ExchangeRateInput
            inputCurrency={inputCurrency}
            outputCurrency={outputCurrency}
            rates={rates}
            onChange={setRates}
          />
          <div className="flex flex-wrap items-center gap-2">
            <ExportPdfButton
              getPayload={() =>
                buildRoutePdfPayload({
                  comparison,
                  compare,
                  rates,
                  lastChecked: FEE_SOURCES[platformA].lastChecked,
                  sourceLabel: FEE_SOURCES[platformA].officialLabel,
                  sourceUrl: FEE_SOURCES[platformA].officialUrl,
                })
              }
            />
            <CopyButton text={copyText} label="Copy breakdown" />
            <button
              type="button"
              onClick={handleShareLink}
              className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-[#047857] hover:bg-[#065F46] dark:bg-[#34D399] dark:hover:bg-[#10B981] px-4 py-2 text-sm font-semibold text-white dark:text-[#042318] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
            >
              {shareCopied ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Link copied</span>
                </>
              ) : (
                <>
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  <span>Share link</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Animated Money Route results */}
      <div className="mt-4">
        {!compare ? (
          <RouteStopTrack result={comparison.routeA} replayKey={replayKey} />
        ) : (
          <div className="space-y-4">
            {/* Winner announcement strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-[#1E3552] bg-white dark:bg-[#0D1B2E] px-4 py-3 text-sm">
              {comparison.winner === 'tie' ? (
                <p className="font-medium text-[#0B1A2D] dark:text-[#F0F5FA]">
                  Both routes land the exact same amount in your bank account.
                </p>
              ) : (
                <p className="font-medium text-[#0B1A2D] dark:text-[#F0F5FA]">
                  <strong className="font-bold text-[#047857] dark:text-[#34D399]">
                    {comparison.winner === 'a' ? 'Route A' : 'Route B'} wins
                  </strong>{' '}
                  — you keep{' '}
                  <strong className="font-mono tabular-nums text-[#047857] dark:text-[#34D399]">
                    {formatMoney(comparison.differenceOutput, outputCurrency)}
                  </strong>{' '}
                  more ({comparison.savingsPercentOfLoser.toFixed(1)}% higher payout).
                </p>
              )}
              <span className="text-xs text-slate-500 dark:text-[#8BA2BE]">
                Side-by-side comparison
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 items-stretch">
              <RouteStopTrack
                result={comparison.routeA}
                replayKey={replayKey}
                compact
                label="Route A"
                isWinner={comparison.winner === 'a'}
                winnerText={`Better route · +${formatMoney(comparison.differenceOutput, outputCurrency)}`}
              />
              <RouteStopTrack
                result={comparison.routeB}
                replayKey={replayKey}
                compact
                label="Route B"
                isWinner={comparison.winner === 'b'}
                winnerText={`Better route · +${formatMoney(comparison.differenceOutput, outputCurrency)}`}
              />
            </div>
          </div>
        )}
      </div>

      {/* Fixed-size ad slot cleanly below the result */}
      <AdSlot slotId="home-below-result" placement="below-result" />
    </section>
  );
}
