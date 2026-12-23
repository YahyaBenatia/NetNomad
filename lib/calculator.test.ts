import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateRoute,
  compareRoutes,
  calculateQuote,
  calculateUpworkStandalone,
  calculateFiverrStandalone,
  calculatePayPalStandalone,
  calculatePayoneerStandalone,
  calculateStripeStandalone,
  calculateWiseStandalone,
  calculateFreelancerStandalone,
  calculateDeelStandalone,
  encodeRouteShareQuery,
  decodeRouteShareQuery,
  convertCurrency,
  formatMoney,
  getRatePerUsd,
  setRatePerUsd,
  hasCustomRates,
  DEFAULT_RATES,
} from './calculator';
import {
  buildQuotePdfPayload,
  buildRoutePdfPayload,
  buildSafePdfFilename,
  buildStandalonePdfPayload,
  formatPdfRateLines,
  toPdfText,
} from './pdfExport';
import { CURRENCY_ORDER } from '../config/fees';

test('convertCurrency converts round-trip accurately', () => {
  const mad = convertCurrency(1000, 'USD', 'MAD', DEFAULT_RATES);
  assert.equal(Math.round(mad), Math.round(1000 * DEFAULT_RATES.usdToMad));
  const backToUsd = convertCurrency(mad, 'MAD', 'USD', DEFAULT_RATES);
  assert.ok(Math.abs(backToUsd - 1000) < 0.01);
});

test('calculateRoute produces 4 stops with peeling fees summing to totalFeesUsd', () => {
  const res = calculateRoute({
    grossAmount: 1000,
    inputCurrency: 'USD',
    outputCurrency: 'MAD',
    platform: 'upwork',
    payout: 'payoneer',
    rates: { usdToMad: 10, eurToMad: 10.8, eurToUsd: 1.08 },
  });

  assert.equal(res.stops.length, 4);
  assert.equal(res.stops[0].id, 'client');
  assert.equal(res.stops[1].id, 'platform');
  assert.equal(res.stops[2].id, 'payout');
  assert.equal(res.stops[3].id, 'bank');

  // 1000 -> -10% (100) = 900 -> -$2 = 898 -> -2% (17.96) = 880.04 USD
  assert.equal(res.stops[1].amountAfterUsd, 900);
  assert.equal(res.stops[2].amountAfterUsd, 898);
  assert.equal(res.netUsd, 880.04);
  assert.equal(res.netOutput, 8800.4);
  assert.equal(res.hasUnverifiedValues, true);

  const feeSum = res.stops.reduce((acc, s) => acc + s.feeUsd, 0);
  assert.ok(Math.abs(feeSum - res.totalFeesUsd) < 0.02);
});

test('calculateRoute supports Stripe, Wise, Freelancer.com, and Deel', () => {
  const stripeRoute = calculateRoute({
    grossAmount: 1000,
    inputCurrency: 'USD',
    outputCurrency: 'MAD',
    platform: 'direct',
    payout: 'stripe',
    rates: { usdToMad: 10, eurToMad: 10.8, eurToUsd: 1.08 },
  });
  // 1000 -> -4.4% (44) - 0.30 = 955.70 -> -1% (9.557) = 946.14 USD
  assert.equal(stripeRoute.netUsd, 946.14);

  const wiseRoute = calculateRoute({
    grossAmount: 1000,
    inputCurrency: 'USD',
    outputCurrency: 'MAD',
    platform: 'deel',
    payout: 'wise',
    rates: { usdToMad: 10, eurToMad: 10.8, eurToUsd: 1.08 },
  });
  // 1000 -> Deel 0 -> Wise ACH 0 -> -0.65% (6.50) - 1.50 = 992 USD
  assert.equal(wiseRoute.netUsd, 992);

  const freelancerRoute = calculateRoute({
    grossAmount: 30,
    inputCurrency: 'USD',
    outputCurrency: 'USD',
    platform: 'freelancer',
    payout: 'payoneer',
  });
  // $5 minimum fee kicks in on $30 project (since 10% = $3 < $5)
  assert.equal(freelancerRoute.stops[1].feeUsd, 5);
});

test('compareRoutes highlights Wise over Stripe on direct invoices', () => {
  const cmp = compareRoutes(
    {
      grossAmount: 1000,
      inputCurrency: 'USD',
      outputCurrency: 'MAD',
      platform: 'direct',
      payout: 'wise',
      rates: { usdToMad: 10, eurToMad: 10.8, eurToUsd: 1.08 },
    },
    {
      grossAmount: 1000,
      inputCurrency: 'USD',
      outputCurrency: 'MAD',
      platform: 'direct',
      payout: 'stripe',
      rates: { usdToMad: 10, eurToMad: 10.8, eurToUsd: 1.08 },
    },
  );

  assert.equal(cmp.winner, 'a');
  assert.ok(cmp.routeA.netOutput > cmp.routeB.netOutput);
});

