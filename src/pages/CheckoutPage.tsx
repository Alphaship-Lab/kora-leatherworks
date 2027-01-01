import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Gift,
  Lock,
  Minus,
  Plus,
  RotateCw,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { Link, useRouter } from '../context/RouterContext';
import {
  getBagItemUnitPriceUSD,
  useStore,
  type SavedOrder,
} from '../context/StoreContext';
import {
  formatMoney,
  FREE_SHIPPING_THRESHOLD_USD,
  getProductById,
  getShippingCostUSD,
  PROMO_CODE_VALID,
  SHIPPING_OPTIONS,
  type FinishName,
  type ShippingMethodId,
} from '../data/products';
import { FreeShippingBar } from '../components/FreeShippingBar';
import { StudioImage } from '../components/StudioImage';
import {
  AmexLogo,
  AppleMark,
  ApplePayLogo,
  CardChipIcon,
  ContactlessIcon,
  GoogleGMark,
  GooglePayLogo,
  MastercardMark,
  PaymentMethodBadge,
  PayPalMonogram,
  PayPalWordmark,
  VisaLogo,
} from '../components/PaymentBrandIcons';

type CheckoutStep = 1 | 2 | 3;
type PaymentMethodId = 'card' | 'paypal' | 'wallet';
type WalletBrandId = 'apple' | 'google';
type CardNetwork = 'VISA' | 'MASTERCARD' | 'AMEX' | 'CARD';

function detectCardNetwork(raw: string): CardNetwork {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('4')) return 'VISA';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'MASTERCARD';
  if (/^3[47]/.test(digits)) return 'AMEX';
  return 'CARD';
}

function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  const isAmex = /^3[47]/.test(digits);
  if (isAmex) {
    const trimmed = digits.slice(0, 15);
    const p1 = trimmed.slice(0, 4);
    const p2 = trimmed.slice(4, 10);
    const p3 = trimmed.slice(10, 15);
    return [p1, p2, p3].filter(Boolean).join(' ');
  }
  return digits.slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function formatMaskedPreviewNumber(raw: string, network: CardNetwork): string {
  const digits = raw.replace(/\D/g, '');
  if (network === 'AMEX') {
    const padded = digits.padEnd(15, '•');
    const masked = padded
      .split('')
      .map((ch, idx) =>
        idx < Math.max(0, digits.length - 4) && ch !== '•' ? '•' : ch
      )
      .join('');
    return `${masked.slice(0, 4)}  ${masked.slice(4, 10)}  ${masked.slice(10, 15)}`;
  }
  if (digits.length === 0) return '••••  ••••  ••••  ••••';
  const padded = digits.padEnd(16, '•');
  const groups = padded.match(/.{1,4}/g) ?? [];
  return groups
    .map((group, idx) => {
      if (idx < 3 && digits.length > idx * 4) {
        return group
          .split('')
          .map((ch, charIdx) => {
            const globalIdx = idx * 4 + charIdx;
            if (globalIdx < Math.max(0, digits.length - 4) && ch !== '•') {
              return '•';
            }
            return ch;
          })
          .join('');
      }
      return group;
    })
    .join('  ');
}

const CARD_FINISH_THEMES: Record<
  FinishName,
  { bgClass: string; borderClass: string; stitchClass: string; label: string }
> = {
  Espresso: {
    bgClass: 'bg-gradient-to-br from-[#2B221B] via-[#1D1712] to-[#120E0B]',
    borderClass: 'border-[#47382C]',
    stitchClass: 'border-[#C6A276]/22',
    label: 'Espresso',
  },
  'Saddle Tan': {
    bgClass: 'bg-gradient-to-br from-[#814E2D] via-[#663A1F] to-[#412412]',
    borderClass: 'border-[#A26E48]',
    stitchClass: 'border-[#F2DEC4]/25',
    label: 'Saddle Tan',
  },
  Charcoal: {
    bgClass: 'bg-gradient-to-br from-[#343230] via-[#22201E] to-[#141312]',
    borderClass: 'border-[#4B4845]',
    stitchClass: 'border-[#D6D0C8]/20',
    label: 'Charcoal',
  },
};

function addBusinessDays(baseDate: Date, days: number): Date {
  const result = new Date(baseDate);
  let added = 0;
  while (added < days) {
    result.setDate(result.getDate() + 1);
    const day = result.getDay();
    if (day !== 0 && day !== 6) {
      added += 1;
    }
  }
  return result;
}

function getEstimatedArrivalLabel(methodId: ShippingMethodId): string {
  const today = new Date();
  const fmt = (d: Date) =>
    d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  if (methodId === 'standard') {
    return `Est. ${fmt(addBusinessDays(today, 3))}–${fmt(addBusinessDays(today, 5))}`;
  }
  if (methodId === 'express') {
    return `Est. ${fmt(addBusinessDays(today, 1))}–${fmt(addBusinessDays(today, 2))}`;
  }
  return 'Ready within 24 hours';
}

function isValidEmail(val: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
}

