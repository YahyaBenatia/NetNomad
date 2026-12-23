import {
  CURRENCY_META,
  SITE_CONFIG,
  type CurrencyCode,
} from '../config/fees';
import {
  formatMoney,
  getRatePerUsd,
  getRouteLabel,
  type RateSet,
  type RouteComparison,
  type RouteResult,
  type StandaloneResult,
} from './calculator';

export interface PdfTableRow {
  label: string;
  detail: string;
  feeText: string;
  amountText: string;
  isTotal?: boolean;
  isFeeZero?: boolean;
}

export interface PdfSummaryPayload {
  title: string;
  subtitle: string;
  filenameSlug: string;
  heroLabel: string;
  heroValue: string;
  heroSubline: string;
  summaryStats: Array<{ label: string; value: string; tone?: 'mint' | 'amber' | 'neutral' }>;
  exchangeRateSummary: string[];
  amountColumnHeader?: string;
  rows: PdfTableRow[];
  comparison?: {
    winnerBanner: string;
    routeALabel: string;
    routeANet: string;
    routeAFees: string;
    routeAKeep: string;
    routeBLabel: string;
    routeBNet: string;
    routeBFees: string;
    routeBKeep: string;
    winner: 'a' | 'b' | 'tie';
  };
  verified: boolean;
  lastChecked: string;
  sourceLabel: string;
  sourceUrl: string;
}

/**
 * Normalize typographic Unicode characters to PDF WinAnsi-safe ASCII/Latin-1
 * so built-in Helvetica renders crisply in every PDF reader without garbled glyphs.
 */
export function toPdfText(input: string): string {
  return String(input)
    .replace(/\u2192/g, '->')
    .replace(/\u2212/g, '-')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u00B7/g, '|')
    .replace(/\u2026/g, '...')
    .replace(/\u00D7/g, 'x')
    .replace(/\u00A0/g, ' ');
}

export function buildSafePdfFilename(slug: string, dateIso?: string): string {
  const cleanSlug = slug
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'summary';
  const datePart = dateIso || new Date().toISOString().slice(0, 10);
  return `netnomad-${cleanSlug}-${datePart}.pdf`;
}

export function formatPdfRateLines(
  inputCurrency: CurrencyCode,
  outputCurrency: CurrencyCode,
  rates: RateSet,
): string[] {
  const lines: string[] = [];
  const inRate = getRatePerUsd(inputCurrency, rates);
  const outRate = getRatePerUsd(outputCurrency, rates);
  const formatRate = (val: number, code: CurrencyCode) => {
    const decimals = CURRENCY_META[code].decimals === 0 ? 2 : val < 2 ? 4 : 2;
    return val.toFixed(decimals);
  };

  if (inputCurrency === outputCurrency) {
    lines.push(`No currency conversion applied (both in ${outputCurrency})`);
    return lines;
  }

  if (outputCurrency !== 'USD') {
    lines.push(`1 USD = ${formatRate(outRate, outputCurrency)} ${outputCurrency}`);
  }
  if (inputCurrency !== 'USD') {
    lines.push(`1 USD = ${formatRate(inRate, inputCurrency)} ${inputCurrency}`);
  }
  if (inputCurrency !== 'USD' && outputCurrency !== 'USD') {
    const cross = outRate / inRate;
    lines.push(`1 ${inputCurrency} = ${formatRate(cross, outputCurrency)} ${outputCurrency}`);
  }
  return lines;
}

