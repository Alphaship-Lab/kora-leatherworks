import { Link } from '../context/RouterContext';
import { useStore } from '../context/StoreContext';
import {
  formatMoney,
  getProductById,
  getStockLabel,
  type Product,
} from '../data/products';
import { StudioImage } from '../components/StudioImage';

export function WishlistPage() {
  const { wishlist, toggleWishlist, addToBag, currency } = useStore();

  const savedProducts = wishlist
    .map((id) => getProductById(id))
    .filter((product): product is Product => Boolean(product));

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-8 sm:py-14">
      <div className="border-b border-[#DDD5C7] pb-6">
        <h1 className="font-display text-3xl font-medium text-[#1C1917] sm:text-4xl">
          Wishlist
        </h1>
        <p className="mt-1.5 text-sm text-[#57534E] tabular-nums">
          {savedProducts.length}{' '}
          {savedProducts.length === 1 ? 'saved piece' : 'saved pieces'}
        </p>
      </div>

      {savedProducts.length === 0 ? (
        <div className="py-20">
          <p className="font-display text-2xl text-[#1C1917]">No saved items yet.</p>
          <p className="mt-2 text-sm text-[#57534E]">
            Use the heart icon on any product to keep track of pieces you are comparing.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-block bg-[#8C4A27] px-5 py-3 text-sm font-medium text-[#F7F4EE] hover:bg-[#743B1E]"
          >
            Shop All Goods
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {savedProducts.map((product) => (
            <article
              key={product.id}
              className="flex flex-col rounded-xl border border-[#E0D5C5] bg-[#FFFFFF]"
            >
              <Link
                to={`/product/${product.id}`}
                className="block overflow-hidden rounded-t-xl border-b border-[#E0D5C5]"
              >
                <StudioImage
                  artworkType={product.artworkType}
                  finish={product.baseFinish}
                  baseFinish={product.baseFinish}
                  finishImages={product.finishImages}
                  imageSrc={product.imageUrl}
                  alt={product.imageAlt}
                  label={product.name}
                />
              </Link>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      to={`/product/${product.id}`}
                      className="font-display text-xl font-medium text-[#1C1917] hover:text-[#8C4A27]"
                    >
                      {product.name}
                    </Link>
                    <p className="mt-1 text-xs text-[#57534E]">
                      {product.finishes[0]} · {getStockLabel(product)}
                    </p>
                  </div>
                  <span className="text-sm font-semibold tabular-nums text-[#1C1917] shrink-0">
                    {formatMoney(product.priceUSD, currency)}
                  </span>
                </div>

                <div className="mt-auto pt-5 flex items-center gap-3">
                  {product.stockStatus === 'sold_out' ? (
                    <Link
                      to={`/product/${product.id}`}
                      className="flex-1 border border-[#DDD5C7] bg-[#EFEAE1] px-4 py-2.5 text-center text-sm font-medium text-[#1C1917] hover:border-[#1C1917]"
                    >
                      View Restock
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        addToBag({ product, finish: product.finishes[0] });
                        toggleWishlist(product.id);
                      }}
                      className="flex-1 bg-[#8C4A27] px-4 py-2.5 text-sm font-medium text-[#F7F4EE] hover:bg-[#743B1E] cursor-pointer whitespace-nowrap"
                    >
                      Move to Bag
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    className="text-xs text-[#57534E] underline underline-offset-4 hover:text-[#1C1917] cursor-pointer shrink-0"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
