/**
 * NetNomad — Single Source of Truth for Fees, Sources, Check Dates & Contact Info.
 *
 * IMPORTANT:
 * Do NOT set `verified: true` on any entry until you have personally checked
 * the linked official fee page and confirmed the exact number applies to your
 * account type and country (Morocco).
 *
 * Any fee or rate with `verified: false` automatically displays a visible
 * "Sample value, not verified" warning wherever it is used.
 */

export type CurrencyCode =
  | 'MAD'
  | 'USD'
  | 'EUR'
  | 'GBP'
  | 'CAD'
  | 'AUD'
  | 'CHF'
  | 'AED'
  | 'SAR'
  | 'JPY';
export type PlatformId = 'upwork' | 'fiverr' | 'freelancer' | 'deel' | 'direct';
export type PayoutId = 'payoneer' | 'paypal' | 'wise' | 'stripe' | 'direct_bank';
export type LocaleCode = 'en' | 'fr' | 'ar';

export interface CurrencyMeta {
  code: CurrencyCode;
  name: string;
  symbol: string;
  symbolPosition: 'prefix' | 'suffix';
  decimals: number;
  /** Sample units of this currency per 1 USD (editable by the user in the UI). */
  defaultPerUsd: number;
  verified: boolean;
}

export const CURRENCY_ORDER: CurrencyCode[] = [
  'MAD',
  'USD',
  'EUR',
  'GBP',
  'CAD',
  'AUD',
  'CHF',
  'AED',
  'SAR',
  'JPY',
];

export const CURRENCY_META: Record<CurrencyCode, CurrencyMeta> = {
  MAD: {
    code: 'MAD',
    name: 'Moroccan Dirham',
    symbol: 'MAD',
    symbolPosition: 'suffix',
    decimals: 2,
    defaultPerUsd: 9.95,
    verified: false,
  },
  USD: {
    code: 'USD',
    name: 'US Dollar',
    symbol: '$',
    symbolPosition: 'prefix',
    decimals: 2,
    defaultPerUsd: 1,
    verified: true,
  },
  EUR: {
    code: 'EUR',
    name: 'Euro',
    symbol: '€',
    symbolPosition: 'prefix',
    decimals: 2,
    defaultPerUsd: 1 / 1.08,
    verified: false,
  },
  GBP: {
    code: 'GBP',
    name: 'British Pound',
    symbol: '£',
    symbolPosition: 'prefix',
    decimals: 2,
    defaultPerUsd: 0.79,
    verified: false,
  },
  CAD: {
    code: 'CAD',
    name: 'Canadian Dollar',
    symbol: 'CA$',
    symbolPosition: 'prefix',
    decimals: 2,
    defaultPerUsd: 1.39,
    verified: false,
  },
  AUD: {
    code: 'AUD',
    name: 'Australian Dollar',
    symbol: 'A$',
    symbolPosition: 'prefix',
    decimals: 2,
    defaultPerUsd: 1.53,
    verified: false,
  },
  CHF: {
    code: 'CHF',
    name: 'Swiss Franc',
    symbol: 'CHF',
    symbolPosition: 'suffix',
    decimals: 2,
    defaultPerUsd: 0.88,
    verified: false,
  },
  AED: {
    code: 'AED',
    name: 'UAE Dirham',
    symbol: 'AED',
    symbolPosition: 'suffix',
    decimals: 2,
    defaultPerUsd: 3.67,
    verified: false,
  },
  SAR: {
    code: 'SAR',
    name: 'Saudi Riyal',
    symbol: 'SAR',
    symbolPosition: 'suffix',
    decimals: 2,
    defaultPerUsd: 3.75,
    verified: false,
  },
  JPY: {
    code: 'JPY',
    name: 'Japanese Yen',
    symbol: '¥',
    symbolPosition: 'prefix',
    decimals: 0,
    defaultPerUsd: 153,
    verified: false,
  },
};

export interface FeeValue<T = number> {
  /** Numeric fee or rate value. */
  value: T;
  /** Flip to `true` only after verifying against `sourceUrl`. */
  verified: boolean;
  /** ISO date string (YYYY-MM-DD) when this entry was last checked. */
  lastChecked: string;
  /** Official public pricing or help page URL. */
  sourceUrl: string;
  /** Plain-language label for the source link. */
  sourceLabel: string;
  /** Short plain-language explanation of what this fee covers. */
  note: string;
}

