import { useStore } from '../context/StoreContext';
import { getProductById, type Product } from '../data/products';
import { ProductCard } from './ProductCard';

interface RecentlyViewedStripProps {
  excludeId?: string;
  title?: string;
}

export function RecentlyViewedStrip({
  excludeId,
  title = 'Recently Viewed',
}: RecentlyViewedStripProps) {
  const { recentlyViewed } = useStore();

  const items = recentlyViewed
    .filter((id) => id !== excludeId)
    .map((id) => getProductById(id))
    .filter((product): product is Product => Boolean(product))
    .slice(0, 4);

  if (items.length === 0) return null;

  return (
    <section className="border-t border-[#DDD5C7] pt-12">
      <div className="flex items-baseline justify-between gap-4 mb-6">
        <h2 className="font-display text-2xl font-medium text-[#1C1917]">
          {title}
        </h2>
        <span className="text-xs text-[#57534E] tabular-nums">
          {items.length} {items.length === 1 ? 'item' : 'items'}
        </span>
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((product) => (
          <ProductCard key={product.id} product={product} compact />
        ))}
      </div>
    </section>
  );
}
