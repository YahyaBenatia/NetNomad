import type { FaqItem } from '../lib/seo';

export interface CalculatorGuideContent {
  howItWorksTitle: string;
  howItWorksParagraphs: string[];
  workedExampleTitle: string;
  workedExampleIntro: string;
  workedExampleRows: Array<{ label: string; value: string; kind?: 'fee' | 'net' | 'gross' }>;
  workedExampleNote: string;
  faqs: FaqItem[];
}

export const HOME_FAQS: FaqItem[] = [
  {
    question: 'What is The Money Route?',
    answer:
      'The Money Route traces a freelancer payment from the moment a client pays until the final dirhams, dollars, or euros arrive in your bank account. Each stop peels off its own fee so you can spot hidden exchange-rate losses before choosing a payout method.',
  },
  {
    question: 'Are the fees shown on NetNomad official live fees?',
    answer:
      'Not until verified. Every fee and exchange rate carries a clear "Sample value, not verified" warning until the site owner checks the linked official pricing page and confirms the value in config/fees.ts. You can edit the exchange rate and adjust key percentages right on the page.',
  },
  {
    question: 'Why do I sometimes lose more on currency conversion than on flat fees?',
    answer:
      'A $2 or $3 withdrawal fee looks obvious, while a 2% to 3.5% exchange-rate gap is baked quietly into the conversion rate. On a $1,000 payout, a 2% spread costs $20 — ten times more than a $2 transfer fee.',
  },
  {
    question: 'How does NetNomad handle Moroccan dirhams (MAD)?',
    answer:
      'You can display final amounts in MAD, USD, or EUR and edit the USD-to-MAD or EUR-to-MAD rate directly to match what your bank or payout app actually shows before you confirm a withdrawal.',
  },
  {
    question: 'Can I save or send a calculation to a client or friend?',
    answer:
      'Yes. Click "Share link" inside The Money Route to copy a link with your exact amount, currencies, chosen routes, and custom exchange rate saved right in the URL. Nothing is sent to any server or database.',
  },
];

export const UPWORK_GUIDE: CalculatorGuideContent = {
  howItWorksTitle: 'How Upwork fees add up before reaching your bank',
  howItWorksParagraphs: [
    'When a client pays a milestone or hourly invoice on Upwork, Upwork takes its freelancer service fee first before the balance appears in your available funds.',
    'Moving money out adds a second step: a flat withdrawal fee (for Payoneer, PayPal, Direct to Local Bank, or SWIFT wire), followed by a currency conversion spread whenever dollars are converted into Moroccan dirhams (MAD) or euros (EUR).',
    'Because percentage fees shrink with your balance and flat fees hurt smaller withdrawals more, batching smaller payouts into larger transfers often keeps more money in your pocket.',
  ],
  workedExampleTitle: 'Worked example: $1,000 client payment to Morocco',
  workedExampleIntro:
    'Using the sample values in our config file (10% Upwork fee, $2 Payoneer transfer, 2% FX markup, 9.95 MAD per USD):',
  workedExampleRows: [
    { label: 'Client pays invoice', value: '$1,000.00', kind: 'gross' },
    { label: 'Upwork service fee (sample 10%)', value: '−$100.00', kind: 'fee' },
    { label: 'Withdrawal to Payoneer (sample $2.00)', value: '−$2.00', kind: 'fee' },
    { label: 'Payoneer FX markup to MAD (sample 2%)', value: '−$17.96', kind: 'fee' },
    { label: 'Estimated amount landing in bank', value: '8,756.40 MAD ($880.04)', kind: 'net' },
  ],
  workedExampleNote:
    'Reminder: all percentages and rates in this example are sample values until checked against Upwork and Payoneer official pages.',
  faqs: [
    {
      question: 'Does Upwork charge the same service fee on every contract?',
      answer:
        'Not always. Depending on the contract type, program, and Upwork policy updates, your effective service fee can differ. Use the editable fee slider on this calculator to match the exact percentage shown on your contract.',
    },
    {
      question: 'Is Direct to Local Bank cheaper than Upwork to Payoneer?',
      answer:
        'It depends on the exchange-rate spread. Direct to Local Bank may have a smaller flat fee, while the final payout depends heavily on the USD-to-MAD rate applied at withdrawal. Compare both side by side in The Money Route.',
    },
    {
      question: 'Why does a $500 wire transfer rarely make sense?',
      answer:
        'International SWIFT wires usually charge a large flat fee (plus possible intermediary bank charges in Morocco). That flat fee takes a big bite out of smaller payouts, so wires are usually only considered for much larger transfers.',
    },
    {
      question: 'Can I withdraw USD directly to a Moroccan bank?',
      answer:
        'Most standard Moroccan bank accounts are in MAD and convert incoming foreign currency automatically. If you hold a specialized foreign-currency account (compte en devises), check your bank tariff sheet for exact incoming transfer rules.',
    },
    {
      question: 'When should I adjust the exchange rate field?',
      answer:
        'Edit the rate right before withdrawing. Type the live rate your payout provider offers you, then compare the resulting MAD figure with your other withdrawal option.',
    },
  ],
};

