'use client';

import React, { useMemo, useState } from 'react';
import { FEE_SOURCES, PLATFORM_FEES, type CurrencyCode } from '../config/fees';
import {
  DEFAULT_RATES,
  calculatePayPalStandalone,
  formatMoney,
  type RateSet,
} from '../lib/calculator';
import { buildStandalonePdfPayload } from '../lib/pdfExport';
import { CurrencySelect } from './CurrencySelect';
import { ExchangeRateInput } from './ExchangeRateInput';
import { UnverifiedBanner } from './UnverifiedBanner';
import { StandaloneResultPanel } from './StandaloneResultPanel';
import { CalculatorGuide } from './CalculatorGuide';
import { PAYPAL_GUIDE } from '../content/guides';
import { ThemeToggle } from './ThemeToggle';

export function PayPalCalculator() {
  const [amountInput, setAmountInput] = useState('500');
  const [inputCurrency, setInputCurrency] = useState<CurrencyCode>('USD');
  const [outputCurrency, setOutputCurrency] = useState<CurrencyCode>('MAD');
  const [paymentType, setPaymentType] = useState<'international' | 'domestic'>('international');
  const [includeWithdrawal, setIncludeWithdrawal] = useState(true);
  const [fxMarkupPercent, setFxMarkupPercent] = useState<number>(
    PLATFORM_FEES.paypal.currencyConversionPercent.value,
  );
  const [rates, setRates] = useState<RateSet>(DEFAULT_RATES);

  const amount = Number.isFinite(Number(amountInput)) && Number(amountInput) >= 0 ? Number(amountInput) : 0;

  const result = useMemo(
    () =>
      calculatePayPalStandalone({
        amount,
        inputCurrency,
        outputCurrency,
        paymentType,
        includeWithdrawal,
        fxMarkupPercent,
        rates,
      }),
    [amount, inputCurrency, outputCurrency, paymentType, includeWithdrawal, fxMarkupPercent, rates],
  );

  const copySummary = useMemo(
    () =>
      [
        'NetNomad — PayPal Fees Calculator',
        `Incoming payment: ${formatMoney(result.grossInput, inputCurrency)}`,
        ...result.lines.map(
          (l) => `${l.label}: -${formatMoney(l.amountOutput, outputCurrency)}`,
        ),
        `Estimated payout: ${formatMoney(result.netOutput, outputCurrency)} (${result.keepPercent.toFixed(1)}% kept)`,
        'Note: sample values, verify on PayPal Morocco official fee page.',
      ].join('\n'),
    [result, inputCurrency, outputCurrency],
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 sm:py-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#047857] dark:text-[#34D399]">
            PayPal fee calculator
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1A2D] dark:text-[#F0F5FA]">
            PayPal fees calculator
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-slate-600 dark:text-[#A3B6CC]">
            Check PayPal receiving fees, withdrawal charges, and currency conversion spread before
            you invoice a client or withdraw to a Moroccan bank or card.
          </p>
        </div>
        <ThemeToggle compact />
      </div>

      <div className="mt-6">
        <UnverifiedBanner
          verified={FEE_SOURCES.paypal.verified}
          lastChecked={FEE_SOURCES.paypal.lastChecked}
          sourceUrl={FEE_SOURCES.paypal.officialUrl}
          sourceLabel={FEE_SOURCES.paypal.officialLabel}
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-[#1E3552] bg-white dark:bg-[#0D1B2E] p-6 space-y-5">
          <div>
            <label
              htmlFor="paypal-amount"
              className="block text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]"
            >
              Payment amount sent by client
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id="paypal-amount"
                type="number"
                min="0"
                step="10"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="w-full min-w-0 rounded-lg border border-slate-300 dark:border-[#243E5E] bg-slate-50 dark:bg-[#0A1626] px-3.5 py-2.5 font-mono text-lg font-semibold tabular-nums text-[#0B1A2D] dark:text-[#F0F5FA] focus:border-emerald-500 focus:outline-none"
              />
              <CurrencySelect
                ariaLabel="Incoming currency"
                value={inputCurrency}
                onChange={setInputCurrency}
                compact
                className="shrink-0"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]">
              Payment type
            </span>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentType('international')}
                className={`min-h-[42px] rounded-lg border px-3 text-xs font-semibold transition-colors ${
                  paymentType === 'international'
                    ? 'border-[#047857] dark:border-[#34D399] bg-emerald-50/70 dark:bg-[#0F2A2E] text-[#047857] dark:text-[#34D399]'
                    : 'border-slate-200 dark:border-[#1E3552] bg-slate-50/50 dark:bg-[#0A1626] text-slate-700 dark:text-[#B4C5D8]'
                }`}
              >
                International
              </button>
              <button
                type="button"
                onClick={() => setPaymentType('domestic')}
                className={`min-h-[42px] rounded-lg border px-3 text-xs font-semibold transition-colors ${
                  paymentType === 'domestic'
                    ? 'border-[#047857] dark:border-[#34D399] bg-emerald-50/70 dark:bg-[#0F2A2E] text-[#047857] dark:text-[#34D399]'
                    : 'border-slate-200 dark:border-[#1E3552] bg-slate-50/50 dark:bg-[#0A1626] text-slate-700 dark:text-[#B4C5D8]'
                }`}
              >
                Standard / same region
              </button>
            </div>
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={includeWithdrawal}
              onChange={(e) => setIncludeWithdrawal(e.target.checked)}
              className="h-4 w-4 rounded accent-emerald-500"
            />
            <span className="text-sm text-[#0B1A2D] dark:text-[#E2ECF7]">
              Include withdrawal to bank or linked card
            </span>
          </label>

          {outputCurrency !== 'USD' && (
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="paypal-fx"
                  className="text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]"
                >
                  Currency conversion spread (%)
                </label>
                <span className="font-mono text-xs font-semibold tabular-nums text-[#B45309] dark:text-[#F59E0B]">
                  {fxMarkupPercent}%
                </span>
              </div>
              <input
                id="paypal-fx"
                type="range"
                min="0"
                max="6"
                step="0.1"
                value={fxMarkupPercent}
                onChange={(e) => setFxMarkupPercent(Number(e.target.value))}
                className="mt-2 w-full accent-emerald-500"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="paypal-out-currency"
              className="block text-xs font-semibold text-slate-700 dark:text-[#B4C5D8]"
            >
              Display payout in
            </label>
            <div className="mt-1.5">
              <CurrencySelect
                id="paypal-out-currency"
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
            title={`Estimated PayPal payout in ${outputCurrency}`}
            result={result}
            copySummary={copySummary}
            adSlotId="paypal-below-result"
            getPdfPayload={() =>
              buildStandalonePdfPayload({
                calculatorTitle: 'PayPal Fees Calculator',
                filenameSlug: 'paypal',
                result,
                rates,
                verified: FEE_SOURCES.paypal.verified,
                lastChecked: FEE_SOURCES.paypal.lastChecked,
                sourceLabel: FEE_SOURCES.paypal.officialLabel,
                sourceUrl: FEE_SOURCES.paypal.officialUrl,
              })
            }
          />
        </div>
      </div>

      <CalculatorGuide
        guide={PAYPAL_GUIDE}
        sourceUrl={FEE_SOURCES.paypal.officialUrl}
        sourceLabel={FEE_SOURCES.paypal.officialLabel}
        lastChecked={FEE_SOURCES.paypal.lastChecked}
        verified={FEE_SOURCES.paypal.verified}
        adSlotId="paypal-mid-page"
      />
    </div>
  );
}
