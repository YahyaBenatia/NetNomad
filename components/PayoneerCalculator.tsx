'use client';

import React, { useMemo, useState } from 'react';
import { FEE_SOURCES, PLATFORM_FEES, type CurrencyCode } from '../config/fees';
import {
  DEFAULT_RATES,
  calculatePayoneerStandalone,
  formatMoney,
  type RateSet,
} from '../lib/calculator';
import { buildStandalonePdfPayload } from '../lib/pdfExport';
import { CurrencySelect } from './CurrencySelect';
import { ExchangeRateInput } from './ExchangeRateInput';
import { UnverifiedBanner } from './UnverifiedBanner';
import { StandaloneResultPanel } from './StandaloneResultPanel';
import { CalculatorGuide } from './CalculatorGuide';
import { PAYONEER_GUIDE } from '../content/guides';
import { ThemeToggle } from './ThemeToggle';

type SourceType = 'marketplace' | 'ach' | 'card';

export function PayoneerCalculator() {
  const [amountInput, setAmountInput] = useState('1000');
  const [inputCurrency, setInputCurrency] = useState<CurrencyCode>('USD');
  const [outputCurrency, setOutputCurrency] = useState<CurrencyCode>('MAD');
  const [sourceType, setSourceType] = useState<SourceType>('marketplace');
  const [fxMarkupPercent, setFxMarkupPercent] = useState<number>(
    PLATFORM_FEES.payoneer.withdrawFxMarkupPercent.value,
  );
  const [fixedWithdrawFeeUsd, setFixedWithdrawFeeUsd] = useState<number>(
    PLATFORM_FEES.payoneer.withdrawMinFixedUsd.value,
  );
  const [rates, setRates] = useState<RateSet>(DEFAULT_RATES);

  const amount = Number.isFinite(Number(amountInput)) && Number(amountInput) >= 0 ? Number(amountInput) : 0;

  const result = useMemo(
    () =>
      calculatePayoneerStandalone({
        amount,
        inputCurrency,
        outputCurrency,
        sourceType,
        fxMarkupPercent,
        fixedWithdrawFeeUsd,
        rates,
      }),
    [amount, inputCurrency, outputCurrency, sourceType, fxMarkupPercent, fixedWithdrawFeeUsd, rates],
  );

  const copySummary = useMemo(
    () =>
      [
        'NetNomad — Payoneer Withdrawal Calculator',
        `Payoneer balance: ${formatMoney(result.grossInput, inputCurrency)}`,
        ...result.lines.map(
          (l) => `${l.label}: -${formatMoney(l.amountOutput, outputCurrency)}`,
        ),
        `Estimated bank payout: ${formatMoney(result.netOutput, outputCurrency)} (${result.keepPercent.toFixed(1)}% kept)`,
        'Note: sample values, check your Payoneer withdrawal rate screen.',
      ].join('\n'),
    [result, inputCurrency, outputCurrency],
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 sm:py-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#047857] dark:text-[#34D399]">
            Payoneer withdrawal calculator
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1A2D] dark:text-[#F0F5FA]">
            Payoneer withdrawal calculator
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-slate-600 dark:text-[#A3B6CC]">
            Estimate the real cost of moving money from Payoneer to a Moroccan bank account,
            including the hidden exchange-rate markup.
          </p>
        </div>
        <ThemeToggle compact />
      </div>

      <div className="mt-6">
        <UnverifiedBanner
          verified={FEE_SOURCES.payoneer.verified}
          lastChecked={FEE_SOURCES.payoneer.lastChecked}
          sourceUrl={FEE_SOURCES.payoneer.officialUrl}
          sourceLabel={FEE_SOURCES.payoneer.officialLabel}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-[#1E3552] bg-white dark:bg-[#0D1B2E] p-6 space-y-5">
          <div>
            <label
              htmlFor="payoneer-amount"
              className="block text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]"
            >
              Amount to withdraw
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id="payoneer-amount"
                type="number"
                min="0"
                step="10"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="w-full min-w-0 rounded-lg border border-slate-300 dark:border-[#243E5E] bg-slate-50 dark:bg-[#0A1626] px-3.5 py-2.5 font-mono text-lg font-semibold tabular-nums text-[#0B1A2D] dark:text-[#F0F5FA] focus:border-emerald-500 focus:outline-none"
              />
              <CurrencySelect
                ariaLabel="Balance currency"
                value={inputCurrency}
                onChange={setInputCurrency}
                compact
                className="shrink-0"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]">
              Where did the money come from?
            </span>
            <div className="mt-2 space-y-2">
              {[
                { id: 'marketplace' as SourceType, label: 'Marketplace payout', sub: 'Upwork / Fiverr balance' },
                { id: 'ach' as SourceType, label: 'Direct client (ACH)', sub: 'Receiving account transfer' },
                { id: 'card' as SourceType, label: 'Direct client (Card)', sub: 'Client paid by credit card' },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSourceType(s.id)}
                  className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-start transition-colors ${
                    sourceType === s.id
                      ? 'border-[#047857] dark:border-[#34D399] bg-emerald-50/70 dark:bg-[#0F2A2E]'
                      : 'border-slate-200 dark:border-[#1E3552] bg-slate-50/50 dark:bg-[#0A1626] hover:bg-slate-100 dark:hover:bg-[#12243B]'
                  }`}
                >
                  <span className="text-sm font-semibold text-[#0B1A2D] dark:text-[#F0F5FA]">
                    {s.label}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-[#8BA2BE]">{s.sub}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="payoneer-fx"
                className="text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]"
              >
                FX conversion markup (%)
              </label>
              <span className="font-mono text-xs font-semibold tabular-nums text-[#B45309] dark:text-[#F59E0B]">
                {fxMarkupPercent}%
              </span>
            </div>
            <input
              id="payoneer-fx"
              type="range"
              min="0"
              max="5"
              step="0.1"
              value={fxMarkupPercent}
              onChange={(e) => setFxMarkupPercent(Number(e.target.value))}
              className="mt-2 w-full accent-emerald-500"
            />
          </div>

          <div>
            <label
              htmlFor="payoneer-flat"
              className="block text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]"
            >
              Extra flat withdrawal fee (USD)
            </label>
            <input
              id="payoneer-flat"
              type="number"
              min="0"
              step="0.5"
              value={fixedWithdrawFeeUsd}
              onChange={(e) => {
                const v = Number(e.target.value);
                setFixedWithdrawFeeUsd(Number.isFinite(v) && v >= 0 ? v : 0);
              }}
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-[#243E5E] bg-slate-50 dark:bg-[#0A1626] px-3 py-2 font-mono text-sm tabular-nums text-[#0B1A2D] dark:text-[#F0F5FA] focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="payoneer-out-currency"
              className="block text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]"
            >
              Withdraw into
            </label>
            <div className="mt-1.5">
              <CurrencySelect
                id="payoneer-out-currency"
                ariaLabel="Withdraw into currency"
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
            title={`Estimated bank arrival in ${outputCurrency}`}
            result={result}
            copySummary={copySummary}
            adSlotId="payoneer-below-result"
            getPdfPayload={() =>
              buildStandalonePdfPayload({
                calculatorTitle: 'Payoneer Withdrawal Calculator',
                filenameSlug: 'payoneer',
                result,
                rates,
                verified: FEE_SOURCES.payoneer.verified,
                lastChecked: FEE_SOURCES.payoneer.lastChecked,
                sourceLabel: FEE_SOURCES.payoneer.officialLabel,
                sourceUrl: FEE_SOURCES.payoneer.officialUrl,
              })
            }
          />
        </div>
      </div>

      <CalculatorGuide
        guide={PAYONEER_GUIDE}
        sourceUrl={FEE_SOURCES.payoneer.officialUrl}
        sourceLabel={FEE_SOURCES.payoneer.officialLabel}
        lastChecked={FEE_SOURCES.payoneer.lastChecked}
        verified={FEE_SOURCES.payoneer.verified}
        adSlotId="payoneer-mid-page"
      />
    </div>
  );
}
