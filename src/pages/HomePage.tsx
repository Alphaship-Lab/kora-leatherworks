import { useState } from 'react';
import { Link } from '../context/RouterContext';
import {
  ALL_FINISHES,
  CATEGORIES,
  FINISH_STYLES,
  getProductById,
  HERO_BANNER_IMAGE,
  PRODUCTS,
  type ArtworkType,
  type CategoryName,
  type FinishName,
} from '../data/products';
import { CheckoutTransparencyBand } from '../components/CheckoutTransparencyBand';
import { CraftAnatomyBand } from '../components/CraftAnatomyBand';
import { OwnersJournalSection } from '../components/OwnersJournalSection';
import { ProductCard } from '../components/ProductCard';
import { StudioImage } from '../components/StudioImage';

const TOTE_CANONICAL_IMAGE = '/assets/aistudio/leather_tote_bag_ba89f0a0.jpeg';

const CATEGORY_PREVIEW: Record<
  CategoryName,
  {
    artwork: ArtworkType;
    finish: FinishName;
    imageUrl: string;
    alt: string;
    note: string;
  }
> = {
  Bags: {
    artwork: 'messenger',
    finish: 'Saddle Tan',
    imageUrl:
      '/assets/aistudio/full-grain_vegetable-tanned_leather_messenger_bag__f72c2a5c.jpeg',
    alt: 'Kora Leatherworks full-grain leather bags collection',
    note: 'Messengers, totes, and slings',
  },
  Wallets: {
    artwork: 'bifold',
    finish: 'Saddle Tan',
    imageUrl:
      '/assets/aistudio/slim_full-grain_vegetable-tanned_leather_bifold_wallet_643c2afd.jpeg',
    alt: 'Kora Leatherworks leather wallets collection',
    note: 'Bifolds and zip cardholders',
  },
  Travel: {
    artwork: 'weekender',
    finish: 'Espresso',
    imageUrl: '/assets/aistudio/leather_weekender_duffel_bag__d27cee4f.jpeg',
    alt: 'Kora Leatherworks leather travel bags collection',
    note: 'Carry-ons, dopp kits, and folios',
  },
  'Care & Accessories': {
    artwork: 'balm',
    finish: 'Saddle Tan',
    imageUrl:
      '/assets/aistudio/amber_glass_jar_of_natural_beeswax_leather_conditioner_balm_0027f598.jpeg',
    alt: 'Kora Leatherworks leather care balm and brush collection',
    note: 'Beeswax balm and horsehair brush',
  },
};

