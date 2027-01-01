import { useMemo, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { Link } from '../context/RouterContext';
import { useStore } from '../context/StoreContext';
import {
  ALL_FINISHES,
  FINISH_STYLES,
  formatMoney,
  FREE_SHIPPING_THRESHOLD_USD,
  PRODUCTS,
  STANDARD_SHIPPING_USD,
  type FinishName,
  type Product,
} from '../data/products';
import { StudioImage } from './StudioImage';

interface EnrichedReview {
  id: string;
  author: string;
  rating: 4 | 5;
  finish: FinishName;
  date: string;
  title: string;
  body: string;
  product: Product;
}

const MAX_LIST_VISIBLE = 4;

export function OwnersJournalSection() {
  const { currency } = useStore();
  const [finishFilter, setFinishFilter] = useState<'All' | FinishName>('All');
  const [activeIndex, setActiveIndex] = useState(0);
  const [showAllInList, setShowAllInList] = useState(false);

  const allReviews = useMemo<EnrichedReview[]>(() => {
    const list: EnrichedReview[] = [];
    for (const product of PRODUCTS) {
      for (const review of product.reviews) {
        list.push({ ...review, product });
      }
    }
    // Put signature flagship reviews first for balanced initial display
    const preferredOrder = ['fm-1', 'cw-1', 'wt-1', 'sb-1', 'cs-1', 'dk-1'];
    return list.sort((a, b) => {
      const ia = preferredOrder.indexOf(a.id);
      const ib = preferredOrder.indexOf(b.id);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return 0;
    });
  }, []);

  const totalCount = allReviews.length;
  const averageRating =
    totalCount > 0
      ? allReviews.reduce((sum, item) => sum + item.rating, 0) / totalCount
      : 0;

  const filteredReviews = useMemo(() => {
    if (finishFilter === 'All') return allReviews;
    return allReviews.filter((review) => review.finish === finishFilter);
  }, [allReviews, finishFilter]);

  const safeIndex =
    filteredReviews.length > 0
      ? Math.min(activeIndex, filteredReviews.length - 1)
      : 0;
  const featured = filteredReviews[safeIndex];

  const handleFilterChange = (next: 'All' | FinishName) => {
    setFinishFilter(next);
    setActiveIndex(0);
    setShowAllInList(false);
  };

  const handlePrev = () => {
    if (filteredReviews.length === 0) return;
    setActiveIndex(
      (prev) => (prev - 1 + filteredReviews.length) % filteredReviews.length
    );
  };

  const handleNext = () => {
    if (filteredReviews.length === 0) return;
    setActiveIndex((prev) => (prev + 1) % filteredReviews.length);
  };

  const listItems = showAllInList
    ? filteredReviews
    : filteredReviews.slice(0, MAX_LIST_VISIBLE);
  const remainingCount = filteredReviews.length - listItems.length;

  const featuredDifferentColorway =
    featured && featured.finish !== featured.product.baseFinish;

  return (
    <section
      aria-labelledby="owners-heading"
      className="py-16 sm:py-22"
    >
      {/* Top Hierarchy Header + Rating + Clean Finish Filter */}
      <div className="flex flex-col gap-6 border-b border-[#DDD5C7] pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-medium text-[#57534E]">
            Verified buyers · Unedited notes
          </p>
          <h2
            id="owners-heading"
            className="mt-1.5 font-display text-3xl font-medium tracking-[-0.022em] text-[#1C1917] sm:text-4xl lg:text-[2.6rem] [text-wrap:balance]"
          >
            Owners write back{' '}
            <em className="italic font-normal text-[#8C4A27]">years later.</em>
          </h2>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-5 lg:justify-end">
          {/* Segmented Finish Filter */}
          <div
            className="inline-flex items-center gap-1 rounded-full border border-[#DDD5C7] bg-[#EFEAE1] p-1"
            role="tablist"
            aria-label="Filter buyer reviews by leather finish"
          >
            <button
              type="button"
              role="tab"
              aria-selected={finishFilter === 'All'}
              onClick={() => handleFilterChange('All')}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                finishFilter === 'All'
                  ? 'bg-[#FFFFFF] text-[#1C1917]'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              All ({totalCount})
            </button>
            {ALL_FINISHES.map((finish) => {
              const isSelected = finishFilter === finish;
              return (
                <button
                  key={finish}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleFilterChange(finish)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isSelected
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

          {/* Score Anchor */}
          <div className="flex items-center gap-3">
            <span className="font-display text-4xl font-medium tabular-nums text-[#1C1917] leading-none">
              {averageRating.toFixed(1)}
            </span>
            <div className="text-xs text-[#57534E]">
              <div
                className="flex items-center gap-0.5 mb-0.5"
                aria-label={`${averageRating.toFixed(1)} out of 5 stars`}
              >
                {[1, 2, 3, 4, 5].map((index) => (
                  <Star
                    key={index}
                    className="h-3.5 w-3.5"
                    strokeWidth={1.6}
                    fill={index <= Math.round(averageRating) ? '#8C4A27' : 'none'}
                    color={index <= Math.round(averageRating) ? '#8C4A27' : '#C5B8A5'}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <span className="tabular-nums">{totalCount} reviews</span>
            </div>
          </div>
        </div>
      </div>

      {/* Asymmetric Interactive Spotlight + Review Index */}
      {featured && (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10 lg:items-start">
          {/* Left: Featured Review Journal Entry */}
          <article className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-[#DDD5C7] bg-[#EFEAE1] p-6 sm:p-9">
            <div>
              <div className="flex items-center justify-between gap-4">
                <div
                  className="flex items-center gap-1"
                  aria-label={`${featured.rating} out of 5 stars`}
                >
                  {[1, 2, 3, 4, 5].map((index) => (
                    <Star
                      key={index}
                      className="h-4 w-4"
                      strokeWidth={1.6}
                      fill={index <= featured.rating ? '#8C4A27' : 'none'}
                      color={index <= featured.rating ? '#8C4A27' : '#C5B8A5'}
                      aria-hidden="true"
                    />
                  ))}
                  <span className="ml-2 text-xs font-medium tabular-nums text-[#57534E]">
                    {featured.rating}.0 · {featured.date}
                  </span>
                </div>

                {/* Prev / Next Navigation */}
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-[#57534E] tabular-nums mr-1">
                    {safeIndex + 1} / {filteredReviews.length}
                  </span>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous buyer review"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DDD5C7] bg-[#F7F4EE] text-[#1C1917] transition-colors hover:border-[#1C1917] hover:bg-[#1C1917] hover:text-[#F7F4EE] cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next buyer review"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DDD5C7] bg-[#F7F4EE] text-[#1C1917] transition-colors hover:border-[#1C1917] hover:bg-[#1C1917] hover:text-[#F7F4EE] cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <h3 className="mt-6 font-display text-2xl font-medium leading-[1.18] tracking-[-0.015em] text-[#1C1917] sm:text-[2rem] [text-wrap:balance]">
                “{featured.title}”
              </h3>
              <p className="mt-4 max-w-[60ch] text-[15px] leading-[1.68] text-[#44403C] sm:text-base">
                {featured.body}
              </p>

              <p className="mt-5 text-xs text-[#57534E]">
                <span className="font-semibold text-[#1C1917]">
                  {featured.author}
                </span>{' '}
                · Verified Buyer · {featured.finish}
              </p>
            </div>

            {/* Linked canonical 4:3 product reference strip */}
            <div className="mt-8 border-t border-[#DDD5C7] pt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Link
                to={`/product/${featured.product.id}`}
                className="group flex items-center gap-4 min-w-0"
              >
                <div className="w-24 shrink-0 overflow-hidden rounded-lg border border-[#DDD5C7] bg-[#F7F4EE]">
                  <StudioImage
                    artworkType={featured.product.artworkType}
                    finish={featured.finish}
                    baseFinish={featured.product.baseFinish}
                    imageSrc={featured.product.imageUrl}
                    alt={featured.product.imageAlt}
                    compact
                    className="transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-lg font-medium leading-tight text-[#1C1917] group-hover:text-[#8C4A27] transition-colors truncate">
                    {featured.product.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[#57534E] tabular-nums">
                    {formatMoney(featured.product.priceUSD, currency)} ·{' '}
                    {featured.product.category}
                  </p>
                  {featuredDifferentColorway && (
                    <p className="mt-1 text-[11px] text-[#57534E]">
                      Selected: {featured.finish} (Shown in{' '}
                      {featured.product.baseFinish})
                    </p>
                  )}
                </div>
              </Link>

              <Link
                to={`/product/${featured.product.id}`}
                className="inline-flex items-center gap-1.5 self-start sm:self-center text-xs font-medium text-[#1C1917] underline underline-offset-4 hover:text-[#8C4A27] whitespace-nowrap shrink-0"
              >
                Inspect piece
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </article>

          {/* Right: Calm Hairline-Divided Selectable Index */}
          <div className="lg:col-span-5 flex flex-col">
            <p className="mb-3 text-xs font-medium text-[#57534E]">
              Select a note to read in full
            </p>
            <div
              className="divide-y divide-[#DDD5C7] border-y border-[#DDD5C7]"
              role="listbox"
              aria-label="Buyer review notes"
            >
              {listItems.map((review, idx) => {
                const isActive = review.id === featured.id;
                return (
                  <button
                    key={review.id}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onClick={() => setActiveIndex(idx)}
                    className={`w-full py-4 text-left transition-colors duration-150 cursor-pointer rounded-md px-3 -mx-3 ${
                      isActive
                        ? 'bg-[#FFFFFF]'
                        : 'hover:bg-[#EFEAE1]/65'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p
                          className={`font-display text-lg font-medium leading-snug ${
                            isActive ? 'text-[#8C4A27]' : 'text-[#1C1917]'
                          }`}
                        >
                          {review.title}
                        </p>
                        <p className="mt-1 text-xs text-[#57534E] truncate">
                          <span className="font-medium text-[#1C1917]">
                            {review.author}
                          </span>{' '}
                          · {review.finish} · {review.product.name}
                        </p>
                      </div>
                      <span className="text-xs font-medium tabular-nums text-[#57534E] shrink-0 pt-1">
                        {review.rating}.0★
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {remainingCount > 0 && (
              <button
                type="button"
                onClick={() => setShowAllInList(true)}
                className="mt-4 self-start text-xs font-medium text-[#1C1917] underline underline-offset-4 hover:text-[#8C4A27] cursor-pointer"
              >
                Show {remainingCount} more{' '}
                {remainingCount === 1 ? 'review' : 'reviews'}
              </button>
            )}
            {showAllInList && filteredReviews.length > MAX_LIST_VISIBLE && (
              <button
                type="button"
                onClick={() => setShowAllInList(false)}
                className="mt-4 self-start text-xs font-medium text-[#57534E] underline underline-offset-4 hover:text-[#1C1917] cursor-pointer"
              >
                Collapse list
              </button>
            )}
          </div>
        </div>
      )}

      {/* Calm 3-column Store Promises directly supporting owner reviews */}
      <div className="mt-12 grid grid-cols-1 gap-6 border-t border-[#DDD5C7] pt-8 sm:grid-cols-3 sm:gap-8">
        <div>
          <h3 className="font-display text-lg font-medium text-[#1C1917]">
            30-day unused returns
          </h3>
          <p className="mt-1 text-[13px] leading-relaxed text-[#57534E]">
            Return uncreased items in original packaging for a full refund to your payment method.
          </p>
        </div>
        <div>
          <h3 className="font-display text-lg font-medium text-[#1C1917]">
            Clear shipping upfront
          </h3>
          <p className="mt-1 text-[13px] leading-relaxed text-[#57534E] tabular-nums">
            Free standard over {formatMoney(FREE_SHIPPING_THRESHOLD_USD, currency)}, or{' '}
            {formatMoney(STANDARD_SHIPPING_USD, currency)} flat below that threshold.
          </p>
        </div>
        <div>
          <h3 className="font-display text-lg font-medium text-[#1C1917]">
            Stitching &amp; brass repairs
          </h3>
          <p className="mt-1 text-[13px] leading-relaxed text-[#57534E]">
            Write to hello@koraleather.example with your order number if a seam or buckle fails.
          </p>
        </div>
      </div>
    </section>
  );
}
