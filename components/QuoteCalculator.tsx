'use client';

import React, { useMemo, useState } from 'react';
import {
  FEE_SOURCES,
  type CurrencyCode,
  type PlatformId,
  type PayoutId,
} from '../config/fees';
import {
  DEFAULT_RATES,
  calculateQuote,
  formatMoney,
  getRouteLabel,
  type RateSet,
} from '../lib/calculator';
import { buildQuotePdfPayload } from '../lib/pdfExport';
import { CurrencySelect } from './CurrencySelect';
import { ExchangeRateInput } from './ExchangeRateInput';
import { UnverifiedBanner } from './UnverifiedBanner';
import { CopyButton } from './CopyButton';
import { ExportPdfButton } from './ExportPdfButton';
import { AdSlot } from './AdSlot';
import { CalculatorGuide } from './CalculatorGuide';
import { QUOTE_GUIDE } from '../content/guides';
import { ThemeToggle } from './ThemeToggle';

export function QuoteCalculator() {
  const [targetInput, setTargetInput] = useState('10000');
  const [targetCurrency, setTargetCurrency] = useState<CurrencyCode>('MAD');
  const [quoteCurrency, setQuoteCurrency] = useState<CurrencyCode>('USD');
  const [platform, setPlatform] = useState<PlatformId>('upwork');
  const [payout, setPayout] = useState<PayoutId>('payoneer');
  const [rates, setRates] = useState<RateSet>(DEFAULT_RATES);

  const targetNet =
    Number.isFinite(Number(targetInput)) && Number(targetInput) >= 0 ? Number(targetInput) : 0;

  const quoteResult = useMemo(
    () =>
      calculateQuote({
        targetNet,
        targetCurrency,
        quoteCurrency,
        platform,
        payout,
        rates,
      }),
    [targetNet, targetCurrency, quoteCurrency, platform, payout, rates],
  );

  const copySummary = useMemo(
    () =>
      [
        'NetNomad — What Should I Charge?',
        `Route: ${getRouteLabel(platform, payout)}`,
        `Target take-home: ${formatMoney(targetNet, targetCurrency)}`,
        `Quote client: ${formatMoney(quoteResult.recommendedQuote, quoteCurrency)}`,
        `Fees covered: +${formatMoney(quoteResult.totalFeesAdded, quoteCurrency)} (+${quoteResult.markupPercent.toFixed(1)}%)`,
        `Verified payout: ${formatMoney(quoteResult.verification.netOutput, targetCurrency)}`,
        'Note: sample fee values, confirm live platform tariffs before sending an invoice.',
      ].join('\n'),
    [quoteResult, targetNet, targetCurrency, quoteCurrency, platform, payout],
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 sm:py-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#047857] dark:text-[#34D399]">
            Reverse fee calculator
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1A2D] dark:text-[#F0F5FA]">
            What should I charge?
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-slate-600 dark:text-[#A3B6CC]">
            Enter the exact amount you want landing in your bank account. We work backward through
            every fee stop and tell you the clean price to quote your client.
          </p>
        </div>
        <ThemeToggle compact />
      </div>

      <div className="mt-6">
        <UnverifiedBanner
          verified={false}
          lastChecked={FEE_SOURCES.upwork.lastChecked}
          sourceUrl={FEE_SOURCES.upwork.officialUrl}
          sourceLabel="Check official fee schedules"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-[#1E3552] bg-white dark:bg-[#0D1B2E] p-6 space-y-5">
          <div>
            <label
              htmlFor="target-net"
              className="block text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]"
            >
              Amount you want to receive
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id="target-net"
                type="number"
                min="0"
                step="50"
                value={targetInput}
                onChange={(e) => setTargetInput(e.target.value)}
                className="w-full min-w-0 rounded-lg border border-slate-300 dark:border-[#243E5E] bg-slate-50 dark:bg-[#0A1626] px-3.5 py-2.5 font-mono text-lg font-semibold tabular-nums text-[#0B1A2D] dark:text-[#F0F5FA] focus:border-emerald-500 focus:outline-none"
              />
              <CurrencySelect
                ariaLabel="Target payout currency"
                value={targetCurrency}
                onChange={setTargetCurrency}
                compact
                className="shrink-0"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="quote-currency"
              className="block text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]"
            >
              Currency you quote in
            </label>
            <div className="mt-1.5">
              <CurrencySelect
                id="quote-currency"
                ariaLabel="Currency you quote in"
                value={quoteCurrency}
                onChange={setQuoteCurrency}
                className="w-full min-h-[42px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="quote-platform"
                className="block text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]"
              >
                Platform
              </label>
              <select
                id="quote-platform"
                value={platform}
                onChange={(e) => setPlatform(e.target.value as PlatformId)}
                className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-300 dark:border-[#243E5E] bg-slate-50 dark:bg-[#0A1626] px-3 text-sm font-medium text-[#0B1A2D] dark:text-[#F0F5FA]"
              >
                <option value="upwork">Upwork</option>
                <option value="fiverr">Fiverr</option>
                <option value="freelancer">Freelancer.com</option>
                <option value="deel">Deel</option>
                <option value="direct">Direct client</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="quote-payout"
                className="block text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]"
              >
                Payout route
              </label>
              <select
                id="quote-payout"
                value={payout}
                onChange={(e) => setPayout(e.target.value as PayoutId)}
                className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-300 dark:border-[#243E5E] bg-slate-50 dark:bg-[#0A1626] px-3 text-sm font-medium text-[#0B1A2D] dark:text-[#F0F5FA]"
              >
                <option value="payoneer">Payoneer</option>
                <option value="paypal">PayPal</option>
                <option value="wise">Wise</option>
                <option value="stripe">Stripe</option>
                <option value="direct_bank">Local bank</option>
              </select>
            </div>
          </div>

          <div className="border-t border-slate-200 dark:border-[#1E3552] pt-4">
            <ExchangeRateInput
              inputCurrency={quoteCurrency}
              outputCurrency={targetCurrency}
              rates={rates}
              onChange={setRates}
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 dark:border-[#1E3552] bg-white dark:bg-[#0D1B2E] p-6">
            <div className="border-b border-slate-200 dark:border-[#1E3552] pb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-medium text-slate-600 dark:text-[#94A9C2]">
                  Recommended invoice quote ({getRouteLabel(platform, payout)})
                </p>
                <p
                  data-testid="recommended-quote"
                  className="mt-1 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight tabular-nums text-[#047857] dark:text-[#34D399]"
                >
                  {formatMoney(quoteResult.recommendedQuote, quoteCurrency)}
                </p>
                <p className="mt-1 font-mono text-xs tabular-nums text-slate-500 dark:text-[#8BA2BE]">
                  Includes +{formatMoney(quoteResult.totalFeesAdded, quoteCurrency)} to cover fees (
                  {quoteResult.markupPercent.toFixed(1)}% above your target)
                </p>
              </div>
            </div>

            <div className="mt-5">
              <h2 className="text-sm font-semibold text-[#0B1A2D] dark:text-[#F0F5FA]">
                Forward check: what happens when the client pays{' '}
                {formatMoney(quoteResult.recommendedQuote, quoteCurrency)}
              </h2>
              <dl className="mt-3 divide-y divide-slate-200 dark:divide-[#1E3552] text-sm">
                {quoteResult.verification.stops.map((stop) => (
                  <div key={stop.id} className="flex items-center justify-between gap-4 py-3">
                    <div>
                      <dt className="font-medium text-slate-700 dark:text-[#D1DFEE]">
                        {stop.title}
                      </dt>
                      <p className="text-xs text-slate-500 dark:text-[#8BA2BE]">
                        {stop.feeLabel}
                      </p>
                    </div>
                    <dd className="text-end font-mono tabular-nums whitespace-nowrap shrink-0">
                      {stop.feeUsd > 0 && (
                        <span className="me-3 text-xs text-[#B45309] dark:text-[#F59E0B]">
                          −{formatMoney(stop.feeOutput, targetCurrency)}
                        </span>
                      )}
                      <span
                        className={`font-semibold ${
                          stop.id === 'bank'
                            ? 'text-[#047857] dark:text-[#34D399]'
                            : 'text-[#0B1A2D] dark:text-[#F0F5FA]'
                        }`}
                      >
                        {formatMoney(stop.amountAfterOutput, targetCurrency)}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 dark:border-[#1E3552] pt-4">
              <ExportPdfButton
                getPayload={() =>
                  buildQuotePdfPayload({
                    targetNet,
                    targetCurrency,
                    quoteCurrency,
                    recommendedQuote: quoteResult.recommendedQuote,
                    totalFeesAdded: quoteResult.totalFeesAdded,
                    markupPercent: quoteResult.markupPercent,
                    verification: quoteResult.verification,
                    rates,
                    lastChecked: FEE_SOURCES[platform].lastChecked,
                    sourceLabel: FEE_SOURCES[platform].officialLabel,
                    sourceUrl: FEE_SOURCES[platform].officialUrl,
                  })
                }
              />
              <CopyButton text={copySummary} label="Copy quote" />
            </div>
          </div>

          <AdSlot slotId="quote-below-result" placement="below-result" />
        </div>
      </div>

      <CalculatorGuide
        guide={QUOTE_GUIDE}
        sourceUrl={FEE_SOURCES.upwork.officialUrl}
        sourceLabel="Official fee references"
        lastChecked={FEE_SOURCES.upwork.lastChecked}
        verified={false}
        adSlotId="quote-mid-page"
      />
    </div>
  );
}
