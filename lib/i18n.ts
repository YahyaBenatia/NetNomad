import type { LocaleCode } from '../config/fees';

export const LOCALE_DIRECTION: Record<LocaleCode, 'ltr' | 'rtl'> = {
  en: 'ltr',
  fr: 'ltr',
  ar: 'rtl',
};

/**
 * UI copy dictionary ready for future French (`fr`) and Arabic (`ar`, RTL) translations.
 * Add translations in parallel keys and flip `active: true` in `config/fees.ts`.
 */
export const UI_COPY = {
  en: {
    brand: 'NetNomad',
    tagline: 'See what really lands in your account',
    nav: {
      route: 'Money Route',
      upwork: 'Upwork',
      fiverr: 'Fiverr',
      paypal: 'PayPal',
      payoneer: 'Payoneer',
      quote: 'What to charge',
    },
    badges: {
      unverifiedShort: 'Sample value, not verified',
      unverifiedDetail:
        'These numbers use sample fee values until you verify them against each official fee page and flip verified to true in config/fees.ts.',
    },
    actions: {
      copy: 'Copy breakdown',
      copied: 'Copied',
      share: 'Share link',
      linkCopied: 'Link copied',
      compareToggle: 'Compare two routes',
      hideCompare: 'Single route view',
      resetRates: 'Reset rate',
    },
    footer: {
      disclaimer:
        'NetNomad is an independent calculator tool and is not affiliated with Upwork, Fiverr, PayPal, or Payoneer.',
    },
  },
} as const;

export function getDirection(locale: LocaleCode = 'en'): 'ltr' | 'rtl' {
  return LOCALE_DIRECTION[locale];
}
