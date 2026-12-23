'use client';

import React, { useMemo, useState } from 'react';
import { FEE_SOURCES, PLATFORM_FEES, type CurrencyCode } from '../config/fees';
import {
  DEFAULT_RATES,
  calculateFiverrStandalone,
  formatMoney,
  type RateSet,
} from '../lib/calculator';
import { buildStandalonePdfPayload } from '../lib/pdfExport';
import { CurrencySelect } from './CurrencySelect';
import { ExchangeRateInput } from './ExchangeRateInput';
import { UnverifiedBanner } from './UnverifiedBanner';
import { StandaloneResultPanel } from './StandaloneResultPanel';
import { CalculatorGuide } from './CalculatorGuide';
import { FIVERR_GUIDE } from '../content/guides';
import { ThemeToggle } from './ThemeToggle';

type FiverrMethod = 'payoneer' | 'paypal' | 'bank';

const METHODS: Array<{ id: FiverrMethod; label: string; sub: string }> = [
  { id: 'payoneer', label: 'Payoneer', sub: 'Flat transfer + FX' },
  { id: 'paypal', label: 'PayPal', sub: 'FX spread + withdrawal' },
  { id: 'bank', label: 'Bank transfer', sub: 'Direct transfer + FX' },
];

export function FiverrCalculator() {
  const [amountInput, setAmountInput] = useState('500');
  const [inputCurrency, setInputCurrency] = useState<CurrencyCode>('USD');
  const [outputCurrency, setOutputCurrency] = useState<CurrencyCode>('MAD');
  const [commissionPercent, setCommissionPercent] = useState<number>(
    PLATFORM_FEES.fiverr.commissionPercent.value,
  );
  const [withdrawalMethod, setWithdrawalMethod] = useState<FiverrMethod>('payoneer');
  const [rates, setRates] = useState<RateSet>(DEFAULT_RATES);

  const amount = Number.isFinite(Number(amountInput)) && Number(amountInput) >= 0 ? Number(amountInput) : 0;

  const result = useMemo(
    () =>
      calculateFiverrStandalone({
        amount,
        inputCurrency,
        outputCurrency,
        commissionPercent,
        withdrawalMethod,
        rates,
      }),
    [amount, inputCurrency, outputCurrency, commissionPercent, withdrawalMethod, rates],
  );

  const copySummary = useMemo(
    () =>
      [
        'NetNomad — Fiverr Earnings Calculator',
        `Order total: ${formatMoney(result.grossInput, inputCurrency)}`,
        ...result.lines.map(
          (l) => `${l.label}: -${formatMoney(l.amountOutput, outputCurrency)}`,
        ),
        `Estimated payout: ${formatMoney(result.netOutput, outputCurrency)} (${result.keepPercent.toFixed(1)}% kept)`,
        'Note: sample values, verify on Fiverr official fee page.',
      ].join('\n'),
    [result, inputCurrency, outputCurrency],
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 sm:py-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#047857] dark:text-[#34D399]">
            Fiverr seller calculator
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1A2D] dark:text-[#F0F5FA]">
            Fiverr earnings calculator
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-slate-600 dark:text-[#A3B6CC]">
            Calculate what stays after Fiverr&apos;s commission, payout transfer fee, and currency
            conversion into MAD, USD, or EUR.
          </p>
        </div>
        <ThemeToggle compact />
      </div>

      <div className="mt-6">
        <UnverifiedBanner
          verified={FEE_SOURCES.fiverr.verified}
          lastChecked={FEE_SOURCES.fiverr.lastChecked}
          sourceUrl={FEE_SOURCES.fiverr.officialUrl}
          sourceLabel={FEE_SOURCES.fiverr.officialLabel}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-[#1E3552] bg-white dark:bg-[#0D1B2E] p-6 space-y-5">
          <div>
            <label
              htmlFor="fiverr-amount"
              className="block text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]"
            >
              Order total (including extras &amp; tips)
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id="fiverr-amount"
                type="number"
                min="0"
                step="10"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="w-full min-w-0 rounded-lg border border-slate-300 dark:border-[#243E5E] bg-slate-50 dark:bg-[#0A1626] px-3.5 py-2.5 font-mono text-lg font-semibold tabular-nums text-[#0B1A2D] dark:text-[#F0F5FA] focus:border-emerald-500 focus:outline-none"
              />
              <CurrencySelect
                ariaLabel="Order currency"
                value={inputCurrency}
                onChange={setInputCurrency}
                compact
                className="shrink-0"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="fiverr-fee-pct"
                className="text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]"
              >
                Seller commission (%)
              </label>
              <span className="font-mono text-xs font-semibold tabular-nums text-[#B45309] dark:text-[#F59E0B]">
                {commissionPercent}%
              </span>
            </div>
            <input
              id="fiverr-fee-pct"
              type="range"
              min="0"
              max="30"
              step="1"
              value={commissionPercent}
              onChange={(e) => setCommissionPercent(Number(e.target.value))}
              className="mt-2 w-full accent-emerald-500"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]">
              Withdrawal method
            </span>
            <div className="mt-2 space-y-2">
              {METHODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setWithdrawalMethod(m.id)}
                  className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-start transition-colors ${
                    withdrawalMethod === m.id
                      ? 'border-[#047857] dark:border-[#34D399] bg-emerald-50/70 dark:bg-[#0F2A2E]'
                      : 'border-slate-200 dark:border-[#1E3552] bg-slate-50/50 dark:bg-[#0A1626] hover:bg-slate-100 dark:hover:bg-[#12243B]'
                  }`}
                >
                  <span className="text-sm font-semibold text-[#0B1A2D] dark:text-[#F0F5FA]">
                    {m.label}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-[#8BA2BE]">{m.sub}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="fiverr-out-currency"
              className="block text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]"
            >
              Display payout in
            </label>
            <div className="mt-1.5">
              <CurrencySelect
                id="fiverr-out-currency"
                ariaLabel="Display payout currency"
                value={outputCurrency}
                onChange={setOutputCurrency}
                className="w-full min-h-[42px]"
              />
            </div>
          </div>

          <div className="border-t border-slate-200 dark:border-[#1E3552] pt-4">
            <ExchangeRateInput
              inputCurrency={inputCurrency}
              outputCurrency={outputCurrency}
              rates={rates}
              onChange={setRates}
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          <StandaloneResultPanel
            title={`Estimated Fiverr payout in ${outputCurrency}`}
            result={result}
            copySummary={copySummary}
            adSlotId="fiverr-below-result"
            getPdfPayload={() =>
              buildStandalonePdfPayload({
                calculatorTitle: 'Fiverr Earnings Calculator',
                filenameSlug: 'fiverr',
                result,
                rates,
                verified: FEE_SOURCES.fiverr.verified,
                lastChecked: FEE_SOURCES.fiverr.lastChecked,
                sourceLabel: FEE_SOURCES.fiverr.officialLabel,
                sourceUrl: FEE_SOURCES.fiverr.officialUrl,
              })
            }
          />
        </div>
      </div>

      <CalculatorGuide
        guide={FIVERR_GUIDE}
        sourceUrl={FEE_SOURCES.fiverr.officialUrl}
        sourceLabel={FEE_SOURCES.fiverr.officialLabel}
        lastChecked={FEE_SOURCES.fiverr.lastChecked}
        verified={FEE_SOURCES.fiverr.verified}
        adSlotId="fiverr-mid-page"
      />
    </div>
  );
}
