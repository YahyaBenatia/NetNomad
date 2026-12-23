import {
  CURRENCY_META,
  CURRENCY_ORDER,
  EXCHANGE_RATES,
  PLATFORM_FEES,
  type CurrencyCode,
  type PlatformId,
  type PayoutId,
} from '../config/fees';

export interface RateSet {
  usdToMad: number;
  eurToMad: number;
  eurToUsd: number;
  /** Optional custom rates (units per 1 USD) for additional famous currencies. */
  perUsd?: Partial<Record<CurrencyCode, number>>;
}

export const DEFAULT_RATES: RateSet = {
  usdToMad: EXCHANGE_RATES.USD_TO_MAD.value,
  eurToMad: EXCHANGE_RATES.EUR_TO_MAD.value,
  eurToUsd: EXCHANGE_RATES.EUR_TO_USD.value,
};

export interface RouteStop {
  id: 'client' | 'platform' | 'payout' | 'bank';
  title: string;
  subtitle: string;
  feeLabel: string;
  feeUsd: number;
  feeOutput: number;
  amountBeforeUsd: number;
  amountAfterUsd: number;
  amountAfterOutput: number;
  feeShareOfGrossPercent: number;
  verified: boolean;
  sourceUrl?: string;
}

export interface RouteInput {
  grossAmount: number;
  inputCurrency: CurrencyCode;
  outputCurrency: CurrencyCode;
  platform: PlatformId;
  payout: PayoutId;
  rates?: RateSet;
  /** Optional Upwork override when user tweaks the service fee slider. */
  upworkFeePercentOverride?: number;
  /** Optional Payoneer FX markup override. */
  payoneerFxPercentOverride?: number;
  /** Optional PayPal FX markup override. */
  paypalFxPercentOverride?: number;
}

export interface RouteResult {
  grossAmount: number;
  inputCurrency: CurrencyCode;
  outputCurrency: CurrencyCode;
  platform: PlatformId;
  payout: PayoutId;
  grossUsd: number;
  grossOutput: number;
  netUsd: number;
  netOutput: number;
  totalFeesUsd: number;
  totalFeesOutput: number;
  keepPercent: number;
  feePercent: number;
  effectiveExchangeRate: number;
  stops: RouteStop[];
  hasUnverifiedValues: boolean;
}

export interface RouteComparison {
  routeA: RouteResult;
  routeB: RouteResult;
  winner: 'a' | 'b' | 'tie';
  differenceOutput: number;
  differenceUsd: number;
  savingsPercentOfLoser: number;
}

export function round2(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function safePositive(value: number, fallback = 0): number {
  if (!Number.isFinite(value) || value < 0) return fallback;
  return value;
}

export function sanitizeRates(rates?: Partial<RateSet>): RateSet {
  const perUsd: Partial<Record<CurrencyCode, number>> = {};
  if (rates?.perUsd) {
    for (const code of CURRENCY_ORDER) {
      const val = rates.perUsd[code];
      if (val && Number.isFinite(val) && val > 0) {
        perUsd[code] = val;
      }
    }
  }
  return {
    usdToMad:
      rates?.usdToMad && Number.isFinite(rates.usdToMad) && rates.usdToMad > 0
        ? rates.usdToMad
        : DEFAULT_RATES.usdToMad,
    eurToMad:
      rates?.eurToMad && Number.isFinite(rates.eurToMad) && rates.eurToMad > 0
        ? rates.eurToMad
        : DEFAULT_RATES.eurToMad,
    eurToUsd:
      rates?.eurToUsd && Number.isFinite(rates.eurToUsd) && rates.eurToUsd > 0
        ? rates.eurToUsd
        : DEFAULT_RATES.eurToUsd,
    ...(Object.keys(perUsd).length > 0 ? { perUsd } : {}),
  };
}

/** Returns units of `currency` equal to 1 USD under the active rate set. */
export function getRatePerUsd(currency: CurrencyCode, ratesInput?: Partial<RateSet>): number {
  if (currency === 'USD') return 1;
  const r = sanitizeRates(ratesInput);
  if (currency === 'MAD') return r.usdToMad;
  if (currency === 'EUR') return 1 / r.eurToUsd;
  const custom = r.perUsd?.[currency];
  if (custom && Number.isFinite(custom) && custom > 0) return custom;
  return CURRENCY_META[currency].defaultPerUsd;
}

/** Updates a single currency's rate (units per 1 USD) while keeping MAD/EUR fields in sync. */
export function setRatePerUsd(
  rates: RateSet,
  currency: CurrencyCode,
  value: number,
): RateSet {
  if (!Number.isFinite(value) || value <= 0) return rates;
  if (currency === 'USD') return rates;
  if (currency === 'MAD') {
    return {
      ...rates,
      usdToMad: value,
      eurToMad: round2(value * rates.eurToUsd),
    };
  }
  if (currency === 'EUR') {
    const eurToUsd = Math.round((1 / value) * 10000) / 10000;
    return {
      ...rates,
      eurToUsd,
      eurToMad: round2(rates.usdToMad * eurToUsd),
    };
  }
  return {
    ...rates,
    perUsd: {
      ...(rates.perUsd || {}),
      [currency]: value,
    },
  };
}

export function hasCustomRates(rates: RateSet): boolean {
  if (
    Math.abs(rates.usdToMad - DEFAULT_RATES.usdToMad) > 0.001 ||
    Math.abs(rates.eurToMad - DEFAULT_RATES.eurToMad) > 0.001 ||
    Math.abs(rates.eurToUsd - DEFAULT_RATES.eurToUsd) > 0.001
  ) {
    return true;
  }
  if (rates.perUsd) {
    for (const [code, val] of Object.entries(rates.perUsd)) {
      const c = code as CurrencyCode;
      if (val && Math.abs(val - CURRENCY_META[c].defaultPerUsd) > 0.0001) {
        return true;
      }
    }
  }
  return false;
}

export function convertCurrency(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode,
  ratesInput?: RateSet,
): number {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  if (from === to) return safeAmount;
  const fromPerUsd = getRatePerUsd(from, ratesInput);
  const toPerUsd = getRatePerUsd(to, ratesInput);
  const usd = safeAmount / fromPerUsd;
  return usd * toPerUsd;
}

export function getDisplayRate(
  from: CurrencyCode,
  to: CurrencyCode,
  ratesInput?: RateSet,
): number {
  if (from === to) return 1;
  return convertCurrency(1, from, to, ratesInput);
}

export function formatMoney(
  amount: number,
  currency: CurrencyCode,
  locale = 'en-US',
): string {
  const meta = CURRENCY_META[currency];
  const value = Number.isFinite(amount) ? amount : 0;
  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: meta.decimals,
    maximumFractionDigits: meta.decimals,
  }).format(value);

  if (meta.symbolPosition === 'prefix') {
    return `${meta.symbol}${formatted}`;
  }
  return `${formatted} ${meta.symbol}`;
}

export function formatCompactNumber(value: number, locale = 'en-US'): string {
  if (!Number.isFinite(value)) return '0';
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
}

const PLATFORM_NAMES: Record<PlatformId, string> = {
  upwork: 'Upwork',
  fiverr: 'Fiverr',
  freelancer: 'Freelancer.com',
  deel: 'Deel',
  direct: 'Direct invoice',
};

const PAYOUT_NAMES: Record<PayoutId, string> = {
  payoneer: 'Payoneer',
  paypal: 'PayPal',
  wise: 'Wise',
  stripe: 'Stripe',
  direct_bank: 'Local bank',
};

export function getPlatformLabel(id: PlatformId): string {
  return PLATFORM_NAMES[id];
}

export function getPayoutLabel(id: PayoutId): string {
  return PAYOUT_NAMES[id];
}

export function getRouteLabel(platform: PlatformId, payout: PayoutId): string {
  if (platform === 'direct' && payout === 'direct_bank') {
    return 'Direct → Bank wire';
  }
  return `${PLATFORM_NAMES[platform]} → ${PAYOUT_NAMES[payout]}`;
}