export function buildStandalonePdfPayload(params: {
  calculatorTitle: string;
  filenameSlug: string;
  result: StandaloneResult;
  rates: RateSet;
  verified: boolean;
  lastChecked: string;
  sourceLabel: string;
  sourceUrl: string;
}): PdfSummaryPayload {
  const { result } = params;
  const rows: PdfTableRow[] = [
    {
      label: 'Starting amount',
      detail: `Original amount in ${result.inputCurrency}`,
      feeText: '-',
      amountText: formatMoney(result.grossInput, result.inputCurrency),
      isFeeZero: true,
    },
    ...result.lines.map((line) => ({
      label: line.label,
      detail: line.verified ? line.detail : `${line.detail} (sample value)`,
      feeText: `-${formatMoney(line.amountOutput, result.outputCurrency)}`,
      amountText:
        result.outputCurrency !== 'USD'
          ? `-${formatMoney(line.amountUsd, 'USD')}`
          : `-${formatMoney(line.amountOutput, result.outputCurrency)}`,
      isFeeZero: line.amountOutput === 0,
    })),
    {
      label: 'Estimated final payout',
      detail: `Net arriving in ${result.outputCurrency}`,
      feeText: `-${formatMoney(result.totalFeesOutput, result.outputCurrency)}`,
      amountText: formatMoney(result.netOutput, result.outputCurrency),
      isTotal: true,
    },
  ];

  return {
    title: params.calculatorTitle,
    subtitle: `${formatMoney(result.grossInput, result.inputCurrency)} -> ${result.outputCurrency}`,
    filenameSlug: params.filenameSlug,
    heroLabel: `Estimated payout in ${result.outputCurrency}`,
    heroValue: formatMoney(result.netOutput, result.outputCurrency),
    heroSubline:
      result.outputCurrency !== 'USD'
        ? `${formatMoney(result.netUsd, 'USD')} USD equivalent`
        : `Converted from ${result.inputCurrency}`,
    summaryStats: [
      { label: 'Starting amount', value: formatMoney(result.grossInput, result.inputCurrency) },
      {
        label: 'Total fees',
        value: `-${formatMoney(result.totalFeesOutput, result.outputCurrency)}`,
        tone: 'amber',
      },
      { label: 'You keep', value: `${result.keepPercent.toFixed(1)}%`, tone: 'mint' },
    ],
    exchangeRateSummary: formatPdfRateLines(result.inputCurrency, result.outputCurrency, params.rates),
    amountColumnHeader: result.outputCurrency !== 'USD' ? 'USD EQUIV.' : 'AMOUNT',
    rows,
    verified: params.verified,
    lastChecked: params.lastChecked,
    sourceLabel: params.sourceLabel,
    sourceUrl: params.sourceUrl,
  };
}

