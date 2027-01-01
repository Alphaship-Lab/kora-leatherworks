import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Home,
  Package,
  Receipt,
  Search,
  Truck,
} from 'lucide-react';
import { Link, useRouter } from '../context/RouterContext';
import {
  getBagItemUnitPriceUSD,
  useStore,
  type SavedOrder,
} from '../context/StoreContext';
import { formatMoney, getProductById } from '../data/products';
import { StudioImage } from '../components/StudioImage';
import { PaymentMethodBadge } from '../components/PaymentBrandIcons';

const TIMELINE_STAGES = [
  {
    step: 0 as const,
    label: 'Order Placed',
    shortDesc: 'Logged in the bench queue',
    detail:
      'Your order details and hide finishes are recorded. No account was created — keep your KR order number handy to check progress anytime.',
    icon: Receipt,
  },
  {
    step: 1 as const,
    label: 'Packed',
    shortDesc: 'Inspected & wrapped',
    detail:
      'Hardware rivets, seams, and edges are inspected by hand, then each piece is tucked inside an unbleached cotton dust bag before boxing.',
    icon: Package,
  },
  {
    step: 2 as const,
    label: 'With Courier',
    shortDesc: 'En route to destination',
    detail:
      'Your parcel has left the workshop with tracked handoff. Most orders clear regional hubs cleanly within the quoted business-day window.',
    icon: Truck,
  },
  {
    step: 3 as const,
    label: 'Delivered',
    shortDesc: 'Ready to break in',
    detail:
      'Unbox and carry daily so the full-grain vegetable-tanned hide develops its natural patina. A light coat of beeswax balm every 6 months keeps it supple.',
    icon: Home,
  },
];

function isExactWalletLabel(label: string): boolean {
  const lower = label.toLowerCase();
  return lower === 'apple pay' || lower === 'google pay';
}

