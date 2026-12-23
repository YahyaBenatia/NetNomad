import React from 'react';
import { SITE_CONFIG } from '../config/fees';

interface AdSlotProps {
  slotId: string;
  placement: 'below-result' | 'mid-page';
}

/**
 * Fixed-height ad reservation placed away from interactive buttons to prevent
 * accidental taps and eliminate Cumulative Layout Shift (CLS).
 */
export function AdSlot({ slotId, placement }: AdSlotProps) {
  if (!SITE_CONFIG.ads.enabled) return null;

  const sizeClasses =
    placement === 'below-result'
      ? 'h-[90px] max-w-[728px]'
      : 'h-[250px] max-w-[728px]';

  return (
    <aside
      aria-label="Advertisement space"
      className="my-12 flex flex-col items-center justify-center"
      data-ad-slot={slotId}
    >
      <span className="mb-2 text-[11px] font-medium tracking-wide text-slate-500 dark:text-[#7E94B0]">
        Advertisement
      </span>
      <div
        className={`flex w-full items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-[#243E5E] bg-slate-100/70 dark:bg-[#0A1626] px-4 text-center ${sizeClasses}`}
      >
        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-600 dark:text-[#8BA2BE]">
            {placement === 'below-result'
              ? 'Reserved ad banner · 728 × 90 desktop / responsive'
              : 'Reserved mid-page ad slot · 728 × 250 / rectangle'}
          </p>
          {SITE_CONFIG.ads.showPlaceholderNotice && (
            <p className="text-[11px] text-slate-500 dark:text-[#6E85A3]">
              Fixed height prevents layout jump · Slot {slotId}
            </p>
          )}
        </div>
      </div>
    </aside>
  );
}
