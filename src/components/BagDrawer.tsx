import { useEffect, useState, type FormEvent } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { Link, useRouter } from '../context/RouterContext';
import { getBagItemUnitPriceUSD, useStore } from '../context/StoreContext';
import {
  formatMoney,
  getProductById,
  PROMO_CODE_VALID,
} from '../data/products';
import { FreeShippingBar } from './FreeShippingBar';
import { StudioImage } from './StudioImage';

export function BagDrawer() {
  const {
    bag,
    bagCount,
    subtotalUSD,
    discountUSD,
    shippingEstimateUSD,
    totalEstimateUSD,
    currency,
    promoCode,
    applyPromoCode,
    clearPromoCode,
    giftOption,
    setGiftOption,
    isBagOpen,
    setIsBagOpen,
    updateBagQuantity,
    removeBagItem,
    recentlyViewed,
  } = useStore();
  const { navigate } = useRouter();

  const [promoInput, setPromoInput] = useState('');
  const [promoMessage, setPromoMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const afterDiscountUSD = Math.max(0, subtotalUSD - discountUSD);

  useEffect(() => {
    if (!isBagOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsBagOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isBagOpen, setIsBagOpen]);

  const handlePromoSubmit = (event: FormEvent) => {
    event.preventDefault();
    const res = applyPromoCode(promoInput);
    setPromoMessage({ ok: res.ok, text: res.message });
    if (res.ok) setPromoInput('');
  };

  const recentProducts = recentlyViewed
    .map((id) => getProductById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .slice(0, 2);

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-200 ${
        isBagOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      aria-hidden={!isBagOpen}
    >
      <div
        className="absolute inset-0 bg-[#1C1917]/35"
        onClick={() => setIsBagOpen(false)}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Bag"
        className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-[#DDD5C7] bg-[#F7F4EE] text-[#1C1917] transition-transform duration-200 ease-out ${
          isBagOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#DDD5C7] px-5 py-4 sm:px-6">
          <div className="flex items-baseline gap-3">
            <h2 className="font-display text-2xl font-medium text-[#1C1917]">
              Bag ({bagCount})
            </h2>
            <Link
              to="/bag"
              onClick={() => setIsBagOpen(false)}
              className="text-xs text-[#57534E] underline underline-offset-4 hover:text-[#1C1917]"
            >
              View full bag
            </Link>
          </div>
          <button
            type="button"
            onClick={() => setIsBagOpen(false)}
            aria-label="Close bag"
            className="flex h-9 w-9 items-center justify-center border border-[#DDD5C7] bg-[#FFFFFF] text-[#1C1917] hover:bg-[#EFEAE1] cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {bag.length === 0 ? (
          <div className="flex-1 overflow-y-auto px-5 py-8 sm:px-6">
            <p className="text-base font-medium text-[#1C1917]">Your bag is empty.</p>
            <p className="mt-1.5 text-sm text-[#57534E]">
              Free standard shipping over {formatMoney(200, currency)}, or {formatMoney(15, currency)} flat.
            </p>
            <button
              type="button"
              onClick={() => {
                setIsBagOpen(false);
                navigate('/shop');
              }}
              className="mt-5 border border-[#1C1917] px-5 py-2.5 text-sm font-medium text-[#1C1917] transition-colors hover:bg-[#1C1917] hover:text-[#F7F4EE] cursor-pointer"
            >
              Shop All Goods
            </button>

            {recentProducts.length > 0 && (
              <div className="mt-10 border-t border-[#DDD5C7] pt-6">
                <p className="text-xs font-semibold text-[#1C1917] mb-3">
                  Recently Viewed
                </p>
                <div className="space-y-3">
                  {recentProducts.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => {
                        setIsBagOpen(false);
                        navigate(`/product/${product.id}`);
                      }}
                      className="flex w-full items-center gap-3 border border-[#DDD5C7] bg-[#FFFFFF] p-2.5 text-left hover:border-[#8C4A27] cursor-pointer"
                    >
                      <div className="w-16 shrink-0 border border-[#DDD5C7]">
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
                        <p className="font-display text-base font-medium text-[#1C1917] truncate">
                          {product.name}
                        </p>
                        <p className="text-xs text-[#57534E] tabular-nums">
                          {formatMoney(product.priceUSD, currency)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 space-y-5">
              <FreeShippingBar subtotalAfterDiscountUSD={afterDiscountUSD} />

              <ul className="divide-y divide-[#DDD5C7]">
                {bag.map((item) => {
                  const product = getProductById(item.productId);
                  const unitPrice = getBagItemUnitPriceUSD(item);
                  return (
                    <li key={item.key} className="py-4 first:pt-0">
                      <div className="flex gap-3.5">
                        <button
                          type="button"
                          onClick={() => {
                            setIsBagOpen(false);
                            navigate(`/product/${item.productId}`);
                          }}
                          className="w-20 shrink-0 border border-[#DDD5C7] cursor-pointer"
                        >
                          <StudioImage
                            artworkType={product?.artworkType ?? 'messenger'}
                            finish={item.finish}
                            baseFinish={product?.baseFinish}
                            finishImages={product?.finishImages}
                            imageSrc={product?.imageUrl}
                            alt={product?.imageAlt ?? `${item.name} in ${item.finish}`}
                            compact
                          />
                        </button>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <Link
                                to={`/product/${item.productId}`}
                                onClick={() => setIsBagOpen(false)}
                                className="font-display text-base font-medium leading-snug text-[#1C1917] hover:text-[#8C4A27]"
                              >
                                {item.name}
                              </Link>
                              <p className="text-xs text-[#57534E]">{item.finish}</p>
                              {item.addBalm && (
                                <p className="text-xs text-[#57534E]">
                                  + Beeswax Leather Balm ({formatMoney(18, currency)})
                                </p>
                              )}
                              {item.addMonogram && (
                                <p className="text-xs text-[#57534E]">
                                  + Blind-Deboss Monogram
                                  {item.monogramInitials ? `: ${item.monogramInitials}` : ''} (
                                  {formatMoney(15, currency)})
                                </p>
                              )}
                            </div>
                            <span className="text-sm font-medium tabular-nums text-[#1C1917] shrink-0">
                              {formatMoney(unitPrice * item.quantity, currency)}
                            </span>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-3">
                            <div className="flex items-center border border-[#DDD5C7] bg-[#FFFFFF]">
                              <button
                                type="button"
                                onClick={() => updateBagQuantity(item.key, -1)}
                                aria-label={`Decrease quantity of ${item.name}`}
                                className="flex h-8 w-8 items-center justify-center text-[#1C1917] hover:bg-[#EFEAE1] cursor-pointer"
                              >
                                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <span className="min-w-[2rem] text-center text-xs font-medium tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateBagQuantity(item.key, 1)}
                                aria-label={`Increase quantity of ${item.name}`}
                                className="flex h-8 w-8 items-center justify-center text-[#1C1917] hover:bg-[#EFEAE1] cursor-pointer"
                              >
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeBagItem(item.key)}
                              className="text-xs text-[#57534E] underline underline-offset-4 hover:text-[#1C1917] cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="border-t border-[#DDD5C7] pt-4">
                <label className="flex items-start gap-2.5 text-xs text-[#1C1917] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={giftOption.enabled}
                    onChange={(event) =>
                      setGiftOption({ ...giftOption, enabled: event.target.checked })
                    }
                    className="mt-0.5 h-4 w-4 accent-[#8C4A27] cursor-pointer"
                  />
                  <span>Add complimentary cotton dust bag &amp; gift note</span>
                </label>
                {giftOption.enabled && (
                  <textarea
                    rows={2}
                    value={giftOption.note}
                    onChange={(event) =>
                      setGiftOption({ ...giftOption, note: event.target.value })
                    }
                    placeholder="Write an optional gift message..."
                    className="mt-2.5 w-full border border-[#DDD5C7] bg-[#FFFFFF] px-3 py-2 text-xs text-[#1C1917] placeholder:text-[#57534E] focus:border-[#8C4A27] focus:outline-none"
                  />
                )}
              </div>

              <div className="border-t border-[#DDD5C7] pt-4">
                {promoCode === PROMO_CODE_VALID ? (
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-[#1C1917]">
                      Promo code {promoCode} applied (10% off)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        clearPromoCode();
                        setPromoMessage(null);
                      }}
                      className="text-[#57534E] underline underline-offset-4 hover:text-[#1C1917] cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handlePromoSubmit} className="flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(event) => setPromoInput(event.target.value)}
                      placeholder="Promo code (e.g. KORA10)"
                      className="flex-1 border border-[#DDD5C7] bg-[#FFFFFF] px-3 py-2 text-xs text-[#1C1917] placeholder:text-[#57534E] focus:border-[#8C4A27] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="border border-[#1C1917] px-3.5 py-2 text-xs font-medium text-[#1C1917] hover:bg-[#1C1917] hover:text-[#F7F4EE] cursor-pointer whitespace-nowrap"
                    >
                      Apply
                    </button>
                  </form>
                )}
                {promoMessage && (
                  <p
                    className={`mt-1.5 text-xs ${
                      promoMessage.ok ? 'text-[#1C1917]' : 'text-[#8C4A27]'
                    }`}
                  >
                    {promoMessage.text}
                  </p>
                )}
              </div>
            </div>

            <div className="border-t border-[#DDD5C7] bg-[#EFEAE1] px-5 py-4 sm:px-6">
              <dl className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-[#57534E]">Subtotal</dt>
                  <dd className="tabular-nums text-[#1C1917]">
                    {formatMoney(subtotalUSD, currency)}
                  </dd>
                </div>
                {discountUSD > 0 && (
                  <div className="flex items-center justify-between text-[#8C4A27]">
                    <dt>Discount ({promoCode})</dt>
                    <dd className="tabular-nums">
                      -{formatMoney(discountUSD, currency)}
                    </dd>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <dt className="text-[#57534E]">Standard shipping</dt>
                  <dd className="tabular-nums text-[#1C1917]">
                    {shippingEstimateUSD === 0
                      ? 'Free'
                      : formatMoney(shippingEstimateUSD, currency)}
                  </dd>
                </div>
                <div className="flex items-center justify-between border-t border-[#DDD5C7] pt-2.5 text-base font-semibold">
                  <dt className="text-[#1C1917]">Estimated total</dt>
                  <dd className="tabular-nums text-[#1C1917]">
                    {formatMoney(totalEstimateUSD, currency)}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={() => {
                  setIsBagOpen(false);
                  navigate('/checkout');
                }}
                className="mt-4 w-full bg-[#8C4A27] px-5 py-3 text-sm font-medium text-[#F7F4EE] transition-colors hover:bg-[#743B1E] cursor-pointer whitespace-nowrap"
              >
                Proceed to Guest Checkout
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