export function calculateRoute(input: RouteInput): RouteResult {
  const rates = sanitizeRates(input.rates);
  const grossAmount = safePositive(input.grossAmount, 0);
  const grossUsd = convertCurrency(grossAmount, input.inputCurrency, 'USD', rates);
  const grossOutput = convertCurrency(grossUsd, 'USD', input.outputCurrency, rates);

  const stops: RouteStop[] = [];
  let runningUsd = grossUsd;
  let anyUnverified =
    !EXCHANGE_RATES.USD_TO_MAD.verified ||
    !EXCHANGE_RATES.EUR_TO_MAD.verified ||
    !EXCHANGE_RATES.EUR_TO_USD.verified;

  // Stop 1: Client sends payment
  stops.push({
    id: 'client',
    title: 'Client pays',
    subtitle: `Invoice sent in ${input.inputCurrency}`,
    feeLabel: 'No fee yet',
    feeUsd: 0,
    feeOutput: 0,
    amountBeforeUsd: grossUsd,
    amountAfterUsd: grossUsd,
    amountAfterOutput: round2(grossOutput),
    feeShareOfGrossPercent: 0,
    verified: true,
  });

  // Stop 2: Marketplace / Platform fee
  let platformFeeUsd = 0;
  let platformFeeLabel = 'No marketplace fee';
  let platformVerified = true;
  let platformSourceUrl: string | undefined;

  if (grossUsd > 0) {
    if (input.platform === 'upwork') {
      const feePct =
        input.upworkFeePercentOverride !== undefined
          ? Math.min(Math.max(input.upworkFeePercentOverride, 0), 50)
          : PLATFORM_FEES.upwork.serviceFeePercent.value;
      platformFeeUsd = runningUsd * (feePct / 100);
      platformFeeLabel = `${feePct}% Upwork service fee`;
      platformVerified = PLATFORM_FEES.upwork.serviceFeePercent.verified;
      platformSourceUrl = PLATFORM_FEES.upwork.serviceFeePercent.sourceUrl;
    } else if (input.platform === 'fiverr') {
      const feePct = PLATFORM_FEES.fiverr.commissionPercent.value;
      platformFeeUsd = runningUsd * (feePct / 100);
      platformFeeLabel = `${feePct}% Fiverr commission`;
      platformVerified = PLATFORM_FEES.fiverr.commissionPercent.verified;
      platformSourceUrl = PLATFORM_FEES.fiverr.commissionPercent.sourceUrl;
    } else if (input.platform === 'freelancer') {
      const feePct = PLATFORM_FEES.freelancer.projectFeePercent.value;
      const minFee = PLATFORM_FEES.freelancer.projectMinFeeUsd.value;
      platformFeeUsd = Math.max(runningUsd * (feePct / 100), minFee);
      platformFeeLabel =
        platformFeeUsd === minFee && runningUsd * (feePct / 100) < minFee
          ? `$${minFee.toFixed(2)} minimum project fee`
          : `${feePct}% Freelancer.com fee`;
      platformVerified = PLATFORM_FEES.freelancer.projectFeePercent.verified;
      platformSourceUrl = PLATFORM_FEES.freelancer.projectFeePercent.sourceUrl;
    } else if (input.platform === 'deel') {
      platformFeeUsd = PLATFORM_FEES.deel.platformFeeFixedUsd.value;
      platformFeeLabel =
        platformFeeUsd > 0
          ? `$${platformFeeUsd.toFixed(2)} Deel platform fee`
          : '$0 Deel fee (billed to client)';
      platformVerified = PLATFORM_FEES.deel.platformFeeFixedUsd.verified;
      platformSourceUrl = PLATFORM_FEES.deel.platformFeeFixedUsd.sourceUrl;
    }
  }

  if (!platformVerified) anyUnverified = true;
  platformFeeUsd = Math.min(platformFeeUsd, runningUsd);
  const beforePlatformUsd = runningUsd;
  runningUsd = Math.max(0, runningUsd - platformFeeUsd);

  stops.push({
    id: 'platform',
    title: PLATFORM_NAMES[input.platform],
    subtitle:
      input.platform === 'direct'
        ? 'No platform middleman'
        : `${PLATFORM_NAMES[input.platform]} handles the contract`,
    feeLabel: platformFeeLabel,
    feeUsd: round2(platformFeeUsd),
    feeOutput: round2(convertCurrency(platformFeeUsd, 'USD', input.outputCurrency, rates)),
    amountBeforeUsd: round2(beforePlatformUsd),
    amountAfterUsd: round2(runningUsd),
    amountAfterOutput: round2(convertCurrency(runningUsd, 'USD', input.outputCurrency, rates)),
    feeShareOfGrossPercent: grossUsd > 0 ? round2((platformFeeUsd / grossUsd) * 100) : 0,
    verified: platformVerified,
    sourceUrl: platformSourceUrl,
  });

  // Stop 3: Payout transfer / Receiving wallet fee
  let payoutFeeUsd = 0;
  let payoutFeeLabel = 'No wallet fee';
  let payoutSubtitle = 'Transfer to payout account';
  let payoutVerified = true;
  let payoutSourceUrl: string | undefined;

  if (runningUsd > 0) {
    if (input.payout === 'payoneer') {
      payoutSubtitle = 'Wallet receiving & transfer';
      payoutSourceUrl = PLATFORM_FEES.payoneer.receiveAchClientPercent.sourceUrl;

      if (input.platform === 'upwork') {
        payoutFeeUsd = PLATFORM_FEES.upwork.withdrawToPayoneerFixedUsd.value;
        payoutFeeLabel = `$${payoutFeeUsd.toFixed(2)} Upwork → Payoneer fee`;
        payoutVerified =
          PLATFORM_FEES.upwork.withdrawToPayoneerFixedUsd.verified &&
          PLATFORM_FEES.payoneer.receiveFromMarketplacePercent.verified;
      } else if (input.platform === 'fiverr') {
        payoutFeeUsd = PLATFORM_FEES.fiverr.withdrawToPayoneerFixedUsd.value;
        payoutFeeLabel = `$${payoutFeeUsd.toFixed(2)} Fiverr → Payoneer fee`;
        payoutVerified =
          PLATFORM_FEES.fiverr.withdrawToPayoneerFixedUsd.verified &&
          PLATFORM_FEES.payoneer.receiveFromMarketplacePercent.verified;
      } else if (input.platform === 'freelancer') {
        payoutFeeUsd = PLATFORM_FEES.freelancer.withdrawPayoneerFixedUsd.value;
        payoutFeeLabel = `$${payoutFeeUsd.toFixed(2)} Freelancer → Payoneer fee`;
        payoutVerified = PLATFORM_FEES.freelancer.withdrawPayoneerFixedUsd.verified;
      } else if (input.platform === 'deel') {
        payoutFeeUsd = PLATFORM_FEES.deel.withdrawPayoneerFixedUsd.value;
        payoutFeeLabel = `$${payoutFeeUsd.toFixed(2)} Deel → Payoneer fee`;
        payoutVerified = PLATFORM_FEES.deel.withdrawPayoneerFixedUsd.verified;
      } else {
        const achPct = PLATFORM_FEES.payoneer.receiveAchClientPercent.value;
        payoutFeeUsd = runningUsd * (achPct / 100);
        payoutFeeLabel = `${achPct}% Payoneer receiving fee`;
        payoutVerified = PLATFORM_FEES.payoneer.receiveAchClientPercent.verified;
      }
    } else if (input.payout === 'paypal') {
      payoutSubtitle = 'Transfer & PayPal handling';
      payoutSourceUrl = PLATFORM_FEES.paypal.receivePercent.sourceUrl;

      if (input.platform === 'upwork') {
        payoutFeeUsd = PLATFORM_FEES.upwork.withdrawToPayPalFixedUsd.value;
        payoutFeeLabel = `$${payoutFeeUsd.toFixed(2)} Upwork → PayPal fee`;
        payoutVerified = PLATFORM_FEES.upwork.withdrawToPayPalFixedUsd.verified;
      } else if (input.platform === 'fiverr') {
        payoutFeeUsd = PLATFORM_FEES.fiverr.withdrawToPayPalFixedUsd.value;
        payoutFeeLabel =
          payoutFeeUsd > 0
            ? `$${payoutFeeUsd.toFixed(2)} Fiverr → PayPal fee`
            : '$0 Fiverr transfer fee';
        payoutVerified = PLATFORM_FEES.fiverr.withdrawToPayPalFixedUsd.verified;
      } else if (input.platform === 'freelancer') {
        payoutFeeUsd = PLATFORM_FEES.freelancer.withdrawPayPalFixedUsd.value;
        payoutFeeLabel =
          payoutFeeUsd > 0
            ? `$${payoutFeeUsd.toFixed(2)} Freelancer → PayPal fee`
            : '$0 platform transfer fee';
        payoutVerified = PLATFORM_FEES.freelancer.withdrawPayPalFixedUsd.verified;
      } else if (input.platform === 'deel') {
        const pct = PLATFORM_FEES.deel.withdrawPayPalPercent.value;
        payoutFeeUsd = runningUsd * (pct / 100);
        payoutFeeLabel = `${pct}% Deel → PayPal fee`;
        payoutVerified = PLATFORM_FEES.deel.withdrawPayPalPercent.verified;
      } else {
        const pct = PLATFORM_FEES.paypal.receivePercent.value;
        const fixed = PLATFORM_FEES.paypal.receiveFixedUsd.value;
        payoutFeeUsd = runningUsd * (pct / 100) + fixed;
        payoutFeeLabel = `${pct}% + $${fixed.toFixed(2)} PayPal receive fee`;
        payoutVerified =
          PLATFORM_FEES.paypal.receivePercent.verified &&
          PLATFORM_FEES.paypal.receiveFixedUsd.verified;
      }
    } else if (input.payout === 'wise') {
      payoutSubtitle = 'Multi-currency account transfer';
      payoutSourceUrl = PLATFORM_FEES.wise.receiveAchFixedUsd.sourceUrl;

      if (input.platform === 'deel') {
        payoutFeeUsd = PLATFORM_FEES.deel.withdrawWiseFixedUsd.value;
        payoutFeeLabel =
          payoutFeeUsd > 0 ? `$${payoutFeeUsd.toFixed(2)} Deel → Wise fee` : '$0 Deel → Wise transfer';
        payoutVerified = PLATFORM_FEES.deel.withdrawWiseFixedUsd.verified;
      } else if (input.platform === 'upwork') {
        payoutFeeUsd = PLATFORM_FEES.upwork.withdrawToWiseFixedUsd.value;
        payoutFeeLabel =
          payoutFeeUsd > 0 ? `$${payoutFeeUsd.toFixed(2)} Upwork → Wise fee` : '$0 US ACH to Wise';
        payoutVerified = PLATFORM_FEES.upwork.withdrawToWiseFixedUsd.verified;
      } else {
        payoutFeeUsd = PLATFORM_FEES.wise.receiveAchFixedUsd.value;
        payoutFeeLabel =
          payoutFeeUsd > 0
            ? `$${payoutFeeUsd.toFixed(2)} Wise receiving fee`
            : '$0 ACH receiving fee';
        payoutVerified = PLATFORM_FEES.wise.receiveAchFixedUsd.verified;
      }
    } else if (input.payout === 'stripe') {
      payoutSubtitle = 'Card processing & settlement';
      payoutSourceUrl = PLATFORM_FEES.stripe.domesticCardPercent.sourceUrl;
      const pct =
        PLATFORM_FEES.stripe.domesticCardPercent.value +
        PLATFORM_FEES.stripe.internationalCardExtraPercent.value;
      const fixed = PLATFORM_FEES.stripe.fixedFeeUsd.value;
      payoutFeeUsd = runningUsd * (pct / 100) + fixed;
      payoutFeeLabel = `${pct.toFixed(1)}% + $${fixed.toFixed(2)} Stripe intl. card`;
      payoutVerified =
        PLATFORM_FEES.stripe.domesticCardPercent.verified &&
        PLATFORM_FEES.stripe.internationalCardExtraPercent.verified &&
        PLATFORM_FEES.stripe.fixedFeeUsd.verified;
    } else {
      // Direct bank rail from marketplace or wire
      payoutSubtitle = 'Direct bank transfer';
      if (input.platform === 'upwork') {
        payoutFeeUsd = PLATFORM_FEES.upwork.withdrawToLocalBankFixedUsd.value;
        payoutFeeLabel = `$${payoutFeeUsd.toFixed(2)} Upwork local bank fee`;
        payoutVerified = PLATFORM_FEES.upwork.withdrawToLocalBankFixedUsd.verified;
        payoutSourceUrl = PLATFORM_FEES.upwork.withdrawToLocalBankFixedUsd.sourceUrl;
      } else if (input.platform === 'fiverr') {
        payoutFeeUsd = PLATFORM_FEES.fiverr.withdrawDirectBankFixedUsd.value;
        payoutFeeLabel = `$${payoutFeeUsd.toFixed(2)} Fiverr bank fee`;
        payoutVerified = PLATFORM_FEES.fiverr.withdrawDirectBankFixedUsd.verified;
        payoutSourceUrl = PLATFORM_FEES.fiverr.withdrawDirectBankFixedUsd.sourceUrl;
      } else if (input.platform === 'freelancer') {
        payoutFeeUsd = PLATFORM_FEES.freelancer.withdrawExpressFixedUsd.value;
        payoutFeeLabel =
          payoutFeeUsd > 0
            ? `$${payoutFeeUsd.toFixed(2)} Freelancer bank fee`
            : '$0 express bank transfer';
        payoutVerified = PLATFORM_FEES.freelancer.withdrawExpressFixedUsd.verified;
        payoutSourceUrl = PLATFORM_FEES.freelancer.withdrawExpressFixedUsd.sourceUrl;
      } else if (input.platform === 'deel') {
        payoutFeeUsd = PLATFORM_FEES.deel.withdrawLocalBankFixedUsd.value;
        payoutFeeLabel =
          payoutFeeUsd > 0
            ? `$${payoutFeeUsd.toFixed(2)} Deel local bank fee`
            : '$0 local bank transfer fee';
        payoutVerified = PLATFORM_FEES.deel.withdrawLocalBankFixedUsd.verified;
        payoutSourceUrl = PLATFORM_FEES.deel.withdrawLocalBankFixedUsd.sourceUrl;
      } else {
        payoutFeeUsd = PLATFORM_FEES.direct.bankWireReceiveFixedUsd.value;
        payoutFeeLabel = `$${payoutFeeUsd.toFixed(2)} bank SWIFT fee`;
        payoutVerified = PLATFORM_FEES.direct.bankWireReceiveFixedUsd.verified;
        payoutSourceUrl = PLATFORM_FEES.direct.bankWireReceiveFixedUsd.sourceUrl;
      }
    }
  }

  if (!payoutVerified) anyUnverified = true;
  payoutFeeUsd = Math.min(payoutFeeUsd, runningUsd);
  const beforePayoutUsd = runningUsd;
  runningUsd = Math.max(0, runningUsd - payoutFeeUsd);

  stops.push({
    id: 'payout',
    title: PAYOUT_NAMES[input.payout],
    subtitle: payoutSubtitle,
    feeLabel: payoutFeeLabel,
    feeUsd: round2(payoutFeeUsd),
    feeOutput: round2(convertCurrency(payoutFeeUsd, 'USD', input.outputCurrency, rates)),
    amountBeforeUsd: round2(beforePayoutUsd),
    amountAfterUsd: round2(runningUsd),
    amountAfterOutput: round2(convertCurrency(runningUsd, 'USD', input.outputCurrency, rates)),
    feeShareOfGrossPercent: grossUsd > 0 ? round2((payoutFeeUsd / grossUsd) * 100) : 0,
    verified: payoutVerified,
    sourceUrl: payoutSourceUrl,
  });

  // Stop 4: Withdrawal & currency conversion into Your Bank
  let bankFeeUsd = 0;
  let bankFeeLabel = 'No conversion fee';
  let bankVerified = true;
  let bankSourceUrl: string | undefined;
  const needsFx = input.outputCurrency !== 'USD';

  if (runningUsd > 0) {
    if (input.payout === 'payoneer') {
      bankSourceUrl = PLATFORM_FEES.payoneer.withdrawFxMarkupPercent.sourceUrl;
      if (needsFx) {
        const fxPct =
          input.payoneerFxPercentOverride !== undefined
            ? Math.min(Math.max(input.payoneerFxPercentOverride, 0), 15)
            : PLATFORM_FEES.payoneer.withdrawFxMarkupPercent.value;
        const flat = PLATFORM_FEES.payoneer.withdrawMinFixedUsd.value;
        bankFeeUsd = runningUsd * (fxPct / 100) + flat;
        bankFeeLabel =
          flat > 0
            ? `${fxPct}% FX markup + $${flat.toFixed(2)}`
            : `${fxPct}% Payoneer FX markup`;
        bankVerified = PLATFORM_FEES.payoneer.withdrawFxMarkupPercent.verified;
      } else {
        bankFeeUsd = PLATFORM_FEES.payoneer.withdrawSameCurrencyFixedUsd.value;
        bankFeeLabel = `$${bankFeeUsd.toFixed(2)} USD withdrawal fee`;
        bankVerified = PLATFORM_FEES.payoneer.withdrawSameCurrencyFixedUsd.verified;
      }
    } else if (input.payout === 'paypal') {
      bankSourceUrl = PLATFORM_FEES.paypal.currencyConversionPercent.sourceUrl;
      const flat = PLATFORM_FEES.paypal.withdrawToCardOrBankFixedUsd.value;
      if (needsFx) {
        const fxPct =
          input.paypalFxPercentOverride !== undefined
            ? Math.min(Math.max(input.paypalFxPercentOverride, 0), 15)
            : PLATFORM_FEES.paypal.currencyConversionPercent.value;
        bankFeeUsd = runningUsd * (fxPct / 100) + flat;
        bankFeeLabel = `${fxPct}% FX + $${flat.toFixed(2)} withdrawal`;
        bankVerified =
          PLATFORM_FEES.paypal.currencyConversionPercent.verified &&
          PLATFORM_FEES.paypal.withdrawToCardOrBankFixedUsd.verified;
      } else {
        bankFeeUsd = flat;
        bankFeeLabel = `$${flat.toFixed(2)} bank/card withdrawal`;
        bankVerified = PLATFORM_FEES.paypal.withdrawToCardOrBankFixedUsd.verified;
      }
    } else if (input.payout === 'wise') {
      bankSourceUrl = PLATFORM_FEES.wise.conversionPercent.sourceUrl;
      const fixed = PLATFORM_FEES.wise.sendFixedUsd.value;
      if (needsFx) {
        const fxPct = PLATFORM_FEES.wise.conversionPercent.value;
        bankFeeUsd = runningUsd * (fxPct / 100) + fixed;
        bankFeeLabel = `${fxPct}% FX + $${fixed.toFixed(2)} transfer`;
        bankVerified =
          PLATFORM_FEES.wise.conversionPercent.verified &&
          PLATFORM_FEES.wise.sendFixedUsd.verified;
      } else {
        bankFeeUsd = fixed;
        bankFeeLabel = `$${fixed.toFixed(2)} Wise payout fee`;
        bankVerified = PLATFORM_FEES.wise.sendFixedUsd.verified;
      }
    } else if (input.payout === 'stripe') {
      bankSourceUrl = PLATFORM_FEES.stripe.currencyConversionPercent.sourceUrl;
      if (needsFx) {
        const fxPct = PLATFORM_FEES.stripe.currencyConversionPercent.value;
        bankFeeUsd = runningUsd * (fxPct / 100);
        bankFeeLabel = `${fxPct}% Stripe FX conversion`;
        bankVerified = PLATFORM_FEES.stripe.currencyConversionPercent.verified;
      } else {
        bankFeeLabel = 'Settled in USD balance';
      }
    } else {
      // direct_bank FX conversion
      if (needsFx) {
        if (input.platform === 'upwork') {
          const fxPct = PLATFORM_FEES.upwork.localBankFxMarkupPercent.value;
          bankFeeUsd = runningUsd * (fxPct / 100);
          bankFeeLabel = `${fxPct}% bank FX markup`;
          bankVerified = PLATFORM_FEES.upwork.localBankFxMarkupPercent.verified;
          bankSourceUrl = PLATFORM_FEES.upwork.localBankFxMarkupPercent.sourceUrl;
        } else if (input.platform === 'deel') {
          const fxPct = PLATFORM_FEES.deel.withdrawFxMarkupPercent.value;
          bankFeeUsd = runningUsd * (fxPct / 100);
          bankFeeLabel = `${fxPct}% Deel FX spread`;
          bankVerified = PLATFORM_FEES.deel.withdrawFxMarkupPercent.verified;
          bankSourceUrl = PLATFORM_FEES.deel.withdrawFxMarkupPercent.sourceUrl;
        } else {
          const fxPct = PLATFORM_FEES.direct.bankFxMarkupPercent.value;
          bankFeeUsd = runningUsd * (fxPct / 100);
          bankFeeLabel = `${fxPct}% local bank FX spread`;
          bankVerified = PLATFORM_FEES.direct.bankFxMarkupPercent.verified;
          bankSourceUrl = PLATFORM_FEES.direct.bankFxMarkupPercent.sourceUrl;
        }
      } else {
        bankFeeLabel = 'Arrives in USD account';
      }
    }
  }

  if (!bankVerified) anyUnverified = true;
  bankFeeUsd = Math.min(bankFeeUsd, runningUsd);
  const beforeBankUsd = runningUsd;
  runningUsd = Math.max(0, runningUsd - bankFeeUsd);

  const netUsd = round2(runningUsd);
  const netOutput = round2(convertCurrency(runningUsd, 'USD', input.outputCurrency, rates));
  const totalFeesUsd = round2(Math.max(0, grossUsd - runningUsd));
  const totalFeesOutput = round2(Math.max(0, grossOutput - netOutput));

  stops.push({
    id: 'bank',
    title: 'Your bank',
    subtitle: `Final payout in ${input.outputCurrency}`,
    feeLabel: bankFeeLabel,
    feeUsd: round2(bankFeeUsd),
    feeOutput: round2(convertCurrency(bankFeeUsd, 'USD', input.outputCurrency, rates)),
    amountBeforeUsd: round2(beforeBankUsd),
    amountAfterUsd: netUsd,
    amountAfterOutput: netOutput,
    feeShareOfGrossPercent: grossUsd > 0 ? round2((bankFeeUsd / grossUsd) * 100) : 0,
    verified: bankVerified,
    sourceUrl: bankSourceUrl,
  });

  const keepPercent = grossUsd > 0 ? round2((runningUsd / grossUsd) * 100) : 0;
  const feePercent = grossUsd > 0 ? round2(100 - keepPercent) : 0;
  const effectiveExchangeRate =
    grossAmount > 0 ? round2((netOutput / grossAmount) * 100) / 100 : 0;

  return {
    grossAmount: round2(grossAmount),
    inputCurrency: input.inputCurrency,
    outputCurrency: input.outputCurrency,
    platform: input.platform,
    payout: input.payout,
    grossUsd: round2(grossUsd),
    grossOutput: round2(grossOutput),
    netUsd,
    netOutput,
    totalFeesUsd,
    totalFeesOutput,
    keepPercent,
    feePercent,
    effectiveExchangeRate,
    stops,
    hasUnverifiedValues: anyUnverified,
  };
}

