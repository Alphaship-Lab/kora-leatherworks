import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from '../context/RouterContext';
import { useStore } from '../context/StoreContext';
import {
  BALM_ADDON_USD,
  CRAFT_WORKSHOP_IMAGE,
  FINISH_STYLES,
  formatMoney,
  FREE_SHIPPING_THRESHOLD_USD,
  type FinishName,
} from '../data/products';

type CraftMode = 'anatomy' | 'patina';

interface CraftHotspot {
  id: string;
  index: string;
  label: string;
  summary: string;
  detail: string;
  pinLeft: string;
  pinTop: string;
}

const CRAFT_HOTSPOTS: CraftHotspot[] = [
  {
    id: 'hide',
    index: '01',
    label: 'Hide weight',
    summary: '1.3 – 2.0 mm full-grain vegetable-tanned cowhide',
    detail:
      'Cut from the dense outer layer of the hide with intact natural grain. No plastic top-coat to flake or crack after a winter of commuting.',
    pinLeft: '51%',
    pinTop: '67%',
  },
  {
    id: 'stitching',
    index: '02',
    label: 'Stitching',
    summary: 'Waxed linen thread, hand-saddle-stitched stress points',
    detail:
      'Two needles pass through each punched hole in opposite directions. Unlike machine lock-stitching, if one thread wears through, the seam stays locked.',
    pinLeft: '59%',
    pinTop: '39%',
  },
  {
    id: 'hardware',
    index: '03',
    label: 'Hardware & tools',
    summary: 'Solid cast brass buckles, rivets, and YKK brass zippers',
    detail:
      'Finished with solid brass fittings and hand-burnished edges sealed with beeswax. No plated zinc castings that chip or snap under load.',
    pinLeft: '16%',
    pinTop: '68%',
  },
  {
    id: 'dispatch',
    index: '04',
    label: 'Small batches',
    summary: 'Free standard shipping over $200 · 30-day returns',
    detail:
      'Hides are cut in small numbered runs so grain tone and weight match within each bag. Shipping, duties, and return terms are shown before payment.',
    pinLeft: '46%',
    pinTop: '31%',
  },
];

const PATINA_FINISHES: {
  finish: FinishName;
  itemLabel: string;
  image: string;
  alt: string;
  dayOneHex: string;
  yearFiveHex: string;
  summary: string;
}[] = [
  {
    finish: 'Saddle Tan',
    itemLabel: 'Field Messenger 15"',
    image:
      '/assets/aistudio/full-grain_vegetable-tanned_leather_messenger_bag__f72c2a5c.jpeg',
    alt: 'Field Messenger 15 inch in Saddle Tan vegetable-tanned leather patina preview',
    dayOneHex: '#B67B48',
    yearFiveHex: '#6F3D1B',
    summary: 'Field Messenger 15" — deepens noticeably into warm amber-chestnut from sunlight and handling.',
  },
  {
    finish: 'Espresso',
    itemLabel: 'Cabin Weekender',
    image: '/assets/aistudio/leather_weekender_duffel_bag__d27cee4f.jpeg',
    alt: 'Cabin Weekender in Espresso vegetable-tanned leather patina preview',
    dayOneHex: '#593B2C',
    yearFiveHex: '#2F1B12',
    summary: 'Cabin Weekender — polishes into rich dark walnut with warm amber highlights on rolled handles.',
  },
  {
    finish: 'Charcoal',
    itemLabel: 'Compact Crossbody Sling',
    image: '/assets/aistudio/leather_crossbody_sling_bag_cab15755.jpeg',
    alt: 'Compact Crossbody Sling in Charcoal pebbled leather patina preview',
    dayOneHex: '#464340',
    yearFiveHex: '#242220',
    summary: 'Compact Crossbody Sling — matte pebbled grain softens and gains a quiet sheen along edges.',
  },
];

const PATINA_MILESTONES = [
  { year: 0, label: 'Day 1' },
  { year: 1, label: 'Year 1' },
  { year: 3, label: 'Year 3' },
  { year: 5, label: 'Year 5' },
];