export const FIVERR_GUIDE: CalculatorGuideContent = {
  howItWorksTitle: 'How Fiverr seller earnings shrink at each step',
  howItWorksParagraphs: [
    'On Fiverr, a flat commission is deducted from every completed order (and tips) before funds clear into your Fiverr balance.',
    'Once the clearing period ends, withdrawing to Payoneer, PayPal, or a bank account triggers a transfer fee — and converting USD to MAD introduces an exchange-rate markup inside the receiving wallet or bank.',
    'Knowing the full gap helps you price your gigs honestly so your real take-home pay covers your time.',
  ],
  workedExampleTitle: 'Worked example: $500 Fiverr order withdrawn via Payoneer',
  workedExampleIntro:
    'Using the sample config values (20% Fiverr commission, $3 Payoneer transfer, 2% FX markup, 9.95 MAD per USD):',
  workedExampleRows: [
    { label: 'Order total paid by buyer', value: '$500.00', kind: 'gross' },
    { label: 'Fiverr commission (sample 20%)', value: '−$100.00', kind: 'fee' },
    { label: 'Transfer to Payoneer (sample $3.00)', value: '−$3.00', kind: 'fee' },
    { label: 'Payoneer FX markup to MAD (sample 2%)', value: '−$7.94', kind: 'fee' },
    { label: 'Estimated amount landing in bank', value: '3,871.15 MAD ($389.06)', kind: 'net' },
  ],
  workedExampleNote:
    'Always verify Fiverr’s current withdrawal fees in your own account screen before transferring.',
  faqs: [
    {
      question: 'How do I price a Fiverr gig so I keep my target amount?',
      answer:
        'Use the "What should I charge?" calculator. Enter the exact MAD, USD, or EUR you want in your bank account, choose Fiverr and your payout method, and it works backward to show the gig price to quote.',
    },
    {
      question: 'Does Fiverr take its commission on extras and tips too?',
      answer:
        'Fiverr generally applies its standard seller commission to order totals, extras, and tips alike. Enter the full order total here to see the complete net payout.',
    },
    {
      question: 'Is Payoneer or PayPal better for Fiverr withdrawals in Morocco?',
      answer:
        'Payoneer often charges a small flat transfer fee plus a conversion spread, while PayPal may show $0 leaving Fiverr yet charge higher conversion spreads and withdrawal fees afterward. Compare both totals side by side in The Money Route.',
    },
    {
      question: 'Why does the flat $3 withdrawal fee hurt small orders more?',
      answer:
        'On a $30 withdrawal, a $3 flat fee removes 10% before conversion even starts. On a $600 withdrawal, the same $3 fee is only 0.5%. Waiting to batch withdrawals cuts that percentage dramatically.',
    },
    {
      question: 'Can I enter a custom USD/MAD exchange rate?',
      answer:
        'Yes. Change the exchange rate box at the top of the calculator and every fee line and final payout updates immediately.',
    },
  ],
};