export function compareRoutes(inputA: RouteInput, inputB: RouteInput): RouteComparison {
  const routeA = calculateRoute(inputA);
  const routeB = calculateRoute(inputB);
  const diffOutput = round2(Math.abs(routeA.netOutput - routeB.netOutput));
  const diffUsd = round2(Math.abs(routeA.netUsd - routeB.netUsd));

  let winner: 'a' | 'b' | 'tie' = 'tie';
  if (routeA.netOutput > routeB.netOutput + 0.01) {
    winner = 'a';
  } else if (routeB.netOutput > routeA.netOutput + 0.01) {
    winner = 'b';
  }

  const loserNet = Math.min(routeA.netOutput, routeB.netOutput);
  const savingsPercentOfLoser =
    loserNet > 0 && winner !== 'tie' ? round2((diffOutput / loserNet) * 100) : 0;

  return {
    routeA,
    routeB,
    winner,
    differenceOutput: diffOutput,
    differenceUsd: diffUsd,
    savingsPercentOfLoser,
  };
}

/**
 * Reverse calculator ("What should I charge?").
 * Finds the gross invoice amount in `quoteCurrency` so that after every fee
 * stop in the chosen route, the freelancer receives `targetNet` in `targetCurrency`.
 */
export function calculateQuote(params: {
  targetNet: number;
  targetCurrency: CurrencyCode;
  quoteCurrency: CurrencyCode;
  platform: PlatformId;
  payout: PayoutId;
  rates?: RateSet;
  upworkFeePercentOverride?: number;
  payoneerFxPercentOverride?: number;
  paypalFxPercentOverride?: number;
}): {
  recommendedQuote: number;
  verification: RouteResult;
  totalFeesAdded: number;
  markupPercent: number;
} {
  const targetNet = safePositive(params.targetNet, 0);
  const rates = sanitizeRates(params.rates);

  if (targetNet <= 0) {
    const empty = calculateRoute({
      grossAmount: 0,
      inputCurrency: params.quoteCurrency,
      outputCurrency: params.targetCurrency,
      platform: params.platform,
      payout: params.payout,
      rates,
      upworkFeePercentOverride: params.upworkFeePercentOverride,
      payoneerFxPercentOverride: params.payoneerFxPercentOverride,
      paypalFxPercentOverride: params.paypalFxPercentOverride,
    });
    return {
      recommendedQuote: 0,
      verification: empty,
      totalFeesAdded: 0,
      markupPercent: 0,
    };
  }

  const targetInQuoteCurrency = convertCurrency(
    targetNet,
    params.targetCurrency,
    params.quoteCurrency,
    rates,
  );

  let low = targetInQuoteCurrency;
  let high = Math.max(targetInQuoteCurrency * 3, targetInQuoteCurrency + 500);

  for (let i = 0; i < 6; i++) {
    const check = calculateRoute({
      grossAmount: high,
      inputCurrency: params.quoteCurrency,
      outputCurrency: params.targetCurrency,
      platform: params.platform,
      payout: params.payout,
      rates,
      upworkFeePercentOverride: params.upworkFeePercentOverride,
      payoneerFxPercentOverride: params.payoneerFxPercentOverride,
      paypalFxPercentOverride: params.paypalFxPercentOverride,
    });
    if (check.netOutput >= targetNet) break;
    high *= 2;
  }

  for (let i = 0; i < 50; i++) {
    const mid = (low + high) / 2;
    const result = calculateRoute({
      grossAmount: mid,
      inputCurrency: params.quoteCurrency,
      outputCurrency: params.targetCurrency,
      platform: params.platform,
      payout: params.payout,
      rates,
      upworkFeePercentOverride: params.upworkFeePercentOverride,
      payoneerFxPercentOverride: params.payoneerFxPercentOverride,
      paypalFxPercentOverride: params.paypalFxPercentOverride,
    });
    if (result.netOutput < targetNet) {
      low = mid;
    } else {
      high = mid;
    }
  }

  const quoteDecimals = CURRENCY_META[params.quoteCurrency].decimals;
  const recommendedQuote =
    quoteDecimals === 0 ? Math.ceil(high) : Math.ceil(high * 100) / 100;
  const verification = calculateRoute({
    grossAmount: recommendedQuote,
    inputCurrency: params.quoteCurrency,
    outputCurrency: params.targetCurrency,
    platform: params.platform,
    payout: params.payout,
    rates,
    upworkFeePercentOverride: params.upworkFeePercentOverride,
    payoneerFxPercentOverride: params.payoneerFxPercentOverride,
    paypalFxPercentOverride: params.paypalFxPercentOverride,
  });

  const totalFeesAdded = round2(Math.max(0, recommendedQuote - targetInQuoteCurrency));
  const markupPercent =
    targetInQuoteCurrency > 0 ? round2((totalFeesAdded / targetInQuoteCurrency) * 100) : 0;

  return {
    recommendedQuote,
    verification,
    totalFeesAdded,
    markupPercent,
  };
}

