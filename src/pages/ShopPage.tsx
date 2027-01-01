import { useMemo, useState } from 'react';
import { useRouter } from '../context/RouterContext';
import { useStore } from '../context/StoreContext';
import {
  ALL_FINISHES,
  CATEGORIES,
  FINISH_STYLES,
  formatMoney,
  PRODUCTS,
  type CategoryName,
  type FinishName,
} from '../data/products';
import { ProductCard } from '../components/ProductCard';

type SortOption = 'featured' | 'price_asc' | 'price_desc';

export function ShopPage() {
  const { getSearchParam, navigate } = useRouter();
  const { currency } = useStore();

  const categoryParam = getSearchParam('category') as CategoryName | null;
  const finishParam = getSearchParam('finish') as FinishName | null;
  const maxPriceParam = getSearchParam('maxPrice');
  const maxPrice = maxPriceParam ? Number(maxPriceParam) : null;

  const activeCategory: 'All' | CategoryName =
    categoryParam && CATEGORIES.includes(categoryParam) ? categoryParam : 'All';
  const activeFinish: 'All Finishes' | FinishName =
    finishParam && ALL_FINISHES.includes(finishParam) ? finishParam : 'All Finishes';

  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const updateFilters = (next: {
    category?: 'All' | CategoryName;
    finish?: 'All Finishes' | FinishName;
    maxPrice?: number | null;
  }) => {
    const params = new URLSearchParams();
    const cat = next.category !== undefined ? next.category : activeCategory;
    const fin = next.finish !== undefined ? next.finish : activeFinish;
    const priceCap = next.maxPrice !== undefined ? next.maxPrice : maxPrice;

    if (cat !== 'All') params.set('category', cat);
    if (fin !== 'All Finishes') params.set('finish', fin);
    if (priceCap && !Number.isNaN(priceCap)) params.set('maxPrice', String(priceCap));

    const qs = params.toString();
    navigate(qs ? `/shop?${qs}` : '/shop', { replace: true });
  };

  const filteredProducts = useMemo(() => {
    const list = PRODUCTS.filter((product) => {
      if (activeCategory !== 'All' && product.category !== activeCategory) return false;
      if (activeFinish !== 'All Finishes' && !product.finishes.includes(activeFinish)) {
        return false;
      }
      if (maxPrice && !Number.isNaN(maxPrice) && product.priceUSD > maxPrice) return false;
      return true;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.priceUSD - b.priceUSD);
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => b.priceUSD - a.priceUSD);
    }
    return list;
  }, [activeCategory, activeFinish, maxPrice, sortBy]);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-8 sm:py-14">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-[#DDD5C7] pb-6">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight text-[#1C1917] sm:text-4xl">
            {activeCategory === 'All' ? 'All Goods' : activeCategory}
          </h1>
          <p className="mt-1.5 text-sm text-[#57534E] tabular-nums">
            Showing {filteredProducts.length}{' '}
            {filteredProducts.length === 1 ? 'item' : 'items'}
            {maxPrice ? ` · Under ${formatMoney(maxPrice, currency)}` : ''}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label htmlFor="shop-sort" className="text-xs text-[#57534E] whitespace-nowrap">
            Sort by
          </label>
          <select
            id="shop-sort"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value as SortOption)}
            className="border border-[#DDD5C7] bg-[#FFFFFF] px-3 py-2 text-sm text-[#1C1917] focus:border-[#8C4A27] focus:outline-none cursor-pointer"
          >
            <option value="featured">Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Category tabs */}
      <div className="mt-6 flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter by category">
        {(['All', ...CATEGORIES] as const).map((category) => {
          const isActive = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => updateFilters({ category })}
              className={`border px-3.5 py-2 text-xs font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap sm:text-sm ${
                isActive
                  ? 'border-[#1C1917] bg-[#1C1917] text-[#F7F4EE]'
                  : 'border-[#DDD5C7] bg-[#FFFFFF] text-[#1C1917] hover:border-[#8C4A27]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Finish filter chips + optional price cap reset */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-b border-[#DDD5C7] pb-6">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by finish">
          <button
            type="button"
            onClick={() => updateFilters({ finish: 'All Finishes' })}
            aria-pressed={activeFinish === 'All Finishes'}
            className={`border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeFinish === 'All Finishes'
                ? 'border-[#8C4A27] bg-[#EFEAE1] text-[#8C4A27]'
                : 'border-[#DDD5C7] bg-transparent text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            All Finishes
          </button>
          {ALL_FINISHES.map((finish) => {
            const isActive = activeFinish === finish;
            const style = FINISH_STYLES[finish];
            return (
              <button
                key={finish}
                type="button"
                onClick={() => updateFilters({ finish })}
                aria-pressed={isActive}
                className={`flex items-center gap-2 border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'border-[#8C4A27] bg-[#EFEAE1] text-[#1C1917]'
                    : 'border-[#DDD5C7] bg-transparent text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                <span className={`h-2.5 w-2.5 rounded-full ${style.swatchClass}`} aria-hidden="true" />
                {finish}
              </button>
            );
          })}
        </div>

        {(activeCategory !== 'All' || activeFinish !== 'All Finishes' || maxPrice) && (
          <button
            type="button"
            onClick={() => updateFilters({ category: 'All', finish: 'All Finishes', maxPrice: null })}
            className="text-xs text-[#57534E] underline underline-offset-4 hover:text-[#1C1917] cursor-pointer whitespace-nowrap"
          >
            Clear all filters
          </button>
        )}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="py-20 text-left">
          <p className="font-display text-2xl text-[#1C1917]">No matching goods found.</p>
          <p className="mt-2 text-sm text-[#57534E]">
            Try clearing one of the active category, finish, or price filters.
          </p>
          <button
            type="button"
            onClick={() => updateFilters({ category: 'All', finish: 'All Finishes', maxPrice: null })}
            className="mt-5 border border-[#1C1917] px-5 py-2.5 text-sm font-medium text-[#1C1917] hover:bg-[#1C1917] hover:text-[#F7F4EE] cursor-pointer"
          >
            Show All Goods
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              previewFinish={activeFinish === 'All Finishes' ? null : activeFinish}
            />
          ))}
        </div>
      )}
    </div>
  );
}