export function buildRoutePdfPayload(params: {
  comparison: RouteComparison;
  compare: boolean;
  rates: RateSet;
  lastChecked: string;
  sourceLabel: string;
  sourceUrl: string;
}): PdfSummaryPayload {
  const { comparison, compare } = params;
  const a: RouteResult = comparison.routeA;
  const b: RouteResult = comparison.routeB;

  const mapStops = (r: RouteResult): PdfTableRow[] => [
    ...r.stops.map((stop) => ({
      label: stop.title,
      detail: stop.feeLabel,
      feeText:
        stop.feeUsd > 0 ? `-${formatMoney(stop.feeOutput, r.outputCurrency)}` : '-',
      amountText: formatMoney(stop.amountAfterOutput, r.outputCurrency),
      isFeeZero: stop.feeUsd === 0,
    })),
    {
      label: 'Estimated final payout',
      detail: getRouteLabel(r.platform, r.payout),
      feeText: `-${formatMoney(r.totalFeesOutput, r.outputCurrency)}`,
      amountText: formatMoney(r.netOutput, r.outputCurrency),
      isTotal: true,
    },
  ];

  const winnerBanner =
    comparison.winner === 'tie'
      ? 'Both routes land the exact same amount in your bank account.'
      : `${comparison.winner === 'a' ? 'Route A' : 'Route B'} wins - keep ${formatMoney(
          comparison.differenceOutput,
          a.outputCurrency,
        )} more (+${comparison.savingsPercentOfLoser.toFixed(1)}%).`;

  return {
    title: compare ? 'The Money Route - Comparison' : 'The Money Route - Payout Summary',
    subtitle: compare
      ? `${getRouteLabel(a.platform, a.payout)} vs ${getRouteLabel(b.platform, b.payout)}`
      : getRouteLabel(a.platform, a.payout),
    filenameSlug: compare ? 'route-comparison' : `route-${a.platform}-${a.payout}`,
    heroLabel: compare
      ? comparison.winner === 'b'
        ? `Best payout: Route B (${getRouteLabel(b.platform, b.payout)})`
        : `Best payout: Route A (${getRouteLabel(a.platform, a.payout)})`
      : `Estimated payout (${getRouteLabel(a.platform, a.payout)})`,
    heroValue: formatMoney(
      compare && comparison.winner === 'b' ? b.netOutput : a.netOutput,
      a.outputCurrency,
    ),
    heroSubline: compare
      ? winnerBanner
      : `Client pays ${formatMoney(a.grossAmount, a.inputCurrency)} | Effective keep: ${a.keepPercent.toFixed(1)}%`,
    summaryStats: [
      { label: 'Client pays', value: formatMoney(a.grossAmount, a.inputCurrency) },
      {
        label: compare ? 'Route A fees' : 'Total fees',
        value: `-${formatMoney(a.totalFeesOutput, a.outputCurrency)}`,
        tone: 'amber',
      },
      {
        label: compare ? 'Difference' : 'You keep',
        value: compare
          ? `+${formatMoney(comparison.differenceOutput, a.outputCurrency)}`
          : `${a.keepPercent.toFixed(1)}%`,
        tone: 'mint',
      },
    ],
    exchangeRateSummary: formatPdfRateLines(a.inputCurrency, a.outputCurrency, params.rates),
    rows: mapStops(a),
    comparison: compare
      ? {
          winnerBanner,
          routeALabel: `Route A: ${getRouteLabel(a.platform, a.payout)}`,
          routeANet: formatMoney(a.netOutput, a.outputCurrency),
          routeAFees: `-${formatMoney(a.totalFeesOutput, a.outputCurrency)}`,
          routeAKeep: `${a.keepPercent.toFixed(1)}%`,
          routeBLabel: `Route B: ${getRouteLabel(b.platform, b.payout)}`,
          routeBNet: formatMoney(b.netOutput, b.outputCurrency),
          routeBFees: `-${formatMoney(b.totalFeesOutput, b.outputCurrency)}`,
          routeBKeep: `${b.keepPercent.toFixed(1)}%`,
          winner: comparison.winner,
        }
      : undefined,
    verified: !(a.hasUnverifiedValues || (compare && b.hasUnverifiedValues)),
    lastChecked: params.lastChecked,
    sourceLabel: params.sourceLabel,
    sourceUrl: params.sourceUrl,
  };
}