test('calculateQuote forward-verifies to meet or slightly beat targetNet', () => {
  const targetNet = 10000;
  const quote = calculateQuote({
    targetNet,
    targetCurrency: 'MAD',
    quoteCurrency: 'USD',
    platform: 'upwork',
    payout: 'payoneer',
    rates: { usdToMad: 10, eurToMad: 10.8, eurToUsd: 1.08 },
  });

  assert.ok(quote.recommendedQuote > 1000);
  assert.ok(quote.verification.netOutput >= targetNet);
  assert.ok(quote.verification.netOutput - targetNet < 1);
});

test('standalone calculators handle new platforms cleanly', () => {
  const stripe = calculateStripeStandalone({
    amount: 1000,
    inputCurrency: 'USD',
    outputCurrency: 'MAD',
    isInternationalCard: true,
    includeConversion: true,
    includeInvoicing: false,
    processingPercent: 2.9,
    fixedFeeUsd: 0.3,
    rates: { usdToMad: 9.95, eurToMad: 10.75, eurToUsd: 1.08 },
  });
  assert.equal(stripe.netUsd, 946.14);

  const wise = calculateWiseStandalone({
    amount: 1000,
    inputCurrency: 'USD',
    outputCurrency: 'MAD',
    receiveMethod: 'ach',
    conversionPercent: 0.65,
    fixedSendFeeUsd: 1.5,
    rates: { usdToMad: 9.95, eurToMad: 10.75, eurToUsd: 1.08 },
  });
  // 1000 - 1.50 = 998.50 -> -0.65% = 992.01 USD
  assert.equal(wise.netUsd, 992.01);

  const freelancer = calculateFreelancerStandalone({
    amount: 500,
    inputCurrency: 'USD',
    outputCurrency: 'MAD',
    projectFeePercent: 10,
    withdrawalMethod: 'payoneer',
    rates: { usdToMad: 9.95, eurToMad: 10.75, eurToUsd: 1.08 },
  });
  // 500 - 50 - 3 = 447 -> -2% = 438.06
  assert.equal(freelancer.netUsd, 438.06);

  const deel = calculateDeelStandalone({
    amount: 2000,
    inputCurrency: 'USD',
    outputCurrency: 'MAD',
    withdrawalMethod: 'local_bank',
    fxMarkupPercent: 1.5,
    rates: { usdToMad: 9.95, eurToMad: 10.75, eurToUsd: 1.08 },
  });
  assert.equal(deel.netUsd, 1970);

  const upwork = calculateUpworkStandalone({
    amount: 0,
    inputCurrency: 'USD',
    outputCurrency: 'MAD',
    serviceFeePercent: 10,
    withdrawalMethod: 'payoneer',
  });
  assert.equal(upwork.netOutput, 0);

  const fiverr = calculateFiverrStandalone({
    amount: 500,
    inputCurrency: 'USD',
    outputCurrency: 'USD',
    commissionPercent: 20,
    withdrawalMethod: 'payoneer',
  });
  assert.equal(fiverr.netUsd, 397);

  const paypal = calculatePayPalStandalone({
    amount: 100,
    inputCurrency: 'USD',
    outputCurrency: 'USD',
    paymentType: 'international',
    includeWithdrawal: true,
    fxMarkupPercent: 3.5,
  });
  assert.ok(paypal.netUsd > 85 && paypal.netUsd < 95);

  const payoneer = calculatePayoneerStandalone({
    amount: 1000,
    inputCurrency: 'USD',
    outputCurrency: 'MAD',
    sourceType: 'marketplace',
    fxMarkupPercent: 2,
    fixedWithdrawFeeUsd: 0,
    rates: { usdToMad: 10, eurToMad: 10.8, eurToUsd: 1.08 },
  });
  assert.equal(payoneer.netOutput, 9800);
});

test('encodeRouteShareQuery and decodeRouteShareQuery round-trip new platform IDs', () => {
  const original = {
    amount: 1500,
    inputCurrency: 'USD' as const,
    outputCurrency: 'MAD' as const,
    platformA: 'deel' as const,
    payoutA: 'wise' as const,
    platformB: 'freelancer' as const,
    payoutB: 'stripe' as const,
    compare: true,
    usdToMad: 9.9,
    eurToMad: 10.7,
  };
  const qs = encodeRouteShareQuery(original);
  const parsed = decodeRouteShareQuery(`?${qs}`);

  assert.equal(parsed.platformA, 'deel');
  assert.equal(parsed.payoutA, 'wise');
  assert.equal(parsed.platformB, 'freelancer');
  assert.equal(parsed.payoutB, 'stripe');
  assert.equal(parsed.compare, true);
});

