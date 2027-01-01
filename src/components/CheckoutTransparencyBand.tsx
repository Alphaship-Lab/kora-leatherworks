import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from '../context/RouterContext';
import { useStore } from '../context/StoreContext';
import {
  EXPRESS_SHIPPING_USD,
  formatMoney,
  FREE_SHIPPING_THRESHOLD_USD,
  STANDARD_SHIPPING_USD,
  type ShippingMethodId,
} from '../data/products';

type EstimatorScenario = 'under' | 'over' | 'express' | 'pickup';

const SCENARIOS: {
  id: EstimatorScenario;
  label: string;
  method: ShippingMethodId;
  window: string;
  note: string;
  costUSD: number;
}[] = [
  {
    id: 'under',
    label: 'Under $200',
    method: 'standard',
    window: '3–5 business days',
    note: 'Flat standard rate shown in the bag before checkout.',
    costUSD: STANDARD_SHIPPING_USD,
  },
  {
    id: 'over',
    label: '$200+ order',
    method: 'standard',
    window: '3–5 business days',
    note: 'Qualifies automatically for free standard delivery.',
    costUSD: 0,
  },
  {
    id: 'express',
    label: 'Express',
    method: 'express',
    window: '1–2 business days',
    note: 'Tracked priority air dispatch for time-sensitive orders.',
    costUSD: EXPRESS_SHIPPING_USD,
  },
  {
    id: 'pickup',
    label: 'Pickup',
    method: 'pickup',
    window: 'Ready in 24 hrs',
    note: 'Reserve online and collect in person at no charge.',
    costUSD: 0,
  },
];

const CHECKOUT_PILLARS = [
  {
    index: '01',
    title: 'Upfront shipping',
    summary: 'Exact delivery cost appears inside the bag before you type an address.',
  },
  {
    index: '02',
    title: 'Guest checkout first',
    summary: 'No forced account wall, password creation, or marketing opt-in trap.',
  },
  {
    index: '03',
    title: 'One-click bag access',
    summary: 'Adjust finishes, quantities, gift notes, and promo codes without losing your place.',
  },
];

export function CheckoutTransparencyBand() {
  const { currency, setIsBagOpen } = useStore();
  const [selected, setSelected] = useState<EstimatorScenario>('over');

  const activeScenario =
    SCENARIOS.find((item) => item.id === selected) ?? SCENARIOS[1];
  const formattedThreshold = formatMoney(FREE_SHIPPING_THRESHOLD_USD, currency);

  const dynamicLabel = (scenario: (typeof SCENARIOS)[number]) => {
    if (scenario.id === 'under') return `Under ${formattedThreshold}`;
    if (scenario.id === 'over') return `${formattedThreshold}+ order`;
    return scenario.label;
  };

  return (
    <section
      aria-labelledby="checkout-why-heading"
      className="border-t border-[#DDD5C7] py-14 sm:py-18"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14 lg:items-start">
        {/* Left: Honest Baymard research note + 3 concise principles */}
        <div className="lg:col-span-6">
          <p className="text-xs font-medium text-[#57534E]">
            Checkout philosophy
          </p>
          <h2
            id="checkout-why-heading"
            className="mt-1.5 font-display text-2xl font-medium leading-snug tracking-[-0.018em] text-[#1C1917] sm:text-[2rem] [text-wrap:balance]"
          >
            Why this checkout flow is{' '}
            <em className="italic font-normal text-[#8C4A27]">cut down.</em>
          </h2>
          <p className="mt-3 max-w-[58ch] text-[15px] leading-[1.65] text-[#57534E]">
            Baymard Institute checkout research consistently points to surprise
            costs, forced accounts, and multi-step forms as major reasons
            shoppers abandon carts. This storefront calculates shipping upfront,
            allows guest checkout, and keeps the bag drawer one click away.
          </p>

          <dl className="mt-7 divide-y divide-[#DDD5C7] border-y border-[#DDD5C7]">
            {CHECKOUT_PILLARS.map((pillar) => (
              <div
                key={pillar.index}
                className="grid grid-cols-12 gap-3 py-3.5 text-sm"
              >
                <dt className="col-span-5 sm:col-span-4 flex items-baseline gap-2.5 font-medium text-[#1C1917]">
                  <span className="text-xs tabular-nums text-[#8C4A27]">
                    {pillar.index}
                  </span>
                  <span>{pillar.title}</span>
                </dt>
                <dd className="col-span-7 sm:col-span-8 text-[#57534E] leading-relaxed">
                  {pillar.summary}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Right: Clean Interactive Shipping Calculator Preview */}
        <div className="lg:col-span-6 rounded-2xl border border-[#DDD5C7] bg-[#EFEAE1] p-6 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-xl font-medium text-[#1C1917] sm:text-2xl">
              Check delivery cost now
            </h3>
            <span className="text-xs text-[#57534E] tabular-nums">
              Rates in {currency}
            </span>
          </div>
          <p className="mt-1.5 text-sm text-[#57534E]">
            Preview exact shipping before adding anything to your bag.
          </p>

          {/* Segmented order-scenario buttons */}
          <div
            className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4"
            role="radiogroup"
            aria-label="Estimate shipping by order scenario"
          >
            {SCENARIOS.map((scenario) => {
              const isSelected = scenario.id === selected;
              return (
                <button
                  key={scenario.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setSelected(scenario.id)}
                  className={`rounded-full px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#1C1917] text-[#F7F4EE]'
                      : 'border border-[#DDD5C7] bg-[#F7F4EE] text-[#1C1917] hover:border-[#8C4A27]'
                  }`}
                >
                  {dynamicLabel(scenario)}
                </button>
              );
            })}
          </div>

          {/* Live Estimate Readout */}
          <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-[#DDD5C7] pt-5">
            <div>
              <p className="text-xs text-[#57534E]">Estimated shipping</p>
              <p
                aria-live="polite"
                className="mt-1 font-display text-4xl font-medium leading-none tabular-nums text-[#1C1917]"
              >
                {activeScenario.costUSD === 0
                  ? 'Free'
                  : formatMoney(activeScenario.costUSD, currency)}
              </p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs text-[#57534E]">Delivery window</p>
              <p className="mt-1 text-sm font-medium text-[#1C1917]">
                {activeScenario.window}
              </p>
            </div>
          </div>

          <p className="mt-3 text-[13px] leading-relaxed text-[#57534E]">
            {activeScenario.note}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-5 border-t border-[#DDD5C7] pt-5">
            <button
              type="button"
              onClick={() => setIsBagOpen(true)}
              className="inline-flex items-center gap-2 rounded-full bg-[#8C4A27] px-5 py-2.5 text-xs font-medium text-[#F7F4EE] transition-colors hover:bg-[#743B1E] cursor-pointer whitespace-nowrap sm:text-sm"
            >
              Open Bag Drawer
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <Link
              to="/policies"
              className="text-xs font-medium text-[#1C1917] underline underline-offset-4 hover:text-[#8C4A27] whitespace-nowrap sm:text-sm"
            >
              Shipping &amp; 30-day returns
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