export interface StandaloneFeeLine {
  label: string;
  detail: string;
  amountUsd: number;
  amountOutput: number;
  verified: boolean;
}

export interface StandaloneResult {
  grossInput: number;
  inputCurrency: CurrencyCode;
  outputCurrency: CurrencyCode;
  netOutput: number;
  netUsd: number;
  totalFeesOutput: number;
  totalFeesUsd: number;
  keepPercent: number;
  feePercent: number;
  lines: StandaloneFeeLine[];
}

export function calculateUpworkStandalone(params: {
  amount: number;
  inputCurrency: CurrencyCode;
  outputCurrency: CurrencyCode;
  serviceFeePercent: number;
  withdrawalMethod: 'payoneer' | 'paypal' | 'local_bank' | 'wire';
  rates?: RateSet;
}): StandaloneResult {
  const rates = sanitizeRates(params.rates);
  const grossUsd = convertCurrency(safePositive(params.amount), params.inputCurrency, 'USD', rates);
  const pct = Math.min(Math.max(params.serviceFeePercent, 0), 50);
  const serviceFeeUsd = grossUsd * (pct / 100);
  const afterServiceUsd = Math.max(0, grossUsd - serviceFeeUsd);

  let withdrawFixedUsd = 0;
  let withdrawDetail = '';
  let withdrawVerified = false;
  let fxPct = 0;
  let fxLabel = '';
  let fxDetail = '';
  let fxVerified = false;

  if (params.withdrawalMethod === 'payoneer') {
    withdrawFixedUsd = PLATFORM_FEES.upwork.withdrawToPayoneerFixedUsd.value;
    withdrawDetail = 'Flat Upwork → Payoneer transfer';
    withdrawVerified = PLATFORM_FEES.upwork.withdrawToPayoneerFixedUsd.verified;
    if (params.outputCurrency !== 'USD') {
      fxPct = PLATFORM_FEES.payoneer.withdrawFxMarkupPercent.value;
      fxLabel = 'Payoneer FX markup';
      fxDetail = `${fxPct}% spread when withdrawing to ${params.outputCurrency}`;
      fxVerified = PLATFORM_FEES.payoneer.withdrawFxMarkupPercent.verified;
    }
  } else if (params.withdrawalMethod === 'paypal') {
    withdrawFixedUsd = PLATFORM_FEES.upwork.withdrawToPayPalFixedUsd.value;
    withdrawDetail = 'Flat Upwork → PayPal transfer';
    withdrawVerified = PLATFORM_FEES.upwork.withdrawToPayPalFixedUsd.verified;
    if (params.outputCurrency !== 'USD') {
      fxPct = PLATFORM_FEES.paypal.currencyConversionPercent.value;
      fxLabel = 'PayPal FX markup';
      fxDetail = `${fxPct}% currency conversion spread`;
      fxVerified = PLATFORM_FEES.paypal.currencyConversionPercent.verified;
    }
  } else if (params.withdrawalMethod === 'local_bank') {
    withdrawFixedUsd = PLATFORM_FEES.upwork.withdrawToLocalBankFixedUsd.value;
    withdrawDetail = 'Direct to Local Bank transfer';
    withdrawVerified = PLATFORM_FEES.upwork.withdrawToLocalBankFixedUsd.verified;
    if (params.outputCurrency !== 'USD') {
      fxPct = PLATFORM_FEES.upwork.localBankFxMarkupPercent.value;
      fxLabel = 'Local bank FX markup';
      fxDetail = `${fxPct}% exchange-rate spread to ${params.outputCurrency}`;
      fxVerified = PLATFORM_FEES.upwork.localBankFxMarkupPercent.verified;
    }
  } else {
    withdrawFixedUsd = PLATFORM_FEES.upwork.wireTransferFixedUsd.value;
    withdrawDetail = 'SWIFT international wire transfer';
    withdrawVerified = PLATFORM_FEES.upwork.wireTransferFixedUsd.verified;
  }

  const clampedWithdraw = grossUsd > 0 ? Math.min(withdrawFixedUsd, afterServiceUsd) : 0;
  const afterWithdrawUsd = Math.max(0, afterServiceUsd - clampedWithdraw);
  const fxFeeUsd = afterWithdrawUsd * (fxPct / 100);
  const netUsd = Math.max(0, afterWithdrawUsd - fxFeeUsd);
  const totalFeesUsd = Math.max(0, grossUsd - netUsd);

  const lines: StandaloneFeeLine[] = [
    {
      label: 'Upwork service fee',
      detail: `${pct}% of client payment`,
      amountUsd: round2(serviceFeeUsd),
      amountOutput: round2(convertCurrency(serviceFeeUsd, 'USD', params.outputCurrency, rates)),
      verified: PLATFORM_FEES.upwork.serviceFeePercent.verified,
    },
    {
      label: 'Withdrawal fee',
      detail: withdrawDetail,
      amountUsd: round2(clampedWithdraw),
      amountOutput: round2(convertCurrency(clampedWithdraw, 'USD', params.outputCurrency, rates)),
      verified: withdrawVerified,
    },
  ];

  if (fxPct > 0) {
    lines.push({
      label: fxLabel,
      detail: fxDetail,
      amountUsd: round2(fxFeeUsd),
      amountOutput: round2(convertCurrency(fxFeeUsd, 'USD', params.outputCurrency, rates)),
      verified: fxVerified,
    });
  }

  const keepPercent = grossUsd > 0 ? round2((netUsd / grossUsd) * 100) : 0;
  return {
    grossInput: round2(safePositive(params.amount)),
    inputCurrency: params.inputCurrency,
    outputCurrency: params.outputCurrency,
    netOutput: round2(convertCurrency(netUsd, 'USD', params.outputCurrency, rates)),
    netUsd: round2(netUsd),
    totalFeesOutput: round2(convertCurrency(totalFeesUsd, 'USD', params.outputCurrency, rates)),
    totalFeesUsd: round2(totalFeesUsd),
    keepPercent,
    feePercent: grossUsd > 0 ? round2(100 - keepPercent) : 0,
    lines,
  };
}