export const SITE_CONFIG = {
  name: 'NetNomad',
  tagline: 'See what really lands in your account',
  description:
    'Free fee and payout calculators for freelancers paid across borders, especially in Morocco. Trace Upwork, Fiverr, Freelancer.com, Deel, Stripe, Wise, PayPal, and Payoneer fees line by line.',
  contactEmail: 'yahyabenatia00@gmail.com',
  siteUrl: (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.APP_URL ||
    'https://netnomad.app'
  ).replace(/\/$/, ''),
  defaultLocale: 'en' as LocaleCode,
  supportedLocales: [
    { code: 'en' as LocaleCode, label: 'English', dir: 'ltr' as const, active: true },
    { code: 'fr' as LocaleCode, label: 'Français', dir: 'ltr' as const, active: false },
    { code: 'ar' as LocaleCode, label: 'العربية', dir: 'rtl' as const, active: false },
  ],
  defaultInputAmount: 1000,
  defaultInputCurrency: 'USD' as CurrencyCode,
  defaultOutputCurrency: 'MAD' as CurrencyCode,
  ads: {
    enabled: true,
    /** Placeholder publisher ID — replace with your Google AdSense ID when approved. */
    adClient: 'ca-pub-0000000000000000',
    showPlaceholderNotice: true,
  },
} as const;

export const EXCHANGE_RATES: Record<'USD_TO_MAD' | 'EUR_TO_MAD' | 'EUR_TO_USD', FeeValue> = {
  USD_TO_MAD: {
    value: 9.95,
    verified: false,
    lastChecked: '2026-12-23',
    sourceUrl: 'https://www.bkam.ma/en/Markets/Key-indicators/Foreign-exchange-market',
    sourceLabel: 'Bank Al-Maghrib FX rates',
    note: 'Sample mid-market reference rate. Edit it anytime to match your bank or payout app.',
  },
  EUR_TO_MAD: {
    value: 10.75,
    verified: false,
    lastChecked: '2026-12-23',
    sourceUrl: 'https://www.bkam.ma/en/Markets/Key-indicators/Foreign-exchange-market',
    sourceLabel: 'Bank Al-Maghrib FX rates',
    note: 'Sample mid-market reference rate. Edit it anytime to match your bank or payout app.',
  },
  EUR_TO_USD: {
    value: 1.08,
    verified: false,
    lastChecked: '2026-12-23',
    sourceUrl: 'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html',
    sourceLabel: 'ECB euro reference rates',
    note: 'Sample EUR to USD conversion rate used when switching between euros and dollars.',
  },
};

