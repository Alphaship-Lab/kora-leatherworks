import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useRouter } from '../context/RouterContext';
import { useStore } from '../context/StoreContext';
import { formatMoney, PRODUCTS } from '../data/products';
import { StudioImage } from './StudioImage';

const QUICK_LINKS = [
  { label: 'Bags', to: '/shop?category=Bags' },
  { label: 'Wallets', to: '/shop?category=Wallets' },
  { label: 'Under $100', to: '/shop?maxPrice=100' },
];

export function SearchOverlay() {
  const { isSearchOpen, setIsSearchOpen, currency } = useStore();
  const { navigate } = useRouter();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isSearchOpen) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsSearchOpen(false);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isSearchOpen, setIsSearchOpen]);

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return PRODUCTS.slice(0, 4);
    return PRODUCTS.filter((product) => {
      const haystack = [
        product.name,
        product.category,
        product.summary,
        ...product.finishes,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(trimmed);
    });
  }, [query]);

  if (!isSearchOpen) return null;

  const handleSelect = (to: string) => {
    setIsSearchOpen(false);
    setQuery('');
    navigate(to);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center bg-[#1C1917]/40 px-4 pt-16 sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Search products"
      onClick={() => setIsSearchOpen(false)}
    >
      <div
        className="w-full max-w-2xl border border-[#DDD5C7] bg-[#F7F4EE]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#DDD5C7] px-4 py-3.5 sm:px-6">
          <Search className="h-[18px] w-[18px] text-[#57534E] shrink-0" strokeWidth={1.6} aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by product, category, or finish (e.g. Saddle Tan)"
            className="w-full bg-transparent text-sm text-[#1C1917] placeholder:text-[#57534E] focus:outline-none sm:text-base"
          />
          <button
            type="button"
            onClick={() => setIsSearchOpen(false)}
            aria-label="Close search"
            className="flex h-9 w-9 items-center justify-center border border-[#DDD5C7] text-[#1C1917] hover:bg-[#EFEAE1] cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b border-[#DDD5C7] bg-[#EFEAE1] px-4 py-2.5 sm:px-6">
          <span className="text-xs text-[#57534E]">Quick links:</span>
          {QUICK_LINKS.map((link) => (
            <button
              key={link.label}
              type="button"
              onClick={() => handleSelect(link.to)}
              className="border border-[#DDD5C7] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#1C1917] transition-colors duration-150 hover:border-[#8C4A27] hover:text-[#8C4A27] cursor-pointer"
            >
              {link.label}
            </button>
          ))}
        </div>

        <div className="max-h-[60vh] overflow-y-auto px-4 py-4 sm:px-6">
          <p className="text-xs text-[#57534E] mb-3">
            {query.trim()
              ? `${results.length} matching ${results.length === 1 ? 'item' : 'items'}`
              : 'Popular pieces'}
          </p>

          {results.length === 0 ? (
            <p className="py-8 text-sm text-[#57534E]">
              No goods matched "{query.trim()}". Try searching for Messenger, Wallet, Charcoal, or Espresso.
            </p>
          ) : (
            <ul className="divide-y divide-[#DDD5C7]">
              {results.map((product) => (
                <li key={product.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(`/product/${product.id}`)}
                    className="flex w-full items-center gap-4 py-3 text-left transition-colors duration-150 hover:bg-[#EFEAE1]/60 px-1 cursor-pointer"
                  >
                    <div className="w-20 shrink-0 border border-[#DDD5C7]">
                      <StudioImage
                        artworkType={product.artworkType}
                        finish={product.baseFinish}
                        baseFinish={product.baseFinish}
                        finishImages={product.finishImages}
                        imageSrc={product.imageUrl}
                        alt={product.imageAlt}
                        compact
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-lg font-medium leading-snug text-[#1C1917]">
                        {product.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[#57534E] truncate">
                        {product.category} · {product.finishes.join(', ')}
                      </p>
                    </div>
                    <span className="text-sm font-medium tabular-nums text-[#1C1917] shrink-0">
                      {formatMoney(product.priceUSD, currency)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