export function HomePage() {
  const [collectionPreviewFinish, setCollectionPreviewFinish] =
    useState<FinishName | null>(null);

  const featuredIds = [
    'field-messenger-15',
    'everyday-work-tote',
    'cabin-weekender',
    'slim-bifold-wallet',
  ];
  const bestsellers = featuredIds
    .map((id) => getProductById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="bg-[#F7F4EE]">
      {/* 1. Full-bleed wide 16:9 artisanal studio hero banner (stacked uncropped on mobile/tablet, overlaid on desktop) */}
      <section className="relative w-full overflow-hidden bg-[#1D1712] border-b border-[#DDD5C7] lg:min-h-[520px] lg:aspect-[16/9] lg:max-h-[680px] lg:flex lg:items-center">
        {/* Image Frame: uncropped 16:9 on mobile/tablet, full-bleed background on desktop */}
        <div className="relative w-full aspect-[16/9] overflow-hidden bg-[#1D1712] lg:absolute lg:inset-0 lg:aspect-auto lg:h-full">
          <img
            src={HERO_BANNER_IMAGE}
            alt="Kora Leatherworks collection: Saddle Tan messenger bag, deep Espresso cabin weekender, Charcoal compact sling, and bifold wallet on sunlit limestone and smoked oak counter"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />
          {/* Subtle bottom fade on mobile/tablet blending cleanly into the espresso copy block */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#1D1712] to-transparent lg:hidden"
          />
        </div>

        {/* Gentle dark-warm gradient scrim on the left (desktop overlay only) */}
        <div
          aria-hidden="true"
          className="hidden lg:block lg:absolute lg:inset-0 lg:bg-[linear-gradient(90deg,rgba(28,25,23,0.80)_0%,rgba(28,25,23,0.52)_38%,rgba(28,25,23,0.10)_64%,rgba(28,25,23,0)_100%)]"
        />

        {/* Editorial Copy Block */}
        <div className="relative z-10 mx-auto w-full max-w-[1280px] px-5 pt-4 pb-10 sm:px-8 sm:pt-6 sm:pb-12 lg:py-20">
          <div className="max-w-[540px]">
            <h1 className="font-display text-[clamp(2rem,4.6vw,4rem)] font-medium leading-[1.08] tracking-[-0.022em] text-[#F7F4EE] [text-wrap:balance]">
              Full-grain leather goods built to outlast your commute.
            </h1>
            <p className="mt-4 max-w-[44ch] text-[15px] leading-relaxed text-[#EFEAE1] sm:mt-5 sm:text-base">
              Small-batch bags cut from thick vegetable-tanned hides. Shipping
              and return terms are clear before you pay.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 sm:mt-8">
              <Link
                to="/shop"
                className="inline-block rounded-full bg-[#8C4A27] px-6 py-3 text-sm font-medium text-[#F7F4EE] transition-colors duration-150 hover:bg-[#743B1E] whitespace-nowrap"
              >
                Shop All Goods
              </Link>
              <Link
                to="/shop?category=Bags"
                className="text-sm font-medium text-[#F7F4EE] underline underline-offset-4 transition-colors duration-150 hover:text-[#DDD5C7] whitespace-nowrap"
              >
                Explore Bags
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
        {/* 2. Browse by Category */}
        <section className="py-14 sm:py-16">
          <div className="flex items-baseline justify-between gap-4 mb-7">
            <h2 className="font-display text-2xl font-medium text-[#1C1917] sm:text-3xl">
              Browse by <em className="italic font-normal">category</em>
            </h2>
            <Link
              to="/shop"
              className="text-sm text-[#57534E] underline underline-offset-4 hover:text-[#1C1917] whitespace-nowrap"
            >
              View all goods
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((category) => {
              const preview = CATEGORY_PREVIEW[category];
              const count = PRODUCTS.filter((p) => p.category === category).length;
              return (
                <Link
                  key={category}
                  to={`/shop?category=${encodeURIComponent(category)}`}
                  className="group flex flex-col"
                >
                  <div className="overflow-hidden rounded-xl border border-[#DDD5C7] bg-[#EFEAE1]">
                    <StudioImage
                      artworkType={preview.artwork}
                      finish={preview.finish}
                      baseFinish={preview.finish}
                      imageSrc={preview.imageUrl}
                      alt={preview.alt}
                      compact
                      className="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex items-baseline justify-between gap-2 pt-3">
                    <h3 className="font-display text-xl font-medium text-[#1C1917] group-hover:text-[#8C4A27] transition-colors">
                      {category}
                    </h3>
                    <span className="text-xs text-[#57534E] tabular-nums shrink-0">
                      {count} {count === 1 ? 'piece' : 'pieces'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#57534E]">{preview.note}</p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* 3. Featured Bestsellers Grid + Honest Swatch Preview Selector */}
        <section className="border-t border-[#DDD5C7] py-14 sm:py-16">
          <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium text-[#57534E]">
                Featured collection
              </p>
              <h2 className="mt-1 font-display text-3xl font-medium tracking-[-0.02em] text-[#1C1917] sm:text-4xl">
                Made to carry{' '}
                <em className="italic font-normal text-[#8C4A27]">for decades.</em>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div
                className="inline-flex items-center gap-1 rounded-full border border-[#DDD5C7] bg-[#EFEAE1] p-1"
                role="group"
                aria-label="Select colorway across featured goods"
              >
                <button
                  type="button"
                  onClick={() => setCollectionPreviewFinish(null)}
                  aria-pressed={collectionPreviewFinish === null}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    collectionPreviewFinish === null
                      ? 'bg-[#FFFFFF] text-[#1C1917]'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  Default
                </button>
                {ALL_FINISHES.map((finish) => {
                  const isActive = collectionPreviewFinish === finish;
                  return (
                    <button
                      key={finish}
                      type="button"
                      onClick={() => setCollectionPreviewFinish(finish)}
                      aria-pressed={isActive}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-[#FFFFFF] text-[#1C1917]'
                          : 'text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${FINISH_STYLES[finish].swatchClass}`}
                        aria-hidden="true"
                      />
                      <span className="hidden sm:inline">{finish}</span>
                    </button>
                  );
                })}
              </div>

              <Link
                to="/shop"
                className="text-sm text-[#57534E] underline underline-offset-4 hover:text-[#1C1917] whitespace-nowrap"
              >
                Shop all ({PRODUCTS.length})
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {bestsellers.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                previewFinish={collectionPreviewFinish}
              />
            ))}

            {/* 2-column dark spotlight card showing canonical Everyday Work Tote photo */}
            <article className="sm:col-span-2 lg:col-span-2 overflow-hidden rounded-xl bg-[#1C1917] text-[#F7F4EE] grid grid-cols-1 md:grid-cols-12 items-stretch">
              <div className="p-7 sm:p-9 md:col-span-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-medium text-[#D9A06B]">
                    Materials &amp; care
                  </p>
                  <h3 className="mt-2.5 font-display text-2xl font-medium leading-tight text-[#F7F4EE] sm:text-[2rem] [text-wrap:balance]">
                    Thick hides,{' '}
                    <em className="italic font-normal text-[#D9A06B]">honest</em>{' '}
                    hardware.
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#DDD5C7]">
                    Rolled bridle handles, reinforced corner gussets, and a
                    standing base sized for a 16-inch laptop—shown here in its
                    true Espresso hide.
                  </p>
                </div>
                <div className="mt-7 flex flex-wrap items-center gap-5">
                  <Link
                    to="/product/everyday-work-tote"
                    className="inline-block rounded-full border border-[#F7F4EE]/35 px-5 py-2.5 text-xs font-medium text-[#F7F4EE] transition-colors duration-150 hover:bg-[#F7F4EE] hover:text-[#1C1917] whitespace-nowrap sm:text-[13px]"
                  >
                    Inspect Work Tote
                  </Link>
                  <Link
                    to="/care"
                    className="text-xs font-medium text-[#DDD5C7] underline underline-offset-4 hover:text-[#F7F4EE] whitespace-nowrap sm:text-[13px]"
                  >
                    Care Guide
                  </Link>
                </div>
              </div>

              <div className="md:col-span-6 relative aspect-[4/3] md:aspect-auto md:min-h-[260px] bg-[#EFEAE1]">
                <img
                  src={TOTE_CANONICAL_IMAGE}
                  alt="Everyday Work Tote structured full-grain bridle leather bag in Espresso"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            </article>
          </div>
        </section>
      </div>

      {/* 4. Interactive Bench Anatomy & Patina Explorer */}
      <CraftAnatomyBand />

      <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
        {/* 5. Interactive Verified Buyer Journal + Guarantees */}
        <OwnersJournalSection />

        {/* 6. Interactive Checkout Transparency & Live Shipping Estimator */}
        <CheckoutTransparencyBand />
      </div>
    </div>
  );
}
