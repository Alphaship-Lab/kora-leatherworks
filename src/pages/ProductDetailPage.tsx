import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { ChevronLeft, ChevronRight, Heart, Star } from 'lucide-react';
import { Link } from '../context/RouterContext';
import { useStore } from '../context/StoreContext';
import {
  ALL_FINISHES,
  BALM_ADDON_USD,
  FINISH_STYLES,
  formatMoney,
  getProductById,
  MONOGRAM_ADDON_USD,
  type FinishName,
} from '../data/products';
import { MonogramPreview } from '../components/MonogramPreview';
import { RecentlyViewedStrip } from '../components/RecentlyViewedStrip';
import { StudioImage } from '../components/StudioImage';

interface ProductDetailPageProps {
  productId: string;
}

export function ProductDetailPage({ productId }: ProductDetailPageProps) {
  const {
    currency,
    addToBag,
    isWishlisted,
    toggleWishlist,
    recordViewed,
    registerRestockAlert,
    hasRestockAlert,
  } = useStore();

  const product = getProductById(productId);

  const [selectedFinish, setSelectedFinish] = useState<FinishName>(
    product?.baseFinish ?? product?.finishes[0] ?? 'Saddle Tan'
  );
  const [selectedGalleryIndex, setSelectedGalleryIndex] = useState<number>(0);
  const [addBalm, setAddBalm] = useState(false);
  const [addMonogram, setAddMonogram] = useState(false);
  const [monogramInitials, setMonogramInitials] = useState('');
  const [reviewFinishFilter, setReviewFinishFilter] = useState<'All' | FinishName>('All');

  const [restockEmail, setRestockEmail] = useState('');
  const [restockError, setRestockError] = useState<string | null>(null);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const mainCtaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!product) return;
    setSelectedFinish(product.baseFinish);
    setSelectedGalleryIndex(0);
    setAddBalm(false);
    setAddMonogram(false);
    setMonogramInitials('');
    setReviewFinishFilter('All');
    recordViewed(product.id);
  }, [product, recordViewed]);

  useEffect(() => {
    const target = mainCtaRef.current;
    if (
      !target ||
      !product ||
      product.stockStatus === 'sold_out' ||
      typeof IntersectionObserver === 'undefined'
    ) {
      setShowStickyBar(false);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const scrolledPast = !entry.isIntersecting && entry.boundingClientRect.top < 0;
        setShowStickyBar(scrolledPast);
      },
      { threshold: 0 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [product]);

  const filteredReviews = useMemo(() => {
    if (!product) return [];
    if (reviewFinishFilter === 'All') return product.reviews;
    return product.reviews.filter((review) => review.finish === reviewFinishFilter);
  }, [product, reviewFinishFilter]);

  const ratingStats = useMemo(() => {
    if (!product || product.reviews.length === 0) {
      return { average: 0, breakdown: [5, 4, 3, 2, 1].map((stars) => ({ stars, count: 0, pct: 0 })) };
    }
    const total = product.reviews.length;
    const sum = product.reviews.reduce((acc, r) => acc + r.rating, 0);
    const breakdown = [5, 4, 3, 2, 1].map((stars) => {
      const count = product.reviews.filter((r) => r.rating === stars).length;
      return { stars, count, pct: Math.round((count / total) * 100) };
    });
    return { average: sum / total, breakdown };
  }, [product]);

  if (!product) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-8">
        <h1 className="font-display text-3xl font-medium text-[#1C1917]">
          Product not found
        </h1>
        <p className="mt-2 text-sm text-[#57534E]">
          That piece may have been moved or retired from the current batch.
        </p>
        <Link
          to="/shop"
          className="mt-6 inline-block bg-[#8C4A27] px-5 py-3 text-sm font-medium text-[#F7F4EE] hover:bg-[#743B1E]"
        >
          Browse All Goods
        </Link>
      </div>
    );
  }

  const wishlisted = isWishlisted(product.id);
  const savedRestockEmail = hasRestockAlert(product.id);
  const isBalmProduct = product.id === 'beeswax-leather-balm';

  const unitTotalUSD =
    product.priceUSD +
    (addBalm && !isBalmProduct ? BALM_ADDON_USD : 0) +
    (addMonogram ? MONOGRAM_ADDON_USD : 0);

  const handleAdd = () => {
    addToBag({
      product,
      finish: selectedFinish,
      addBalm: addBalm && !isBalmProduct,
      addMonogram,
      monogramInitials,
    });
  };

  const handleRestockSubmit = (event: FormEvent) => {
    event.preventDefault();
    const cleaned = restockEmail.trim();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setRestockError('Enter a valid email address.');
      return;
    }
    setRestockError(null);
    registerRestockAlert(product.id, cleaned);
    setRestockEmail('');
  };

  const stockLabel =
    product.stockStatus === 'sold_out'
      ? 'Sold out'
      : product.stockStatus === 'low_stock'
        ? `Low stock — ${product.stockCount ?? 2} left`
        : 'In stock';

  return (
    <>
      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-8 sm:py-12">
        <nav aria-label="Breadcrumb" className="mb-6 text-xs text-[#57534E]">
          <Link to="/" className="hover:text-[#1C1917] hover:underline underline-offset-4">
            Home
          </Link>
          <span className="mx-2">/</span>
          <Link
            to={`/shop?category=${encodeURIComponent(product.category)}`}
            className="hover:text-[#1C1917] hover:underline underline-offset-4"
          >
            {product.category}
          </Link>
          <span className="mx-2">/</span>
          <span className="text-[#1C1917]">{product.name}</span>
        </nav>

        {/* 2-Column PDP matching reference layout */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Vertical thumbnails + sunlit sand main 4:3 frame */}
          <div className="lg:col-span-7">
            {(() => {
              const slides = product.gallery;
              const safeIndex = Math.min(Math.max(selectedGalleryIndex, 0), slides.length - 1);
              const activeSlide = slides[safeIndex];
              const isDifferentFromShownPhoto = selectedFinish !== product.baseFinish;

              const goPrev = () => {
                setSelectedGalleryIndex((safeIndex - 1 + slides.length) % slides.length);
              };
              const goNext = () => {
                setSelectedGalleryIndex((safeIndex + 1) % slides.length);
              };

              return (
                <div className="flex flex-col-reverse gap-3.5 sm:flex-row sm:gap-4">
                  {/* Vertical thumbnails on desktop/tablet, 3-column row on mobile */}
                  <div
                    className="grid grid-cols-3 gap-3 sm:flex sm:w-24 sm:flex-col sm:shrink-0"
                    role="group"
                    aria-label="Gallery views"
                  >
                    {slides.map((slide, idx) => {
                      const isSelected = idx === safeIndex;
                      return (
                        <button
                          key={slide.id}
                          type="button"
                          onClick={() => setSelectedGalleryIndex(idx)}
                          aria-pressed={isSelected}
                          aria-label={`View ${slide.caption}`}
                          className={`overflow-hidden rounded-lg border text-left transition-all cursor-pointer bg-[#FFFFFF] ${
                            isSelected
                              ? 'border-[#8C4A27] ring-1 ring-[#8C4A27]'
                              : 'border-[#DDD5C7] hover:border-[#1C1917]'
                          }`}
                        >
                          <StudioImage
                            artworkType={product.artworkType}
                            finish={product.baseFinish}
                            baseFinish={product.baseFinish}
                            imageSrc={slide.src}
                            alt={slide.alt}
                            imgClass={slide.imgClass}
                            compact
                          />
                          <span className="block border-t border-[#DDD5C7] px-2 py-1 text-[10px] leading-tight text-[#57534E] truncate">
                            {slide.caption}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Main strict 4:3 product image frame */}
                  <div className="flex-1 min-w-0">
                    <div className="relative overflow-hidden rounded-2xl border border-[#DDD5C7] bg-[#EFEAE1]">
                      <StudioImage
                        artworkType={product.artworkType}
                        finish={selectedFinish}
                        baseFinish={product.baseFinish}
                        imageSrc={activeSlide.src}
                        alt={activeSlide.alt}
                        imgClass={activeSlide.imgClass}
                        label={`${product.name} — ${product.baseFinish}`}
                      />

                      <span className="pointer-events-none absolute top-3.5 left-3.5 rounded-full bg-[#F7F4EE]/92 px-3 py-1 text-[11px] font-medium text-[#1C1917]">
                        {activeSlide.caption}
                      </span>

                      <div className="absolute bottom-3.5 left-3.5 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={goPrev}
                          aria-label="Previous image"
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F7F4EE]/92 text-[#1C1917] hover:bg-[#FFFFFF] cursor-pointer"
                        >
                          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={goNext}
                          aria-label="Next image"
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F7F4EE]/92 text-[#1C1917] hover:bg-[#FFFFFF] cursor-pointer"
                        >
                          <ChevronRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <span className="pointer-events-none absolute bottom-3.5 right-3.5 rounded-full bg-[#1C1917]/75 px-2.5 py-1 text-[11px] font-medium tabular-nums text-[#F7F4EE]">
                        {safeIndex + 1} / {slides.length}
                      </span>
                    </div>

                    {isDifferentFromShownPhoto && (
                      <p
                        aria-live="polite"
                        className="mt-2.5 text-xs text-[#57534E]"
                      >
                        Selected:{' '}
                        <span className="font-medium text-[#1C1917]">
                          {selectedFinish}
                        </span>{' '}
                        (Shown in {product.baseFinish})
                      </p>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl font-medium leading-tight text-[#1C1917] sm:text-4xl">
                  {product.name}
                </h1>
                <div className="mt-2 flex items-center gap-3 text-sm">
                  <span className="font-semibold text-[#1C1917] tabular-nums text-lg">
                    {formatMoney(product.priceUSD, currency)}
                  </span>
                  <span className="text-[#DDD5C7]" aria-hidden="true">
                    ·
                  </span>
                  <span
                    className={
                      product.stockStatus === 'low_stock'
                        ? 'font-medium text-[#8C4A27]'
                        : 'text-[#57534E]'
                    }
                  >
                    {stockLabel}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-pressed={wishlisted}
                aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                className="flex h-10 w-10 items-center justify-center border border-[#DDD5C7] bg-[#FFFFFF] text-[#1C1917] hover:border-[#8C4A27] hover:text-[#8C4A27] cursor-pointer shrink-0"
              >
                <Heart
                  className="h-[18px] w-[18px]"
                  strokeWidth={1.6}
                  fill={wishlisted ? '#8C4A27' : 'none'}
                  color={wishlisted ? '#8C4A27' : 'currentColor'}
                  aria-hidden="true"
                />
              </button>
            </div>

            <p className="mt-4 text-[15px] leading-relaxed text-[#57534E]">
              {product.summary}
            </p>

            {/* Finish Swatches */}
            <div className="mt-6 border-t border-[#DDD5C7] pt-5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#57534E]">Finish</span>
                <span className="font-medium text-[#1C1917]">{selectedFinish}</span>
              </div>
              <div className="mt-2.5 flex items-center gap-3" role="group" aria-label="Select finish">
                {product.finishes.map((finish) => {
                  const isSelected = finish === selectedFinish;
                  const style = FINISH_STYLES[finish];
                  return (
                    <button
                      key={finish}
                      type="button"
                      onClick={() => setSelectedFinish(finish)}
                      aria-pressed={isSelected}
                      aria-label={finish}
                      title={finish}
                      className={`flex h-9 w-9 items-center justify-center rounded-full cursor-pointer transition-colors ${
                        isSelected
                          ? 'ring-2 ring-[#1C1917] ring-offset-2 ring-offset-[#F7F4EE]'
                          : 'ring-1 ring-[#DDD5C7] hover:ring-[#8C4A27]'
                      }`}
                    >
                      <span className={`block h-7 w-7 rounded-full ${style.swatchClass}`} />
                    </button>
                  );
                })}
              </div>
              {selectedFinish !== product.baseFinish && (
                <p aria-live="polite" className="mt-2.5 text-xs text-[#57534E]">
                  Selected:{' '}
                  <span className="font-medium text-[#1C1917]">
                    {selectedFinish}
                  </span>{' '}
                  (Shown in {product.baseFinish})
                </p>
              )}
            </div>

            {/* Optional Add-Ons */}
            {product.stockStatus !== 'sold_out' && (
              <div className="mt-6 space-y-3 border-t border-[#DDD5C7] pt-5">
                <p className="text-xs font-semibold text-[#1C1917]">Optional Add-Ons</p>

                {!isBalmProduct && (
                  <label className="flex items-start gap-3 border border-[#DDD5C7] bg-[#FFFFFF] p-3.5 text-sm cursor-pointer hover:border-[#8C4A27]/60">
                    <input
                      type="checkbox"
                      checked={addBalm}
                      onChange={(event) => setAddBalm(event.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#8C4A27] cursor-pointer"
                    />
                    <span className="flex-1 text-[#1C1917]">
                      Add Beeswax Leather Balm{' '}
                      <span className="text-[#57534E] tabular-nums">
                        (+{formatMoney(BALM_ADDON_USD, currency)})
                      </span>
                    </span>
                  </label>
                )}

                <div className="border border-[#DDD5C7] bg-[#FFFFFF] p-3.5">
                  <label className="flex items-start gap-3 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={addMonogram}
                      onChange={(event) => setAddMonogram(event.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#8C4A27] cursor-pointer"
                    />
                    <span className="flex-1 text-[#1C1917]">
                      Add Blind-Deboss Monogramming{' '}
                      <span className="text-[#57534E] tabular-nums">
                        (+{formatMoney(MONOGRAM_ADDON_USD, currency)})
                      </span>
                    </span>
                  </label>

                  {addMonogram && (
                    <div className="mt-3 pl-7">
                      <label htmlFor="monogram-input" className="block text-xs text-[#57534E]">
                        Up to 3 letters (A–Z)
                      </label>
                      <input
                        id="monogram-input"
                        type="text"
                        maxLength={3}
                        value={monogramInitials}
                        onChange={(event) =>
                          setMonogramInitials(
                            event.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3)
                          )
                        }
                        placeholder="e.g. DOK"
                        className="mt-1.5 w-28 border border-[#DDD5C7] bg-[#F7F4EE] px-3 py-1.5 text-sm font-medium uppercase tracking-widest text-[#1C1917] focus:border-[#8C4A27] focus:outline-none"
                      />
                      <MonogramPreview
                        initials={monogramInitials}
                        finish={selectedFinish}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Main CTA or Restock Notification */}
            <div ref={mainCtaRef} className="mt-6">
              {product.stockStatus === 'sold_out' ? (
                <div className="border border-[#DDD5C7] bg-[#EFEAE1] p-4">
                  {savedRestockEmail ? (
                    <div className="text-sm text-[#1C1917]">
                      <p className="font-medium">Restock alert saved</p>
                      <p className="mt-1 text-xs text-[#57534E]">
                        We will email {savedRestockEmail} when the next batch of {product.name} is ready.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleRestockSubmit}>
                      <label htmlFor="restock-email" className="block text-sm font-medium text-[#1C1917]">
                        Next batch arriving soon
                      </label>
                      <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                        <input
                          id="restock-email"
                          type="email"
                          value={restockEmail}
                          onChange={(event) => setRestockEmail(event.target.value)}
                          placeholder="you@example.com"
                          className="flex-1 border border-[#DDD5C7] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#57534E] focus:border-[#8C4A27] focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="bg-[#1C1917] px-4 py-2.5 text-sm font-medium text-[#F7F4EE] hover:bg-[#33312F] cursor-pointer whitespace-nowrap"
                        >
                          Notify me when back in stock
                        </button>
                      </div>
                      {restockError && (
                        <p role="alert" className="mt-2 text-xs text-[#8C4A27]">
                          {restockError}
                        </p>
                      )}
                    </form>
                  )}
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleAdd}
                    className="w-full bg-[#8C4A27] px-6 py-3.5 text-sm font-medium text-[#F7F4EE] transition-colors duration-150 hover:bg-[#743B1E] cursor-pointer tabular-nums"
                  >
                    Add to Bag · {formatMoney(unitTotalUSD, currency)}
                  </button>
                  <p className="mt-2.5 text-xs text-[#57534E]">
                    Free standard shipping over {formatMoney(200, currency)} · 30-day returns on unused items.
                  </p>
                </>
              )}
            </div>

            {/* Clean Spec Table */}
            <div className="mt-8 border-t border-[#DDD5C7] pt-6">
              <h2 className="text-xs font-semibold text-[#1C1917] mb-3">
                Specifications
              </h2>
              <dl className="divide-y divide-[#DDD5C7] border-y border-[#DDD5C7] text-sm">
                <div className="grid grid-cols-3 gap-4 py-2.5">
                  <dt className="text-[#57534E]">Dimensions</dt>
                  <dd className="col-span-2 text-[#1C1917]">{product.specs.dimensions}</dd>
                </div>
                <div className="grid grid-cols-3 gap-4 py-2.5">
                  <dt className="text-[#57534E]">Material</dt>
                  <dd className="col-span-2 text-[#1C1917]">{product.specs.material}</dd>
                </div>
                <div className="grid grid-cols-3 gap-4 py-2.5">
                  <dt className="text-[#57534E]">Lining</dt>
                  <dd className="col-span-2 text-[#1C1917]">{product.specs.lining}</dd>
                </div>
                <div className="grid grid-cols-3 gap-4 py-2.5">
                  <dt className="text-[#57534E]">Weight</dt>
                  <dd className="col-span-2 text-[#1C1917] tabular-nums">{product.specs.weight}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        {/* High-Contrast Scannable Reviews Section */}
        <section className="mt-16 border-t border-[#DDD5C7] pt-12 sm:mt-20" aria-labelledby="reviews-heading">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="reviews-heading" className="font-display text-2xl font-medium text-[#1C1917] sm:text-3xl">
              Customer reviews
            </h2>
            <span className="text-xs font-medium text-[#57534E]">
              100% verified buyers
            </span>
          </div>

          {/* 2-Column Summary Bar */}
          <div className="grid grid-cols-1 gap-8 border border-[#DDD5C7] bg-[#FFFFFF] p-6 sm:p-8 md:grid-cols-12 md:items-center">
            <div className="md:col-span-5 md:border-r md:border-[#DDD5C7] md:pr-8">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-5xl font-medium leading-none tabular-nums text-[#1C1917]">
                  {ratingStats.average.toFixed(1)}
                </span>
                <span className="text-lg font-medium text-[#57534E] tabular-nums">
                  / 5.0
                </span>
              </div>

              <div
                className="mt-3 flex items-center gap-1"
                aria-label={`${ratingStats.average.toFixed(1)} out of 5 stars`}
              >
                {[1, 2, 3, 4, 5].map((index) => {
                  const filled = index <= Math.round(ratingStats.average);
                  return (
                    <Star
                      key={index}
                      className="h-4 w-4"
                      strokeWidth={1.6}
                      fill={filled ? '#8C4A27' : 'none'}
                      color={filled ? '#8C4A27' : '#C5B8A5'}
                      aria-hidden="true"
                    />
                  );
                })}
              </div>

              <p className="mt-3 text-sm font-medium text-[#1C1917]">
                Based on {product.reviews.length} verified{' '}
                {product.reviews.length === 1 ? 'review' : 'reviews'}
              </p>
              <p className="mt-0.5 text-xs text-[#57534E]">
                100% verified buyers · Unedited text submissions
              </p>
            </div>

            <div className="md:col-span-7 space-y-2.5">
              {ratingStats.breakdown.map((row) => (
                <div key={row.stars} className="flex items-center gap-3 text-sm">
                  <span className="w-10 font-medium text-[#1C1917] tabular-nums shrink-0">
                    {row.stars}★
                  </span>
                  <div
                    className="h-2.5 flex-1 overflow-hidden bg-[#EFEAE1] border border-[#DDD5C7]/60"
                    role="progressbar"
                    aria-valuenow={row.pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${row.stars} star reviews`}
                  >
                    <div
                      className="h-full bg-[#8C4A27] transition-all duration-200"
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                  <span className="w-8 text-right font-medium text-[#1C1917] tabular-nums shrink-0">
                    {row.count}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Finish Filter Pills */}
          <div
            className="mt-6 flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Filter reviews by finish"
          >
            <button
              type="button"
              role="tab"
              aria-selected={reviewFinishFilter === 'All'}
              onClick={() => setReviewFinishFilter('All')}
              className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                reviewFinishFilter === 'All'
                  ? 'border-[#1C1917] bg-[#1C1917] text-[#F7F4EE]'
                  : 'border-[#DDD5C7] bg-[#FFFFFF] text-[#1C1917] hover:border-[#8C4A27]'
              }`}
            >
              All Finishes
            </button>
            {ALL_FINISHES.map((finish) => {
              const isSelected = reviewFinishFilter === finish;
              const style = FINISH_STYLES[finish];
              return (
                <button
                  key={finish}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setReviewFinishFilter(finish)}
                  className={`flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'border-[#1C1917] bg-[#1C1917] text-[#F7F4EE]'
                      : 'border-[#DDD5C7] bg-[#FFFFFF] text-[#1C1917] hover:border-[#8C4A27]'
                  }`}
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${style.swatchClass} ${
                      isSelected ? 'ring-1 ring-[#F7F4EE]/60' : ''
                    }`}
                    aria-hidden="true"
                  />
                  {finish}
                </button>
              );
            })}
          </div>

          {/* Individual Review Cards */}
          {filteredReviews.length === 0 ? (
            <div className="mt-6 border border-[#DDD5C7] bg-[#FFFFFF] p-6 text-sm text-[#57534E]">
              No reviews yet for the {reviewFinishFilter} finish.
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-4">
              {filteredReviews.map((review) => {
                const finishStyle = FINISH_STYLES[review.finish];
                return (
                  <article
                    key={review.id}
                    className="border border-[#DDD5C7] bg-[#FFFFFF] p-5 sm:p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div
                        className="flex items-center gap-0.5"
                        aria-label={`${review.rating} out of 5 stars`}
                      >
                        {[1, 2, 3, 4, 5].map((index) => (
                          <Star
                            key={index}
                            className="h-3.5 w-3.5"
                            strokeWidth={1.6}
                            fill={index <= review.rating ? '#8C4A27' : 'none'}
                            color={index <= review.rating ? '#8C4A27' : '#C5B8A5'}
                            aria-hidden="true"
                          />
                        ))}
                        <span className="ml-1.5 text-xs font-semibold tabular-nums text-[#1C1917]">
                          {review.rating}.0
                        </span>
                      </div>
                      <span className="text-xs text-[#57534E]">{review.date}</span>
                    </div>

                    <h3 className="mt-3 text-base font-semibold leading-snug text-[#1C1917]">
                      {review.title}
                    </h3>
                    <p className="mt-2 max-w-[72ch] text-sm leading-[1.65] text-[#44403C]">
                      {review.body}
                    </p>

                    <footer className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#EFEAE1] pt-3 text-xs text-[#57534E]">
                      <span className="font-medium text-[#1C1917]">{review.author}</span>
                      <span className="rounded-sm bg-[#EFEAE1] px-2 py-0.5 font-medium text-[#1C1917]">
                        Verified Buyer
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[#57534E]">
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${finishStyle.swatchClass}`}
                          aria-hidden="true"
                        />
                        {review.finish}
                      </span>
                    </footer>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Recently Viewed */}
        <div className="mt-16 pb-16 sm:mt-20">
          <RecentlyViewedStrip excludeId={product.id} />
        </div>
      </div>

      {/* Sticky bottom Add to Bag bar */}
      {product.stockStatus !== 'sold_out' && (
        <div
          className={`fixed inset-x-0 bottom-0 z-30 border-t border-[#DDD5C7] bg-[#F7F4EE]/95 backdrop-blur-xs transition-all duration-200 ease-out ${
            showStickyBar
              ? 'translate-y-0 opacity-100 pointer-events-auto'
              : 'translate-y-full opacity-0 pointer-events-none'
          }`}
        >
          <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-3 sm:px-8">
            <div className="min-w-0">
              <p className="font-display text-lg font-medium leading-tight text-[#1C1917] truncate">
                {product.name}
              </p>
              <p className="text-xs text-[#57534E] tabular-nums">
                {selectedFinish} · {formatMoney(unitTotalUSD, currency)}
              </p>
            </div>
            <button
              type="button"
              onClick={handleAdd}
              className="bg-[#8C4A27] px-5 py-2.5 text-sm font-medium text-[#F7F4EE] hover:bg-[#743B1E] cursor-pointer whitespace-nowrap shrink-0"
            >
              Add to Bag
            </button>
          </div>
        </div>
      )}
    </>
  );
}
