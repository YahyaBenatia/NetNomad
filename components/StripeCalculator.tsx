'use client';

import React, { useMemo, useState } from 'react';
import { FEE_SOURCES, PLATFORM_FEES, type CurrencyCode } from '../config/fees';
import {
  DEFAULT_RATES,
  calculateStripeStandalone,
  formatMoney,
  type RateSet,
} from '../lib/calculator';
import { ExchangeRateInput } from './ExchangeRateInput';
import { UnverifiedBanner } from './UnverifiedBanner';
import { StandaloneResultPanel } from './StandaloneResultPanel';
import { CalculatorGuide } from './CalculatorGuide';
import { STRIPE_GUIDE } from '../content/guides';
import { ThemeToggle } from './ThemeToggle';

export function StripeCalculator() {
  const [amountInput, setAmountInput] = useState('1000');
  const [inputCurrency, setInputCurrency] = useState<CurrencyCode>('USD');
  const [outputCurrency, setOutputCurrency] = useState<CurrencyCode>('MAD');
  const [processingPercent, setProcessingPercent] = useState<number>(
    PLATFORM_FEES.stripe.domesticCardPercent.value,
  );
  const [fixedFeeUsd, setFixedFeeUsd] = useState<number>(
    PLATFORM_FEES.stripe.fixedFeeUsd.value,
  );
  const [isInternationalCard, setIsInternationalCard] = useState(true);
  const [includeConversion, setIncludeConversion] = useState(true);
  const [includeInvoicing, setIncludeInvoicing] = useState(false);
  const [rates, setRates] = useState<RateSet>(DEFAULT_RATES);

  const amount = Number.isFinite(Number(amountInput)) && Number(amountInput) >= 0 ? Number(amountInput) : 0;

  const result = useMemo(
    () =>
      calculateStripeStandalone({
        amount,
        inputCurrency,
        outputCurrency,
        isInternationalCard,
        includeConversion,
        includeInvoicing,
        processingPercent,
        fixedFeeUsd,
        rates,
      }),
    [
      amount,
      inputCurrency,
      outputCurrency,
      isInternationalCard,
      includeConversion,
      includeInvoicing,
      processingPercent,
      fixedFeeUsd,
      rates,
    ],
  );

  const copySummary = useMemo(
    () =>
      [
        'NetNomad — Stripe Fees Calculator',
        `Client invoice: ${formatMoney(result.grossInput, inputCurrency)}`,
        ...result.lines.map(
          (l) => `${l.label}: -${formatMoney(l.amountOutput, outputCurrency)}`,
        ),
        `Estimated net payout: ${formatMoney(result.netOutput, outputCurrency)} (${result.keepPercent.toFixed(1)}% kept)`,
        'Note: sample values, verify on Stripe official pricing page.',
      ].join('\n'),
    [result, inputCurrency, outputCurrency],
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 sm:py-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#047857] dark:text-[#34D399]">
            Stripe fee calculator
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1A2D] dark:text-[#F0F5FA]">
            Stripe fees calculator
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-slate-600 dark:text-[#A3B6CC]">
            Calculate Stripe card processing, international card surcharges, currency conversion,
            and optional invoicing fees before settling to your account.
          </p>
        </div>
        <ThemeToggle compact />
      </div>

      <div className="mt-6">
        <UnverifiedBanner
          verified={FEE_SOURCES.stripe.verified}
          lastChecked={FEE_SOURCES.stripe.lastChecked}
          sourceUrl={FEE_SOURCES.stripe.officialUrl}
          sourceLabel={FEE_SOURCES.stripe.officialLabel}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-[#1E3552] bg-white dark:bg-[#0D1B2E] p-6 space-y-5">
          <div>
            <label
              htmlFor="stripe-amount"
              className="block text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]"
            >
              Charge or invoice amount
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id="stripe-amount"
                type="number"
                min="0"
                step="10"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="w-full min-w-0 rounded-lg border border-slate-300 dark:border-[#243E5E] bg-slate-50 dark:bg-[#0A1626] px-3.5 py-2.5 font-mono text-lg font-semibold tabular-nums text-[#0B1A2D] dark:text-[#F0F5FA] focus:border-emerald-500 focus:outline-none"
              />
              <select
                aria-label="Charge currency"
                value={inputCurrency}
                onChange={(e) => setInputCurrency(e.target.value as CurrencyCode)}
                className="rounded-lg border border-slate-300 dark:border-[#243E5E] bg-slate-50 dark:bg-[#0A1626] px-3 pe-6 text-sm font-semibold text-[#0B1A2D] dark:text-[#F0F5FA]"
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="stripe-pct"
                className="block text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]"
              >
                Base card fee (%)
              </label>
              <input
                id="stripe-pct"
                type="number"
                min="0"
                max="15"
                step="0.1"
                value={processingPercent}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setProcessingPercent(Number.isFinite(v) && v >= 0 ? v : 0);
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-[#243E5E] bg-slate-50 dark:bg-[#0A1626] px-3 py-2 font-mono text-sm tabular-nums text-[#0B1A2D] dark:text-[#F0F5FA] focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="stripe-fixed"
                className="block text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]"
              >
                Fixed fee (USD)
              </label>
              <input
                id="stripe-fixed"
                type="number"
                min="0"
                step="0.05"
                value={fixedFeeUsd}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setFixedFeeUsd(Number.isFinite(v) && v >= 0 ? v : 0);
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-[#243E5E] bg-slate-50 dark:bg-[#0A1626] px-3 py-2 font-mono text-sm tabular-nums text-[#0B1A2D] dark:text-[#F0F5FA] focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={isInternationalCard}
                onChange={(e) => setIsInternationalCard(e.target.checked)}
                className="h-4 w-4 rounded accent-emerald-500"
              />
              <span className="text-sm text-[#0B1A2D] dark:text-[#E2ECF7]">
                International card (+{PLATFORM_FEES.stripe.internationalCardExtraPercent.value}%)
              </span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={includeConversion}
                onChange={(e) => setIncludeConversion(e.target.checked)}
                className="h-4 w-4 rounded accent-emerald-500"
              />
              <span className="text-sm text-[#0B1A2D] dark:text-[#E2ECF7]">
                Currency conversion (+{PLATFORM_FEES.stripe.currencyConversionPercent.value}%)
              </span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={includeInvoicing}
                onChange={(e) => setIncludeInvoicing(e.target.checked)}
                className="h-4 w-4 rounded accent-emerald-500"
              />
              <span className="text-sm text-[#0B1A2D] dark:text-[#E2ECF7]">
                Stripe Invoicing (+{PLATFORM_FEES.stripe.billingInvoicePercent.value}%)
              </span>
            </label>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]">
              Display payout in
            </span>
            <div className="mt-1.5 grid grid-cols-3 rounded-lg border border-slate-300 dark:border-[#243E5E] bg-slate-100 dark:bg-[#081220] p-1">
              {(['MAD', 'USD', 'EUR'] as CurrencyCode[]).map((cur) => (
                <button
                  key={cur}
                  type="button"
                  onClick={() => setOutputCurrency(cur)}
                  className={`min-h-[36px] rounded-md text-xs font-semibold transition-colors ${
                    outputCurrency === cur
                      ? 'bg-[#047857] dark:bg-[#34D399] text-white dark:text-[#042318]'
                      : 'text-slate-600 dark:text-[#8BA2BE]'
                  }`}
                >
                  {cur}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-200 dark:border-[#1E3552] pt-4">
            <ExchangeRateInput
              outputCurrency={outputCurrency}
              rates={rates}
              onChange={setRates}
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          <StandaloneResultPanel
            title={`Estimated Stripe payout in ${outputCurrency}`}
            result={result}
            copySummary={copySummary}
            adSlotId="stripe-below-result"
          />
        </div>
      </div>

      <CalculatorGuide
        guide={STRIPE_GUIDE}
        sourceUrl={FEE_SOURCES.stripe.officialUrl}
        sourceLabel={FEE_SOURCES.stripe.officialLabel}
        lastChecked={FEE_SOURCES.stripe.lastChecked}
        verified={FEE_SOURCES.stripe.verified}
        adSlotId="stripe-mid-page"
      />
    </div>
  );
}