export function calculateFiverrStandalone(params: {
  amount: number;
  inputCurrency: CurrencyCode;
  outputCurrency: CurrencyCode;
  commissionPercent: number;
  withdrawalMethod: 'payoneer' | 'paypal' | 'bank';
  rates?: RateSet;
}): StandaloneResult {
  const rates = sanitizeRates(params.rates);
  const grossUsd = convertCurrency(safePositive(params.amount), params.inputCurrency, 'USD', rates);
  const pct = Math.min(Math.max(params.commissionPercent, 0), 50);
  const commissionUsd = grossUsd * (pct / 100);
  const afterCommissionUsd = Math.max(0, grossUsd - commissionUsd);

  let transferUsd = 0;
  let transferDetail = '';
  let transferVerified = false;
  let fxPct = 0;
  let fxLabel = '';
  let fxDetail = '';
  let fxVerified = false;

  if (params.withdrawalMethod === 'payoneer') {
    transferUsd = PLATFORM_FEES.fiverr.withdrawToPayoneerFixedUsd.value;
    transferDetail = 'Flat Fiverr → Payoneer withdrawal';
    transferVerified = PLATFORM_FEES.fiverr.withdrawToPayoneerFixedUsd.verified;
    if (params.outputCurrency !== 'USD') {
      fxPct = PLATFORM_FEES.payoneer.withdrawFxMarkupPercent.value;
      fxLabel = 'Payoneer FX markup';
      fxDetail = `${fxPct}% exchange-rate spread to ${params.outputCurrency}`;
      fxVerified = PLATFORM_FEES.payoneer.withdrawFxMarkupPercent.verified;
    }
  } else if (params.withdrawalMethod === 'paypal') {
    transferUsd = PLATFORM_FEES.fiverr.withdrawToPayPalFixedUsd.value;
    transferDetail = 'Fiverr → PayPal transfer';
    transferVerified = PLATFORM_FEES.fiverr.withdrawToPayPalFixedUsd.verified;
    if (params.outputCurrency !== 'USD') {
      fxPct = PLATFORM_FEES.paypal.currencyConversionPercent.value;
      fxLabel = 'PayPal FX markup';
      fxDetail = `${fxPct}% conversion spread`;
      fxVerified = PLATFORM_FEES.paypal.currencyConversionPercent.verified;
    }
  } else {
    transferUsd = PLATFORM_FEES.fiverr.withdrawDirectBankFixedUsd.value;
    transferDetail = 'Fiverr direct bank transfer fee';
    transferVerified = PLATFORM_FEES.fiverr.withdrawDirectBankFixedUsd.verified;
    if (params.outputCurrency !== 'USD') {
      fxPct = PLATFORM_FEES.direct.bankFxMarkupPercent.value;
      fxLabel = 'Bank FX spread';
      fxDetail = `${fxPct}% conversion spread`;
      fxVerified = PLATFORM_FEES.direct.bankFxMarkupPercent.verified;
    }
  }

  const clampedTransfer = grossUsd > 0 ? Math.min(transferUsd, afterCommissionUsd) : 0;
  const afterTransferUsd = Math.max(0, afterCommissionUsd - clampedTransfer);
  const fxFeeUsd = afterTransferUsd * (fxPct / 100);
  const netUsd = Math.max(0, afterTransferUsd - fxFeeUsd);
  const totalFeesUsd = Math.max(0, grossUsd - netUsd);

  const lines: StandaloneFeeLine[] = [
    {
      label: 'Fiverr seller commission',
      detail: `${pct}% flat commission on order value`,
      amountUsd: round2(commissionUsd),
      amountOutput: round2(convertCurrency(commissionUsd, 'USD', params.outputCurrency, rates)),
      verified: PLATFORM_FEES.fiverr.commissionPercent.verified,
    },
    {
      label: 'Transfer fee',
      detail: transferDetail,
      amountUsd: round2(clampedTransfer),
      amountOutput: round2(convertCurrency(clampedTransfer, 'USD', params.outputCurrency, rates)),
      verified: transferVerified,
    },
  ];

  if (fxPct > 0) {
    lines.push({
      label: fxLabel,
      detail: fxDetail,
      amountUsd: round2(fxFeeUsd),
      amountOutput: round2(convertCurrency(fxFeeUsd, 'USD', params.outputCurrency, rates)),
      verified: fxVerified,
    });
  }

  const keepPercent = grossUsd > 0 ? round2((netUsd / grossUsd) * 100) : 0;
  return {
    grossInput: round2(safePositive(params.amount)),
    inputCurrency: params.inputCurrency,
    outputCurrency: params.outputCurrency,
    netOutput: round2(convertCurrency(netUsd, 'USD', params.outputCurrency, rates)),
    netUsd: round2(netUsd),
    totalFeesOutput: round2(convertCurrency(totalFeesUsd, 'USD', params.outputCurrency, rates)),
    totalFeesUsd: round2(totalFeesUsd),
    keepPercent,
    feePercent: grossUsd > 0 ? round2(100 - keepPercent) : 0,
    lines,
  };
}