export function CheckoutPage() {
  const {
    bag,
    bagCount,
    subtotalUSD,
    discountUSD,
    promoCode,
    applyPromoCode,
    clearPromoCode,
    giftOption,
    setGiftOption,
    updateBagQuantity,
    removeBagItem,
    currency,
    placeOrder,
  } = useStore();
  const { navigate } = useRouter();

  const [step, setStep] = useState<CheckoutStep>(1);

  // Step 1 fields
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('United States');
  const [shippingMethod, setShippingMethod] = useState<ShippingMethodId>('standard');

  // Step 2 fields
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('card');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [paypalEmail, setPaypalEmail] = useState('');
  const [paypalAuthorized, setPaypalAuthorized] = useState(false);
  const [selectedWallet, setSelectedWallet] = useState<WalletBrandId | null>(null);

  // Order summary interactive controls
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [promoOpen, setPromoOpen] = useState(Boolean(promoCode));
  const [promoInput, setPromoInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [giftOpen, setGiftOpen] = useState(giftOption.enabled);

  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<SavedOrder | null>(null);

  const afterDiscountUSD = Math.max(0, subtotalUSD - discountUSD);
  const selectedShippingCostUSD = getShippingCostUSD(afterDiscountUSD, shippingMethod);
  const finalTotalUSD = Math.round((afterDiscountUSD + selectedShippingCostUSD) * 100) / 100;
  const selectedShippingOption =
    SHIPPING_OPTIONS.find((opt) => opt.id === shippingMethod) ?? SHIPPING_OPTIONS[0];

  const cardNetwork = useMemo(() => detectCardNetwork(cardNumber), [cardNumber]);
  const maskedPreviewNumber = useMemo(
    () => formatMaskedPreviewNumber(cardNumber, cardNetwork),
    [cardNumber, cardNetwork]
  );
  const primaryBagFinish: FinishName = bag[0]?.finish ?? 'Espresso';
  const cardTheme = CARD_FINISH_THEMES[primaryBagFinish];

  const applyDemoCard = (network: 'VISA' | 'MASTERCARD' | 'AMEX') => {
    setError(null);
    if (!cardName.trim()) {
      setCardName(fullName.trim() || 'Hannah Miller');
    }
    if (network === 'VISA') {
      setCardNumber('4242 4242 4242 4242');
      setCardExpiry('08/29');
      setCardCvc('424');
    } else if (network === 'MASTERCARD') {
      setCardNumber('5555 5555 5555 4444');
      setCardExpiry('11/28');
      setCardCvc('812');
    } else {
      setCardNumber('3782 822463 10005');
      setCardExpiry('05/30');
      setCardCvc('1004');
    }
    setIsCardFlipped(false);
  };

  const emailValid = isValidEmail(email);
  const nameValid = fullName.trim().length >= 2;
  const addressValid = address.trim().length >= 4;
  const cityValid = city.trim().length >= 2;
  const countryValid = country.trim().length >= 2;

  const progressFraction = step === 1 ? 0.33 : step === 2 ? 0.67 : 1;

  const handlePromoSubmit = (event: FormEvent) => {
    event.preventDefault();
    const res = applyPromoCode(promoInput);
    setPromoFeedback(res);
    if (res.ok) setPromoInput('');
  };

  const handleStep1Continue = (event: FormEvent) => {
    event.preventDefault();
    if (!emailValid) {
      setError('Enter a valid email address for your receipt and tracking link.');
      return;
    }
    if (!fullName.trim() || !address.trim() || !city.trim() || !country.trim()) {
      setError('Complete your name, street address, city, and country to continue.');
      return;
    }
    setError(null);
    if (!paypalEmail.trim()) {
      setPaypalEmail(email.trim());
    }
    if (!cardName.trim()) {
      setCardName(fullName.trim());
    }
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlaceOrder = (event: FormEvent) => {
    event.preventDefault();
    let paymentLabel = `PayPal (${paypalEmail.trim() || email.trim()})`;

    if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (!cardName.trim()) {
        setError('Enter the name shown on the card.');
        return;
      }
      if (digits.length < 12) {
        setError('Enter a card number (demo mode accepts any 12–16 digits).');
        return;
      }
      if (cardExpiry.trim().length < 4 || cardCvc.replace(/\D/g, '').length < 3) {
        setError('Enter an expiry date (MM/YY) and 3- or 4-digit security code.');
        return;
      }
      const brandText =
        cardNetwork === 'VISA'
          ? 'Visa'
          : cardNetwork === 'MASTERCARD'
            ? 'Mastercard'
            : cardNetwork === 'AMEX'
              ? 'Amex'
              : 'Card';
      paymentLabel = `${brandText} ending in ${digits.slice(-4)}`;
    } else if (paymentMethod === 'paypal') {
      if (!paypalAuthorized) {
        setError('Click "Pay with PayPal" first to confirm your demo payment.');
        return;
      }
      if (!isValidEmail(paypalEmail)) {
        setError('Enter a valid PayPal email address.');
        return;
      }
      paymentLabel = `PayPal (${paypalEmail.trim()})`;
    } else if (paymentMethod === 'wallet') {
      if (!selectedWallet) {
        setError(
          'Select Apple Pay or Google Pay below to confirm your demo wallet payment.'
        );
        return;
      }
      paymentLabel = selectedWallet === 'apple' ? 'Apple Pay' : 'Google Pay';
    }

    setError(null);
    const created = placeOrder({
      email: email.trim(),
      fullName: fullName.trim(),
      address: address.trim(),
      city: city.trim(),
      country: country.trim(),
      shippingMethod,
      shippingWindow: selectedShippingOption.window,
      paymentMethod,
      paymentLabel,
    });
    setConfirmedOrder(created);
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (bag.length === 0 && step !== 3) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-md rounded-2xl border border-[#DDD5C7] bg-[#FFFFFF] p-8 text-center sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EFEAE1] text-[#8C4A27]">
            <ShoppingBag className="h-5 w-5" strokeWidth={1.6} />
          </div>
          <h1 className="mt-5 font-display text-3xl font-medium text-[#1C1917]">
            Your bag is <em className="italic text-[#8C4A27]">empty</em>
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#57534E]">
            Add a full-grain leather piece to your bag before checking out.
          </p>
          <p className="mt-4 text-xs text-[#57534E]">
            Demo checkout — no real payment is charged.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#8C4A27] px-7 py-3 text-sm font-medium text-[#F7F4EE] transition-colors hover:bg-[#743B1E]"
          >
            Shop All Goods
            <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-8 sm:py-12">
      {/* Header & Interactive Step Progress */}
      <div className="mb-8 sm:mb-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8C4A27]">
              No account required
            </p>
            <h1 className="mt-1 font-display text-3xl font-medium tracking-tight text-[#1C1917] sm:text-4xl lg:text-[2.75rem]">
              Guest <em className="italic text-[#8C4A27]">Checkout</em>
            </h1>
          </div>
          <p className="flex items-center gap-1.5 text-xs leading-snug text-[#57534E] sm:max-w-[290px] sm:justify-end sm:text-right">
            <Lock className="h-3.5 w-3.5 shrink-0 text-[#8C4A27]" strokeWidth={1.8} />
            <span>Demo checkout — no real payment is charged.</span>
          </p>
        </div>

        {/* Hairline Interactive Stepper */}
        <div className="mt-6">
          <div className="relative h-px w-full bg-[#DDD5C7]" aria-hidden="true">
            <div
              className="absolute inset-y-0 left-0 h-[2px] -top-[0.5px] bg-[#8C4A27] transition-all duration-500 ease-out"
              style={{ width: `${progressFraction * 100}%` }}
            />
          </div>
          <ol className="mt-3.5 grid grid-cols-3 gap-2 text-xs">
            {[
              { num: 1 as CheckoutStep, code: '01', label: 'Delivery' },
              { num: 2 as CheckoutStep, code: '02', label: 'Payment' },
              { num: 3 as CheckoutStep, code: '03', label: 'Confirmed' },
            ].map((entry) => {
              const isCurrent = step === entry.num;
              const isDone = step > entry.num;
              const canJumpBack = step === 2 && entry.num === 1;
              return (
                <li key={entry.num}>
                  <button
                    type="button"
                    disabled={!canJumpBack}
                    onClick={() => {
                      if (canJumpBack) {
                        setError(null);
                        setStep(1);
                      }
                    }}
                    className={`flex items-center gap-2 text-left transition-colors ${
                      canJumpBack ? 'cursor-pointer hover:text-[#1C1917]' : 'cursor-default'
                    } ${
                      isCurrent
                        ? 'font-semibold text-[#1C1917]'
                        : isDone
                          ? 'font-medium text-[#8C4A27]'
                          : 'text-[#57534E]'
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold tabular-nums transition-colors ${
                        isCurrent
                          ? 'bg-[#8C4A27] text-[#F7F4EE]'
                          : isDone
                            ? 'bg-[#1D1712] text-[#F7F4EE]'
                            : 'border border-[#DDD5C7] bg-[#FFFFFF] text-[#57534E]'
                      }`}
                    >
                      {isDone ? (
                        <Check className="h-3 w-3" strokeWidth={2.5} />
                      ) : (
                        entry.code
                      )}
                    </span>
                    <span className="truncate">{entry.label}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {step === 3 && confirmedOrder ? (
        /* Step 3 — Heirloom Order Receipt */
        <div className="mx-auto max-w-2xl overflow-hidden rounded-2xl border border-[#DDD5C7] bg-[#FFFFFF] shadow-[0_18px_50px_-30px_rgba(29,23,18,0.22)]">
          <div className="bg-[#1D1712] px-6 py-7 text-[#F7F4EE] sm:px-10 sm:py-8">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#8C4A27] text-[#F7F4EE]">
                <Check className="h-4 w-4" strokeWidth={2.5} />
              </span>
              <span className="text-xs font-medium tracking-[0.14em] uppercase text-[#D8CBB8] tabular-nums">
                Order {confirmedOrder.orderNumber}
              </span>
            </div>
            <h2 className="mt-4 font-display text-3xl font-medium leading-tight sm:text-4xl">
              Order <em className="italic text-[#D8A484]">confirmed.</em>
            </h2>
            <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-[#D8CBB8]">
              A receipt copy is recorded for{' '}
              <span className="font-medium text-[#F7F4EE]">{confirmedOrder.email}</span>.
              Estimated delivery window: {confirmedOrder.shippingWindow}.
            </p>
          </div>

          <div className="p-6 sm:p-10">
            <dl className="grid grid-cols-1 gap-5 border-b border-[#DDD5C7] pb-6 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
                  Shipping to
                </dt>
                <dd className="mt-2 leading-relaxed text-[#1C1917]">
                  <span className="font-medium">{confirmedOrder.fullName}</span>
                  <br />
                  {confirmedOrder.address}
                  <br />
                  {confirmedOrder.city}, {confirmedOrder.country}
                </dd>
              </div>
              <div className="space-y-3">
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
                    Payment
                  </dt>
                  <dd className="mt-1.5 flex items-center gap-2 text-[#1C1917]">
                    <PaymentMethodBadge
                      paymentMethod={confirmedOrder.paymentMethod}
                      paymentLabel={confirmedOrder.paymentLabel}
                    />
                    {!['apple pay', 'google pay'].includes(
                      confirmedOrder.paymentLabel.toLowerCase()
                    ) && <span>{confirmedOrder.paymentLabel}</span>}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
                    Delivery window
                  </dt>
                  <dd className="mt-1 text-[#1C1917]">{confirmedOrder.shippingWindow}</dd>
                </div>
              </div>
            </dl>

            <ul className="divide-y divide-[#DDD5C7]/80 py-2 text-sm">
              {confirmedOrder.items.map((item) => {
                const product = getProductById(item.productId);
                const showsOtherFinish =
                  product && item.finish !== product.baseFinish;
                return (
                  <li key={item.key} className="flex items-center gap-4 py-4">
                    {product && (
                      <div className="w-20 shrink-0 overflow-hidden rounded-lg border border-[#DDD5C7]/70 bg-[#EFEAE1]">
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
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-[#1C1917]">
                        {item.name}{' '}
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
                          ? ` · + Monogram${item.monogramInitials ? ` (${item.monogramInitials})` : ''}`
                          : ''}
                      </p>
                    </div>
                    <span className="shrink-0 font-medium tabular-nums text-[#1C1917]">
                      {formatMoney(
                        getBagItemUnitPriceUSD(item) * item.quantity,
                        confirmedOrder.currency
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>

            {confirmedOrder.giftOption.enabled && (
              <div className="my-3 rounded-xl border border-[#DDD5C7] bg-[#EFEAE1]/60 px-4 py-3 text-xs text-[#57534E]">
                <p className="font-medium text-[#1C1917]">
                  Complimentary cotton dust bag &amp; gift note included
                </p>
                {confirmedOrder.giftOption.note.trim() && (
                  <p className="mt-1 italic">
                    &ldquo;{confirmedOrder.giftOption.note.trim()}&rdquo;
                  </p>
                )}
              </div>
            )}

            <dl className="mt-4 space-y-2 border-t border-[#DDD5C7] pt-5 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#57534E]">Subtotal</dt>
                <dd className="tabular-nums text-[#1C1917]">
                  {formatMoney(confirmedOrder.subtotalUSD, confirmedOrder.currency)}
                </dd>
              </div>
              {confirmedOrder.discountUSD > 0 && (
                <div className="flex justify-between text-[#8C4A27]">
                  <dt>Discount ({confirmedOrder.promoCode})</dt>
                  <dd className="tabular-nums">
                    -{formatMoney(confirmedOrder.discountUSD, confirmedOrder.currency)}
                  </dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-[#57534E]">Shipping</dt>
                <dd className="tabular-nums text-[#1C1917]">
                  {confirmedOrder.shippingUSD === 0
                    ? 'Free'
                    : formatMoney(confirmedOrder.shippingUSD, confirmedOrder.currency)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#DDD5C7] pt-3 text-base font-semibold text-[#1C1917]">
                <dt>Total</dt>
                <dd className="tabular-nums">
                  {formatMoney(confirmedOrder.totalUSD, confirmedOrder.currency)}
                </dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => navigate(`/track?order=${confirmedOrder.orderNumber}`)}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#8C4A27] px-7 py-3 text-sm font-medium text-[#F7F4EE] transition-colors hover:bg-[#743B1E] cursor-pointer"
              >
                Track this order
                <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
              </button>
              <Link
                to="/shop"
                className="inline-flex items-center justify-center rounded-full border border-[#1C1917] px-7 py-3 text-sm font-medium text-[#1C1917] transition-colors hover:bg-[#1C1917] hover:text-[#F7F4EE]"
              >
                Continue shopping
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Interactive Order Summary (Collapsible first on mobile, sticky right column on desktop) */}
          <aside className="order-1 lg:order-2 lg:col-span-5 lg:sticky lg:top-24 lg:self-start">
            <div className="overflow-hidden rounded-2xl border border-[#DDD5C7] bg-[#EFEAE1]">
              {/* Mobile collapsible toggle header */}
              <button
                type="button"
                onClick={() => setMobileSummaryOpen((open) => !open)}
                aria-expanded={mobileSummaryOpen}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left lg:pointer-events-none lg:px-7 lg:pt-6 lg:pb-3"
              >
                <div className="flex items-baseline gap-2.5">
                  <h2 className="font-display text-2xl font-medium text-[#1C1917]">
                    Order summary
                  </h2>
                  <span className="text-xs text-[#57534E] tabular-nums">
                    {bagCount} {bagCount === 1 ? 'item' : 'items'}
                  </span>
                </div>
                <div className="flex items-center gap-2 lg:hidden">
                  <span className="text-base font-semibold tabular-nums text-[#1C1917]">
                    {formatMoney(finalTotalUSD, currency)}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#57534E] transition-transform duration-200 ${
                      mobileSummaryOpen ? 'rotate-180' : ''
                    }`}
                  />
                </div>
              </button>

              <div
                className={`${
                  mobileSummaryOpen ? 'block' : 'hidden'
                } border-t border-[#DDD5C7]/80 px-5 pt-4 pb-6 lg:block lg:border-t-0 lg:px-7 lg:pt-1 lg:pb-7`}
              >
                {/* Free Shipping Progress */}
                <FreeShippingBar subtotalAfterDiscountUSD={afterDiscountUSD} />

                {/* Bag Items with canonical 4:3 thumbnails */}
                <ul className="mt-4 divide-y divide-[#DDD5C7]/80 text-sm">
                  {bag.map((item) => {
                    const product = getProductById(item.productId);
                    const showsOtherFinish =
                      product && item.finish !== product.baseFinish;
                    return (
                      <li key={item.key} className="flex items-start gap-3.5 py-4">
                        {product && (
                          <Link
                            to={`/product/${product.id}`}
                            className="w-20 shrink-0 overflow-hidden rounded-lg border border-[#DDD5C7]/80 bg-[#F7F4EE]"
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
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-medium leading-snug text-[#1C1917]">
                              {item.name}
                            </p>
                            <span className="shrink-0 font-semibold tabular-nums text-[#1C1917]">
                              {formatMoney(
                                getBagItemUnitPriceUSD(item) * item.quantity,
                                currency
                              )}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-[#57534E]">
                            {item.finish}
                            {showsOtherFinish
                              ? ` (Shown in ${product.baseFinish})`
                              : ''}
                          </p>
                          {(item.addBalm || item.addMonogram) && (
                            <p className="mt-0.5 text-[11px] text-[#8C4A27]">
                              {item.addBalm ? '+ Beeswax Balm' : ''}
                              {item.addBalm && item.addMonogram ? ' · ' : ''}
                              {item.addMonogram
                                ? `+ Monogram${
                                    item.monogramInitials
                                      ? ` (${item.monogramInitials})`
                                      : ''
                                  }`
                                : ''}
                            </p>
                          )}

                          {/* Inline compact quantity controls */}
                          <div className="mt-2.5 flex items-center justify-between">
                            <div className="inline-flex items-center rounded-full border border-[#DDD5C7] bg-[#F7F4EE]">
                              <button
                                type="button"
                                onClick={() => updateBagQuantity(item.key, -1)}
                                aria-label={`Decrease quantity of ${item.name}`}
                                className="flex h-6 w-6 items-center justify-center rounded-l-full text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-6 text-center text-xs font-medium tabular-nums text-[#1C1917]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateBagQuantity(item.key, 1)}
                                aria-label={`Increase quantity of ${item.name}`}
                                className="flex h-6 w-6 items-center justify-center rounded-r-full text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeBagItem(item.key)}
                              aria-label={`Remove ${item.name}`}
                              className="inline-flex items-center gap-1 text-[11px] text-[#57534E] transition-colors hover:text-[#8C4A27] cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" />
                              Remove
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                {/* Interactive Promo Code & Gift Note Controls */}
                <div className="mt-1 space-y-2 border-t border-[#DDD5C7]/80 pt-3.5">
                  {/* Promo Accordion */}
                  {promoCode ? (
                    <div className="flex items-center justify-between rounded-xl border border-[#8C4A27]/35 bg-[#FFFFFF]/80 px-3.5 py-2.5 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#8C4A27]">
                        <Tag className="h-3.5 w-3.5" />
                        Code {promoCode} applied (10% off)
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          clearPromoCode();
                          setPromoFeedback(null);
                        }}
                        aria-label="Remove promo code"
                        className="text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div>
                      <button
                        type="button"
                        onClick={() => setPromoOpen((v) => !v)}
                        className="flex w-full items-center justify-between rounded-xl px-1 py-1 text-xs font-medium text-[#57534E] transition-colors hover:text-[#1C1917] cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Tag className="h-3.5 w-3.5 text-[#8C4A27]" />
                          Have a promo code?
                        </span>
                        <span className="text-[11px] underline underline-offset-4">
                          {promoOpen ? 'Hide' : `Try ${PROMO_CODE_VALID}`}
                        </span>
                      </button>
                      {promoOpen && (
                        <form onSubmit={handlePromoSubmit} className="mt-2 flex gap-2">
                          <input
                            type="text"
                            value={promoInput}
                            onChange={(e) => {
                              setPromoInput(e.target.value.toUpperCase());
                              setPromoFeedback(null);
                            }}
                            placeholder={PROMO_CODE_VALID}
                            aria-label="Promo code"
                            className="flex-1 rounded-lg border border-[#DDD5C7] bg-[#FFFFFF] px-3 py-2 text-xs uppercase tracking-wide text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#8C4A27] focus:outline-none"
                          />
                          <button
                            type="submit"
                            className="rounded-lg bg-[#1D1712] px-4 py-2 text-xs font-medium text-[#F7F4EE] transition-colors hover:bg-[#8C4A27] cursor-pointer"
                          >
                            Apply
                          </button>
                        </form>
                      )}
                      {promoFeedback && !promoFeedback.ok && (
                        <p className="mt-1.5 px-1 text-[11px] text-[#8C4A27]">
                          {promoFeedback.message}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Gift Note & Cotton Dust Bag Toggle */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        const nextOpen = !giftOpen;
                        setGiftOpen(nextOpen);
                        if (nextOpen && !giftOption.enabled) {
                          setGiftOption({ ...giftOption, enabled: true });
                        }
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-1 py-1 text-xs font-medium text-[#57534E] transition-colors hover:text-[#1C1917] cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Gift className="h-3.5 w-3.5 text-[#8C4A27]" />
                        {giftOption.enabled
                          ? 'Gift note & dust bag included'
                          : 'Add gift note & cotton dust bag'}
                      </span>
                      <span className="text-[11px] underline underline-offset-4">
                        {giftOpen ? 'Hide' : 'Free'}
                      </span>
                    </button>
                    {giftOpen && (
                      <div className="mt-2 space-y-2 rounded-xl border border-[#DDD5C7] bg-[#FFFFFF]/80 p-3">
                        <label className="flex items-center gap-2 text-xs font-medium text-[#1C1917] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={giftOption.enabled}
                            onChange={(e) =>
                              setGiftOption({
                                ...giftOption,
                                enabled: e.target.checked,
                              })
                            }
                            className="h-3.5 w-3.5 rounded accent-[#8C4A27]"
                          />
                          Include complimentary cotton dust bag
                        </label>
                        {giftOption.enabled && (
                          <textarea
                            rows={2}
                            maxLength={140}
                            value={giftOption.note}
                            onChange={(e) =>
                              setGiftOption({
                                ...giftOption,
                                note: e.target.value,
                              })
                            }
                            placeholder="Write a short note printed on cotton cardstock..."
                            aria-label="Gift note"
                            className="w-full resize-none rounded-lg border border-[#DDD5C7] bg-[#F7F4EE] px-3 py-2 text-xs text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#8C4A27] focus:outline-none"
                          />
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Totals */}
                <dl className="mt-4 space-y-2 border-t border-[#DDD5C7] pt-4 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-[#57534E]">Subtotal</dt>
                    <dd className="tabular-nums text-[#1C1917]">
                      {formatMoney(subtotalUSD, currency)}
                    </dd>
                  </div>
                  {discountUSD > 0 && (
                    <div className="flex justify-between text-[#8C4A27]">
                      <dt>Discount ({promoCode})</dt>
                      <dd className="tabular-nums">
                        -{formatMoney(discountUSD, currency)}
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <dt className="text-[#57534E]">
                      {selectedShippingOption.title}
                    </dt>
                    <dd className="tabular-nums text-[#1C1917]">
                      {selectedShippingCostUSD === 0
                        ? 'Free'
                        : formatMoney(selectedShippingCostUSD, currency)}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between border-t border-[#DDD5C7] pt-3 text-base font-semibold text-[#1C1917]">
                    <dt>Total</dt>
                    <dd className="font-display text-2xl font-medium tabular-nums">
                      {formatMoney(finalTotalUSD, currency)}
                    </dd>
                  </div>
                </dl>

                <p className="mt-4 text-center text-[11px] text-[#57534E]">
                  30-day unused returns · Guest checkout, no account created
                </p>
              </div>
            </div>
          </aside>

          {/* Main Form Column */}
          <div className="order-2 lg:order-1 lg:col-span-7">
            {step === 1 && (
              <form onSubmit={handleStep1Continue} className="space-y-6" noValidate>
                {/* Contact & Shipping Details Card */}
                <div className="rounded-2xl border border-[#DDD5C7] bg-[#FFFFFF] p-6 sm:p-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#DDD5C7]/80 pb-4">
                    <h2 className="font-display text-2xl font-medium text-[#1C1917]">
                      Contact &amp; Delivery
                    </h2>
                    <span className="text-xs text-[#57534E]">
                      Guest checkout
                    </span>
                  </div>

                  <div className="mt-6 space-y-5">
                    <div>
                      <label
                        htmlFor="co-email"
                        className="flex items-center justify-between text-sm font-medium text-[#1C1917]"
                      >
                        Email address
                        {emailValid && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-normal text-[#8C4A27]">
                            <Check className="h-3 w-3" strokeWidth={2.4} />
                            Receipt &amp; tracking
                          </span>
                        )}
                      </label>
                      <input
                        id="co-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(event) => {
                          setEmail(event.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="you@example.com"
                        className="mt-1.5 w-full rounded-xl border border-[#DDD5C7] bg-[#F7F4EE]/70 px-4 py-3 text-sm text-[#1C1917] placeholder:text-[#A8A29E] transition-colors focus:border-[#8C4A27] focus:bg-[#FFFFFF] focus:ring-2 focus:ring-[#8C4A27]/15 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="co-name"
                        className="flex items-center justify-between text-sm font-medium text-[#1C1917]"
                      >
                        Full name
                        {nameValid && (
                          <Check className="h-3.5 w-3.5 text-[#8C4A27]" strokeWidth={2.4} />
                        )}
                      </label>
                      <input
                        id="co-name"
                        type="text"
                        autoComplete="name"
                        value={fullName}
                        onChange={(event) => {
                          setFullName(event.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="Hannah Miller"
                        className="mt-1.5 w-full rounded-xl border border-[#DDD5C7] bg-[#F7F4EE]/70 px-4 py-3 text-sm text-[#1C1917] placeholder:text-[#A8A29E] transition-colors focus:border-[#8C4A27] focus:bg-[#FFFFFF] focus:ring-2 focus:ring-[#8C4A27]/15 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="co-address"
                        className="flex items-center justify-between text-sm font-medium text-[#1C1917]"
                      >
                        Shipping address
                        {addressValid && (
                          <Check className="h-3.5 w-3.5 text-[#8C4A27]" strokeWidth={2.4} />
                        )}
                      </label>
                      <input
                        id="co-address"
                        type="text"
                        autoComplete="street-address"
                        value={address}
                        onChange={(event) => {
                          setAddress(event.target.value);
                          if (error) setError(null);
                        }}
                        placeholder="142 Mercer Street, Apt 4B"
                        className="mt-1.5 w-full rounded-xl border border-[#DDD5C7] bg-[#F7F4EE]/70 px-4 py-3 text-sm text-[#1C1917] placeholder:text-[#A8A29E] transition-colors focus:border-[#8C4A27] focus:bg-[#FFFFFF] focus:ring-2 focus:ring-[#8C4A27]/15 focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="co-city"
                          className="flex items-center justify-between text-sm font-medium text-[#1C1917]"
                        >
                          City
                          {cityValid && (
                            <Check className="h-3.5 w-3.5 text-[#8C4A27]" strokeWidth={2.4} />
                          )}
                        </label>
                        <input
                          id="co-city"
                          type="text"
                          autoComplete="address-level2"
                          value={city}
                          onChange={(event) => {
                            setCity(event.target.value);
                            if (error) setError(null);
                          }}
                          placeholder="Portland"
                          className="mt-1.5 w-full rounded-xl border border-[#DDD5C7] bg-[#F7F4EE]/70 px-4 py-3 text-sm text-[#1C1917] placeholder:text-[#A8A29E] transition-colors focus:border-[#8C4A27] focus:bg-[#FFFFFF] focus:ring-2 focus:ring-[#8C4A27]/15 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="co-country"
                          className="flex items-center justify-between text-sm font-medium text-[#1C1917]"
                        >
                          Country
                          {countryValid && (
                            <Check className="h-3.5 w-3.5 text-[#8C4A27]" strokeWidth={2.4} />
                          )}
                        </label>
                        <input
                          id="co-country"
                          type="text"
                          autoComplete="country-name"
                          value={country}
                          onChange={(event) => {
                            setCountry(event.target.value);
                            if (error) setError(null);
                          }}
                          placeholder="United States"
                          className="mt-1.5 w-full rounded-xl border border-[#DDD5C7] bg-[#F7F4EE]/70 px-4 py-3 text-sm text-[#1C1917] placeholder:text-[#A8A29E] transition-colors focus:border-[#8C4A27] focus:bg-[#FFFFFF] focus:ring-2 focus:ring-[#8C4A27]/15 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Delivery Service Radio Cards — clean, de-duplicated copy + arrival estimate */}
                <div className="rounded-2xl border border-[#DDD5C7] bg-[#FFFFFF] p-6 sm:p-8">
                  <h2 className="font-display text-2xl font-medium text-[#1C1917]">
                    Delivery service
                  </h2>
                  <p className="mt-1 text-xs text-[#57534E]">
                    Shipping cost updates live in your order summary.
                  </p>
                  <div
                    className="mt-5 space-y-3"
                    role="radiogroup"
                    aria-label="Delivery service"
                  >
                    {SHIPPING_OPTIONS.map((option) => {
                      const costUSD = getShippingCostUSD(afterDiscountUSD, option.id);
                      const isSelected = shippingMethod === option.id;
                      const eta = getEstimatedArrivalLabel(option.id);
                      const subtitle =
                        option.id === 'standard'
                          ? `${eta} · Free over ${formatMoney(FREE_SHIPPING_THRESHOLD_USD, currency)}`
                          : option.id === 'express'
                            ? `${eta} · Tracked priority air`
                            : `${eta} · Collect in person`;

                      return (
                        <label
                          key={option.id}
                          className={`flex items-center gap-4 rounded-xl border p-4 transition-all cursor-pointer ${
                            isSelected
                              ? 'border-[#8C4A27] bg-[#EFEAE1]/75 shadow-[0_6px_18px_-14px_rgba(140,74,39,0.45)]'
                              : 'border-[#DDD5C7] bg-[#F7F4EE]/50 hover:border-[#1C1917]/40 hover:bg-[#F7F4EE]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="shippingMethod"
                            value={option.id}
                            checked={isSelected}
                            onChange={() => setShippingMethod(option.id)}
                            className="sr-only"
                          />
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                              isSelected
                                ? 'border-[#8C4A27] bg-[#8C4A27]'
                                : 'border-[#A8A29E] bg-[#FFFFFF]'
                            }`}
                            aria-hidden="true"
                          >
                            {isSelected && (
                              <span className="h-2 w-2 rounded-full bg-[#F7F4EE]" />
                            )}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-[#1C1917]">
                              {option.title}
                            </p>
                            <p className="mt-0.5 text-xs text-[#57534E]">
                              {subtitle}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 text-sm font-semibold tabular-nums ${
                              costUSD === 0 ? 'text-[#8C4A27]' : 'text-[#1C1917]'
                            }`}
                          >
                            {costUSD === 0 ? 'Free' : formatMoney(costUSD, currency)}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-[#8C4A27]/35 bg-[#8C4A27]/8 px-4 py-3 text-sm text-[#8C4A27]"
                  >
                    {error}
                  </p>
                )}

                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <Link
                    to="/bag"
                    className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#57534E] transition-colors hover:text-[#1C1917] sm:justify-start"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Return to bag
                  </Link>
                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#8C4A27] px-9 py-3.5 text-sm font-medium text-[#F7F4EE] transition-colors hover:bg-[#743B1E] cursor-pointer sm:w-auto"
                  >
                    Continue to Payment
                    <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
                  </button>
                </div>
              </form>
            )}

            {step === 2 && (
              <form onSubmit={handlePlaceOrder} className="space-y-6" noValidate>
                {/* Compact Delivery Recap Strip */}
                <div className="flex items-start justify-between gap-4 rounded-2xl border border-[#DDD5C7] bg-[#EFEAE1]/70 px-5 py-4">
                  <div className="min-w-0 text-xs leading-relaxed text-[#57534E]">
                    <p className="font-semibold text-[#1C1917]">
                      {fullName} · {selectedShippingOption.title}
                    </p>
                    <p className="mt-0.5 truncate">
                      {address}, {city}, {country} · {email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setStep(1);
                    }}
                    className="shrink-0 text-xs font-medium text-[#8C4A27] underline underline-offset-4 hover:text-[#743B1E] cursor-pointer"
                  >
                    Edit
                  </button>
                </div>

                {/* Payment Card */}
                <div className="rounded-2xl border border-[#DDD5C7] bg-[#FFFFFF] p-6 sm:p-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#DDD5C7]/80 pb-4">
                    <h2 className="font-display text-2xl font-medium text-[#1C1917]">
                      Payment Method
                    </h2>
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#57534E]">
                      <Lock className="h-3 w-3" />
                      Simulated demo checkout
                    </span>
                  </div>

                  {/* Segmented Pill Payment Tabs with Official Brand Icons */}
                  <div
                    className="mt-5 grid grid-cols-3 gap-1.5 rounded-xl border border-[#DDD5C7] bg-[#EFEAE1]/75 p-1"
                    role="tablist"
                    aria-label="Payment method"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={paymentMethod === 'card'}
                      onClick={() => {
                        setPaymentMethod('card');
                        setError(null);
                      }}
                      className={`inline-flex items-center justify-center gap-2 rounded-lg px-2 py-2.5 text-xs font-medium transition-all cursor-pointer ${
                        paymentMethod === 'card'
                          ? 'bg-[#FFFFFF] text-[#1C1917] shadow-sm'
                          : 'text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      <span className="inline-flex items-center -space-x-1 shrink-0">
                        <MastercardMark className="h-3.5 w-auto" />
                      </span>
                      <span className="truncate">Card</span>
                    </button>

                    <button
                      type="button"
                      role="tab"
                      aria-selected={paymentMethod === 'paypal'}
                      onClick={() => {
                        setPaymentMethod('paypal');
                        setError(null);
                      }}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-xs font-medium transition-all cursor-pointer ${
                        paymentMethod === 'paypal'
                          ? 'bg-[#FFFFFF] text-[#1C1917] shadow-sm'
                          : 'text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      <PayPalMonogram className="h-3.5 w-auto shrink-0" />
                      <span className="truncate">PayPal</span>
                    </button>

                    <button
                      type="button"
                      role="tab"
                      aria-selected={paymentMethod === 'wallet'}
                      onClick={() => {
                        setPaymentMethod('wallet');
                        setError(null);
                      }}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2.5 text-xs font-medium transition-all cursor-pointer ${
                        paymentMethod === 'wallet'
                          ? 'bg-[#FFFFFF] text-[#1C1917] shadow-sm'
                          : 'text-[#57534E] hover:text-[#1C1917]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1 shrink-0">
                        <AppleMark className="h-3.5 w-auto" />
                        <GoogleGMark className="h-3 w-3" />
                      </span>
                      <span className="truncate">Wallet</span>
                    </button>
                  </div>

                  {paymentMethod === 'card' && (
                    <div className="mt-6 space-y-5">
                      {/* Interactive 3D-Flippable Embossed Leather Card Preview */}
                      <div className="flex flex-col items-center">
                        <div className="card-flip-scene w-full max-w-[396px]">
                          <div
                            className={`card-flip-inner aspect-[1.586/1] w-full ${
                              isCardFlipped ? 'is-flipped' : ''
                            }`}
                          >
                            {/* Front Face */}
                            <div
                              className={`card-face monogram-leather-grain flex flex-col justify-between overflow-hidden rounded-[20px] border ${cardTheme.borderClass} ${cardTheme.bgClass} p-5 text-[#F7F4EE] shadow-[0_24px_48px_-22px_rgba(29,23,18,0.58)] sm:p-6`}
                              aria-hidden="true"
                            >
                              {/* Subtle saddle-stitch inner edge */}
                              <div
                                className={`pointer-events-none absolute inset-2.5 rounded-[13px] border border-dashed ${cardTheme.stitchClass}`}
                              />

                              <div className="relative flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5">
                                  <CardChipIcon className="h-7 w-10 shrink-0" />
                                  <ContactlessIcon className="h-4 w-4 text-[#D8CBB8]/70" />
                                </div>

                                <div className="flex items-center gap-2">
                                  {cardNetwork === 'VISA' ? (
                                    <VisaLogo variant="light" className="h-5 w-auto" />
                                  ) : cardNetwork === 'MASTERCARD' ? (
                                    <MastercardMark className="h-6 w-auto" />
                                  ) : cardNetwork === 'AMEX' ? (
                                    <AmexLogo className="h-6 w-auto" />
                                  ) : (
                                    <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#D8CBB8]/75">
                                      Kora · Demo
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div className="relative mt-auto pt-4">
                                <p className="font-mono text-[15px] tracking-[0.11em] text-[#F7F4EE] tabular-nums drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)] sm:text-[18px]">
                                  {maskedPreviewNumber}
                                </p>
                              </div>

                              <div className="relative mt-5 flex items-end justify-between gap-4">
                                <div className="min-w-0">
                                  <p className="text-[8.5px] uppercase tracking-[0.18em] text-[#D8CBB8]/65">
                                    Cardholder
                                  </p>
                                  <p className="mt-0.5 truncate text-[11px] font-medium uppercase tracking-[0.12em] text-[#F7F4EE] sm:text-xs">
                                    {cardName.trim() || 'YOUR NAME'}
                                  </p>
                                </div>
                                <div className="shrink-0 text-right">
                                  <p className="text-[8.5px] uppercase tracking-[0.18em] text-[#D8CBB8]/65">
                                    Expires
                                  </p>
                                  <p className="mt-0.5 text-[11px] font-medium tracking-[0.12em] text-[#F7F4EE] tabular-nums sm:text-xs">
                                    {cardExpiry.trim() || 'MM/YY'}
                                  </p>
                                </div>
                              </div>
                            </div>

                            {/* Back Face */}
                            <div
                              className={`card-face card-face-back monogram-leather-grain flex flex-col justify-between overflow-hidden rounded-[20px] border ${cardTheme.borderClass} ${cardTheme.bgClass} py-5 text-[#F7F4EE] shadow-[0_24px_48px_-22px_rgba(29,23,18,0.58)] sm:py-6`}
                              aria-hidden="true"
                            >
                              <div className="mt-1 h-10 w-full bg-[#0E0B09]/90 sm:h-11" />

                              <div className="px-5 sm:px-6">
                                <p className="mb-1 text-[8.5px] uppercase tracking-[0.18em] text-[#D8CBB8]/70">
                                  {cardNetwork === 'AMEX'
                                    ? '4-Digit Security Code (CID)'
                                    : 'Authorized Signature · CVC'}
                                </p>
                                <div className="flex items-center justify-between overflow-hidden rounded-md bg-[#EFEAE1] px-3 py-2 text-[#1C1917]">
                                  <span className="font-display text-sm italic text-[#57534E]/80 truncate">
                                    {cardName.trim() || 'Kora Guest'}
                                  </span>
                                  <span className="ml-3 rounded bg-[#FFFFFF] px-2 py-0.5 font-mono text-sm font-semibold tracking-[0.16em] text-[#1C1917] ring-1 ring-[#8C4A27]/45 tabular-nums">
                                    {cardCvc.trim() ||
                                      (cardNetwork === 'AMEX' ? '••••' : '•••')}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center justify-between px-5 sm:px-6">
                                <p className="text-[9.5px] uppercase tracking-[0.15em] text-[#D8CBB8]/65">
                                  Simulated · Not a real card
                                </p>
                                {cardNetwork === 'VISA' ? (
                                  <VisaLogo variant="light" className="h-3.5 w-auto opacity-85" />
                                ) : cardNetwork === 'MASTERCARD' ? (
                                  <MastercardMark className="h-4 w-auto opacity-90" />
                                ) : cardNetwork === 'AMEX' ? (
                                  <AmexLogo className="h-4 w-auto opacity-90" />
                                ) : (
                                  <span className="font-display text-xs italic text-[#D8CBB8]/75">
                                    Kora Leatherworks
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Subtle interactive flip + demo quick-fill row */}
                        <div className="mt-3.5 flex w-full max-w-[396px] flex-wrap items-center justify-between gap-2 text-[11px] text-[#57534E]">
                          <button
                            type="button"
                            onClick={() => setIsCardFlipped((v) => !v)}
                            className="inline-flex items-center gap-1.5 font-medium text-[#57534E] transition-colors hover:text-[#1C1917] cursor-pointer"
                          >
                            <RotateCw className="h-3 w-3" />
                            {isCardFlipped ? 'Show front' : 'Flip card'}
                          </button>

                          <div className="flex items-center gap-2">
                            <span className="text-[#888078]">Try:</span>
                            {(['VISA', 'MASTERCARD', 'AMEX'] as const).map((net) => (
                              <button
                                key={net}
                                type="button"
                                onClick={() => applyDemoCard(net)}
                                className="rounded-full border border-[#DDD5C7] bg-[#F7F4EE] px-2 py-0.5 text-[10px] font-medium text-[#1C1917] transition-colors hover:border-[#8C4A27] hover:text-[#8C4A27] cursor-pointer"
                              >
                                {net === 'MASTERCARD'
                                  ? 'MC'
                                  : net === 'VISA'
                                    ? 'Visa'
                                    : 'Amex'}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="card-name"
                          className="block text-sm font-medium text-[#1C1917]"
                        >
                          Name on card
                        </label>
                        <input
                          id="card-name"
                          type="text"
                          autoComplete="cc-name"
                          value={cardName}
                          onFocus={() => setIsCardFlipped(false)}
                          onChange={(event) => setCardName(event.target.value)}
                          placeholder="Hannah Miller"
                          className="mt-1.5 w-full rounded-xl border border-[#DDD5C7] bg-[#F7F4EE]/70 px-4 py-3 text-sm text-[#1C1917] placeholder:text-[#A8A29E] transition-colors focus:border-[#8C4A27] focus:bg-[#FFFFFF] focus:ring-2 focus:ring-[#8C4A27]/15 focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="card-num"
                          className="block text-sm font-medium text-[#1C1917]"
                        >
                          Card number
                        </label>
                        <div className="relative mt-1.5">
                          <input
                            id="card-num"
                            type="text"
                            inputMode="numeric"
                            autoComplete="cc-number"
                            value={cardNumber}
                            onFocus={() => setIsCardFlipped(false)}
                            onChange={(event) =>
                              setCardNumber(formatCardNumber(event.target.value))
                            }
                            placeholder="4242 4242 4242 4242"
                            className="w-full rounded-xl border border-[#DDD5C7] bg-[#F7F4EE]/70 py-3 pl-4 pr-32 text-sm tabular-nums text-[#1C1917] placeholder:text-[#A8A29E] transition-colors focus:border-[#8C4A27] focus:bg-[#FFFFFF] focus:ring-2 focus:ring-[#8C4A27]/15 focus:outline-none"
                          />
                          {/* Official Card Network Badges inside input */}
                          <div
                            className="pointer-events-none absolute inset-y-0 right-3 flex items-center gap-1.5"
                            aria-hidden="true"
                          >
                            <span
                              className={`transition-opacity duration-200 ${
                                cardNetwork === 'CARD' || cardNetwork === 'VISA'
                                  ? 'opacity-100'
                                  : 'opacity-25 grayscale'
                              }`}
                            >
                              <VisaLogo variant="color" className="h-2.5 w-auto" />
                            </span>
                            <span
                              className={`transition-opacity duration-200 ${
                                cardNetwork === 'CARD' || cardNetwork === 'MASTERCARD'
                                  ? 'opacity-100'
                                  : 'opacity-25 grayscale'
                              }`}
                            >
                              <MastercardMark className="h-4 w-auto" />
                            </span>
                            <span
                              className={`transition-opacity duration-200 ${
                                cardNetwork === 'CARD' || cardNetwork === 'AMEX'
                                  ? 'opacity-100'
                                  : 'opacity-25 grayscale'
                              }`}
                            >
                              <AmexLogo className="h-3.5 w-auto" />
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="card-exp"
                            className="block text-sm font-medium text-[#1C1917]"
                          >
                            Expiry (MM/YY)
                          </label>
                          <input
                            id="card-exp"
                            type="text"
                            inputMode="numeric"
                            autoComplete="cc-exp"
                            value={cardExpiry}
                            onFocus={() => setIsCardFlipped(false)}
                            onChange={(event) =>
                              setCardExpiry(formatExpiry(event.target.value))
                            }
                            placeholder="08/29"
                            className="mt-1.5 w-full rounded-xl border border-[#DDD5C7] bg-[#F7F4EE]/70 px-4 py-3 text-sm tabular-nums text-[#1C1917] placeholder:text-[#A8A29E] transition-colors focus:border-[#8C4A27] focus:bg-[#FFFFFF] focus:ring-2 focus:ring-[#8C4A27]/15 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="card-cvc"
                            className="block text-sm font-medium text-[#1C1917]"
                          >
                            {cardNetwork === 'AMEX' ? 'CID (4 digits)' : 'CVC'}
                          </label>
                          <input
                            id="card-cvc"
                            type="text"
                            inputMode="numeric"
                            autoComplete="cc-csc"
                            maxLength={4}
                            value={cardCvc}
                            onFocus={() => setIsCardFlipped(true)}
                            onBlur={() => setIsCardFlipped(false)}
                            onChange={(event) =>
                              setCardCvc(
                                event.target.value.replace(/\D/g, '').slice(0, 4)
                              )
                            }
                            placeholder={cardNetwork === 'AMEX' ? '1004' : '123'}
                            className="mt-1.5 w-full rounded-xl border border-[#DDD5C7] bg-[#F7F4EE]/70 px-4 py-3 text-sm tabular-nums text-[#1C1917] placeholder:text-[#A8A29E] transition-colors focus:border-[#8C4A27] focus:bg-[#FFFFFF] focus:ring-2 focus:ring-[#8C4A27]/15 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'paypal' && (
                    <div className="mt-6 space-y-4 rounded-xl border border-[#DDD5C7] bg-[#F7F4EE]/70 p-5 sm:p-6">
                      <div className="flex items-center justify-between gap-3">
                        <PayPalWordmark className="text-xl" />
                        <span className="text-sm font-semibold tabular-nums text-[#1C1917]">
                          {formatMoney(finalTotalUSD, currency)}
                        </span>
                      </div>
                      <div>
                        <label
                          htmlFor="paypal-email"
                          className="block text-sm font-medium text-[#1C1917]"
                        >
                          PayPal email
                        </label>
                        <input
                          id="paypal-email"
                          type="email"
                          value={paypalEmail}
                          onChange={(event) => {
                            setPaypalEmail(event.target.value);
                            setPaypalAuthorized(false);
                          }}
                          placeholder="you@example.com"
                          className="mt-1.5 w-full rounded-xl border border-[#DDD5C7] bg-[#FFFFFF] px-4 py-3 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#0070BA] focus:ring-2 focus:ring-[#0070BA]/15 focus:outline-none"
                        />
                      </div>
                      <p className="text-xs leading-relaxed text-[#57534E]">
                        Demo mode — clicking below simulates PayPal authorization with
                        no real charge.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          if (!isValidEmail(paypalEmail)) {
                            setError(
                              'Enter a valid PayPal email address before continuing.'
                            );
                            return;
                          }
                          setError(null);
                          setPaypalAuthorized(true);
                        }}
                        className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-all cursor-pointer ${
                          paypalAuthorized
                            ? 'border border-[#0070BA]/40 bg-[#FFFFFF] text-[#003087]'
                            : 'bg-[#FFC439] text-[#003087] hover:bg-[#F5B928] shadow-sm'
                        }`}
                      >
                        {paypalAuthorized ? (
                          <>
                            <Check className="h-4 w-4 text-[#0070BA]" />
                            <span>Authorized for {paypalEmail.trim()}</span>
                          </>
                        ) : (
                          <>
                            <span className="font-medium text-[#1C1917]">Pay with</span>
                            <PayPalWordmark className="text-[15px]" />
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  {paymentMethod === 'wallet' && (
                    <div className="mt-6 space-y-4 rounded-xl border border-[#DDD5C7] bg-[#F7F4EE]/70 p-5 sm:p-6">
                      <div className="flex items-baseline justify-between gap-3">
                        <p className="text-sm font-medium text-[#1C1917]">
                          Choose an express wallet
                        </p>
                        <span className="text-sm font-semibold tabular-nums text-[#1C1917]">
                          {formatMoney(finalTotalUSD, currency)}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-[#57534E]">
                        Simulated one-tap wallet authorization for demo testing. Pick
                        your preferred wallet below.
                      </p>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={() => {
                            setError(null);
                            setSelectedWallet('apple');
                          }}
                          className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#000000] px-5 py-3.5 text-[#FFFFFF] transition-all cursor-pointer hover:bg-[#1C1917] ${
                            selectedWallet === 'apple'
                              ? 'ring-2 ring-[#8C4A27] ring-offset-2 ring-offset-[#F7F4EE]'
                              : ''
                          }`}
                        >
                          {selectedWallet === 'apple' && (
                            <Check className="h-4 w-4 text-[#D9A06B]" />
                          )}
                          <ApplePayLogo className="text-base" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setError(null);
                            setSelectedWallet('google');
                          }}
                          className={`inline-flex items-center justify-center gap-2 rounded-full border border-[#CFC7BB] bg-[#FFFFFF] px-5 py-3.5 text-[#1C1917] transition-all cursor-pointer hover:bg-[#FAF8F4] ${
                            selectedWallet === 'google'
                              ? 'ring-2 ring-[#8C4A27] ring-offset-2 ring-offset-[#F7F4EE]'
                              : ''
                          }`}
                        >
                          {selectedWallet === 'google' && (
                            <Check className="h-4 w-4 text-[#8C4A27]" />
                          )}
                          <GooglePayLogo className="text-base" />
                        </button>
                      </div>

                      {selectedWallet && (
                        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8C4A27]">
                          <Check className="h-3.5 w-3.5" />
                          {selectedWallet === 'apple' ? 'Apple Pay' : 'Google Pay'}{' '}
                          confirmed (Demo) — ready to place order.
                        </p>
                      )}
                    </div>
                  )}

                  {/* Subtle Official Accepted Payment Methods Strip */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#DDD5C7]/80 pt-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <VisaLogo variant="color" className="h-3 w-auto" />
                      <MastercardMark className="h-4 w-auto" />
                      <AmexLogo className="h-4 w-auto" />
                      <span className="h-3.5 w-px bg-[#DDD5C7]" aria-hidden="true" />
                      <PayPalWordmark className="text-[11px]" />
                      <span className="h-3.5 w-px bg-[#DDD5C7]" aria-hidden="true" />
                      <ApplePayLogo className="text-[11px] text-[#1C1917]" />
                      <GooglePayLogo className="text-[11px]" />
                    </div>
                    <span className="text-[10.5px] text-[#57534E]">
                      Demo · No card data stored
                    </span>
                  </div>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-[#8C4A27]/35 bg-[#8C4A27]/8 px-4 py-3 text-sm text-[#8C4A27]"
                  >
                    {error}
                  </p>
                )}

                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setStep(1);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#57534E] transition-colors hover:text-[#1C1917] cursor-pointer sm:justify-start"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Back to delivery
                  </button>
                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#8C4A27] px-9 py-3.5 text-sm font-medium text-[#F7F4EE] transition-colors hover:bg-[#743B1E] cursor-pointer tabular-nums sm:w-auto"
                  >
                    <Lock className="h-3.5 w-3.5" strokeWidth={2} />
                    Place Order · {formatMoney(finalTotalUSD, currency)}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