export function TrackOrderPage() {
  const { getSearchParam } = useRouter();
  const { orders, findOrder } = useStore();
  const initialQuery = getSearchParam('order') ?? '';

  const [input, setInput] = useState(initialQuery);
  const [result, setResult] = useState<SavedOrder | null>(() =>
    initialQuery ? findOrder(initialQuery) ?? null : null
  );
  const [searched, setSearched] = useState(Boolean(initialQuery));
  const [inspectedStep, setInspectedStep] = useState<0 | 1 | 2 | 3>(
    () => (initialQuery ? findOrder(initialQuery)?.statusStep ?? 0 : 0)
  );
  const [copiedOrder, setCopiedOrder] = useState(false);

  useEffect(() => {
    const param = getSearchParam('order');
    if (param) {
      const matched = findOrder(param) ?? null;
      setInput(param);
      setResult(matched);
      setSearched(true);
      setInspectedStep(matched ? matched.statusStep : 0);
    }
  }, [getSearchParam, findOrder]);

  const recentOrders = useMemo(() => orders.slice(0, 5), [orders]);

  const selectOrder = (orderNumber: string) => {
    const matched = findOrder(orderNumber) ?? null;
    setInput(orderNumber);
    setResult(matched);
    setSearched(true);
    setInspectedStep(matched ? matched.statusStep : 0);
    setCopiedOrder(false);
  };

  const handleLookup = (event: FormEvent) => {
    event.preventDefault();
    const matched = findOrder(input) ?? null;
    setSearched(true);
    setResult(matched);
    setInspectedStep(matched ? matched.statusStep : 0);
    setCopiedOrder(false);
  };

  const handleCopyNumber = async (orderNumber: string) => {
    try {
      await navigator.clipboard.writeText(orderNumber);
      setCopiedOrder(true);
      window.setTimeout(() => setCopiedOrder(false), 1800);
    } catch {
      setCopiedOrder(false);
    }
  };

  const activeStage = TIMELINE_STAGES[inspectedStep];

  return (
    <div className="mx-auto max-w-[980px] px-4 py-8 sm:px-8 sm:py-12">
      {/* Refined Editorial Header */}
      <div className="mb-8 sm:mb-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8C4A27]">
          Fulfillment ledger
        </p>
        <h1 className="mt-1 font-display text-3xl font-medium tracking-tight text-[#1C1917] sm:text-4xl lg:text-[2.75rem]">
          Track <em className="italic text-[#8C4A27]">Order</em>
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#57534E]">
          Enter your order number from your checkout receipt to follow every stage
          from bench inspection to delivery.
        </p>
      </div>

      {/* Elevated Pill Lookup Bar */}
      <form
        onSubmit={handleLookup}
        className="flex flex-col gap-2.5 rounded-2xl border border-[#DDD5C7] bg-[#FFFFFF] p-2 shadow-[0_10px_30px_-24px_rgba(29,23,18,0.28)] sm:flex-row sm:items-center sm:rounded-full"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#888078]"
            strokeWidth={1.8}
          />
          <input
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Order number (e.g. KR-1042)"
            aria-label="Order number"
            className="w-full rounded-full bg-transparent py-2.5 pl-11 pr-4 text-sm uppercase tracking-[0.06em] text-[#1C1917] placeholder:normal-case placeholder:tracking-normal placeholder:text-[#888078] focus:outline-none tabular-nums"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#8C4A27] px-7 py-2.5 text-sm font-medium text-[#F7F4EE] transition-colors hover:bg-[#743B1E] cursor-pointer whitespace-nowrap"
        >
          Look up order
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
        </button>
      </form>

      {/* Quick-Switch Recent & Demo Orders Strip */}
      {recentOrders.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[#57534E]">Recent orders:</span>
          {recentOrders.map((order) => {
            const isSelected = result?.orderNumber === order.orderNumber;
            const isDemo = order.orderNumber === 'KR-1042';
            return (
              <button
                key={order.orderNumber}
                type="button"
                onClick={() => selectOrder(order.orderNumber)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-medium tabular-nums transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#1D1712] bg-[#1D1712] text-[#F7F4EE]'
                    : 'border-[#DDD5C7] bg-[#FFFFFF]/80 text-[#1C1917] hover:border-[#8C4A27] hover:text-[#8C4A27]'
                }`}
              >
                <span>{order.orderNumber}</span>
                <span
                  className={`text-[10px] font-normal ${
                    isSelected ? 'text-[#D8CBB8]' : 'text-[#57534E]'
                  }`}
                >
                  · {isDemo ? 'Demo' : TIMELINE_STAGES[order.statusStep].label}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Not Found State */}
      {searched && !result && (
        <div className="mt-8 rounded-2xl border border-[#DDD5C7] bg-[#EFEAE1]/75 p-6 text-sm text-[#1C1917] sm:p-8">
          <p className="font-display text-xl font-medium">
            No order found matching &ldquo;{input.trim()}&rdquo;
          </p>
          <p className="mt-1.5 text-sm text-[#57534E]">
            Double-check the KR reference from your receipt or inspect demo order{' '}
            <button
              type="button"
              onClick={() => selectOrder('KR-1042')}
              className="font-medium text-[#8C4A27] underline underline-offset-4 hover:text-[#743B1E] cursor-pointer"
            >
              KR-1042
            </button>
            .
          </p>
        </div>
      )}

      {/* Elevated Shipment Ledger Card */}
      {result && (
        <article className="mt-8 overflow-hidden rounded-2xl border border-[#DDD5C7] bg-[#FFFFFF] shadow-[0_20px_55px_-34px_rgba(29,23,18,0.28)]">
          {/* Dark Espresso Header Band */}
          <div className="bg-[#1D1712] px-6 py-6 text-[#F7F4EE] sm:px-9 sm:py-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D8A484]">
                    {TIMELINE_STAGES[result.statusStep].label}
                  </span>
                  <span className="text-[#57534E]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-xs text-[#D8CBB8] tabular-nums">
                    Placed{' '}
                    {new Date(result.createdAt).toLocaleDateString('en-US', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <h2 className="font-display text-3xl font-medium tracking-tight tabular-nums sm:text-4xl">
                    Order <em className="italic text-[#D8A484]">{result.orderNumber}</em>
                  </h2>
                  <button
                    type="button"
                    onClick={() => handleCopyNumber(result.orderNumber)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#47382C] bg-[#2B221B] px-3 py-1 text-[11px] font-medium text-[#D8CBB8] transition-colors hover:border-[#D8A484] hover:text-[#F7F4EE] cursor-pointer"
                    aria-label="Copy order number"
                  >
                    {copiedOrder ? (
                      <>
                        <Check className="h-3 w-3 text-[#D8A484]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#A89F94]">
                  Delivery window
                </p>
                <p className="mt-1 text-sm font-medium text-[#F7F4EE]">
                  {result.shippingWindow}
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-9">
            {/* Interactive 4-Stage Fulfillment Timeline */}
            <div>
              <div className="mb-3 flex items-baseline justify-between gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534E]">
                  Fulfillment progress
                </p>
                <p className="text-[11px] text-[#57534E]">
                  Tap any stage to inspect details
                </p>
              </div>

              <div className="relative">
                {/* Connecting progress track (desktop) */}
                <div
                  className="pointer-events-none absolute left-0 right-0 top-[18px] hidden h-[2px] bg-[#EFEAE1] sm:block"
                  aria-hidden="true"
                >
                  <div
                    className="h-full bg-[#8C4A27] transition-all duration-500 ease-out"
                    style={{ width: `${(result.statusStep / 3) * 100}%` }}
                  />
                </div>

                <ol className="grid grid-cols-1 gap-3 sm:grid-cols-4 sm:gap-4">
                  {TIMELINE_STAGES.map((stage) => {
                    const reached = stage.step <= result.statusStep;
                    const isCurrent = stage.step === result.statusStep;
                    const isInspected = stage.step === inspectedStep;
                    const Icon = stage.icon;

                    return (
                      <li key={stage.label} className="relative">
                        <button
                          type="button"
                          onClick={() => setInspectedStep(stage.step)}
                          aria-pressed={isInspected}
                          className={`group flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer sm:flex-col sm:items-start sm:border-0 sm:bg-transparent sm:p-0 ${
                            isInspected
                              ? 'border-[#8C4A27]/45 bg-[#EFEAE1]/75 sm:bg-transparent'
                              : 'border-[#DDD5C7]/80 bg-[#FFFFFF] hover:bg-[#F7F4EE]/70 sm:bg-transparent sm:hover:bg-transparent'
                          }`}
                        >
                          <span
                            className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all ${
                              isCurrent
                                ? 'border-[#8C4A27] bg-[#8C4A27] text-[#F7F4EE] ring-4 ring-[#8C4A27]/15'
                                : reached
                                  ? 'border-[#1D1712] bg-[#1D1712] text-[#F7F4EE]'
                                  : isInspected
                                    ? 'border-[#8C4A27] bg-[#EFEAE1] text-[#8C4A27]'
                                    : 'border-[#DDD5C7] bg-[#FFFFFF] text-[#888078] group-hover:border-[#8C4A27]/50 group-hover:text-[#1C1917]'
                            }`}
                          >
                            <Icon className="h-4 w-4" strokeWidth={1.8} />
                          </span>

                          <div className="min-w-0 sm:mt-3">
                            <p
                              className={`text-sm font-medium leading-tight ${
                                isInspected || reached
                                  ? 'text-[#1C1917]'
                                  : 'text-[#57534E]'
                              }`}
                            >
                              {stage.label}
                            </p>
                            <p className="mt-0.5 text-[11.5px] text-[#57534E]">
                              {stage.shortDesc}
                            </p>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Interactive Selected Stage Detail Card */}
              <div className="mt-5 rounded-xl border border-[#DDD5C7] bg-[#EFEAE1]/65 px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#1C1917]">
                    Stage {activeStage.step + 1}: {activeStage.label}
                  </p>
                  <span className="text-[11px] font-medium text-[#8C4A27]">
                    {activeStage.step < result.statusStep
                      ? 'Completed'
                      : activeStage.step === result.statusStep
                        ? 'Current stage'
                        : 'Upcoming'}
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#57534E]">
                  {activeStage.detail}
                </p>
              </div>
            </div>

            {/* Destination & Payment Row with Official Payment Brand Icon */}
            <dl className="mt-8 grid grid-cols-1 gap-6 border-y border-[#DDD5C7] py-6 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
                  Destination
                </dt>
                <dd className="mt-2 leading-relaxed text-[#1C1917]">
                  <span className="font-medium">{result.fullName}</span>
                  <br />
                  {result.address}
                  <br />
                  {result.city}, {result.country}
                </dd>
              </div>
              <div className="space-y-3">
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
                    Order total
                  </dt>
                  <dd className="mt-1.5 font-display text-2xl font-medium tabular-nums text-[#1C1917]">
                    {formatMoney(result.totalUSD, result.currency)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
                    Paid with
                  </dt>
                  <dd className="mt-1.5 flex items-center gap-2 text-sm text-[#1C1917]">
                    <PaymentMethodBadge
                      paymentMethod={result.paymentMethod}
                      paymentLabel={result.paymentLabel}
                    />
                    {!isExactWalletLabel(result.paymentLabel) && (
                      <span>{result.paymentLabel}</span>
                    )}
                  </dd>
                </div>
              </div>
            </dl>

            {/* Itemized Pieces with Canonical 4:3 Product Thumbnails */}
            <div className="mt-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
                Items in this order
              </p>
              <ul className="mt-2 divide-y divide-[#DDD5C7]/80 text-sm">
                {result.items.map((item) => {
                  const product = getProductById(item.productId);
                  const showsOtherFinish =
                    product && item.finish !== product.baseFinish;
                  return (
                    <li
                      key={item.key}
                      className="flex items-center gap-4 py-4"
                    >
                      {product && (
                        <Link
                          to={`/product/${product.id}`}
                          className="w-20 shrink-0 overflow-hidden rounded-lg border border-[#DDD5C7]/80 bg-[#EFEAE1]"
                        >
                          <StudioImage
                            artworkType={product.artworkType}
                            finish={item.finish}
                            baseFinish={product.baseFinish}
                            finishImages={product.finishImages}
                            imageSrc={product.imageUrl}
                            alt={product.imageAlt}
                            label={product.name}
                            compact
                          />
                        </Link>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-[#1C1917]">
                          {product ? (
                            <Link
                              to={`/product/${product.id}`}
                              className="hover:text-[#8C4A27] hover:underline underline-offset-4"
                            >
                              {item.name}
                            </Link>
                          ) : (
                            item.name
                          )}{' '}
                          <span className="font-normal text-[#57534E] tabular-nums">
                            × {item.quantity}
                          </span>
                        </p>
                        <p className="mt-0.5 text-xs text-[#57534E]">
                          {item.finish}
                          {showsOtherFinish
                            ? ` (Shown in ${product.baseFinish})`
                            : ''}
                          {item.addBalm ? ' · + Beeswax Balm' : ''}
                          {item.addMonogram
                            ? ` · + Monogram${
                                item.monogramInitials
                                  ? ` (${item.monogramInitials})`
                                  : ''
                              }`
                            : ''}
                        </p>
                      </div>
                      <span className="shrink-0 font-semibold tabular-nums text-[#1C1917]">
                        {formatMoney(
                          getBagItemUnitPriceUSD(item) * item.quantity,
                          result.currency
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            {result.giftOption.enabled && (
              <div className="mt-3 rounded-xl border border-[#DDD5C7] bg-[#EFEAE1]/60 px-4 py-3 text-xs text-[#57534E]">
                <p className="font-medium text-[#1C1917]">
                  Complimentary cotton dust bag &amp; gift note included
                </p>
                {result.giftOption.note.trim() && (
                  <p className="mt-1 italic">
                    &ldquo;{result.giftOption.note.trim()}&rdquo;
                  </p>
                )}
              </div>
            )}

            {/* Quiet Helpful Footer Actions */}
            <div className="mt-8 flex flex-col gap-3 border-t border-[#DDD5C7] pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-[#57534E]">
                Questions about this shipment?{' '}
                <a
                  href="mailto:hello@koraleather.example"
                  className="font-medium text-[#8C4A27] underline underline-offset-4 hover:text-[#743B1E]"
                >
                  hello@koraleather.example
                </a>
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/care"
                  className="rounded-full border border-[#DDD5C7] px-5 py-2 text-xs font-medium text-[#1C1917] transition-colors hover:border-[#1C1917]"
                >
                  Leather care guide
                </Link>
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1D1712] px-5 py-2 text-xs font-medium text-[#F7F4EE] transition-colors hover:bg-[#8C4A27]"
                >
                  Shop again
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </article>
      )}
    </div>
  );
}
