'use client';

import React, { useState } from 'react';
import { FileDown, Check, Loader2 } from 'lucide-react';
import { exportSummaryPdf, type PdfSummaryPayload } from '../lib/pdfExport';

interface ExportPdfButtonProps {
  getPayload: () => PdfSummaryPayload;
  label?: string;
  className?: string;
}

export function ExportPdfButton({
  getPayload,
  label = 'Export PDF',
  className = '',
}: ExportPdfButtonProps) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');

  const handleExport = async () => {
    if (status === 'loading') return;
    setStatus('loading');
    try {
      await exportSummaryPdf(getPayload());
      setStatus('done');
      window.setTimeout(() => setStatus('idle'), 2400);
    } catch {
      setStatus('error');
      window.setTimeout(() => setStatus('idle'), 2600);
    }
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={status === 'loading'}
      aria-busy={status === 'loading'}
      data-testid="export-pdf-button"
      className={`inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-[#243E5E] bg-white dark:bg-[#12243B] px-4 py-2 text-sm font-medium text-[#0B1A2D] dark:text-[#F0F5FA] hover:bg-slate-50 dark:hover:bg-[#1A3150] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${className}`}
    >
      {status === 'loading' && (
        <>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>Creating PDF…</span>
        </>
      )}
      {status === 'done' && (
        <>
          <Check className="h-4 w-4 text-[#047857] dark:text-[#34D399]" aria-hidden="true" />
          <span className="text-[#047857] dark:text-[#34D399]">PDF saved</span>
        </>
      )}
      {status === 'error' && (
        <>
          <FileDown className="h-4 w-4 text-[#B45309] dark:text-[#F59E0B]" aria-hidden="true" />
          <span className="text-[#B45309] dark:text-[#F59E0B]">Retry PDF</span>
        </>
      )}
      {status === 'idle' && (
        <>
          <FileDown className="h-4 w-4" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