export const PAYPAL_GUIDE: CalculatorGuideContent = {
  howItWorksTitle: 'How PayPal receiving and withdrawal fees work',
  howItWorksParagraphs: [
    'When a direct international client pays you through PayPal, two separate charges usually appear right away: a percentage fee plus a small fixed fee per transaction.',
    'If you then convert USD or EUR into MAD inside PayPal and withdraw to a Moroccan bank account or linked card, PayPal applies both its currency conversion spread and a per-withdrawal fee.',
    'That makes PayPal convenient for small urgent invoices, yet expensive on larger cross-border transfers unless you account for every line in your quote.',
  ],
  workedExampleTitle: 'Worked example: $500 international client payment',
  workedExampleIntro:
    'Using the sample config values (4.4% + $0.30 receive fee, $5 withdrawal, 3.5% FX markup, 9.95 MAD per USD):',
  workedExampleRows: [
    { label: 'Client sends on PayPal', value: '$500.00', kind: 'gross' },
    { label: 'International receive fee (sample 4.4% + $0.30)', value: '−$22.30', kind: 'fee' },
    { label: 'Withdrawal to bank/card (sample $5.00)', value: '−$5.00', kind: 'fee' },
    { label: 'Currency conversion spread (sample 3.5%)', value: '−$16.54', kind: 'fee' },
    { label: 'Estimated amount landing in bank', value: '4,538.79 MAD ($456.16)', kind: 'net' },
  ],
  workedExampleNote:
    'PayPal fee tables vary by country, account type, and card type. Check your Morocco PayPal fee page before billing.',
  faqs: [
    {
      question: 'Why is the currency conversion fee the biggest surprise on PayPal?',
      answer:
        'It rarely shows up as a separate invoice line. Instead, PayPal offers a lower exchange rate than the mid-market rate, which quietly reduces the MAD you receive by a few percent.',
    },
    {
      question: 'Should I ask clients to add the PayPal fee to the invoice?',
      answer:
        'Many freelancers build the expected cost into their quoted price rather than adding a separate "fee" line. Use our "What should I charge?" page to find one clean invoice number.',
    },
    {
      question: 'What if I keep the balance in USD without withdrawing yet?',
      answer:
        'Toggle off "Include withdrawal to bank/card" and switch the output currency to USD to see exactly what lands inside your PayPal wallet right after the client pays.',
    },
    {
      question: 'Why is there a fixed fee on every transaction?',
      answer:
        'Payment processors charge a small fixed amount per transfer regardless of size, which is why receiving one $1,000 payment costs less than receiving ten $100 payments.',
    },
    {
      question: 'Are these PayPal Morocco fees verified?',
      answer:
        'No — until marked verified in config/fees.ts, every figure carries a visible "Sample value, not verified" warning. Always check the official PayPal Morocco link below the calculator.',
    },
  ],
};