export function calculateStripeStandalone(params: {
  amount: number;
  inputCurrency: CurrencyCode;
  outputCurrency: CurrencyCode;
  isInternationalCard: boolean;
  includeConversion: boolean;
  includeInvoicing: boolean;
  processingPercent: number;
  fixedFeeUsd: number;
  rates?: RateSet;
}): StandaloneResult {
  const rates = sanitizeRates(params.rates);
  const grossUsd = convertCurrency(safePositive(params.amount), params.inputCurrency, 'USD', rates);
  const basePct = Math.min(Math.max(params.processingPercent, 0), 20);
  const baseFeeUsd = grossUsd * (basePct / 100);
  const fixedUsd = grossUsd > 0 ? Math.min(safePositive(params.fixedFeeUsd), grossUsd) : 0;
  const intlPct = params.isInternationalCard ? PLATFORM_FEES.stripe.internationalCardExtraPercent.value : 0;
  const intlFeeUsd = grossUsd * (intlPct / 100);
  const invoicePct = params.includeInvoicing ? PLATFORM_FEES.stripe.billingInvoicePercent.value : 0;
  const invoiceFeeUsd = grossUsd * (invoicePct / 100);

  const afterCardUsd = Math.max(0, grossUsd - baseFeeUsd - fixedUsd - intlFeeUsd - invoiceFeeUsd);
  const fxPct = params.includeConversion ? PLATFORM_FEES.stripe.currencyConversionPercent.value : 0;
  const fxFeeUsd = afterCardUsd * (fxPct / 100);
  const netUsd = Math.max(0, afterCardUsd - fxFeeUsd);
  const totalFeesUsd = Math.max(0, grossUsd - netUsd);

  const lines: StandaloneFeeLine[] = [
    {
      label: 'Card processing fee',
      detail: `${basePct}% + $${safePositive(params.fixedFeeUsd).toFixed(2)} per charge`,
      amountUsd: round2(baseFeeUsd + fixedUsd),
      amountOutput: round2(convertCurrency(baseFeeUsd + fixedUsd, 'USD', params.outputCurrency, rates)),
      verified: PLATFORM_FEES.stripe.domesticCardPercent.verified,
    },
  ];

  if (params.isInternationalCard) {
    lines.push({
      label: 'International card surcharge',
      detail: `${intlPct}% extra for cards issued abroad`,
      amountUsd: round2(intlFeeUsd),
      amountOutput: round2(convertCurrency(intlFeeUsd, 'USD', params.outputCurrency, rates)),
      verified: PLATFORM_FEES.stripe.internationalCardExtraPercent.verified,
    });
  }

  if (params.includeConversion) {
    lines.push({
      label: 'Currency conversion fee',
      detail: `${fxPct}% when settling into another currency`,
      amountUsd: round2(fxFeeUsd),
      amountOutput: round2(convertCurrency(fxFeeUsd, 'USD', params.outputCurrency, rates)),
      verified: PLATFORM_FEES.stripe.currencyConversionPercent.verified,
    });
  }

  if (params.includeInvoicing) {
    lines.push({
      label: 'Stripe Invoicing fee',
      detail: `${invoicePct}% optional hosted invoice fee`,
      amountUsd: round2(invoiceFeeUsd),
      amountOutput: round2(convertCurrency(invoiceFeeUsd, 'USD', params.outputCurrency, rates)),
      verified: PLATFORM_FEES.stripe.billingInvoicePercent.verified,
    });
  }

  const keepPercent = grossUsd > 0 ? round2((netUsd / grossUsd) * 100) : 0;
  return {
    grossInput: round2(safePositive(params.amount)),
    inputCurrency: params.inputCurrency,
    outputCurrency: params.outputCurrency,
    netOutput: round2(convertCurrency(netUsd, 'USD', params.outputCurrency, rates)),
    netUsd: round2(netUsd),
    totalFeesOutput: round2(convertCurrency(totalFeesUsd, 'USD', params.outputCurrency, rates)),
    totalFeesUsd: round2(totalFeesUsd),
    keepPercent,
    feePercent: grossUsd > 0 ? round2(100 - keepPercent) : 0,
    lines,
  };
}

export function calculateWiseStandalone(params: {
  amount: number;
  inputCurrency: CurrencyCode;
  outputCurrency: CurrencyCode;
  receiveMethod: 'ach' | 'wire';
  conversionPercent: number;
  fixedSendFeeUsd: number;
  rates?: RateSet;
}): StandaloneResult {
  const rates = sanitizeRates(params.rates);
  const grossUsd = convertCurrency(safePositive(params.amount), params.inputCurrency, 'USD', rates);

  const receiveFixedUsd =
    params.receiveMethod === 'wire' && grossUsd > 0
      ? Math.min(PLATFORM_FEES.wise.receiveWireFixedUsd.value, grossUsd)
      : 0;
  const afterReceiveUsd = Math.max(0, grossUsd - receiveFixedUsd);

  const fixedSend = grossUsd > 0 ? Math.min(safePositive(params.fixedSendFeeUsd), afterReceiveUsd) : 0;
  const afterFixedUsd = Math.max(0, afterReceiveUsd - fixedSend);

  const fxPct =
    params.outputCurrency !== params.inputCurrency
      ? Math.min(Math.max(params.conversionPercent, 0), 10)
      : 0;
  const fxFeeUsd = afterFixedUsd * (fxPct / 100);
  const netUsd = Math.max(0, afterFixedUsd - fxFeeUsd);
  const totalFeesUsd = Math.max(0, grossUsd - netUsd);

  const lines: StandaloneFeeLine[] = [
    {
      label: params.receiveMethod === 'wire' ? 'Incoming USD wire fee' : 'Local ACH receiving fee',
      detail:
        params.receiveMethod === 'wire'
          ? 'Flat fee for incoming SWIFT/wire transfer'
          : 'Receiving via local USD/EUR bank details',
      amountUsd: round2(receiveFixedUsd),
      amountOutput: round2(convertCurrency(receiveFixedUsd, 'USD', params.outputCurrency, rates)),
      verified:
        params.receiveMethod === 'wire'
          ? PLATFORM_FEES.wise.receiveWireFixedUsd.verified
          : PLATFORM_FEES.wise.receiveAchFixedUsd.verified,
    },
  ];

  if (fixedSend > 0) {
    lines.push({
      label: 'Transfer / payout fee',
      detail: 'Fixed fee to send out to bank account',
      amountUsd: round2(fixedSend),
      amountOutput: round2(convertCurrency(fixedSend, 'USD', params.outputCurrency, rates)),
      verified: PLATFORM_FEES.wise.sendFixedUsd.verified,
    });
  }

  if (fxPct > 0) {
    lines.push({
      label: 'Transparent FX conversion fee',
      detail: `${fxPct}% at the mid-market exchange rate`,
      amountUsd: round2(fxFeeUsd),
      amountOutput: round2(convertCurrency(fxFeeUsd, 'USD', params.outputCurrency, rates)),
      verified: PLATFORM_FEES.wise.conversionPercent.verified,
    });
  }

  const keepPercent = grossUsd > 0 ? round2((netUsd / grossUsd) * 100) : 0;
  return {
    grossInput: round2(safePositive(params.amount)),
    inputCurrency: params.inputCurrency,
    outputCurrency: params.outputCurrency,
    netOutput: round2(convertCurrency(netUsd, 'USD', params.outputCurrency, rates)),
    netUsd: round2(netUsd),
    totalFeesOutput: round2(convertCurrency(totalFeesUsd, 'USD', params.outputCurrency, rates)),
    totalFeesUsd: round2(totalFeesUsd),
    keepPercent,
    feePercent: grossUsd > 0 ? round2(100 - keepPercent) : 0,
    lines,
  };
}

export function calculateFreelancerStandalone(params: {
  amount: number;
  inputCurrency: CurrencyCode;
  outputCurrency: CurrencyCode;
  projectFeePercent: number;
  withdrawalMethod: 'express' | 'payoneer' | 'paypal' | 'wire';
  rates?: RateSet;
}): StandaloneResult {
  const rates = sanitizeRates(params.rates);
  const grossUsd = convertCurrency(safePositive(params.amount), params.inputCurrency, 'USD', rates);
  const pct = Math.min(Math.max(params.projectFeePercent, 0), 30);
  const minFee = grossUsd > 0 ? PLATFORM_FEES.freelancer.projectMinFeeUsd.value : 0;
  const projectFeeUsd = grossUsd > 0 ? Math.min(Math.max(grossUsd * (pct / 100), minFee), grossUsd) : 0;
  const afterProjectUsd = Math.max(0, grossUsd - projectFeeUsd);

  let withdrawFixedUsd = 0;
  let withdrawDetail = '';
  let withdrawVerified = false;
  let fxPct = 0;
  let fxLabel = '';
  let fxDetail = '';
  let fxVerified = false;

  if (params.withdrawalMethod === 'payoneer') {
    withdrawFixedUsd = PLATFORM_FEES.freelancer.withdrawPayoneerFixedUsd.value;
    withdrawDetail = 'Flat transfer to Payoneer';
    withdrawVerified = PLATFORM_FEES.freelancer.withdrawPayoneerFixedUsd.verified;
    if (params.outputCurrency !== 'USD') {
      fxPct = PLATFORM_FEES.payoneer.withdrawFxMarkupPercent.value;
      fxLabel = 'Payoneer FX markup';
      fxDetail = `${fxPct}% exchange-rate spread`;
      fxVerified = PLATFORM_FEES.payoneer.withdrawFxMarkupPercent.verified;
    }
  } else if (params.withdrawalMethod === 'paypal') {
    withdrawFixedUsd = PLATFORM_FEES.freelancer.withdrawPayPalFixedUsd.value;
    withdrawDetail = 'Transfer to PayPal';
    withdrawVerified = PLATFORM_FEES.freelancer.withdrawPayPalFixedUsd.verified;
    if (params.outputCurrency !== 'USD') {
      fxPct = PLATFORM_FEES.paypal.currencyConversionPercent.value;
      fxLabel = 'PayPal FX markup';
      fxDetail = `${fxPct}% currency conversion spread`;
      fxVerified = PLATFORM_FEES.paypal.currencyConversionPercent.verified;
    }
  } else if (params.withdrawalMethod === 'wire') {
    withdrawFixedUsd = PLATFORM_FEES.freelancer.withdrawWireFixedUsd.value;
    withdrawDetail = 'International SWIFT wire transfer';
    withdrawVerified = PLATFORM_FEES.freelancer.withdrawWireFixedUsd.verified;
  } else {
    withdrawFixedUsd = PLATFORM_FEES.freelancer.withdrawExpressFixedUsd.value;
    withdrawDetail = 'Express local bank withdrawal';
    withdrawVerified = PLATFORM_FEES.freelancer.withdrawExpressFixedUsd.verified;
    if (params.outputCurrency !== 'USD') {
      fxPct = PLATFORM_FEES.direct.bankFxMarkupPercent.value;
      fxLabel = 'Local bank FX spread';
      fxDetail = `${fxPct}% conversion markup`;
      fxVerified = PLATFORM_FEES.direct.bankFxMarkupPercent.verified;
    }
  }

  const clampedWithdraw = grossUsd > 0 ? Math.min(withdrawFixedUsd, afterProjectUsd) : 0;
  const afterWithdrawUsd = Math.max(0, afterProjectUsd - clampedWithdraw);
  const fxFeeUsd = afterWithdrawUsd * (fxPct / 100);
  const netUsd = Math.max(0, afterWithdrawUsd - fxFeeUsd);
  const totalFeesUsd = Math.max(0, grossUsd - netUsd);

  const lines: StandaloneFeeLine[] = [
    {
      label: 'Freelancer.com project fee',
      detail: `${pct}% (or $${PLATFORM_FEES.freelancer.projectMinFeeUsd.value.toFixed(2)} minimum)`,
      amountUsd: round2(projectFeeUsd),
      amountOutput: round2(convertCurrency(projectFeeUsd, 'USD', params.outputCurrency, rates)),
      verified: PLATFORM_FEES.freelancer.projectFeePercent.verified,
    },
    {
      label: 'Withdrawal fee',
      detail: withdrawDetail,
      amountUsd: round2(clampedWithdraw),
      amountOutput: round2(convertCurrency(clampedWithdraw, 'USD', params.outputCurrency, rates)),
      verified: withdrawVerified,
    },
  ];

  if (fxPct > 0) {
    lines.push({
      label: fxLabel,
      detail: fxDetail,
      amountUsd: round2(fxFeeUsd),
      amountOutput: round2(convertCurrency(fxFeeUsd, 'USD', params.outputCurrency, rates)),
      verified: fxVerified,
    });
  }

  const keepPercent = grossUsd > 0 ? round2((netUsd / grossUsd) * 100) : 0;
  return {
    grossInput: round2(safePositive(params.amount)),
    inputCurrency: params.inputCurrency,
    outputCurrency: params.outputCurrency,
    netOutput: round2(convertCurrency(netUsd, 'USD', params.outputCurrency, rates)),
    netUsd: round2(netUsd),
    totalFeesOutput: round2(convertCurrency(totalFeesUsd, 'USD', params.outputCurrency, rates)),
    totalFeesUsd: round2(totalFeesUsd),
    keepPercent,
    feePercent: grossUsd > 0 ? round2(100 - keepPercent) : 0,
    lines,
  };
}

