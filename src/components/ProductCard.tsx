import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { Link } from '../context/RouterContext';
import { useStore } from '../context/StoreContext';
import {
  FINISH_STYLES,
  formatMoney,
  getStockLabel,
  type FinishName,
  type Product,
} from '../data/products';
import { StudioImage } from './StudioImage';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
  previewFinish?: FinishName | null;
}

export function ProductCard({
  product,
  compact = false,
  previewFinish = null,
}: ProductCardProps) {
  const { currency, addToBag, isWishlisted, toggleWishlist } = useStore();
  const [selectedFinish, setSelectedFinish] = useState<FinishName>(
    product.baseFinish
  );

  // Sync smoothly when parent finish filter changes while letting individual swatch taps override
  useEffect(() => {
    if (previewFinish && product.finishes.includes(previewFinish)) {
      setSelectedFinish(previewFinish);
    } else if (previewFinish === null) {
      setSelectedFinish(product.baseFinish);
    }
  }, [previewFinish, product.baseFinish, product.finishes]);

  const wishlisted = isWishlisted(product.id);
  const stockLabel =
    product.stockStatus === 'in_stock' ? null : getStockLabel(product);
  const isDifferentFromShownPhoto = selectedFinish !== product.baseFinish;

  return (
    <article className="group flex h-full flex-col transition-transform duration-200 ease-out hover:-translate-y-0.5">
      {/* Strict 4:3 product image frame — ALWAYS keeps the exact canonical item image */}
      <div className="relative overflow-hidden rounded-xl border border-[#DDD5C7] bg-[#EFEAE1]">
        <Link
          to={`/product/${product.id}`}
          aria-label={`View ${product.name}`}
          className="block overflow-hidden"
        >
          <StudioImage
            artworkType={product.artworkType}
            finish={selectedFinish}
            baseFinish={product.baseFinish}
            imageSrc={product.imageUrl}
            alt={product.imageAlt}
            label={product.name}
            compact={compact}
            className="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        </Link>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-pressed={wishlisted}
          aria-label={
            wishlisted
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#F7F4EE]/92 text-[#1C1917] transition-colors duration-150 hover:bg-[#FFFFFF] hover:text-[#8C4A27] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C4A27]"
        >
          <Heart
            className="h-4 w-4"
            strokeWidth={1.6}
            fill={wishlisted ? '#8C4A27' : 'none'}
            color={wishlisted ? '#8C4A27' : 'currentColor'}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Unboxed editorial metadata below */}
      <div className={`flex flex-1 flex-col ${compact ? 'pt-3' : 'pt-4'}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              to={`/product/${product.id}`}
              className="font-display text-lg font-medium leading-snug text-[#1C1917] hover:text-[#8C4A27] transition-colors sm:text-[1.22rem]"
            >
              {product.name}
            </Link>
            <p className="mt-0.5 text-xs text-[#57534E] flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#1C1917]">{selectedFinish}</span>
              {stockLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span
                    className={
                      product.stockStatus === 'sold_out'
                        ? 'font-medium text-[#57534E]'
                        : 'font-medium text-[#8C4A27]'
                    }
                  >
                    {stockLabel}
                  </span>
                </>
              )}
            </p>
          </div>
          <span className="text-sm font-semibold tabular-nums text-[#1C1917] whitespace-nowrap shrink-0 pt-0.5 sm:text-[15px]">
            {formatMoney(product.priceUSD, currency)}
          </span>
        </div>

        {!compact && (
          <p className="mt-2 text-[13px] leading-relaxed text-[#57534E] line-clamp-2">
            {product.summary}
          </p>
        )}

        <div className="mt-3 flex items-center justify-between gap-2">
          <div
            className="flex items-center gap-2"
            role="group"
            aria-label={`${product.name} finishes`}
          >
            {product.finishes.map((finish) => {
              const isSelected = finish === selectedFinish;
              const style = FINISH_STYLES[finish];
              return (
                <button
                  key={finish}
                  type="button"
                  onClick={() => setSelectedFinish(finish)}
                  aria-pressed={isSelected}
                  aria-label={`Select ${finish} for ${product.name}`}
                  title={finish}
                  className={`flex h-7 w-7 items-center justify-center rounded-full cursor-pointer transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C4A27] ${
                    isSelected
                      ? 'ring-2 ring-[#1C1917] ring-offset-2 ring-offset-[#F7F4EE]'
                      : 'ring-1 ring-[#DDD5C7] hover:ring-[#8C4A27]'
                  }`}
                >
                  <span
                    className={`block h-[18px] w-[18px] rounded-full ${style.swatchClass}`}
                  />
                </button>
              );
            })}
          </div>

          {!compact && (
            <Link
              to={`/product/${product.id}`}
              className="text-xs font-medium text-[#57534E] underline underline-offset-4 hover:text-[#1C1917] whitespace-nowrap shrink-0"
            >
              Details
            </Link>
          )}
        </div>

        {/* Strict honest swatch note when selected colorway differs from photographed colorway */}
        {isDifferentFromShownPhoto && (
          <p
            aria-live="polite"
            className="mt-2 text-[11px] leading-snug text-[#57534E]"
          >
            Selected: <span className="font-medium text-[#1C1917]">{selectedFinish}</span>{' '}
            (Shown in {product.baseFinish})
          </p>
        )}

        <div className="mt-auto pt-4">
          {product.stockStatus === 'sold_out' ? (
            <Link
              to={`/product/${product.id}`}
              className="block w-full rounded-full border border-[#DDD5C7] bg-[#EFEAE1] px-4 py-2.5 text-center text-xs font-medium text-[#1C1917] transition-colors duration-150 hover:border-[#1C1917] whitespace-nowrap sm:text-[13px]"
            >
              Notify when available
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => addToBag({ product, finish: selectedFinish })}
              className="w-full rounded-full bg-[#1C1917] px-4 py-2.5 text-xs font-medium text-[#F7F4EE] transition-colors duration-150 hover:bg-[#8C4A27] cursor-pointer whitespace-nowrap sm:text-[13px]"
            >
              Add to Bag
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