export const PAYONEER_GUIDE: CalculatorGuideContent = {
  howItWorksTitle: 'How Payoneer withdrawal fees and FX markups work',
  howItWorksParagraphs: [
    'When withdrawing from a marketplace like Upwork or Fiverr, Payoneer typically sits between the platform and your Moroccan bank account. The hidden cost is almost never the headline number — it is the gap between the mid-market exchange rate and the rate Payoneer shows on the withdrawal confirmation screen.',
    'If a direct client pays your Payoneer receiving account (ACH bank debit) or pays by card, a receiving fee applies before the money ever reaches your balance.',
    'Use the editable FX markup slider here to test the real rate quoted on your Payoneer screen so you know the exact cost of converting to MAD.',
  ],
  workedExampleTitle: 'Worked example: $1,000 withdrawn from Payoneer to MAD',
  workedExampleIntro:
    'Using the sample config values (0% marketplace receive, $0 fixed fee, 2% FX markup, 9.95 MAD per USD):',
  workedExampleRows: [
    { label: 'Balance available in Payoneer', value: '$1,000.00', kind: 'gross' },
    { label: 'Receiving fee (marketplace payout)', value: '$0.00', kind: 'fee' },
    { label: 'FX conversion markup to MAD (sample 2%)', value: '−$20.00', kind: 'fee' },
    { label: 'Estimated amount landing in bank', value: '9,751.00 MAD ($980.00)', kind: 'net' },
  ],
  workedExampleNote:
    'Always check the exact conversion rate shown inside your Payoneer account before confirming a withdrawal.',
  faqs: [
    {
      question: 'How do I calculate Payoneer’s real FX markup from my screen?',
      answer:
        'Look up the current mid-market USD-to-MAD rate, compare it with the rate Payoneer shows on the withdrawal screen, and divide the difference by the mid-market rate. For example, 9.95 mid-market vs. 9.75 offered is roughly a 2% markup.',
    },
    {
      question: 'Does Payoneer charge the same to receive from clients vs. marketplaces?',
      answer:
        'No. Marketplaces like Upwork or Fiverr usually charge their own flat payout fee, while direct client payments by ACH bank debit or card carry a percentage receiving fee on Payoneer.',
    },
    {
      question: 'Why does my fixed withdrawal fee field start at $0 for MAD payouts?',
      answer:
        'When converting currencies (USD → MAD), the fee is commonly embedded in the exchange rate rather than billed as a flat fee. If your account also shows a flat fee, type it into the fixed fee box.',
    },
    {
      question: 'Is there a minimum payout amount when withdrawing to Morocco?',
      answer:
        'Payoneer sets minimum withdrawal thresholds that vary by currency and bank country. Check the official Payoneer help link below for your current minimum.',
    },
    {
      question: 'Can I compare Payoneer directly against PayPal?',
      answer:
        'Yes — open The Money Route on the home page, turn on "Compare two routes", set Route A to Payoneer and Route B to PayPal, and see the exact dirham difference immediately.',
    },
  ],
};

export const QUOTE_GUIDE: CalculatorGuideContent = {
  howItWorksTitle: 'Why simple markups leave you short on payout day',
  howItWorksParagraphs: [
    'A common mistake is adding 10% when a platform takes 10%. If you want $1,000 and bill $1,100, a 10% fee takes $110 — leaving you with $990 instead of $1,000.',
    'When you stack a marketplace commission, a flat transfer fee, and a currency conversion spread on top of each other, the math gets messy fast.',
    'NetNomad works backward from your exact take-home target and then runs the result forward through every stop of The Money Route so you can verify to the penny that you actually receive what you planned.',
  ],
  workedExampleTitle: 'Worked example: wanting 10,000 MAD in your bank via Upwork + Payoneer',
  workedExampleIntro:
    'Using the sample config values (9.95 MAD/USD, 10% Upwork fee, $2 transfer, 2% FX markup):',
  workedExampleRows: [
    { label: 'Target take-home amount', value: '10,000.00 MAD', kind: 'net' },
    { label: 'Total fees you need to cover', value: '+$136.68', kind: 'fee' },
    { label: 'Recommended invoice quote', value: '$1,141.71', kind: 'gross' },
  ],
  workedExampleNote:
    'Exact numbers update live above whenever you change the route, target currency, or exchange rate.',
  faqs: [
    {
      question: 'How accurate is the recommended quote?',
      answer:
        'For any given fee assumptions, the calculator runs a forward verification check through the exact same fee engine as The Money Route so the projected payout matches or slightly exceeds your target within a cent.',
    },
    {
      question: 'Can I set my goal in MAD and quote the client in USD or EUR?',
      answer:
        'Yes. Pick MAD as the currency you want to receive, then choose USD or EUR as the currency you invoice in. The calculator converts using your editable exchange rate.',
    },
    {
      question: 'Should I round the final quote to a clean number?',
      answer:
        'Yes — rounding up to the nearest $5 or $10 (for example, $1,145 instead of $1,142.12) looks more natural on a client proposal and gives you a tiny cushion against daily exchange-rate moves.',
    },
    {
      question: 'What if I am comparing two ways to get paid by the same client?',
      answer:
        'Switch between Upwork, Fiverr, Direct + PayPal, and Direct + Payoneer to see how much less you need to charge when you pick a lower-fee route.',
    },
    {
      question: 'Do these quotes include Moroccan taxes?',
      answer:
        'No. NetNomad only estimates platform, transfer, and currency conversion fees. Set aside any applicable taxes separately based on your own status (such as auto-entrepreneur) and accountant’s advice.',
    },
  ],
};