function lerpColor(a: string, b: string, t: number): string {
  const parse = (hex: string) => [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
  const [r1, g1, b1] = parse(a);
  const [r2, g2, b2] = parse(b);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const bl = Math.round(b1 + (b2 - b1) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

function getPatinaCopy(years: number, finish: FinishName): { stage: string; note: string; care: string } {
  if (years < 0.5) {
    return {
      stage: 'Fresh off the bench',
      note:
        finish === 'Saddle Tan'
          ? 'Light honey-tan tone with a firm, structured flap and crisp saddle-stitched edges.'
          : finish === 'Espresso'
            ? 'Even deep walnut tone with structured corners and matte hand-burnished edges.'
            : 'Dry matte charcoal grain with structured gussets and crisp stitching.',
      care: 'Carry normally. No conditioning needed for the first 4–6 months.',
    };
  }
  if (years < 2) {
    return {
      stage: 'Break-in period',
      note:
        finish === 'Saddle Tan'
          ? 'Sunlight and rain nudge the hide toward warm caramel. The flap now closes smoothly with one hand.'
          : 'High-touch areas along the handle, corners, and buckles begin catching a soft natural sheen.',
      care: 'Wipe dust with a dry horsehair brush and apply a pea-sized coat of beeswax balm.',
    };
  }
  if (years < 4) {
    return {
      stage: 'Rich character',
      note:
        finish === 'Saddle Tan'
          ? 'Deepened cognac patina with light crease memory where the straps flex around the brass buckles.'
          : 'Deep lustrous tone with supple edges that mold to your daily commute load.',
      care: 'Condition once before winter rain to keep seams water-resistant and supple.',
    };
  }
  return {
    stage: 'Heirloom patina',
    note:
      finish === 'Saddle Tan'
        ? 'Warm amber-chestnut surface with soft gloss across every fold, backed by mellowed antique brass.'
        : 'Deeply burnished finish with smooth rounded corners and intact hand-locked saddle stitching.',
    care: 'Annual light buffing keeps the grain hydrated for decades more use.',
  };
}

export function PatinaExplorer({
  variant = 'dark',
  compact = false,
}: {
  variant?: 'dark' | 'light';
  compact?: boolean;
}) {
  const { currency } = useStore();
  const [selectedFinish, setSelectedFinish] = useState<FinishName>('Saddle Tan');
  const [years, setYears] = useState<number>(2);

  const isDark = variant === 'dark';
  const progress = years / 5;
  const current =
    PATINA_FINISHES.find((item) => item.finish === selectedFinish) ??
    PATINA_FINISHES[0];

  const filterValue = useMemo(() => {
    if (selectedFinish === 'Saddle Tan') {
      const bright = 1.07 - progress * 0.27;
      const sat = 0.94 + progress * 0.28;
      const cont = 0.96 + progress * 0.16;
      const sep = progress * 0.22;
      return `brightness(${bright.toFixed(3)}) saturate(${sat.toFixed(3)}) contrast(${cont.toFixed(3)}) sepia(${sep.toFixed(3)})`;
    }
    if (selectedFinish === 'Espresso') {
      const bright = 1.04 - progress * 0.2;
      const sat = 0.96 + progress * 0.18;
      const cont = 0.97 + progress * 0.18;
      return `brightness(${bright.toFixed(3)}) saturate(${sat.toFixed(3)}) contrast(${cont.toFixed(3)})`;
    }
    const bright = 1.05 - progress * 0.14;
    const cont = 0.96 + progress * 0.2;
    return `brightness(${bright.toFixed(3)}) contrast(${cont.toFixed(3)})`;
  }, [selectedFinish, progress]);

  const activeCopy = getPatinaCopy(years, selectedFinish);
  const currentHex = lerpColor(current.dayOneHex, current.yearFiveHex, progress);
  const ageLabel =
    years === 0
      ? 'Day 1'
      : years < 1
        ? `${Math.round(years * 12)} months`
        : years === 1
          ? '1 year'
          : `${years.toFixed(years % 1 === 0 ? 0 : 1)} years`;

  return (
    <div
      className={`grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center ${
        compact ? 'lg:gap-10' : 'lg:gap-14'
      }`}
    >
      {/* Image stage with subtle aged color grading */}
      <div className={compact ? 'lg:col-span-6' : 'lg:col-span-6'}>
        <div
          className={`relative overflow-hidden rounded-xl aspect-[4/3] ${
            isDark
              ? 'border border-[#FAF6F0]/12 bg-[#2B221B]'
              : 'border border-[#E0D5C5] bg-[#E5CEAD]'
          }`}
        >
          <img
            src={current.image}
            alt={current.alt}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-[filter] duration-150 ease-out"
            style={{ filter: filterValue }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: `linear-gradient(155deg, rgba(255,244,224,${(
                0.08 -
                progress * 0.05
              ).toFixed(3)}) 0%, rgba(72,42,20,${(progress * 0.22).toFixed(
                3
              )}) 100%)`,
            }}
          />
          <div
            className={`absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between gap-3 rounded-lg px-3.5 py-2 text-xs backdrop-blur-xs ${
              isDark
                ? 'bg-[#1D1712]/78 text-[#FAF6F0]'
                : 'bg-[#FAF6F0]/88 text-[#1D1712]'
            }`}
          >
            <span className="font-medium">{activeCopy.stage}</span>
            <span className="tabular-nums opacity-85">{ageLabel}</span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p
            className={`text-xs font-medium tracking-[0.06em] ${
              isDark ? 'text-[#D9A06B]' : 'text-[#8C4A27]'
            }`}
          >
            Interactive patina preview
          </p>

          {/* Finish selector buttons */}
          <div
            className="flex items-center gap-2"
            role="group"
            aria-label="Choose finish for patina preview"
          >
            {PATINA_FINISHES.map((item) => {
              const active = item.finish === selectedFinish;
              const style = FINISH_STYLES[item.finish];
              return (
                <button
                  key={item.finish}
                  type="button"
                  onClick={() => setSelectedFinish(item.finish)}
                  aria-pressed={active}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? isDark
                        ? 'bg-[#FAF6F0] text-[#1D1712]'
                        : 'bg-[#1D1712] text-[#FAF6F0]'
                      : isDark
                        ? 'text-[#D8CBB8] hover:text-[#FAF6F0]'
                        : 'text-[#5C5248] hover:text-[#1D1712]'
                  }`}
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${style.swatchClass}`}
                    aria-hidden="true"
                  />
                  {item.finish}
                </button>
              );
            })}
          </div>
        </div>

        <h3
          className={`mt-3 font-display text-2xl font-medium leading-[1.12] tracking-[-0.02em] sm:text-3xl ${
            isDark ? 'text-[#FAF6F0]' : 'text-[#1D1712]'
          }`}
        >
          See how{' '}
          <em
            className={`italic font-normal ${
              isDark ? 'text-[#D9A06B]' : 'text-[#8C4A27]'
            }`}
          >
            {selectedFinish}
          </em>{' '}
          ages with daily carry.
        </h3>

        <p
          className={`mt-2.5 text-sm leading-relaxed ${
            isDark ? 'text-[#D8CBB8]' : 'text-[#5C5248]'
          }`}
        >
          {current.summary}
        </p>

        {/* Range Scrubber */}
        <div className="mt-6">
          <div className="mb-2.5 flex items-baseline justify-between text-xs">
            <label
              htmlFor={`patina-range-${variant}`}
              className={isDark ? 'text-[#C4B5A0]' : 'text-[#5C5248]'}
            >
              Drag to age the leather
            </label>
            <span
              className={`font-semibold tabular-nums ${
                isDark ? 'text-[#FAF6F0]' : 'text-[#1D1712]'
              }`}
            >
              {ageLabel}
            </span>
          </div>

          <input
            id={`patina-range-${variant}`}
            type="range"
            min={0}
            max={5}
            step={0.1}
            value={years}
            onChange={(event) => setYears(Number(event.target.value))}
            className={`patina-slider ${isDark ? '' : 'patina-slider-light'}`}
            style={{
              background: isDark
                ? `linear-gradient(90deg, #D9A06B ${progress * 100}%, rgba(250,246,240,0.22) ${progress * 100}%)`
                : `linear-gradient(90deg, #8C4A27 ${progress * 100}%, #D8CBB8 ${progress * 100}%)`,
            }}
          />

          <div className="mt-2.5 flex items-center justify-between gap-2">
            {PATINA_MILESTONES.map((step) => {
              const isNear = Math.abs(years - step.year) < 0.35;
              return (
                <button
                  key={step.year}
                  type="button"
                  onClick={() => setYears(step.year)}
                  className={`text-xs tabular-nums transition-colors cursor-pointer py-1 ${
                    isNear
                      ? isDark
                        ? 'font-semibold text-[#D9A06B]'
                        : 'font-semibold text-[#8C4A27]'
                      : isDark
                        ? 'text-[#C4B5A0] hover:text-[#FAF6F0]'
                        : 'text-[#5C5248] hover:text-[#1D1712]'
                  }`}
                >
                  {step.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Before / Now Tone Comparison + Milestone Note */}
        <div
          className={`mt-6 border-t pt-4 ${
            isDark ? 'border-[#FAF6F0]/14' : 'border-[#E0D5C5]'
          }`}
        >
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div className="flex items-center gap-2">
              <span
                className="h-4 w-7 rounded-sm border border-black/15"
                style={{ backgroundColor: current.dayOneHex }}
                aria-hidden="true"
              />
              <span className={isDark ? 'text-[#C4B5A0]' : 'text-[#5C5248]'}>
                Day 1 tone
              </span>
            </div>
            <ArrowRight
              className={`h-3.5 w-3.5 ${
                isDark ? 'text-[#C4B5A0]/60' : 'text-[#8C7F70]'
              }`}
              aria-hidden="true"
            />
            <div className="flex items-center gap-2">
              <span
                className="h-4 w-7 rounded-sm border border-black/15"
                style={{ backgroundColor: currentHex }}
                aria-hidden="true"
              />
              <span
                className={`font-medium tabular-nums ${
                  isDark ? 'text-[#FAF6F0]' : 'text-[#1D1712]'
                }`}
              >
                {ageLabel} tone
              </span>
            </div>
          </div>

          <p
            className={`mt-3 text-sm leading-relaxed ${
              isDark ? 'text-[#EFE7DA]' : 'text-[#3E352D]'
            }`}
          >
            {activeCopy.note}
          </p>
          <p
            className={`mt-1.5 text-xs ${
              isDark ? 'text-[#C4B5A0]' : 'text-[#5C5248]'
            }`}
          >
            Care note: {activeCopy.care}
          </p>
        </div>

        {!compact && (
          <div className="mt-6 flex flex-wrap items-center gap-5 text-sm">
            <Link
              to="/product/beeswax-leather-balm"
              className={`font-medium underline underline-offset-4 transition-colors ${
                isDark
                  ? 'text-[#D9A06B] hover:text-[#FAF6F0]'
                  : 'text-[#8C4A27] hover:text-[#1D1712]'
              }`}
            >
              Beeswax Leather Balm ({formatMoney(BALM_ADDON_USD, currency)})
            </Link>
            <Link
              to="/care"
              className={`transition-colors underline underline-offset-4 ${
                isDark
                  ? 'text-[#D8CBB8] hover:text-[#FAF6F0]'
                  : 'text-[#5C5248] hover:text-[#1D1712]'
              }`}
            >
              Read full care guide
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export function CraftAnatomyBand() {
  const { currency } = useStore();
  const [mode, setMode] = useState<CraftMode>('anatomy');
  const [activeId, setActiveId] = useState<string>('hide');

  const localizedHotspots = useMemo(
    () =>
      CRAFT_HOTSPOTS.map((spot) =>
        spot.id === 'dispatch'
          ? {
              ...spot,
              summary: `Free standard shipping over ${formatMoney(FREE_SHIPPING_THRESHOLD_USD, currency)} · 30-day returns`,
            }
          : spot
      ),
    [currency]
  );

  const activeSpot =
    localizedHotspots.find((item) => item.id === activeId) ??
    localizedHotspots[0];

  return (
    <section
      aria-labelledby="craft-heading"
      className="w-full bg-[#1D1712] text-[#FAF6F0] py-16 sm:py-22"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
        {/* Top segmented mode switcher aligned cleanly with section intro */}
        <div className="mb-10 flex flex-col gap-5 border-b border-[#FAF6F0]/14 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium tracking-[0.06em] text-[#D9A06B]">
              How our goods are built
            </p>
            <h2
              id="craft-heading"
              className="mt-2 font-display text-3xl font-medium leading-[1.08] tracking-[-0.02em] text-[#FAF6F0] sm:text-4xl lg:text-[2.75rem] [text-wrap:balance]"
            >
              Cut thick, stitched{' '}
              <em className="italic font-normal text-[#D9A06B]">by hand</em> in
              small batches.
            </h2>
          </div>

          <div
            className="inline-flex self-start rounded-full border border-[#FAF6F0]/18 bg-[#282019] p-1"
            role="tablist"
            aria-label="Explore craftsmanship or leather aging"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'anatomy'}
              onClick={() => setMode('anatomy')}
              className={`rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 sm:text-[13px] ${
                mode === 'anatomy'
                  ? 'bg-[#FAF6F0] text-[#1D1712]'
                  : 'text-[#D8CBB8] hover:text-[#FAF6F0]'
              }`}
            >
              Bench anatomy
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'patina'}
              onClick={() => setMode('patina')}
              className={`rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 sm:text-[13px] ${
                mode === 'patina'
                  ? 'bg-[#FAF6F0] text-[#1D1712]'
                  : 'text-[#D8CBB8] hover:text-[#FAF6F0]'
              }`}
            >
              Patina over time
            </button>
          </div>
        </div>

        {mode === 'patina' ? (
          <PatinaExplorer variant="dark" />
        ) : (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14 lg:items-center">
            {/* Interactive Workshop Image with numbered hotspot pins */}
            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-xl border border-[#FAF6F0]/12 aspect-[4/3] bg-[#2B221B]">
                <img
                  src={CRAFT_WORKSHOP_IMAGE}
                  alt="Artisan hand-stitching thick saddle-tan vegetable-tanned leather on a stitching pony beside linen thread spools and awls"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,rgba(29,23,18,0.62)_0%,rgba(29,23,18,0)_38%)]"
                />

                {CRAFT_HOTSPOTS.map((spot) => {
                  const isSelected = spot.id === activeId;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => setActiveId(spot.id)}
                      aria-pressed={isSelected}
                      aria-label={`Inspect ${spot.index} ${spot.label}`}
                      style={{ left: spot.pinLeft, top: spot.pinTop }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums transition-transform duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9A06B] sm:h-10 sm:w-10 ${
                        isSelected
                          ? 'scale-110 bg-[#D9A06B] text-[#1D1712] ring-4 ring-[#D9A06B]/30'
                          : 'bg-[#1D1712]/82 text-[#FAF6F0] ring-1 ring-[#FAF6F0]/70 hover:scale-105 hover:bg-[#FAF6F0] hover:text-[#1D1712]'
                      }`}
                    >
                      {spot.index}
                    </button>
                  );
                })}

                <div className="pointer-events-none absolute bottom-3.5 left-4 right-4 flex items-center justify-between gap-3 text-xs text-[#FAF6F0]">
                  <span className="truncate">
                    <strong className="font-semibold tabular-nums text-[#D9A06B]">
                      {activeSpot.index}
                    </strong>{' '}
                    · {activeSpot.label}
                  </span>
                  <span className="text-[#FAF6F0]/75 hidden sm:inline shrink-0">
                    Select any point to inspect
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive Bidirectional Spec Accordion List */}
            <div className="lg:col-span-6">
              <p className="max-w-[54ch] text-[15px] leading-relaxed text-[#D8CBB8]">
                We skip coated split hides and synthetic linings that crack after
                a year. Click a bench point or material row below to inspect how
                each piece is finished before you buy.
              </p>

              <div
                className="mt-7 divide-y divide-[#FAF6F0]/14 border-y border-[#FAF6F0]/14"
                role="tablist"
                aria-label="Workshop construction details"
              >
                {localizedHotspots.map((spot) => {
                  const isActive = spot.id === activeId;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveId(spot.id)}
                      className={`group block w-full py-4 text-left transition-colors cursor-pointer ${
                        isActive ? 'bg-[#282019]/70 px-3 -mx-3 rounded-lg' : 'hover:bg-[#282019]/35 px-3 -mx-3 rounded-lg'
                      }`}
                    >
                      <div className="grid grid-cols-1 gap-1 sm:grid-cols-12 sm:items-baseline sm:gap-3">
                        <span
                          className={`text-xs font-medium tabular-nums sm:col-span-4 flex items-center gap-2.5 ${
                            isActive ? 'text-[#D9A06B]' : 'text-[#C4B5A0] group-hover:text-[#FAF6F0]'
                          }`}
                        >
                          <span className="opacity-75">{spot.index}</span>
                          <span className="text-sm font-medium">{spot.label}</span>
                        </span>
                        <span
                          className={`text-sm sm:col-span-8 ${
                            isActive ? 'text-[#FAF6F0] font-medium' : 'text-[#EFE7DA]/85'
                          }`}
                        >
                          {spot.summary}
                        </span>
                      </div>
                      {isActive && (
                        <p className="mt-2.5 text-[13px] leading-relaxed text-[#D8CBB8] sm:pl-[33.333%]">
                          {spot.detail}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={() => setMode('patina')}
                  className="inline-flex items-center gap-2 rounded-full border border-[#FAF6F0]/35 px-5 py-2.5 text-xs font-medium text-[#FAF6F0] transition-colors hover:bg-[#FAF6F0] hover:text-[#1D1712] cursor-pointer sm:text-[13px]"
                >
                  Preview 5-year patina
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <Link
                  to="/policies"
                  className="text-sm text-[#D8CBB8] underline underline-offset-4 hover:text-[#FAF6F0]"
                >
                  Shipping &amp; 30-day returns
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