export function calculateDeelStandalone(params: {
  amount: number;
  inputCurrency: CurrencyCode;
  outputCurrency: CurrencyCode;
  withdrawalMethod: 'local_bank' | 'wise' | 'payoneer' | 'paypal' | 'swift';
  fxMarkupPercent: number;
  rates?: RateSet;
}): StandaloneResult {
  const rates = sanitizeRates(params.rates);
  const grossUsd = convertCurrency(safePositive(params.amount), params.inputCurrency, 'USD', rates);

  let transferFeeUsd = 0;
  let transferDetail = '';
  let transferVerified = false;
  let fxPct = 0;
  let fxLabel = '';
  let fxDetail = '';
  let fxVerified = false;

  if (params.withdrawalMethod === 'local_bank') {
    transferFeeUsd = PLATFORM_FEES.deel.withdrawLocalBankFixedUsd.value;
    transferDetail = 'Deel local bank withdrawal transfer';
    transferVerified = PLATFORM_FEES.deel.withdrawLocalBankFixedUsd.verified;
    if (params.outputCurrency !== 'USD') {
      fxPct = Math.min(Math.max(params.fxMarkupPercent, 0), 10);
      fxLabel = 'Currency conversion spread';
      fxDetail = `${fxPct}% FX spread to ${params.outputCurrency}`;
      fxVerified = PLATFORM_FEES.deel.withdrawFxMarkupPercent.verified;
    }
  } else if (params.withdrawalMethod === 'wise') {
    transferFeeUsd = PLATFORM_FEES.deel.withdrawWiseFixedUsd.value;
    transferDetail = 'Deel → Wise transfer';
    transferVerified = PLATFORM_FEES.deel.withdrawWiseFixedUsd.verified;
    if (params.outputCurrency !== 'USD') {
      fxPct = PLATFORM_FEES.wise.conversionPercent.value;
      fxLabel = 'Wise conversion fee';
      fxDetail = `${fxPct}% transparent mid-market fee`;
      fxVerified = PLATFORM_FEES.wise.conversionPercent.verified;
    }
  } else if (params.withdrawalMethod === 'payoneer') {
    transferFeeUsd = PLATFORM_FEES.deel.withdrawPayoneerFixedUsd.value;
    transferDetail = 'Deel → Payoneer transfer fee';
    transferVerified = PLATFORM_FEES.deel.withdrawPayoneerFixedUsd.verified;
    if (params.outputCurrency !== 'USD') {
      fxPct = PLATFORM_FEES.payoneer.withdrawFxMarkupPercent.value;
      fxLabel = 'Payoneer FX markup';
      fxDetail = `${fxPct}% spread when withdrawing to bank`;
      fxVerified = PLATFORM_FEES.payoneer.withdrawFxMarkupPercent.verified;
    }
  } else if (params.withdrawalMethod === 'paypal') {
    transferFeeUsd = grossUsd * (PLATFORM_FEES.deel.withdrawPayPalPercent.value / 100);
    transferDetail = `${PLATFORM_FEES.deel.withdrawPayPalPercent.value}% Deel → PayPal fee`;
    transferVerified = PLATFORM_FEES.deel.withdrawPayPalPercent.verified;
    if (params.outputCurrency !== 'USD') {
      fxPct = PLATFORM_FEES.paypal.currencyConversionPercent.value;
      fxLabel = 'PayPal FX markup';
      fxDetail = `${fxPct}% conversion spread`;
      fxVerified = PLATFORM_FEES.paypal.currencyConversionPercent.verified;
    }
  } else {
    transferFeeUsd = PLATFORM_FEES.deel.withdrawSwiftFixedUsd.value;
    transferDetail = 'SWIFT international wire fee';
    transferVerified = PLATFORM_FEES.deel.withdrawSwiftFixedUsd.verified;
  }

  const clampedTransfer = grossUsd > 0 ? Math.min(transferFeeUsd, grossUsd) : 0;
  const afterTransferUsd = Math.max(0, grossUsd - clampedTransfer);
  const fxFeeUsd = afterTransferUsd * (fxPct / 100);
  const netUsd = Math.max(0, afterTransferUsd - fxFeeUsd);
  const totalFeesUsd = Math.max(0, grossUsd - netUsd);

  const lines: StandaloneFeeLine[] = [
    {
      label: 'Withdrawal method fee',
      detail: transferDetail,
      amountUsd: round2(clampedTransfer),
      amountOutput: round2(convertCurrency(clampedTransfer, 'USD', params.outputCurrency, rates)),
      verified: transferVerified,
    },
  ];

  if (fxPct > 0) {
    lines.push({
      label: fxLabel,
      detail: fxDetail,
      amountUsd: round2(fxFeeUsd),
      amountOutput: round2(convertCurrency(fxFeeUsd, 'USD', params.outputCurrency, rates)),
      verified: fxVerified,
    });
  }

  const keepPercent = grossUsd > 0 ? round2((netUsd / grossUsd) * 100) : 0;
  return {
    grossInput: round2(safePositive(params.amount)),
    inputCurrency: params.inputCurrency,
    outputCurrency: params.outputCurrency,
    netOutput: round2(convertCurrency(netUsd, 'USD', params.outputCurrency, rates)),
    netUsd: round2(netUsd),
    totalFeesOutput: round2(convertCurrency(totalFeesUsd, 'USD', params.outputCurrency, rates)),
    totalFeesUsd: round2(totalFeesUsd),
    keepPercent,
    feePercent: grossUsd > 0 ? round2(100 - keepPercent) : 0,
    lines,
  };
}

export function calculatePayPalStandalone(params: {
  amount: number;
  inputCurrency: CurrencyCode;
  outputCurrency: CurrencyCode;
  paymentType: 'international' | 'domestic';
  includeWithdrawal: boolean;
  fxMarkupPercent: number;
  rates?: RateSet;
}): StandaloneResult {
  const rates = sanitizeRates(params.rates);
  const grossUsd = convertCurrency(safePositive(params.amount), params.inputCurrency, 'USD', rates);
  const pct =
    params.paymentType === 'international'
      ? PLATFORM_FEES.paypal.receivePercent.value
      : PLATFORM_FEES.paypal.domesticReceivePercent.value;
  const fixedUsd = grossUsd > 0 ? PLATFORM_FEES.paypal.receiveFixedUsd.value : 0;

  const percentFeeUsd = grossUsd * (pct / 100);
  const receiveFeeTotal = Math.min(grossUsd, percentFeeUsd + fixedUsd);
  const afterReceiveUsd = Math.max(0, grossUsd - receiveFeeTotal);

  const withdrawFixedUsd =
    params.includeWithdrawal && grossUsd > 0
      ? Math.min(PLATFORM_FEES.paypal.withdrawToCardOrBankFixedUsd.value, afterReceiveUsd)
      : 0;
  const afterWithdrawUsd = Math.max(0, afterReceiveUsd - withdrawFixedUsd);

  const fxPct =
    params.outputCurrency !== 'USD' ? Math.min(Math.max(params.fxMarkupPercent, 0), 15) : 0;
  const fxFeeUsd = afterWithdrawUsd * (fxPct / 100);
  const netUsd = Math.max(0, afterWithdrawUsd - fxFeeUsd);
  const totalFeesUsd = Math.max(0, grossUsd - netUsd);

  const lines: StandaloneFeeLine[] = [
    {
      label: params.paymentType === 'international' ? 'International receiving fee' : 'Standard receiving fee',
      detail: `${pct}% + $${PLATFORM_FEES.paypal.receiveFixedUsd.value.toFixed(2)} per transaction`,
      amountUsd: round2(receiveFeeTotal),
      amountOutput: round2(convertCurrency(receiveFeeTotal, 'USD', params.outputCurrency, rates)),
      verified: PLATFORM_FEES.paypal.receivePercent.verified,
    },
  ];

  if (params.includeWithdrawal) {
    lines.push({
      label: 'Withdrawal to bank or card',
      detail: 'Fixed fee per payout transfer',
      amountUsd: round2(withdrawFixedUsd),
      amountOutput: round2(convertCurrency(withdrawFixedUsd, 'USD', params.outputCurrency, rates)),
      verified: PLATFORM_FEES.paypal.withdrawToCardOrBankFixedUsd.verified,
    });
  }

  if (fxPct > 0) {
    lines.push({
      label: 'Currency conversion spread',
      detail: `${fxPct}% markup above mid-market rate`,
      amountUsd: round2(fxFeeUsd),
      amountOutput: round2(convertCurrency(fxFeeUsd, 'USD', params.outputCurrency, rates)),
      verified: PLATFORM_FEES.paypal.currencyConversionPercent.verified,
    });
  }

  const keepPercent = grossUsd > 0 ? round2((netUsd / grossUsd) * 100) : 0;
  return {
    grossInput: round2(safePositive(params.amount)),
    inputCurrency: params.inputCurrency,
    outputCurrency: params.outputCurrency,
    netOutput: round2(convertCurrency(netUsd, 'USD', params.outputCurrency, rates)),
    netUsd: round2(netUsd),
    totalFeesOutput: round2(convertCurrency(totalFeesUsd, 'USD', params.outputCurrency, rates)),
    totalFeesUsd: round2(totalFeesUsd),
    keepPercent,
    feePercent: grossUsd > 0 ? round2(100 - keepPercent) : 0,
    lines,
  };
}