export function buildQuotePdfPayload(params: {
  targetNet: number;
  targetCurrency: CurrencyCode;
  quoteCurrency: CurrencyCode;
  recommendedQuote: number;
  totalFeesAdded: number;
  markupPercent: number;
  verification: RouteResult;
  rates: RateSet;
  lastChecked: string;
  sourceLabel: string;
  sourceUrl: string;
}): PdfSummaryPayload {
  const { verification } = params;
  const rows: PdfTableRow[] = [
    ...verification.stops.map((stop) => ({
      label: stop.title,
      detail: stop.feeLabel,
      feeText:
        stop.feeUsd > 0 ? `-${formatMoney(stop.feeOutput, params.targetCurrency)}` : '-',
      amountText: formatMoney(stop.amountAfterOutput, params.targetCurrency),
      isFeeZero: stop.feeUsd === 0,
    })),
    {
      label: 'Target net payout verified',
      detail: `After quoting ${formatMoney(params.recommendedQuote, params.quoteCurrency)}`,
      feeText: `-${formatMoney(verification.totalFeesOutput, params.targetCurrency)}`,
      amountText: formatMoney(verification.netOutput, params.targetCurrency),
      isTotal: true,
    },
  ];

  return {
    title: 'What Should I Charge? - Quote Summary',
    subtitle: getRouteLabel(verification.platform, verification.payout),
    filenameSlug: `quote-${verification.platform}-${verification.payout}`,
    heroLabel: `Recommended invoice quote (${params.quoteCurrency})`,
    heroValue: formatMoney(params.recommendedQuote, params.quoteCurrency),
    heroSubline: `Target take-home: ${formatMoney(params.targetNet, params.targetCurrency)} | Markup for fees: +${params.markupPercent.toFixed(1)}%`,
    summaryStats: [
      { label: 'Target take-home', value: formatMoney(params.targetNet, params.targetCurrency) },
      {
        label: 'Fees added',
        value: `+${formatMoney(params.totalFeesAdded, params.quoteCurrency)}`,
        tone: 'amber',
      },
      {
        label: 'Verified arrival',
        value: formatMoney(verification.netOutput, params.targetCurrency),
        tone: 'mint',
      },
    ],
    exchangeRateSummary: formatPdfRateLines(params.quoteCurrency, params.targetCurrency, params.rates),
    rows,
    verified: !verification.hasUnverifiedValues,
    lastChecked: params.lastChecked,
    sourceLabel: params.sourceLabel,
    sourceUrl: params.sourceUrl,
  };
}

/**
 * Generates and downloads a clean, vector-crisp A4 PDF summary fully in the browser.
 */