export const STRIPE_GUIDE: CalculatorGuideContent = {
  howItWorksTitle: 'How Stripe card, international, and FX fees stack up',
  howItWorksParagraphs: [
    'Stripe charges a base card processing fee plus a small fixed amount per successful payment. For cross-border freelancers, two extra lines often surprise first-time users: an international card surcharge when the client’s card comes from another country, and a currency conversion fee when settling into another currency.',
    'If you send hosted invoices through Stripe Invoicing, an optional percentage fee can also apply. Toggle each option on or off above to match your exact setup.',
    'Note that Stripe availability varies by country — many Moroccan freelancers either operate via a foreign entity or compare Stripe against Wise, Payoneer, or PayPal for direct client invoices.',
  ],
  workedExampleTitle: 'Worked example: $1,000 international card payment on Stripe',
  workedExampleIntro:
    'Using the sample config values (2.9% + $0.30 base, +1.5% international card, 1% conversion, 9.95 MAD per USD):',
  workedExampleRows: [
    { label: 'Client pays invoice', value: '$1,000.00', kind: 'gross' },
    { label: 'Card processing fee (sample 2.9% + $0.30)', value: '−$29.30', kind: 'fee' },
    { label: 'International card surcharge (sample 1.5%)', value: '−$15.00', kind: 'fee' },
    { label: 'Currency conversion fee (sample 1.0%)', value: '−$9.56', kind: 'fee' },
    { label: 'Estimated net payout', value: '9,414.12 MAD ($946.14)', kind: 'net' },
  ],
  workedExampleNote:
    'All percentages are sample values based on standard pricing notes — check your Stripe country pricing page before quoting.',
  faqs: [
    {
      question: 'Why does Stripe charge more for international cards?',
      answer:
        'Cross-border card networks charge higher interchange fees when the buyer’s card issuer is in a different country than your Stripe account. Stripe passes that through as an extra percentage.',
    },
    {
      question: 'Is Stripe cheaper than PayPal for direct client invoices?',
      answer:
        'Often yes, especially when currency conversion is involved, because Stripe’s conversion fee is typically lower than PayPal’s spread. Compare both routes side by side inside The Money Route.',
    },
    {
      question: 'Can I turn off the Stripe Invoicing fee?',
      answer:
        'Yes. Uncheck the optional Stripe Invoicing toggle if you use Stripe Checkout, Payment Links, or your own billing software.',
    },
    {
      question: 'Does Stripe support direct Moroccan bank payouts?',
      answer:
        'Stripe availability depends on the country where your business entity is registered. Always verify supported payout countries and currencies directly on Stripe’s official pricing page.',
    },
    {
      question: 'How do I cover Stripe fees inside my client quote?',
      answer:
        'Open "What should I charge?", pick Direct client and Stripe, enter what you want to receive, and copy the exact invoice price to quote.',
    },
  ],
};