export function calculatePayoneerStandalone(params: {
  amount: number;
  inputCurrency: CurrencyCode;
  outputCurrency: CurrencyCode;
  sourceType: 'marketplace' | 'ach' | 'card';
  fxMarkupPercent: number;
  fixedWithdrawFeeUsd: number;
  rates?: RateSet;
}): StandaloneResult {
  const rates = sanitizeRates(params.rates);
  const grossUsd = convertCurrency(safePositive(params.amount), params.inputCurrency, 'USD', rates);

  let receivePct = 0;
  let receiveDetail = 'No Payoneer receiving fee on marketplace payouts';
  let receiveVerified = PLATFORM_FEES.payoneer.receiveFromMarketplacePercent.verified;

  if (params.sourceType === 'ach') {
    receivePct = PLATFORM_FEES.payoneer.receiveAchClientPercent.value;
    receiveDetail = `${receivePct}% ACH receiving account fee`;
    receiveVerified = PLATFORM_FEES.payoneer.receiveAchClientPercent.verified;
  } else if (params.sourceType === 'card') {
    receivePct = PLATFORM_FEES.payoneer.receiveFromDirectClientPercent.value;
    receiveDetail = `${receivePct}% direct client card payment fee`;
    receiveVerified = PLATFORM_FEES.payoneer.receiveFromDirectClientPercent.verified;
  }

  const receiveFeeUsd = grossUsd * (receivePct / 100);
  const afterReceiveUsd = Math.max(0, grossUsd - receiveFeeUsd);

  const flatUsd =
    grossUsd > 0 ? Math.min(safePositive(params.fixedWithdrawFeeUsd), afterReceiveUsd) : 0;
  const afterFlatUsd = Math.max(0, afterReceiveUsd - flatUsd);

  const fxPct =
    params.outputCurrency !== params.inputCurrency
      ? Math.min(Math.max(params.fxMarkupPercent, 0), 15)
      : 0;
  const fxFeeUsd = afterFlatUsd * (fxPct / 100);
  const netUsd = Math.max(0, afterFlatUsd - fxFeeUsd);
  const totalFeesUsd = Math.max(0, grossUsd - netUsd);

  const lines: StandaloneFeeLine[] = [
    {
      label: 'Receiving fee',
      detail: receiveDetail,
      amountUsd: round2(receiveFeeUsd),
      amountOutput: round2(convertCurrency(receiveFeeUsd, 'USD', params.outputCurrency, rates)),
      verified: receiveVerified,
    },
  ];

  if (flatUsd > 0) {
    lines.push({
      label: 'Fixed withdrawal fee',
      detail: 'Flat fee per bank transfer',
      amountUsd: round2(flatUsd),
      amountOutput: round2(convertCurrency(flatUsd, 'USD', params.outputCurrency, rates)),
      verified: PLATFORM_FEES.payoneer.withdrawSameCurrencyFixedUsd.verified,
    });
  }

  if (fxPct > 0) {
    lines.push({
      label: 'FX conversion markup',
      detail: `${fxPct}% gap from mid-market to bank payout`,
      amountUsd: round2(fxFeeUsd),
      amountOutput: round2(convertCurrency(fxFeeUsd, 'USD', params.outputCurrency, rates)),
      verified: PLATFORM_FEES.payoneer.withdrawFxMarkupPercent.verified,
    });
  }

  const keepPercent = grossUsd > 0 ? round2((netUsd / grossUsd) * 100) : 0;
  return {
    grossInput: round2(safePositive(params.amount)),
    inputCurrency: params.inputCurrency,
    outputCurrency: params.outputCurrency,
    netOutput: round2(convertCurrency(netUsd, 'USD', params.outputCurrency, rates)),
    netUsd: round2(netUsd),
    totalFeesOutput: round2(convertCurrency(totalFeesUsd, 'USD', params.outputCurrency, rates)),
    totalFeesUsd: round2(totalFeesUsd),
    keepPercent,
    feePercent: grossUsd > 0 ? round2(100 - keepPercent) : 0,
    lines,
  };
}

export interface SharedRouteState {
  amount: number;
  inputCurrency: CurrencyCode;
  outputCurrency: CurrencyCode;
  platformA: PlatformId;
  payoutA: PayoutId;
  platformB: PlatformId;
  payoutB: PayoutId;
  compare: boolean;
  usdToMad: number;
  eurToMad: number;
  inputPerUsd?: number;
  outputPerUsd?: number;
}

const VALID_CURRENCIES: CurrencyCode[] = [...CURRENCY_ORDER];
const VALID_PLATFORMS: PlatformId[] = ['upwork', 'fiverr', 'freelancer', 'deel', 'direct'];
const VALID_PAYOUTS: PayoutId[] = ['payoneer', 'paypal', 'wise', 'stripe', 'direct_bank'];

export function encodeRouteShareQuery(state: SharedRouteState): string {
  const params = new URLSearchParams();
  params.set('amt', String(round2(safePositive(state.amount, 1000))));
  params.set('in', state.inputCurrency);
  params.set('out', state.outputCurrency);
  params.set('pa', state.platformA);
  params.set('ra', state.payoutA);
  if (state.compare) {
    params.set('cmp', '1');
    params.set('pb', state.platformB);
    params.set('rb', state.payoutB);
  }
  params.set('rm', String(round2(state.usdToMad)));
  params.set('em', String(round2(state.eurToMad)));
  if (
    state.inputPerUsd &&
    state.inputPerUsd > 0 &&
    state.inputCurrency !== 'USD' &&
    state.inputCurrency !== 'MAD' &&
    state.inputCurrency !== 'EUR'
  ) {
    params.set('rin', String(Math.round(state.inputPerUsd * 10000) / 10000));
  }
  if (
    state.outputPerUsd &&
    state.outputPerUsd > 0 &&
    state.outputCurrency !== 'USD' &&
    state.outputCurrency !== 'MAD' &&
    state.outputCurrency !== 'EUR'
  ) {
    params.set('rout', String(Math.round(state.outputPerUsd * 10000) / 10000));
  }
  return params.toString();
}

export function decodeRouteShareQuery(search: string): Partial<SharedRouteState> {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const result: Partial<SharedRouteState> = {};

  const amt = Number(params.get('amt'));
  if (Number.isFinite(amt) && amt >= 0 && amt <= 100_000_000) {
    result.amount = amt;
  }

  const inCur = params.get('in') as CurrencyCode | null;
  if (inCur && VALID_CURRENCIES.includes(inCur)) result.inputCurrency = inCur;

  const outCur = params.get('out') as CurrencyCode | null;
  if (outCur && VALID_CURRENCIES.includes(outCur)) result.outputCurrency = outCur;

  const pa = params.get('pa') as PlatformId | null;
  if (pa && VALID_PLATFORMS.includes(pa)) result.platformA = pa;

  const ra = params.get('ra') as PayoutId | null;
  if (ra && VALID_PAYOUTS.includes(ra)) result.payoutA = ra;

  const pb = params.get('pb') as PlatformId | null;
  if (pb && VALID_PLATFORMS.includes(pb)) result.platformB = pb;

  const rb = params.get('rb') as PayoutId | null;
  if (rb && VALID_PAYOUTS.includes(rb)) result.payoutB = rb;

  if (params.get('cmp') === '1') result.compare = true;
  if (params.get('cmp') === '0') result.compare = false;

  const rm = Number(params.get('rm'));
  if (Number.isFinite(rm) && rm > 0 && rm < 10000) result.usdToMad = rm;

  const em = Number(params.get('em'));
  if (Number.isFinite(em) && em > 0 && em < 10000) result.eurToMad = em;

  const rin = Number(params.get('rin'));
  if (Number.isFinite(rin) && rin > 0 && rin < 10000) result.inputPerUsd = rin;

  const rout = Number(params.get('rout'));
  if (Number.isFinite(rout) && rout > 0 && rout < 10000) result.outputPerUsd = rout;

  return result;
}