export async function exportSummaryPdf(payload: PdfSummaryPayload): Promise<string> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = 210;
  const pageH = 297;
  const margin = 16;
  const contentW = pageW - margin * 2;
  const generatedDate = new Date().toISOString().slice(0, 10);

  // Header brand bar (Night flight navy)
  doc.setFillColor(7, 17, 31);
  doc.rect(0, 0, pageW, 32, 'F');

  // Compass-needle N mark tile
  doc.setFillColor(13, 27, 46);
  doc.setDrawColor(52, 211, 153);
  doc.setLineWidth(0.5);
  doc.roundedRect(margin, 8, 12, 12, 2.5, 2.5, 'FD');

  doc.setDrawColor(240, 245, 250);
  doc.setLineWidth(0.9);
  doc.line(margin + 3.2, 17, margin + 3.2, 11);
  doc.line(margin + 8.8, 17, margin + 8.8, 11);
  doc.setDrawColor(52, 211, 153);
  doc.setLineWidth(1);
  doc.line(margin + 3.2, 11, margin + 8.8, 17);

  // Brand name & tagline
  doc.setTextColor(240, 245, 250);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('NetNomad', margin + 15.5, 14.5);

  doc.setTextColor(148, 169, 194);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(toPdfText(SITE_CONFIG.tagline), margin + 15.5, 19.5);

  // Right-aligned date
  doc.setTextColor(52, 211, 153);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('CALCULATION SUMMARY', pageW - margin, 13.5, { align: 'right' });

  doc.setTextColor(148, 169, 194);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(`Generated ${generatedDate}`, pageW - margin, 19, { align: 'right' });

  let y = 41;

  // Document title & subtitle
  doc.setTextColor(11, 26, 45);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(toPdfText(payload.title), margin, y);
  y += 5.5;

  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(toPdfText(payload.subtitle), margin, y);
  y += 7;

  // Unverified warning banner
  if (!payload.verified) {
    doc.setFillColor(254, 243, 199);
    doc.setDrawColor(217, 119, 6);
    doc.setLineWidth(0.35);
    doc.roundedRect(margin, y, contentW, 10.5, 2, 2, 'FD');

    doc.setTextColor(146, 64, 14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.text('Sample value, not verified:', margin + 4, y + 6.4);
    doc.setFont('helvetica', 'normal');
    doc.text(
      toPdfText(`Estimates until checked against official fee pages (last checked ${payload.lastChecked}).`),
      margin + 42,
      y + 6.4,
    );
    y += 15.5;
  }

  // Hero payout card
  doc.setFillColor(236, 253, 245);
  doc.setDrawColor(16, 185, 129);
  doc.setLineWidth(0.45);
  doc.roundedRect(margin, y, contentW, 29, 2.5, 2.5, 'FD');

  doc.setTextColor(4, 120, 87);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(toPdfText(payload.heroLabel), margin + 6, y + 8);

  doc.setTextColor(6, 78, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text(toPdfText(payload.heroValue), margin + 6, y + 18.5);

  doc.setTextColor(51, 65, 85);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(toPdfText(payload.heroSubline), margin + 6, y + 24.5);

  y += 35;

  // 3 Summary metric tiles
  const statGap = 4;
  const statW = (contentW - statGap * 2) / 3;
  payload.summaryStats.forEach((stat, idx) => {
    const sx = margin + idx * (statW + statGap);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.roundedRect(sx, y, statW, 17, 2, 2, 'FD');

    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.text(toPdfText(stat.label), sx + 4, y + 6);

    if (stat.tone === 'amber') {
      doc.setTextColor(180, 83, 9);
    } else if (stat.tone === 'mint') {
      doc.setTextColor(4, 120, 87);
    } else {
      doc.setTextColor(11, 26, 45);
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(toPdfText(stat.value), sx + 4, y + 12.8);
  });
  y += 23;

  // Side-by-side comparison box if comparing two routes
  if (payload.comparison) {
    const c = payload.comparison;
    doc.setTextColor(11, 26, 45);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text('Side-by-side comparison', margin, y);
    y += 4;

    const cardW = (contentW - 4) / 2;
    const drawRouteCard = (
      x: number,
      label: string,
      net: string,
      fees: string,
      keep: string,
      isWinner: boolean,
    ) => {
      doc.setFillColor(isWinner ? 236 : 248, isWinner ? 253 : 250, isWinner ? 245 : 252);
      doc.setDrawColor(isWinner ? 16 : 203, isWinner ? 185 : 213, isWinner ? 129 : 225);
      doc.setLineWidth(isWinner ? 0.5 : 0.3);
      doc.roundedRect(x, y, cardW, 24, 2, 2, 'FD');

      doc.setTextColor(isWinner ? 4 : 71, isWinner ? 120 : 85, isWinner ? 87 : 105);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      doc.text(toPdfText(isWinner ? `${label} (WINNER)` : label), x + 4, y + 6.5);

      doc.setTextColor(11, 26, 45);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13.5);
      doc.text(toPdfText(net), x + 4, y + 14.5);

      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.8);
      doc.text(toPdfText(`Fees: ${fees}  |  Keep: ${keep}`), x + 4, y + 20.5);
    };

    drawRouteCard(margin, c.routeALabel, c.routeANet, c.routeAFees, c.routeAKeep, c.winner === 'a');
    drawRouteCard(
      margin + cardW + 4,
      c.routeBLabel,
      c.routeBNet,
      c.routeBFees,
      c.routeBKeep,
      c.winner === 'b',
    );
    y += 31;
  }

  // Table heading
  doc.setTextColor(11, 26, 45);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text(
    payload.comparison ? 'Route A line-by-line fee breakdown' : 'Line-by-line fee breakdown',
    margin,
    y,
  );
  y += 4;

  // Table header
  doc.setFillColor(11, 26, 45);
  doc.rect(margin, y, contentW, 8.5, 'F');
  doc.setTextColor(240, 245, 250);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('ITEM', margin + 3.5, y + 5.6);
  doc.text('FEE', pageW - margin - 42, y + 5.6, { align: 'right' });
  doc.text(toPdfText(payload.amountColumnHeader || 'AMOUNT'), pageW - margin - 3.5, y + 5.6, { align: 'right' });
  y += 8.5;

  // Table rows
  payload.rows.forEach((row, index) => {
    const rowH = row.isTotal ? 11.5 : 13.5;

    if (y + rowH > pageH - 42) {
      doc.addPage();
      y = 20;
    }

    if (row.isTotal) {
      doc.setFillColor(236, 253, 245);
      doc.rect(margin, y, contentW, rowH, 'F');
      doc.setDrawColor(16, 185, 129);
      doc.setLineWidth(0.35);
      doc.line(margin, y, pageW - margin, y);
      doc.line(margin, y + rowH, pageW - margin, y + rowH);
    } else if (index % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, contentW, rowH, 'F');
    }

    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.2);
    if (!row.isTotal) {
      doc.line(margin, y + rowH, pageW - margin, y + rowH);
    }

    // Label & detail
    doc.setTextColor(row.isTotal ? 6 : 15, row.isTotal ? 78 : 23, row.isTotal ? 59 : 42);
    doc.setFont('helvetica', row.isTotal ? 'bold' : 'bold');
    doc.setFontSize(row.isTotal ? 9.5 : 8.8);
    doc.text(toPdfText(row.label), margin + 3.5, y + (row.isTotal ? 7.2 : 5.5));

    if (!row.isTotal && row.detail) {
      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.4);
      const clipped = toPdfText(row.detail).slice(0, 72);
      doc.text(clipped, margin + 3.5, y + 10.2);
    }

    // Fee column
    doc.setFont('helvetica', row.isFeeZero ? 'normal' : 'bold');
    doc.setFontSize(8.5);
    if (row.isFeeZero) {
      doc.setTextColor(148, 163, 184);
    } else {
      doc.setTextColor(180, 83, 9);
    }
    doc.text(toPdfText(row.feeText), pageW - margin - 42, y + (row.isTotal ? 7.2 : 7.5), {
      align: 'right',
    });

    // Amount column
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(row.isTotal ? 10 : 8.8);
    if (row.isTotal) {
      doc.setTextColor(4, 120, 87);
    } else {
      doc.setTextColor(15, 23, 42);
    }
    doc.text(toPdfText(row.amountText), pageW - margin - 3.5, y + (row.isTotal ? 7.2 : 7.5), {
      align: 'right',
    });

    y += rowH;
  });

  y += 8;

  // Exchange rates box
  if (y + 24 < pageH - 28) {
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    const rateBoxH = 8 + payload.exchangeRateSummary.length * 4.6;
    doc.roundedRect(margin, y, contentW, rateBoxH, 2, 2, 'FD');

    doc.setTextColor(71, 85, 105);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.text('EXCHANGE RATES USED', margin + 4, y + 5.2);

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    payload.exchangeRateSummary.forEach((line, i) => {
      doc.text(toPdfText(line), margin + 4, y + 10 + i * 4.6);
    });
  }

  // Footer disclaimer & official source link
  const footY = pageH - 26;
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.line(margin, footY, pageW - margin, footY);

  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  doc.text(toPdfText(`Official source: ${payload.sourceLabel} (checked ${payload.lastChecked})`), margin, footY + 5);

  doc.setTextColor(4, 120, 87);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);
  doc.text(toPdfText(payload.sourceUrl), margin, footY + 9.2);

  doc.setTextColor(100, 116, 139);
  doc.setFontSize(7.1);
  doc.text(
    'Independent tool by NetNomad. Not affiliated with Upwork, Fiverr, Freelancer.com, Deel, Stripe, Wise, PayPal, or Payoneer.',
    margin,
    footY + 14,
  );
  doc.text(
    toPdfText(`Contact: ${SITE_CONFIG.contactEmail}  |  Generated locally in your browser - no data sent to any server.`),
    margin,
    footY + 18,
  );

  const filename = buildSafePdfFilename(payload.filenameSlug, generatedDate);
  doc.save(filename);
  return filename;
}
