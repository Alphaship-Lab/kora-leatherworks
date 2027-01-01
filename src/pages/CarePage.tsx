import { Link } from '../context/RouterContext';
import { Accordion, type AccordionItem } from '../components/Accordion';
import { PatinaExplorer } from '../components/CraftAnatomyBand';

const CARE_FAQS: AccordionItem[] = [
  {
    id: 'cleaning',
    question: 'How should I clean full-grain vegetable-tanned leather?',
    answer:
      'Brush away loose dust with a dry horsehair brush, then wipe lightly with a clean, barely damp cotton cloth. Avoid harsh soaps, alcohol wipes, or household sprays, which strip natural oils from the hide.',
  },
  {
    id: 'water',
    question: 'What if my bag gets caught in the rain?',
    answer:
      'Blot standing droplets right away with a soft dry cloth and leave the bag to air-dry naturally away from radiators or direct sun. Once fully dry, work a thin layer of neutral beeswax balm into the hide to restore moisture.',
  },
  {
    id: 'conditioning',
    question: 'How often should I apply leather balm?',
    answer:
      'Every 4 to 6 months for daily commute bags and once a year for wallets. Rub a pea-sized amount into a cloth first rather than directly onto the surface, apply evenly in small circles, and buff after ten minutes.',
  },
  {
    id: 'patina',
    question: 'Will Saddle Tan darken over time?',
    answer:
      'Yes. Vegetable-tanned leather responds to daylight, rain, and the natural oils on your hands. Saddle Tan develops a richer amber-chestnut tone over the first year, while Espresso and Charcoal gain a subtle sheen along high-touch straps and edges.',
  },
];

export function CarePage() {
  return (
    <div className="mx-auto max-w-[1060px] px-4 py-10 sm:px-8 sm:py-14">
      <div className="pb-8 border-b border-[#E0D5C5]">
        <h1 className="font-display text-3xl font-medium text-[#1D1712] sm:text-4xl">
          Leather Care Guide
        </h1>
        <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-[#5C5248]">
          Thick vegetable-tanned hides need minimal upkeep. A soft brush and
          occasional beeswax balm keep straps supple and edges sealed through
          years of daily carry.
        </p>
      </div>

      {/* Interactive Patina Preview directly answering how each finish ages */}
      <section className="py-10 sm:py-12 border-b border-[#E0D5C5]">
        <PatinaExplorer variant="light" compact />
      </section>

      <div className="mx-auto max-w-[820px] pt-10 sm:pt-12">
        <h2 className="font-display text-2xl font-medium text-[#1D1712] mb-5">
          Common care questions
        </h2>
        <Accordion items={CARE_FAQS} />

        <div className="mt-10 rounded-xl border border-[#E0D5C5] bg-[#EFE7DA] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-5">
          <div className="max-w-[46ch]">
            <h2 className="font-display text-xl font-medium text-[#1D1712]">
              Need a tin of balm or a horsehair brush?
            </h2>
            <p className="mt-1.5 text-sm text-[#5C5248]">
              Both are stocked in our Care &amp; Accessories collection and can
              be added to any bag order.
            </p>
          </div>
          <Link
            to="/shop?category=Care%20%26%20Accessories"
            className="inline-block rounded-full bg-[#1D1712] px-5 py-2.5 text-sm font-medium text-[#FAF6F0] transition-colors hover:bg-[#8C4A27] whitespace-nowrap"
          >
            Shop Care &amp; Accessories
          </Link>
        </div>
      </div>
    </div>
  );
}
