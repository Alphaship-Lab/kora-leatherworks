import { Link } from '../context/RouterContext';
import { Accordion, type AccordionItem } from '../components/Accordion';
import { useStore } from '../context/StoreContext';
import {
  EXPRESS_SHIPPING_USD,
  formatMoney,
  FREE_SHIPPING_THRESHOLD_USD,
  STANDARD_SHIPPING_USD,
} from '../data/products';

export function PoliciesPage() {
  const { currency } = useStore();

  const POLICY_FAQS: AccordionItem[] = [
    {
      id: 'delivery',
      question: 'Delivery windows and shipping rates',
      answer: `Orders placed before 2:00 PM dispatch the next business day. Standard Shipping takes 3–5 business days and is free over ${formatMoney(FREE_SHIPPING_THRESHOLD_USD, currency)} (${formatMoney(STANDARD_SHIPPING_USD, currency)} flat below that threshold). Express Courier arrives in 1–2 business days for ${formatMoney(EXPRESS_SHIPPING_USD, currency)}. Showroom Pickup is free and ready within 24 hours.`,
    },
    {
      id: 'duties',
      question: 'International orders, taxes, and duties',
      answer:
        'Shipping totals are shown before payment at checkout. For orders shipped outside the United States, local import VAT or customs duties may be assessed by your destination carrier depending on order value.',
    },
    {
      id: 'returns',
      question: '30-day return policy',
      answer:
        'Unused items in original condition (including dust bag and uncreased straps) can be returned within 30 days of delivery for a full refund to the original payment method. Please note custom blind-deboss monogrammed pieces are final sale unless defective.',
    },
    {
      id: 'repairs',
      question: 'Stitching and brass hardware repairs',
      answer:
        'If a seam unravels or a buckle fails during normal commuting use, write to hello@koraleather.example with your order number and a brief note so we can arrange repair or replacement.',
    },
  ];

  return (
    <div className="mx-auto max-w-[820px] px-4 py-10 sm:px-8 sm:py-14">
      <div className="pb-8">
        <h1 className="font-display text-3xl font-medium text-[#1C1917] sm:text-4xl">
          Shipping &amp; 30-Day Returns
        </h1>
        <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-[#57534E]">
          Straightforward delivery windows, duties, and return terms before you check out.
        </p>
      </div>

      <Accordion items={POLICY_FAQS} />

      <div className="mt-10 flex flex-wrap items-center gap-4 border border-[#DDD5C7] bg-[#EFEAE1] p-6">
        <div className="flex-1 min-w-[220px]">
          <p className="font-display text-xl font-medium text-[#1C1917]">
            Already placed an order?
          </p>
          <p className="mt-1 text-sm text-[#57534E]">
            Check live fulfillment status using your order number.
          </p>
        </div>
        <Link
          to="/track"
          className="bg-[#8C4A27] px-5 py-2.5 text-sm font-medium text-[#F7F4EE] hover:bg-[#743B1E] whitespace-nowrap"
        >
          Track Order
        </Link>
      </div>
    </div>
  );
}