export const FEE_SOURCES = {
  upwork: {
    name: 'Upwork',
    officialUrl: 'https://support.upwork.com/hc/en-us/articles/211062538-Freelancer-Service-Fees',
    officialLabel: 'Upwork Freelancer Service Fees',
    withdrawalUrl: 'https://support.upwork.com/hc/en-us/articles/211060918-Get-Paid-Overview',
    withdrawalLabel: 'Upwork Get Paid Overview',
    lastChecked: '2026-12-23',
    verified: false,
  },
  fiverr: {
    name: 'Fiverr',
    officialUrl: 'https://help.fiverr.com/hc/en-us/articles/360010560118-Fiverr-s-Terms-of-Service',
    officialLabel: 'Fiverr Terms & Seller Fees',
    withdrawalUrl: 'https://help.fiverr.com/hc/en-us/articles/360010530278-Withdrawing-your-earnings',
    withdrawalLabel: 'Fiverr Withdrawal Guide',
    lastChecked: '2026-12-23',
    verified: false,
  },
  freelancer: {
    name: 'Freelancer.com',
    officialUrl: 'https://www.freelancer.com/feesandcharges',
    officialLabel: 'Freelancer.com Fees and Charges',
    withdrawalUrl: 'https://www.freelancer.com/support/payments/withdrawal-fees',
    withdrawalLabel: 'Freelancer.com Withdrawal Fees',
    lastChecked: '2026-12-23',
    verified: false,
  },
  deel: {
    name: 'Deel',
    officialUrl: 'https://www.deel.com/pricing/',
    officialLabel: 'Deel Official Pricing & Contractor Fees',
    withdrawalUrl: 'https://help.letsdeel.com/hc/en-gb/articles/4407737846929-What-are-the-withdrawal-fees',
    withdrawalLabel: 'Deel Contractor Withdrawal Fees',
    lastChecked: '2026-12-23',
    verified: false,
  },
  stripe: {
    name: 'Stripe',
    officialUrl: 'https://stripe.com/pricing',
    officialLabel: 'Stripe Official Pricing',
    withdrawalUrl: 'https://stripe.com/pricing#currency-conversion',
    withdrawalLabel: 'Stripe International & FX Pricing',
    lastChecked: '2026-12-23',
    verified: false,
  },
  wise: {
    name: 'Wise',
    officialUrl: 'https://wise.com/pricing/',
    officialLabel: 'Wise Official Pricing',
    withdrawalUrl: 'https://wise.com/pricing/receive',
    withdrawalLabel: 'Wise Receiving & Transfer Fees',
    lastChecked: '2026-12-23',
    verified: false,
  },
  paypal: {
    name: 'PayPal',
    officialUrl: 'https://www.paypal.com/ma/webapps/mpp/merchant-fees',
    officialLabel: 'PayPal Morocco Consumer & Merchant Fees',
    withdrawalUrl: 'https://www.paypal.com/ma/webapps/mpp/paypal-fees',
    withdrawalLabel: 'PayPal Morocco Fee Schedule',
    lastChecked: '2026-12-23',
    verified: false,
  },
  payoneer: {
    name: 'Payoneer',
    officialUrl: 'https://www.payoneer.com/about/fees/',
    officialLabel: 'Payoneer Official Pricing & Fees',
    withdrawalUrl: 'https://payoneer.custhelp.com/app/answers/detail/a_id/19184',
    withdrawalLabel: 'Payoneer Bank Withdrawal Help',
    lastChecked: '2026-12-23',
    verified: false,
  },
  direct: {
    name: 'Direct client',
    officialUrl: 'https://www.bkam.ma/',
    officialLabel: 'Bank Al-Maghrib general portal',
    withdrawalUrl: 'https://www.bkam.ma/',
    withdrawalLabel: 'Your receiving bank tariff sheet',
    lastChecked: '2026-12-23',
    verified: false,
  },
} as const;

