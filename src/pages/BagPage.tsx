import { useState, type FormEvent } from 'react';
import { Minus, Plus } from 'lucide-react';
import { Link, useRouter } from '../context/RouterContext';
import { getBagItemUnitPriceUSD, useStore } from '../context/StoreContext';
import {
  formatMoney,
  getProductById,
  PROMO_CODE_VALID,
} from '../data/products';
import { FreeShippingBar } from '../components/FreeShippingBar';
import { RecentlyViewedStrip } from '../components/RecentlyViewedStrip';
import { StudioImage } from '../components/StudioImage';

export function BagPage() {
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
    updateBagQuantity,
    removeBagItem,
  } = useStore();
  const { navigate } = useRouter();

  const [promoInput, setPromoInput] = useState('');
  const [promoMessage, setPromoMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const afterDiscountUSD = Math.max(0, subtotalUSD - discountUSD);

  const handlePromoSubmit = (event: FormEvent) => {
    event.preventDefault();
    const res = applyPromoCode(promoInput);
    setPromoMessage({ ok: res.ok, text: res.message });
    if (res.ok) setPromoInput('');
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-8 sm:py-14">
      <div className="border-b border-[#DDD5C7] pb-6">
        <h1 className="font-display text-3xl font-medium text-[#1C1917] sm:text-4xl">
          Your Bag ({bagCount})
        </h1>
      </div>

      {bag.length === 0 ? (
        <div className="py-14">
          <p className="font-display text-2xl text-[#1C1917]">Your bag is empty.</p>
          <p className="mt-2 text-sm text-[#57534E]">
            Standard shipping is free over {formatMoney(200, currency)}, or{' '}
            {formatMoney(15, currency)} flat below that threshold.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-block bg-[#8C4A27] px-6 py-3 text-sm font-medium text-[#F7F4EE] hover:bg-[#743B1E]"
          >
            Shop All Goods
          </Link>

          <div className="mt-14">
            <RecentlyViewedStrip title="Recently Viewed" />
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Items & Gift Option */}
          <div className="lg:col-span-8 space-y-6">
            <FreeShippingBar subtotalAfterDiscountUSD={afterDiscountUSD} />

            <ul className="divide-y divide-[#DDD5C7] border-y border-[#DDD5C7]">
              {bag.map((item) => {
                const product = getProductById(item.productId);
                const unitPrice = getBagItemUnitPriceUSD(item);
                return (
                  <li key={item.key} className="py-6">
                    <div className="flex gap-4 sm:gap-6">
                      <Link
                        to={`/product/${item.productId}`}
                        className="w-24 sm:w-32 shrink-0 border border-[#DDD5C7] bg-[#FFFFFF]"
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
                      </Link>
                      <div className="flex flex-1 flex-col justify-between min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <Link
                              to={`/product/${item.productId}`}
                              className="font-display text-xl font-medium text-[#1C1917] hover:text-[#8C4A27]"
                            >
                              {item.name}
                            </Link>
                            <p className="mt-1 text-sm text-[#57534E]">{item.finish}</p>
                            {item.addBalm && (
                              <p className="mt-1 text-xs text-[#57534E]">
                                + Beeswax Leather Balm ({formatMoney(18, currency)})
                              </p>
                            )}
                            {item.addMonogram && (
                              <p className="mt-0.5 text-xs text-[#57534E]">
                                + Blind-Deboss Monogram
                                {item.monogramInitials ? `: ${item.monogramInitials}` : ''} (
                                {formatMoney(15, currency)})
                              </p>
                            )}
                          </div>
                          <span className="text-base font-medium tabular-nums text-[#1C1917] shrink-0">
                            {formatMoney(unitPrice * item.quantity, currency)}
                          </span>
                        </div>

                        <div className="mt-5 flex items-center justify-between gap-4">
                          <div className="flex items-center border border-[#DDD5C7] bg-[#FFFFFF]">
                            <button
                              type="button"
                              onClick={() => updateBagQuantity(item.key, -1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="flex h-9 w-9 items-center justify-center text-[#1C1917] hover:bg-[#EFEAE1] cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span className="min-w-[2.25rem] text-center text-sm font-medium tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateBagQuantity(item.key, 1)}
                              aria-label={`Increase quantity of ${item.name}`}
                              className="flex h-9 w-9 items-center justify-center text-[#1C1917] hover:bg-[#EFEAE1] cursor-pointer"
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

            <div className="border border-[#DDD5C7] bg-[#FFFFFF] p-5">
              <label className="flex items-start gap-3 text-sm text-[#1C1917] cursor-pointer">
                <input
                  type="checkbox"
                  checked={giftOption.enabled}
                  onChange={(event) =>
                    setGiftOption({ ...giftOption, enabled: event.target.checked })
                  }
                  className="mt-0.5 h-4 w-4 accent-[#8C4A27] cursor-pointer"
                />
                <span className="font-medium">
                  Add complimentary cotton dust bag &amp; gift note
                </span>
              </label>
              {giftOption.enabled && (
                <textarea
                  rows={3}
                  value={giftOption.note}
                  onChange={(event) =>
                    setGiftOption({ ...giftOption, note: event.target.value })
                  }
                  placeholder="Write an optional gift note printed on unbleached card stock..."
                  className="mt-3 w-full border border-[#DDD5C7] bg-[#F7F4EE] px-3.5 py-2.5 text-sm text-[#1C1917] placeholder:text-[#57534E] focus:border-[#8C4A27] focus:outline-none"
                />
              )}
            </div>
          </div>

          {/* Right: Summary */}
          <aside className="lg:col-span-4">
            <div className="border border-[#DDD5C7] bg-[#EFEAE1] p-6">
              <h2 className="font-display text-2xl font-medium text-[#1C1917]">
                Order summary
              </h2>

              <div className="mt-5 pb-5 border-b border-[#DDD5C7]">
                {promoCode === PROMO_CODE_VALID ? (
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium text-[#1C1917]">
                      {promoCode} (10% off)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        clearPromoCode();
                        setPromoMessage(null);
                      }}
                      className="text-xs text-[#57534E] underline underline-offset-4 hover:text-[#1C1917] cursor-pointer"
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
                      placeholder="Promo code (KORA10)"
                      className="flex-1 min-w-0 border border-[#DDD5C7] bg-[#FFFFFF] px-3 py-2 text-sm text-[#1C1917] placeholder:text-[#57534E] focus:border-[#8C4A27] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="border border-[#1C1917] bg-transparent px-4 py-2 text-sm font-medium text-[#1C1917] hover:bg-[#1C1917] hover:text-[#F7F4EE] cursor-pointer shrink-0"
                    >
                      Apply
                    </button>
                  </form>
                )}
                {promoMessage && (
                  <p
                    className={`mt-2 text-xs ${
                      promoMessage.ok ? 'text-[#1C1917]' : 'text-[#8C4A27]'
                    }`}
                  >
                    {promoMessage.text}
                  </p>
                )}
              </div>

              <dl className="mt-5 space-y-2.5 text-sm">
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
                  <dt className="text-[#57534E]">Shipping estimate</dt>
                  <dd className="tabular-nums text-[#1C1917]">
                    {shippingEstimateUSD === 0
                      ? 'Free'
                      : formatMoney(shippingEstimateUSD, currency)}
                  </dd>
                </div>
                <div className="flex items-center justify-between border-t border-[#DDD5C7] pt-3 text-base font-semibold">
                  <dt className="text-[#1C1917]">Total</dt>
                  <dd className="tabular-nums text-[#1C1917]">
                    {formatMoney(totalEstimateUSD, currency)}
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="mt-6 w-full bg-[#8C4A27] px-5 py-3.5 text-sm font-medium text-[#F7F4EE] hover:bg-[#743B1E] cursor-pointer"
              >
                Proceed to Guest Checkout
              </button>

              <p className="mt-3 text-xs text-[#57534E]">
                No account creation required. Duties and delivery options shown clearly on the next step.
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