export const WISE_GUIDE: CalculatorGuideContent = {
  howItWorksTitle: 'Why Wise often keeps more of your payout',
  howItWorksParagraphs: [
    'Instead of hiding a 2% to 4% markup inside a worse exchange rate, Wise converts at the mid-market rate and shows a small, separate percentage fee plus a flat transfer fee upfront.',
    'If a client pays your Wise USD or EUR balance via local bank transfer (ACH/SEPA), receiving is typically low-cost or free — whereas an incoming international SWIFT wire carries a flat receiving fee.',
    'Use the sliders above to plug in the exact conversion percentage Wise quotes for your corridor before sending money home.',
  ],
  workedExampleTitle: 'Worked example: $1,000 USD received via ACH and converted to MAD',
  workedExampleIntro:
    'Using the sample config values ($0 ACH receive, $1.50 fixed transfer, 0.65% conversion fee, 9.95 MAD per USD):',
  workedExampleRows: [
    { label: 'Client sends via local ACH', value: '$1,000.00', kind: 'gross' },
    { label: 'ACH receiving fee (sample $0.00)', value: '$0.00', kind: 'fee' },
    { label: 'Fixed transfer fee (sample $1.50)', value: '−$1.50', kind: 'fee' },
    { label: 'Transparent FX fee (sample 0.65%)', value: '−$6.49', kind: 'fee' },
    { label: 'Estimated net payout', value: '9,870.50 MAD ($992.01)', kind: 'net' },
  ],
  workedExampleNote:
    'Sample values only — check Wise’s official pricing calculator for live MAD/EUR/USD corridor rates and availability.',
  faqs: [
    {
      question: 'What is the difference between Wise’s fee and Payoneer’s FX markup?',
      answer:
        'Wise displays its percentage fee separately and converts at the mid-market rate. Other wallets often embed a larger gap inside the exchange rate itself. Comparing the final MAD number makes the real difference obvious.',
    },
    {
      question: 'When does Wise charge a receiving fee?',
      answer:
        'Local bank transfers (such as US ACH) are generally free, while incoming international USD wire transfers typically incur a flat fee per transfer.',
    },
    {
      question: 'Can I compare Wise against Payoneer or Stripe?',
      answer:
        'Yes — open The Money Route on the home page, click "Compare routes", and set Route A to Wise and Route B to Payoneer, PayPal, or Stripe.',
    },
    {
      question: 'Should I keep money in USD/EUR or convert immediately?',
      answer:
        'Switch the payout currency toggle between USD, EUR, and MAD to see the exact difference between holding your balance and converting now.',
    },
    {
      question: 'Are these Wise fees verified for Morocco?',
      answer:
        'Not yet — every rate shows a "Sample value, not verified" warning until confirmed in config/fees.ts. Check the linked official Wise pricing page before sending.',
    },
  ],
};

export const FREELANCER_GUIDE: CalculatorGuideContent = {
  howItWorksTitle: 'How Freelancer.com project and withdrawal fees work',
  howItWorksParagraphs: [
    'On fixed-price projects, Freelancer.com charges either a percentage fee or a small minimum dollar fee — whichever is higher. On very small jobs, that minimum fee takes a much larger percentage slice.',
    'Once you withdraw your balance to Payoneer, PayPal, Express Bank, or a SWIFT wire, a second transfer fee and currency conversion spread apply before dirhams or euros reach your bank.',
    'Batching smaller milestone payouts into one withdrawal keeps flat transfer fees low.',
  ],
  workedExampleTitle: 'Worked example: $500 Freelancer.com project via Payoneer',
  workedExampleIntro:
    'Using the sample config values (10% project fee, $3 Payoneer transfer, 2% FX markup, 9.95 MAD per USD):',
  workedExampleRows: [
    { label: 'Client milestone paid', value: '$500.00', kind: 'gross' },
    { label: 'Project fee (sample 10%)', value: '−$50.00', kind: 'fee' },
    { label: 'Transfer to Payoneer (sample $3.00)', value: '−$3.00', kind: 'fee' },
    { label: 'Payoneer FX markup (sample 2%)', value: '−$8.94', kind: 'fee' },
    { label: 'Estimated net payout', value: '4,358.70 MAD ($438.06)', kind: 'net' },
  ],
  workedExampleNote:
    'Verify Freelancer.com’s current fees and minimum thresholds for your membership tier before bidding.',
  faqs: [
    {
      question: 'How does the $5 minimum project fee affect small jobs?',
      answer:
        'On a $30 fixed-price task, 10% would be $3, so a $5 minimum fee actually takes 16.7% of the order before withdrawal fees even start.',
    },
    {
      question: 'Does Freelancer.com charge fees on hourly projects differently?',
      answer:
        'Hourly and fixed-price projects can carry different minimum rules and membership discounts. Use the percentage slider above to match your exact account tariff.',
    },
    {
      question: 'Should I choose Payoneer or SWIFT wire?',
      answer:
        'SWIFT wires carry a large flat fee (plus possible receiving bank charges), so Payoneer or express local withdrawals are generally cheaper for typical freelance amounts.',
    },
    {
      question: 'Can I compare Freelancer.com against Upwork or Fiverr?',
      answer:
        'Yes. Use The Money Route on the home page with "Compare routes" enabled to compare Freelancer.com directly against Upwork or Fiverr.',
    },
    {
      question: 'How do I make sure I still earn my target after fees?',
      answer:
        'Use the "What should I charge?" page, pick Freelancer.com as your platform, and it calculates the exact bid price to quote.',
    },
  ],
};

