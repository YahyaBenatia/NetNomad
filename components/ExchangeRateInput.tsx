'use client';

import React from 'react';
import { RotateCcw } from 'lucide-react';
import {
  DEFAULT_RATES,
  getRatePerUsd,
  hasCustomRates,
  setRatePerUsd,
  type RateSet,
} from '../lib/calculator';
import type { CurrencyCode } from '../config/fees';

interface ExchangeRateInputProps {
  inputCurrency?: CurrencyCode;
  outputCurrency: CurrencyCode;
  rates: RateSet;
  onChange: (next: RateSet) => void;
}

export function ExchangeRateInput({
  inputCurrency = 'USD',
  outputCurrency,
  rates,
  onChange,
}: ExchangeRateInputProps) {
  const showUsdMad = outputCurrency === 'MAD';
  const showEurUsd = outputCurrency === 'EUR';
  const showOtherOut = !showUsdMad && !showEurUsd && outputCurrency !== 'USD';
  const showOtherIn =
    inputCurrency !== 'USD' &&
    inputCurrency !== 'EUR' &&
    inputCurrency !== 'MAD' &&
    inputCurrency !== outputCurrency;

  const isCustom = hasCustomRates(rates);

  if (inputCurrency === 'USD' && outputCurrency === 'USD') {
    return (
      <div className="text-xs text-slate-500 dark:text-[#8BA2BE]">
        Showing payout in USD (no currency conversion needed).
      </div>
    );
  }

  if (inputCurrency === outputCurrency) {
    return (
      <div className="text-xs text-slate-500 dark:text-[#8BA2BE]">
        Same input and output currency ({outputCurrency}) — edit rate below only if fees convert via USD.
      </div>
    );
  }

  const formatInputVal = (val: number) =>
    val >= 10 ? Math.round(val * 100) / 100 : Math.round(val * 10000) / 10000;

  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      {showUsdMad && (
        <>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-[#94A9C2]">
            <span className="whitespace-nowrap">1 USD =</span>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={rates.usdToMad}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (Number.isFinite(val) && val > 0) {
                  onChange({ ...rates, usdToMad: val });
                }
              }}
              aria-label="USD to MAD exchange rate"
              className="w-20 rounded-lg border border-slate-300 dark:border-[#243E5E] bg-slate-50 dark:bg-[#0A1626] px-2.5 py-1.5 font-mono text-xs tabular-nums text-[#0B1A2D] dark:text-[#F0F5FA] focus:border-emerald-500 focus:outline-none"
            />
            <span>MAD</span>
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-[#94A9C2]">
            <span className="whitespace-nowrap">1 EUR =</span>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={rates.eurToMad}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (Number.isFinite(val) && val > 0) {
                  const derivedEurToUsd = rates.usdToMad > 0 ? val / rates.usdToMad : rates.eurToUsd;
                  onChange({
                    ...rates,
                    eurToMad: val,
                    eurToUsd: Math.round(derivedEurToUsd * 1000) / 1000,
                  });
                }
              }}
              aria-label="EUR to MAD exchange rate"
              className="w-20 rounded-lg border border-slate-300 dark:border-[#243E5E] bg-slate-50 dark:bg-[#0A1626] px-2.5 py-1.5 font-mono text-xs tabular-nums text-[#0B1A2D] dark:text-[#F0F5FA] focus:border-emerald-500 focus:outline-none"
            />
            <span>MAD</span>
          </label>
        </>
      )}

      {showEurUsd && (
        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-[#94A9C2]">
          <span className="whitespace-nowrap">1 EUR =</span>
          <input
            type="number"
            min="0.001"
            step="0.01"
            value={rates.eurToUsd}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (Number.isFinite(val) && val > 0) {
                onChange({ ...rates, eurToUsd: val });
              }
            }}
            aria-label="EUR to USD exchange rate"
            className="w-20 rounded-lg border border-slate-300 dark:border-[#243E5E] bg-slate-50 dark:bg-[#0A1626] px-2.5 py-1.5 font-mono text-xs tabular-nums text-[#0B1A2D] dark:text-[#F0F5FA] focus:border-emerald-500 focus:outline-none"
          />
          <span>USD</span>
        </label>
      )}

      {showOtherOut && (
        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-[#94A9C2]">
          <span className="whitespace-nowrap">1 USD =</span>
          <input
            type="number"
            min="0.0001"
            step={outputCurrency === 'JPY' ? '1' : '0.01'}
            value={formatInputVal(getRatePerUsd(outputCurrency, rates))}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (Number.isFinite(val) && val > 0) {
                onChange(setRatePerUsd(rates, outputCurrency, val));
              }
            }}
            aria-label={`USD to ${outputCurrency} exchange rate`}
            className="w-24 rounded-lg border border-slate-300 dark:border-[#243E5E] bg-slate-50 dark:bg-[#0A1626] px-2.5 py-1.5 font-mono text-xs tabular-nums text-[#0B1A2D] dark:text-[#F0F5FA] focus:border-emerald-500 focus:outline-none"
          />
          <span>{outputCurrency}</span>
        </label>
      )}

      {showOtherIn && (
        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-[#94A9C2]">
          <span className="whitespace-nowrap">1 USD =</span>
          <input
            type="number"
            min="0.0001"
            step={inputCurrency === 'JPY' ? '1' : '0.01'}
            value={formatInputVal(getRatePerUsd(inputCurrency, rates))}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (Number.isFinite(val) && val > 0) {
                onChange(setRatePerUsd(rates, inputCurrency, val));
              }
            }}
            aria-label={`USD to ${inputCurrency} exchange rate`}
            className="w-24 rounded-lg border border-slate-300 dark:border-[#243E5E] bg-slate-50 dark:bg-[#0A1626] px-2.5 py-1.5 font-mono text-xs tabular-nums text-[#0B1A2D] dark:text-[#F0F5FA] focus:border-emerald-500 focus:outline-none"
          />
          <span>{inputCurrency}</span>
        </label>
      )}

      {!showUsdMad && inputCurrency === 'EUR' && outputCurrency !== 'EUR' && outputCurrency !== 'USD' && (
        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-[#94A9C2]">
          <span className="whitespace-nowrap">1 EUR =</span>
          <input
            type="number"
            min="0.001"
            step="0.01"
            value={rates.eurToUsd}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (Number.isFinite(val) && val > 0) {
                onChange({ ...rates, eurToUsd: val });
              }
            }}
            aria-label="EUR to USD exchange rate"
            className="w-20 rounded-lg border border-slate-300 dark:border-[#243E5E] bg-slate-50 dark:bg-[#0A1626] px-2.5 py-1.5 font-mono text-xs tabular-nums text-[#0B1A2D] dark:text-[#F0F5FA] focus:border-emerald-500 focus:outline-none"
          />
          <span>USD</span>
        </label>
      )}

      {isCustom && (
        <button
          type="button"
          onClick={() => onChange({ ...DEFAULT_RATES })}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#B45309] dark:text-[#F59E0B] hover:underline underline-offset-4 whitespace-nowrap"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          <span>Reset rate</span>
        </button>
      )}
    </div>
  );
}