export const PLATFORM_FEES = {
  upwork: {
    serviceFeePercent: {
      value: 10,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.upwork.officialUrl,
      sourceLabel: FEE_SOURCES.upwork.officialLabel,
      note: 'Sample flat freelancer service fee. Actual Upwork fees can vary by contract or program.',
    } satisfies FeeValue,
    withdrawToPayoneerFixedUsd: {
      value: 2,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.upwork.withdrawalUrl,
      sourceLabel: FEE_SOURCES.upwork.withdrawalLabel,
      note: 'Sample flat payout fee when transferring USD from Upwork to Payoneer.',
    } satisfies FeeValue,
    withdrawToPayPalFixedUsd: {
      value: 2,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.upwork.withdrawalUrl,
      sourceLabel: FEE_SOURCES.upwork.withdrawalLabel,
      note: 'Sample flat payout fee when transferring USD from Upwork to PayPal.',
    } satisfies FeeValue,
    withdrawToWiseFixedUsd: {
      value: 0,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.upwork.withdrawalUrl,
      sourceLabel: FEE_SOURCES.upwork.withdrawalLabel,
      note: 'Sample transfer fee when withdrawing USD to a Wise USD account via US ACH (check your account).',
    } satisfies FeeValue,
    withdrawToLocalBankFixedUsd: {
      value: 0.99,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.upwork.withdrawalUrl,
      sourceLabel: FEE_SOURCES.upwork.withdrawalLabel,
      note: 'Sample Direct to Local Bank payout fee in USD (before bank FX markup).',
    } satisfies FeeValue,
    localBankFxMarkupPercent: {
      value: 2.5,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.upwork.withdrawalUrl,
      sourceLabel: FEE_SOURCES.upwork.withdrawalLabel,
      note: 'Sample exchange-rate gap applied when converting USD to MAD on Direct to Local Bank.',
    } satisfies FeeValue,
    wireTransferFixedUsd: {
      value: 50,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.upwork.withdrawalUrl,
      sourceLabel: FEE_SOURCES.upwork.withdrawalLabel,
      note: 'Sample USD SWIFT wire transfer fee (before intermediary bank charges).',
    } satisfies FeeValue,
  },
  fiverr: {
    commissionPercent: {
      value: 20,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.fiverr.officialUrl,
      sourceLabel: FEE_SOURCES.fiverr.officialLabel,
      note: 'Sample standard Fiverr seller commission on each completed order and tip.',
    } satisfies FeeValue,
    withdrawToPayoneerFixedUsd: {
      value: 3,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.fiverr.withdrawalUrl,
      sourceLabel: FEE_SOURCES.fiverr.withdrawalLabel,
      note: 'Sample flat transfer fee to send Fiverr balance to Payoneer (standard bank transfer).',
    } satisfies FeeValue,
    withdrawToPayPalFixedUsd: {
      value: 0,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.fiverr.withdrawalUrl,
      sourceLabel: FEE_SOURCES.fiverr.withdrawalLabel,
      note: 'Sample transfer fee from Fiverr to PayPal (PayPal itself may charge conversion or withdrawal fees).',
    } satisfies FeeValue,
    withdrawDirectBankFixedUsd: {
      value: 3,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.fiverr.withdrawalUrl,
      sourceLabel: FEE_SOURCES.fiverr.withdrawalLabel,
      note: 'Sample Fiverr bank transfer payout fee before local conversion markup.',
    } satisfies FeeValue,
  },
  freelancer: {
    projectFeePercent: {
      value: 10,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.freelancer.officialUrl,
      sourceLabel: FEE_SOURCES.freelancer.officialLabel,
      note: 'Sample Freelancer.com fixed/hourly project commission (or $5 minimum on small projects).',
    } satisfies FeeValue,
    projectMinFeeUsd: {
      value: 5,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.freelancer.officialUrl,
      sourceLabel: FEE_SOURCES.freelancer.officialLabel,
      note: 'Sample minimum fixed-price project fee in USD.',
    } satisfies FeeValue,
    withdrawExpressFixedUsd: {
      value: 0,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.freelancer.withdrawalUrl,
      sourceLabel: FEE_SOURCES.freelancer.withdrawalLabel,
      note: 'Sample withdrawal fee for express bank or local payout (check tariff by country).',
    } satisfies FeeValue,
    withdrawPayoneerFixedUsd: {
      value: 3,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.freelancer.withdrawalUrl,
      sourceLabel: FEE_SOURCES.freelancer.withdrawalLabel,
      note: 'Sample fee to withdraw from Freelancer.com to Payoneer.',
    } satisfies FeeValue,
    withdrawPayPalFixedUsd: {
      value: 0,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.freelancer.withdrawalUrl,
      sourceLabel: FEE_SOURCES.freelancer.withdrawalLabel,
      note: 'Sample platform fee to withdraw to PayPal (PayPal conversion/receive fees still apply).',
    } satisfies FeeValue,
    withdrawWireFixedUsd: {
      value: 25,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.freelancer.withdrawalUrl,
      sourceLabel: FEE_SOURCES.freelancer.withdrawalLabel,
      note: 'Sample SWIFT bank wire withdrawal fee on Freelancer.com.',
    } satisfies FeeValue,
  },
  deel: {
    platformFeeFixedUsd: {
      value: 0,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.deel.officialUrl,
      sourceLabel: FEE_SOURCES.deel.officialLabel,
      note: 'Sample contractor platform fee (usually paid by the client company rather than the freelancer).',
    } satisfies FeeValue,
    withdrawLocalBankFixedUsd: {
      value: 0,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.deel.withdrawalUrl,
      sourceLabel: FEE_SOURCES.deel.withdrawalLabel,
      note: 'Sample Deel local bank withdrawal fixed fee (check country tariff sheet).',
    } satisfies FeeValue,
    withdrawFxMarkupPercent: {
      value: 1.5,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.deel.withdrawalUrl,
      sourceLabel: FEE_SOURCES.deel.withdrawalLabel,
      note: 'Sample FX spread when converting USD contractor balance into local currency via Deel.',
    } satisfies FeeValue,
    withdrawPayoneerFixedUsd: {
      value: 1,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.deel.withdrawalUrl,
      sourceLabel: FEE_SOURCES.deel.withdrawalLabel,
      note: 'Sample fee to withdraw from Deel to Payoneer.',
    } satisfies FeeValue,
    withdrawPayPalPercent: {
      value: 2.5,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.deel.withdrawalUrl,
      sourceLabel: FEE_SOURCES.deel.withdrawalLabel,
      note: 'Sample percentage fee when withdrawing from Deel to PayPal.',
    } satisfies FeeValue,
    withdrawWiseFixedUsd: {
      value: 0,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.deel.withdrawalUrl,
      sourceLabel: FEE_SOURCES.deel.withdrawalLabel,
      note: 'Sample fee to withdraw from Deel to a Wise account before Wise conversion.',
    } satisfies FeeValue,
    withdrawSwiftFixedUsd: {
      value: 10,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.deel.withdrawalUrl,
      sourceLabel: FEE_SOURCES.deel.withdrawalLabel,
      note: 'Sample SWIFT wire withdrawal fee from Deel (before intermediary bank charges).',
    } satisfies FeeValue,
  },
  stripe: {
    domesticCardPercent: {
      value: 2.9,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.stripe.officialUrl,
      sourceLabel: FEE_SOURCES.stripe.officialLabel,
      note: 'Sample standard US Stripe card processing percentage (varies by country/entity).',
    } satisfies FeeValue,
    fixedFeeUsd: {
      value: 0.3,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.stripe.officialUrl,
      sourceLabel: FEE_SOURCES.stripe.officialLabel,
      note: 'Sample fixed fee per successful card charge.',
    } satisfies FeeValue,
    internationalCardExtraPercent: {
      value: 1.5,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.stripe.withdrawalUrl,
      sourceLabel: FEE_SOURCES.stripe.withdrawalLabel,
      note: 'Sample extra surcharge for international cards paid from outside the account country.',
    } satisfies FeeValue,
    currencyConversionPercent: {
      value: 1.0,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.stripe.withdrawalUrl,
      sourceLabel: FEE_SOURCES.stripe.withdrawalLabel,
      note: 'Sample Stripe currency conversion fee when settling into a different payout currency.',
    } satisfies FeeValue,
    billingInvoicePercent: {
      value: 0.4,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.stripe.officialUrl,
      sourceLabel: FEE_SOURCES.stripe.officialLabel,
      note: 'Sample optional Stripe Invoicing fee percentage (toggleable).',
    } satisfies FeeValue,
  },
  wise: {
    receiveWireFixedUsd: {
      value: 6.11,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.wise.withdrawalUrl,
      sourceLabel: FEE_SOURCES.wise.withdrawalLabel,
      note: 'Sample fee to receive an incoming USD wire transfer into Wise (ACH is often free).',
    } satisfies FeeValue,
    receiveAchFixedUsd: {
      value: 0,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.wise.withdrawalUrl,
      sourceLabel: FEE_SOURCES.wise.withdrawalLabel,
      note: 'Sample fee to receive a local USD ACH bank transfer into Wise.',
    } satisfies FeeValue,
    conversionPercent: {
      value: 0.65,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.wise.officialUrl,
      sourceLabel: FEE_SOURCES.wise.officialLabel,
      note: 'Sample low transparent conversion fee applied at the mid-market exchange rate.',
    } satisfies FeeValue,
    sendFixedUsd: {
      value: 1.5,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.wise.officialUrl,
      sourceLabel: FEE_SOURCES.wise.officialLabel,
      note: 'Sample fixed payout/transfer fee when sending funds out to a local bank account.',
    } satisfies FeeValue,
  },
  paypal: {
    receivePercent: {
      value: 4.4,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.paypal.officialUrl,
      sourceLabel: FEE_SOURCES.paypal.officialLabel,
      note: 'Sample international commercial receiving fee percentage.',
    } satisfies FeeValue,
    receiveFixedUsd: {
      value: 0.3,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.paypal.officialUrl,
      sourceLabel: FEE_SOURCES.paypal.officialLabel,
      note: 'Sample fixed fee per incoming USD payment.',
    } satisfies FeeValue,
    domesticReceivePercent: {
      value: 3.4,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.paypal.officialUrl,
      sourceLabel: FEE_SOURCES.paypal.officialLabel,
      note: 'Sample standard receiving fee percentage for same-region commercial payments.',
    } satisfies FeeValue,
    currencyConversionPercent: {
      value: 3.5,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.paypal.withdrawalUrl,
      sourceLabel: FEE_SOURCES.paypal.withdrawalLabel,
      note: 'Sample markup added above the base exchange rate when PayPal converts currency.',
    } satisfies FeeValue,
    withdrawToCardOrBankFixedUsd: {
      value: 5,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.paypal.withdrawalUrl,
      sourceLabel: FEE_SOURCES.paypal.withdrawalLabel,
      note: 'Sample fixed fee per withdrawal to a local Moroccan bank account or linked card.',
    } satisfies FeeValue,
  },
  payoneer: {
    receiveFromMarketplacePercent: {
      value: 0,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.payoneer.officialUrl,
      sourceLabel: FEE_SOURCES.payoneer.officialLabel,
      note: 'Sample receiving fee for marketplace payouts (Upwork/Fiverr often charge their own transfer fee instead).',
    } satisfies FeeValue,
    receiveFromDirectClientPercent: {
      value: 3,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.payoneer.officialUrl,
      sourceLabel: FEE_SOURCES.payoneer.officialLabel,
      note: 'Sample fee when a direct client pays by card (ACH bank debit is typically lower).',
    } satisfies FeeValue,
    receiveAchClientPercent: {
      value: 1,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.payoneer.officialUrl,
      sourceLabel: FEE_SOURCES.payoneer.officialLabel,
      note: 'Sample fee for receiving USD via Payoneer receiving account (ACH bank transfer).',
    } satisfies FeeValue,
    withdrawFxMarkupPercent: {
      value: 2.0,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.payoneer.withdrawalUrl,
      sourceLabel: FEE_SOURCES.payoneer.withdrawalLabel,
      note: 'Sample exchange-rate markup when withdrawing USD/EUR to a MAD bank account (often up to 2–3%).',
    } satisfies FeeValue,
    withdrawSameCurrencyFixedUsd: {
      value: 1.5,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.payoneer.withdrawalUrl,
      sourceLabel: FEE_SOURCES.payoneer.withdrawalLabel,
      note: 'Sample fixed withdrawal fee when keeping the same currency (USD → USD account).',
    } satisfies FeeValue,
    withdrawMinFixedUsd: {
      value: 0,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.payoneer.withdrawalUrl,
      sourceLabel: FEE_SOURCES.payoneer.withdrawalLabel,
      note: 'Sample flat fee added on top of currency conversion to local bank (enter your tariff if applicable).',
    } satisfies FeeValue,
  },
  direct: {
    bankWireReceiveFixedUsd: {
      value: 15,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.direct.officialUrl,
      sourceLabel: FEE_SOURCES.direct.officialLabel,
      note: 'Sample Moroccan bank incoming SWIFT handling fee.',
    } satisfies FeeValue,
    bankFxMarkupPercent: {
      value: 1.5,
      verified: false,
      lastChecked: '2026-12-23',
      sourceUrl: FEE_SOURCES.direct.officialUrl,
      sourceLabel: FEE_SOURCES.direct.officialLabel,
      note: 'Sample currency spread applied by a local bank when converting foreign currency to MAD.',
    } satisfies FeeValue,
  },
} as const;

export function hasAnyUnverifiedFees(): boolean {
  const rateEntries = Object.values(EXCHANGE_RATES);
  const feeGroups = Object.values(PLATFORM_FEES).flatMap((group) => Object.values(group));
  return [...rateEntries, ...feeGroups].some((entry) => !entry.verified);
}

export function getLatestCheckDate(dates: string[]): string {
  return [...dates].sort().reverse()[0] || '2026-12-23';
}