test('all 10 famous currencies convert round-trip, format cleanly, and accept custom rates', () => {
  assert.equal(CURRENCY_ORDER.length, 10);
  for (const code of CURRENCY_ORDER) {
    const converted = convertCurrency(1000, 'USD', code, DEFAULT_RATES);
    assert.ok(converted > 0, `expected positive value for ${code}`);
    const back = convertCurrency(converted, code, 'USD', DEFAULT_RATES);
    assert.ok(Math.abs(back - 1000) < 0.01, `round-trip failed for ${code}`);
    const formatted = formatMoney(converted, code);
    assert.ok(formatted.length > 0);
  }

  // JPY renders with 0 decimal digits
  const jpyText = formatMoney(153240.8, 'JPY');
  assert.equal(jpyText, '¥153,241');

  // GBP formatting & custom rate editing
  assert.equal(formatMoney(790.5, 'GBP'), '£790.50');
  const updated = setRatePerUsd(DEFAULT_RATES, 'GBP', 0.82);
  assert.equal(getRatePerUsd('GBP', updated), 0.82);
  assert.equal(hasCustomRates(updated), true);

  // Share query round-trips GBP -> AED with custom rates
  const qs = encodeRouteShareQuery({
    amount: 500,
    inputCurrency: 'GBP',
    outputCurrency: 'AED',
    platformA: 'direct',
    payoutA: 'wise',
    platformB: 'direct',
    payoutB: 'stripe',
    compare: true,
    usdToMad: updated.usdToMad,
    eurToMad: updated.eurToMad,
    inputPerUsd: 0.82,
    outputPerUsd: 3.67,
  });
  const decoded = decodeRouteShareQuery(`?${qs}`);
  assert.equal(decoded.inputCurrency, 'GBP');
  assert.equal(decoded.outputCurrency, 'AED');
  assert.equal(decoded.inputPerUsd, 0.82);
  assert.equal(decoded.outputPerUsd, 3.67);

  // Quote rounding for 0-decimal JPY returns an integer
  const jpyQuote = calculateQuote({
    targetNet: 100000,
    targetCurrency: 'JPY',
    quoteCurrency: 'JPY',
    platform: 'direct',
    payout: 'wise',
    rates: DEFAULT_RATES,
  });
  assert.equal(Number.isInteger(jpyQuote.recommendedQuote), true);
  assert.ok(jpyQuote.verification.netOutput >= 100000);
});

test('PDF export helpers normalize text, build safe filenames, and map all calculator types', () => {
  assert.equal(toPdfText('Upwork → Payoneer · −$2.00 — ok'), 'Upwork -> Payoneer | -$2.00 - ok');
  assert.equal(
    buildSafePdfFilename('Upwork / Payoneer!', '2026-12-23'),
    'netnomad-upwork-payoneer-2026-12-23.pdf',
  );

  const rates = formatPdfRateLines('GBP', 'MAD', DEFAULT_RATES);
  assert.equal(rates.length, 3);
  assert.ok(rates.some((l) => l.includes('GBP') && l.includes('MAD')));

  const standaloneRes = calculateStripeStandalone({
    amount: 1000,
    inputCurrency: 'GBP',
    outputCurrency: 'MAD',
    isInternationalCard: true,
    includeConversion: true,
    includeInvoicing: false,
    processingPercent: 2.9,
    fixedFeeUsd: 0.3,
    rates: DEFAULT_RATES,
  });
  const standalonePayload = buildStandalonePdfPayload({
    calculatorTitle: 'Stripe Fees Calculator',
    filenameSlug: 'stripe',
    result: standaloneRes,
    rates: DEFAULT_RATES,
    verified: false,
    lastChecked: '2026-12-23',
    sourceLabel: 'Stripe Official Pricing',
    sourceUrl: 'https://stripe.com/pricing',
  });
  assert.equal(standalonePayload.verified, false);
  assert.equal(standalonePayload.rows[standalonePayload.rows.length - 1].isTotal, true);

  const cmp = compareRoutes(
    {
      grossAmount: 1000,
      inputCurrency: 'USD',
      outputCurrency: 'GBP',
      platform: 'direct',
      payout: 'wise',
      rates: DEFAULT_RATES,
    },
    {
      grossAmount: 1000,
      inputCurrency: 'USD',
      outputCurrency: 'GBP',
      platform: 'direct',
      payout: 'stripe',
      rates: DEFAULT_RATES,
    },
  );
  const routePayload = buildRoutePdfPayload({
    comparison: cmp,
    compare: true,
    rates: DEFAULT_RATES,
    lastChecked: '2026-12-23',
    sourceLabel: 'Wise Official Pricing',
    sourceUrl: 'https://wise.com/pricing/',
  });
  assert.ok(routePayload.comparison);
  assert.equal(routePayload.comparison.winner, 'a');

  const quote = calculateQuote({
    targetNet: 1000,
    targetCurrency: 'GBP',
    quoteCurrency: 'USD',
    platform: 'upwork',
    payout: 'payoneer',
    rates: DEFAULT_RATES,
  });
  const quotePayload = buildQuotePdfPayload({
    targetNet: 1000,
    targetCurrency: 'GBP',
    quoteCurrency: 'USD',
    recommendedQuote: quote.recommendedQuote,
    totalFeesAdded: quote.totalFeesAdded,
    markupPercent: quote.markupPercent,
    verification: quote.verification,
    rates: DEFAULT_RATES,
    lastChecked: '2026-12-23',
    sourceLabel: 'Upwork Freelancer Service Fees',
    sourceUrl: 'https://support.upwork.com/',
  });
  assert.equal(quotePayload.rows.length, 5);
  assert.ok(quotePayload.heroValue.startsWith('$'));
});
