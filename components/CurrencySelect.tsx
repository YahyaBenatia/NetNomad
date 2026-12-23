'use client';

import React from 'react';
import { CURRENCY_META, CURRENCY_ORDER, type CurrencyCode } from '../config/fees';

interface CurrencySelectProps {
  id?: string;
  ariaLabel: string;
  value: CurrencyCode;
  onChange: (next: CurrencyCode) => void;
  /** Compact mode displays just the currency code (e.g. USD) for tight input groups. */
  compact?: boolean;
  className?: string;
}

export function CurrencySelect({
  id,
  ariaLabel,
  value,
  onChange,
  compact = false,
  className = '',
}: CurrencySelectProps) {
  return (
    <select
      id={id}
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value as CurrencyCode)}
      className={`min-h-[40px] rounded-lg border border-slate-300 dark:border-[#243E5E] bg-slate-50 dark:bg-[#0A1626] px-2.5 pe-6 text-sm font-semibold text-[#0B1A2D] dark:text-[#F0F5FA] focus:border-emerald-500 focus:outline-none ${className}`}
    >
      {CURRENCY_ORDER.map((code) => {
        const meta = CURRENCY_META[code];
        return (
          <option key={code} value={code}>
            {compact ? code : `${code} — ${meta.name}`}
          </option>
        );
      })}
    </select>
  );
}
