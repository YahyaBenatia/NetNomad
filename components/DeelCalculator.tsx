'use client';

import React, { useMemo, useState } from 'react';
import { FEE_SOURCES, PLATFORM_FEES, type CurrencyCode } from '../config/fees';
import {
  DEFAULT_RATES,
  calculateDeelStandalone,
  formatMoney,
  type RateSet,
} from '../lib/calculator';
import { ExchangeRateInput } from './ExchangeRateInput';
import { UnverifiedBanner } from './UnverifiedBanner';
import { StandaloneResultPanel } from './StandaloneResultPanel';
import { CalculatorGuide } from './CalculatorGuide';
import { DEEL_GUIDE } from '../content/guides';
import { ThemeToggle } from './ThemeToggle';

type Method = 'local_bank' | 'wise' | 'payoneer' | 'paypal' | 'swift';

const METHODS: Array<{ id: Method; label: string; sub: string }> = [
  { id: 'local_bank', label: 'Local bank', sub: 'Deel FX conversion' },
  { id: 'wise', label: 'Wise', sub: 'Mid-market + low fee' },
  { id: 'payoneer', label: 'Payoneer', sub: 'Flat fee + FX spread' },
  { id: 'paypal', label: 'PayPal', sub: '% transfer + FX spread' },
  { id: 'swift', label: 'SWIFT wire', sub: 'Flat wire charge' },
];

export function DeelCalculator() {
  const [amountInput, setAmountInput] = useState('2000');
  const [inputCurrency, setInputCurrency] = useState<CurrencyCode>('USD');
  const [outputCurrency, setOutputCurrency] = useState<CurrencyCode>('MAD');
  const [withdrawalMethod, setWithdrawalMethod] = useState<Method>('local_bank');
  const [fxMarkupPercent, setFxMarkupPercent] = useState<number>(
    PLATFORM_FEES.deel.withdrawFxMarkupPercent.value,
  );
  const [rates, setRates] = useState<RateSet>(DEFAULT_RATES);

  const amount = Number.isFinite(Number(amountInput)) && Number(amountInput) >= 0 ? Number(amountInput) : 0;

  const result = useMemo(
    () =>
      calculateDeelStandalone({
        amount,
        inputCurrency,
        outputCurrency,
        withdrawalMethod,
        fxMarkupPercent,
        rates,
      }),
    [amount, inputCurrency, outputCurrency, withdrawalMethod, fxMarkupPercent, rates],
  );

  const copySummary = useMemo(
    () =>
      [
        'NetNomad — Deel Contractor Payout Calculator',
        `Deel balance: ${formatMoney(result.grossInput, inputCurrency)}`,
        ...result.lines.map(
          (l) => `${l.label}: -${formatMoney(l.amountOutput, outputCurrency)}`,
        ),
        `Estimated payout: ${formatMoney(result.netOutput, outputCurrency)} (${result.keepPercent.toFixed(1)}% kept)`,
        'Note: sample values, verify inside your Deel withdrawal preview.',
      ].join('\n'),
    [result, inputCurrency, outputCurrency],
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 sm:py-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#047857] dark:text-[#34D399]">
            Deel contractor calculator
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1A2D] dark:text-[#F0F5FA]">
            Deel withdrawal calculator
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-slate-600 dark:text-[#A3B6CC]">
            Compare Deel contractor withdrawals to a Moroccan local bank, Wise, Payoneer, PayPal,
            or SWIFT wire before cashing out.
          </p>
        </div>
        <ThemeToggle compact />
      </div>

      <div className="mt-6">
        <UnverifiedBanner
          verified={FEE_SOURCES.deel.verified}
          lastChecked={FEE_SOURCES.deel.lastChecked}
          sourceUrl={FEE_SOURCES.deel.officialUrl}
          sourceLabel={FEE_SOURCES.deel.officialLabel}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-[#1E3552] bg-white dark:bg-[#0D1B2E] p-6 space-y-5">
          <div>
            <label
              htmlFor="deel-amount"
              className="block text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]"
            >
              Monthly contractor balance
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id="deel-amount"
                type="number"
                min="0"
                step="50"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="w-full min-w-0 rounded-lg border border-slate-300 dark:border-[#243E5E] bg-slate-50 dark:bg-[#0A1626] px-3.5 py-2.5 font-mono text-lg font-semibold tabular-nums text-[#0B1A2D] dark:text-[#F0F5FA] focus:border-emerald-500 focus:outline-none"
              />
              <select
                aria-label="Balance currency"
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

          {withdrawalMethod === 'local_bank' && outputCurrency !== 'USD' && (
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="deel-fx"
                  className="text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]"
                >
                  Deel FX spread (%)
                </label>
                <span className="font-mono text-xs font-semibold tabular-nums text-[#B45309] dark:text-[#F59E0B]">
                  {fxMarkupPercent}%
                </span>
              </div>
              <input
                id="deel-fx"
                type="range"
                min="0"
                max="4"
                step="0.1"
                value={fxMarkupPercent}
                onChange={(e) => setFxMarkupPercent(Number(e.target.value))}
                className="mt-2 w-full accent-emerald-500"
              />
            </div>
          )}

          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]">
              Withdraw into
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
            title={`Estimated Deel payout in ${outputCurrency}`}
            result={result}
            copySummary={copySummary}
            adSlotId="deel-below-result"
          />
        </div>
      </div>

      <CalculatorGuide
        guide={DEEL_GUIDE}
        sourceUrl={FEE_SOURCES.deel.officialUrl}
        sourceLabel={FEE_SOURCES.deel.officialLabel}
        lastChecked={FEE_SOURCES.deel.lastChecked}
        verified={FEE_SOURCES.deel.verified}
        adSlotId="deel-mid-page"
      />
    </div>
  );
}