export const DEEL_GUIDE: CalculatorGuideContent = {
  howItWorksTitle: 'How Deel contractor withdrawals work',
  howItWorksParagraphs: [
    'On Deel, the client company typically pays the monthly contractor platform fee — so your balance arrives in full on payday. The real cost shows up when you choose how to withdraw your earnings.',
    'Withdrawing to a local bank via Deel converts currency using an FX spread, whereas withdrawing to Wise, Payoneer, PayPal, or via SWIFT wire triggers each method’s own transfer fee and exchange-rate gap.',
    'Comparing withdrawal routes on Deel can easily save several hundred dirhams on every monthly invoice.',
  ],
  workedExampleTitle: 'Worked example: $2,000 monthly contractor payout to Morocco',
  workedExampleIntro:
    'Using the sample config values ($0 Deel local bank fee, 1.5% FX spread, 9.95 MAD per USD):',
  workedExampleRows: [
    { label: 'Deel contractor balance', value: '$2,000.00', kind: 'gross' },
    { label: 'Local bank withdrawal fee (sample $0.00)', value: '$0.00', kind: 'fee' },
    { label: 'Currency conversion spread (sample 1.5%)', value: '−$30.00', kind: 'fee' },
    { label: 'Estimated amount landing in bank', value: '19,601.50 MAD ($1,970.00)', kind: 'net' },
  ],
  workedExampleNote:
    'Deel withdrawal fees and FX spreads vary by country and payout currency. Check your Deel withdrawal preview screen before confirming.',
  faqs: [
    {
      question: 'Is Deel free for freelancers and contractors?',
      answer:
        'In most setups the hiring company pays Deel’s subscription fee, so contractors only pay fees tied to their chosen withdrawal method and currency conversion.',
    },
    {
      question: 'Which Deel withdrawal option keeps the most money?',
      answer:
        'It depends on your country and whether you want MAD or USD/EUR. Try toggling between Local bank, Wise, Payoneer, PayPal, and SWIFT above to see the difference instantly.',
    },
    {
      question: 'Why does Deel’s PayPal withdrawal cost more?',
      answer:
        'Percentage transfer fees from Deel to PayPal stack on top of PayPal’s own currency conversion spread when you convert to MAD.',
    },
    {
      question: 'Should I use SWIFT for large monthly invoices?',
      answer:
        'Only if your bank accepts USD/EUR directly with low incoming wire charges. For standard MAD bank accounts, compare the SWIFT flat fee plus bank conversion rate against Wise or local bank transfer.',
    },
    {
      question: 'How do I check the real FX spread Deel offers me?',
      answer:
        'Compare the mid-market USD-to-MAD rate against the rate shown inside Deel’s withdrawal screen, then type that gap percentage into the FX slider above.',
    },
  ],
};
