'use client';

import React, { useMemo, useState } from 'react';
import { FEE_SOURCES, PLATFORM_FEES, type CurrencyCode } from '../config/fees';
import {
  DEFAULT_RATES,
  calculateWiseStandalone,
  formatMoney,
  type RateSet,
} from '../lib/calculator';
import { ExchangeRateInput } from './ExchangeRateInput';
import { UnverifiedBanner } from './UnverifiedBanner';
import { StandaloneResultPanel } from './StandaloneResultPanel';
import { CalculatorGuide } from './CalculatorGuide';
import { WISE_GUIDE } from '../content/guides';
import { ThemeToggle } from './ThemeToggle';

export function WiseCalculator() {
  const [amountInput, setAmountInput] = useState('1000');
  const [inputCurrency, setInputCurrency] = useState<CurrencyCode>('USD');
  const [outputCurrency, setOutputCurrency] = useState<CurrencyCode>('MAD');
  const [receiveMethod, setReceiveMethod] = useState<'ach' | 'wire'>('ach');
  const [conversionPercent, setConversionPercent] = useState<number>(
    PLATFORM_FEES.wise.conversionPercent.value,
  );
  const [fixedSendFeeUsd, setFixedSendFeeUsd] = useState<number>(
    PLATFORM_FEES.wise.sendFixedUsd.value,
  );
  const [rates, setRates] = useState<RateSet>(DEFAULT_RATES);

  const amount = Number.isFinite(Number(amountInput)) && Number(amountInput) >= 0 ? Number(amountInput) : 0;

  const result = useMemo(
    () =>
      calculateWiseStandalone({
        amount,
        inputCurrency,
        outputCurrency,
        receiveMethod,
        conversionPercent,
        fixedSendFeeUsd,
        rates,
      }),
    [amount, inputCurrency, outputCurrency, receiveMethod, conversionPercent, fixedSendFeeUsd, rates],
  );

  const copySummary = useMemo(
    () =>
      [
        'NetNomad — Wise Transfer Calculator',
        `Incoming amount: ${formatMoney(result.grossInput, inputCurrency)}`,
        ...result.lines.map(
          (l) => `${l.label}: -${formatMoney(l.amountOutput, outputCurrency)}`,
        ),
        `Estimated arrival: ${formatMoney(result.netOutput, outputCurrency)} (${result.keepPercent.toFixed(1)}% kept)`,
        'Note: sample values, verify on Wise official pricing page.',
      ].join('\n'),
    [result, inputCurrency, outputCurrency],
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 sm:py-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#047857] dark:text-[#34D399]">
            Wise fee calculator
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1A2D] dark:text-[#F0F5FA]">
            Wise transfer &amp; FX calculator
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-slate-600 dark:text-[#A3B6CC]">
            Compare Wise&apos;s transparent mid-market conversion fee and receiving cost against
            Payoneer, PayPal, and Stripe in seconds.
          </p>
        </div>
        <ThemeToggle compact />
      </div>

      <div className="mt-6">
        <UnverifiedBanner
          verified={FEE_SOURCES.wise.verified}
          lastChecked={FEE_SOURCES.wise.lastChecked}
          sourceUrl={FEE_SOURCES.wise.officialUrl}
          sourceLabel={FEE_SOURCES.wise.officialLabel}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-[#1E3552] bg-white dark:bg-[#0D1B2E] p-6 space-y-5">
          <div>
            <label
              htmlFor="wise-amount"
              className="block text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]"
            >
              Amount received in Wise
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id="wise-amount"
                type="number"
                min="0"
                step="10"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="w-full min-w-0 rounded-lg border border-slate-300 dark:border-[#243E5E] bg-slate-50 dark:bg-[#0A1626] px-3.5 py-2.5 font-mono text-lg font-semibold tabular-nums text-[#0B1A2D] dark:text-[#F0F5FA] focus:border-emerald-500 focus:outline-none"
              />
              <select
                aria-label="Incoming currency"
                value={inputCurrency}
                onChange={(e) => setInputCurrency(e.target.value as CurrencyCode)}
                className="rounded-lg border border-slate-300 dark:border-[#243E5E] bg-slate-50 dark:bg-[#0A1626] px-3 pe-6 text-sm font-semibold text-[#0B1A2D] dark:text-[#F0F5FA]"
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
              </select>
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]">
              How did the client pay Wise?
            </span>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setReceiveMethod('ach')}
                className={`min-h-[42px] rounded-lg border px-3 text-xs font-semibold transition-colors ${
                  receiveMethod === 'ach'
                    ? 'border-[#047857] dark:border-[#34D399] bg-emerald-50/70 dark:bg-[#0F2A2E] text-[#047857] dark:text-[#34D399]'
                    : 'border-slate-200 dark:border-[#1E3552] bg-slate-50/50 dark:bg-[#0A1626] text-slate-700 dark:text-[#B4C5D8]'
                }`}
              >
                Local ACH / SEPA
              </button>
              <button
                type="button"
                onClick={() => setReceiveMethod('wire')}
                className={`min-h-[42px] rounded-lg border px-3 text-xs font-semibold transition-colors ${
                  receiveMethod === 'wire'
                    ? 'border-[#047857] dark:border-[#34D399] bg-emerald-50/70 dark:bg-[#0F2A2E] text-[#047857] dark:text-[#34D399]'
                    : 'border-slate-200 dark:border-[#1E3552] bg-slate-50/50 dark:bg-[#0A1626] text-slate-700 dark:text-[#B4C5D8]'
                }`}
              >
                Incoming USD wire
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="wise-fx"
                className="text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]"
              >
                Conversion fee (%)
              </label>
              <span className="font-mono text-xs font-semibold tabular-nums text-[#B45309] dark:text-[#F59E0B]">
                {conversionPercent}%
              </span>
            </div>
            <input
              id="wise-fx"
              type="range"
              min="0"
              max="3"
              step="0.05"
              value={conversionPercent}
              onChange={(e) => setConversionPercent(Number(e.target.value))}
              className="mt-2 w-full accent-emerald-500"
            />
          </div>

          <div>
            <label
              htmlFor="wise-flat"
              className="block text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]"
            >
              Fixed transfer / payout fee (USD)
            </label>
            <input
              id="wise-flat"
              type="number"
              min="0"
              step="0.1"
              value={fixedSendFeeUsd}
              onChange={(e) => {
                const v = Number(e.target.value);
                setFixedSendFeeUsd(Number.isFinite(v) && v >= 0 ? v : 0);
              }}
              className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-[#243E5E] bg-slate-50 dark:bg-[#0A1626] px-3 py-2 font-mono text-sm tabular-nums text-[#0B1A2D] dark:text-[#F0F5FA] focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]">
              Convert &amp; display in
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
            title={`Estimated Wise payout in ${outputCurrency}`}
            result={result}
            copySummary={copySummary}
            adSlotId="wise-below-result"
          />
        </div>
      </div>

      <CalculatorGuide
        guide={WISE_GUIDE}
        sourceUrl={FEE_SOURCES.wise.officialUrl}
        sourceLabel={FEE_SOURCES.wise.officialLabel}
        lastChecked={FEE_SOURCES.wise.lastChecked}
        verified={FEE_SOURCES.wise.verified}
        adSlotId="wise-mid-page"
      />
    </div>
  );
}
