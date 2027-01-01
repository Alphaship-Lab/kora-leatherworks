import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  getShippingCostUSD,
  PROMO_CODE_VALID,
  PROMO_DISCOUNT_RATE,
  type CurrencyCode,
  type FinishName,
  type Product,
  type ShippingMethodId,
} from '../data/products';

export interface BagItem {
  key: string;
  productId: string;
  name: string;
  priceUSD: number;
  finish: FinishName;
  quantity: number;
  addBalm: boolean;
  addMonogram: boolean;
  monogramInitials: string;
}

export interface GiftOption {
  enabled: boolean;
  note: string;
}

export interface SavedOrder {
  orderNumber: string;
  createdAt: string;
  statusStep: 0 | 1 | 2 | 3; // 0: Order Placed, 1: Packed, 2: With Courier, 3: Delivered
  email: string;
  fullName: string;
  address: string;
  city: string;
  country: string;
  shippingMethod: ShippingMethodId;
  shippingWindow: string;
  paymentMethod: 'card' | 'paypal' | 'wallet';
  paymentLabel: string;
  currency: CurrencyCode;
  items: BagItem[];
  subtotalUSD: number;
  discountUSD: number;
  shippingUSD: number;
  totalUSD: number;
  promoCode: string | null;
  giftOption: GiftOption;
}

export interface AddToBagPayload {
  product: Product;
  finish: FinishName;
  addBalm?: boolean;
  addMonogram?: boolean;
  monogramInitials?: string;
  openDrawer?: boolean;
}

interface RestockAlert {
  productId: string;
  email: string;
  createdAt: string;
}

const KEYS = {
  bag: 'kora_bag_v2',
  wishlist: 'kora_wishlist_v2',
  recent: 'kora_recently_viewed_v2',
  currency: 'kora_currency_v2',
  promo: 'kora_promo_code_v2',
  gift: 'kora_gift_option_v2',
  orders: 'kora_orders_v2',
  restock: 'kora_restock_alerts_v2',
};

const SEEDED_ORDER: SavedOrder = {
  orderNumber: 'KR-1042',
  createdAt: '2026-12-23T14:20:00.000Z',
  statusStep: 2,
  email: 'david.o@example.com',
  fullName: 'David Okafor',
  address: '418 NW 11th Ave, Suite 302',
  city: 'Portland',
  country: 'United States',
  shippingMethod: 'standard',
  shippingWindow: '3–5 business days',
  paymentMethod: 'card',
  paymentLabel: 'Card ending in 4242',
  currency: 'USD',
  items: [
    {
      key: 'field-messenger-15__Saddle Tan__0__0__',
      productId: 'field-messenger-15',
      name: 'Field Messenger 15"',
      priceUSD: 245,
      finish: 'Saddle Tan',
      quantity: 1,
      addBalm: false,
      addMonogram: false,
      monogramInitials: '',
    },
    {
      key: 'slim-bifold-wallet__Espresso__0__1__DO',
      productId: 'slim-bifold-wallet',
      name: 'Slim Bifold Wallet',
      priceUSD: 78,
      finish: 'Espresso',
      quantity: 1,
      addBalm: false,
      addMonogram: true,
      monogramInitials: 'DO',
    },
  ],
  subtotalUSD: 338,
  discountUSD: 0,
  shippingUSD: 0,
  totalUSD: 338,
  promoCode: null,
  giftOption: {
    enabled: true,
    note: 'Packed in cotton dust bag.',
  },
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed === null || parsed === undefined ? fallback : (parsed as T);
  } catch {
    return fallback;
  }
}

function isValidBagItem(entry: unknown): entry is BagItem {
  if (!entry || typeof entry !== 'object') return false;
  const item = entry as Partial<BagItem>;
  return (
    typeof item.key === 'string' &&
    typeof item.productId === 'string' &&
    typeof item.name === 'string' &&
    typeof item.priceUSD === 'number' &&
    Number.isFinite(item.priceUSD) &&
    (item.finish === 'Saddle Tan' || item.finish === 'Charcoal' || item.finish === 'Espresso') &&
    typeof item.quantity === 'number' &&
    item.quantity > 0
  );
}

function readBagStorage(): BagItem[] {
  const parsed = readStorage<unknown>(KEYS.bag, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(isValidBagItem).map((item) => ({
    ...item,
    addBalm: Boolean(item.addBalm),
    addMonogram: Boolean(item.addMonogram),
    monogramInitials: typeof item.monogramInitials === 'string' ? item.monogramInitials : '',
  }));
}

function readStringArrayStorage(key: string): string[] {
  const parsed = readStorage<unknown>(key, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((entry): entry is string => typeof entry === 'string');
}

function readGiftStorage(): GiftOption {
  const parsed = readStorage<unknown>(KEYS.gift, null);
  if (!parsed || typeof parsed !== 'object') {
    return { enabled: false, note: '' };
  }
  const obj = parsed as Partial<GiftOption>;
  return {
    enabled: Boolean(obj.enabled),
    note: typeof obj.note === 'string' ? obj.note : '',
  };
}

function readOrdersStorage(): SavedOrder[] {
  const parsed = readStorage<unknown>(KEYS.orders, []);
  const valid = Array.isArray(parsed)
    ? parsed.filter((entry): entry is SavedOrder => {
        if (!entry || typeof entry !== 'object') return false;
        const order = entry as Partial<SavedOrder>;
        return (
          typeof order.orderNumber === 'string' &&
          typeof order.createdAt === 'string' &&
          Array.isArray(order.items) &&
          typeof order.totalUSD === 'number'
        );
      })
    : [];
  const hasSeed = valid.some((order) => order.orderNumber === SEEDED_ORDER.orderNumber);
  return hasSeed ? valid : [SEEDED_ORDER, ...valid];
}

function readRestockStorage(): RestockAlert[] {
  const parsed = readStorage<unknown>(KEYS.restock, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((entry): entry is RestockAlert => {
    if (!entry || typeof entry !== 'object') return false;
    const item = entry as Partial<RestockAlert>;
    return (
      typeof item.productId === 'string' &&
      typeof item.email === 'string' &&
      typeof item.createdAt === 'string'
    );
  });
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore private mode / quota errors.
  }
}

export function getBagItemUnitPriceUSD(item: BagItem): number {
  let unit = typeof item.priceUSD === 'number' ? item.priceUSD : 0;
  if (item.addBalm) unit += 18;
  if (item.addMonogram) unit += 15;
  return unit;
}

interface StoreContextValue {
  bag: BagItem[];
  bagCount: number;
  subtotalUSD: number;
  discountUSD: number;
  shippingEstimateUSD: number;
  totalEstimateUSD: number;
  isBagOpen: boolean;
  setIsBagOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  addToBag: (payload: AddToBagPayload) => void;
  updateBagQuantity: (key: string, delta: number) => void;
  removeBagItem: (key: string) => void;
  clearBag: () => void;

  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  recentlyViewed: string[];
  recordViewed: (productId: string) => void;

  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;

  promoCode: string | null;
  applyPromoCode: (code: string) => { ok: boolean; message: string };
  clearPromoCode: () => void;

  giftOption: GiftOption;
  setGiftOption: (option: GiftOption) => void;

  orders: SavedOrder[];
  placeOrder: (input: {
    email: string;
    fullName: string;
    address: string;
    city: string;
    country: string;
    shippingMethod: ShippingMethodId;
    shippingWindow: string;
    paymentMethod: 'card' | 'paypal' | 'wallet';
    paymentLabel: string;
  }) => SavedOrder;
  findOrder: (orderNumber: string) => SavedOrder | undefined;

  registerRestockAlert: (productId: string, email: string) => void;
  hasRestockAlert: (productId: string) => string | undefined;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [bag, setBag] = useState<BagItem[]>(() => readBagStorage());
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readStringArrayStorage(KEYS.wishlist)
  );
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() =>
    readStringArrayStorage(KEYS.recent)
  );
  const [currency, setCurrency] = useState<CurrencyCode>(() => {
    const saved = readStorage<unknown>(KEYS.currency, 'USD');
    return saved === 'EUR' || saved === 'GBP' ? saved : 'USD';
  });
  const [promoCode, setPromoCode] = useState<string | null>(() => {
    const saved = readStorage<unknown>(KEYS.promo, null);
    return typeof saved === 'string' && saved.trim() ? saved.trim().toUpperCase() : null;
  });
  const [giftOption, setGiftOption] = useState<GiftOption>(() => readGiftStorage());
  const [orders, setOrders] = useState<SavedOrder[]>(() => readOrdersStorage());
  const [restockAlerts, setRestockAlerts] = useState<RestockAlert[]>(() =>
    readRestockStorage()
  );

  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => writeStorage(KEYS.bag, bag), [bag]);
  useEffect(() => writeStorage(KEYS.wishlist, wishlist), [wishlist]);
  useEffect(() => writeStorage(KEYS.recent, recentlyViewed), [recentlyViewed]);
  useEffect(() => writeStorage(KEYS.currency, currency), [currency]);
  useEffect(() => writeStorage(KEYS.promo, promoCode), [promoCode]);
  useEffect(() => writeStorage(KEYS.gift, giftOption), [giftOption]);
  useEffect(() => writeStorage(KEYS.orders, orders), [orders]);
  useEffect(() => writeStorage(KEYS.restock, restockAlerts), [restockAlerts]);

  const bagCount = useMemo(
    () => bag.reduce((sum, item) => sum + item.quantity, 0),
    [bag]
  );

  const subtotalUSD = useMemo(
    () => bag.reduce((sum, item) => sum + getBagItemUnitPriceUSD(item) * item.quantity, 0),
    [bag]
  );

  const discountUSD = useMemo(() => {
    if (promoCode !== PROMO_CODE_VALID || subtotalUSD <= 0) return 0;
    return Math.round(subtotalUSD * PROMO_DISCOUNT_RATE * 100) / 100;
  }, [promoCode, subtotalUSD]);

  const afterDiscountUSD = Math.max(0, subtotalUSD - discountUSD);

  const shippingEstimateUSD = useMemo(
    () => getShippingCostUSD(afterDiscountUSD, 'standard'),
    [afterDiscountUSD]
  );

  const totalEstimateUSD = Math.round((afterDiscountUSD + shippingEstimateUSD) * 100) / 100;

  const addToBag = useCallback(
    ({
      product,
      finish,
      addBalm = false,
      addMonogram = false,
      monogramInitials = '',
      openDrawer = true,
    }: AddToBagPayload) => {
      if (product.stockStatus === 'sold_out') return;
      const cleanedInitials = addMonogram
        ? monogramInitials.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3)
        : '';
      const key = `${product.id}__${finish}__${addBalm ? 1 : 0}__${
        addMonogram ? 1 : 0
      }__${cleanedInitials}`;
      setBag((current) => {
        const existing = current.find((item) => item.key === key);
        if (existing) {
          return current.map((item) =>
            item.key === key ? { ...item, quantity: item.quantity + 1 } : item
          );
        }
        return [
          ...current,
          {
            key,
            productId: product.id,
            name: product.name,
            priceUSD: product.priceUSD,
            finish,
            quantity: 1,
            addBalm,
            addMonogram,
            monogramInitials: cleanedInitials,
          },
        ];
      });
      if (openDrawer) setIsBagOpen(true);
    },
    []
  );

  const updateBagQuantity = useCallback((key: string, delta: number) => {
    setBag((current) =>
      current
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeBagItem = useCallback((key: string) => {
    setBag((current) => current.filter((item) => item.key !== key));
  }, []);

  const clearBag = useCallback(() => {
    setBag([]);
  }, []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [productId, ...current]
    );
  }, []);

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const recordViewed = useCallback((productId: string) => {
    setRecentlyViewed((current) => {
      const next = [productId, ...current.filter((id) => id !== productId)];
      return next.slice(0, 8);
    });
  }, []);

  const applyPromoCode = useCallback((rawCode: string) => {
    const normalized = rawCode.trim().toUpperCase();
    if (!normalized) {
      return { ok: false, message: 'Enter a promo code.' };
    }
    if (normalized === PROMO_CODE_VALID) {
      setPromoCode(PROMO_CODE_VALID);
      return { ok: true, message: 'Code KORA10 applied (10% off subtotal).' };
    }
    return { ok: false, message: 'That code is not recognized. Try KORA10.' };
  }, []);

  const clearPromoCode = useCallback(() => {
    setPromoCode(null);
  }, []);

  const placeOrder: StoreContextValue['placeOrder'] = useCallback(
    ({
      email,
      fullName,
      address,
      city,
      country,
      shippingMethod,
      shippingWindow,
      paymentMethod,
      paymentLabel,
    }) => {
      const randomNum = 1000 + Math.floor(Math.random() * 8999);
      const orderNumber = `KR-${randomNum}`;
      const orderShippingUSD = getShippingCostUSD(afterDiscountUSD, shippingMethod);
      const orderTotalUSD = Math.round((afterDiscountUSD + orderShippingUSD) * 100) / 100;
      const newOrder: SavedOrder = {
        orderNumber,
        createdAt: new Date().toISOString(),
        statusStep: 0,
        email,
        fullName,
        address,
        city,
        country,
        shippingMethod,
        shippingWindow,
        paymentMethod,
        paymentLabel,
        currency,
        items: [...bag],
        subtotalUSD,
        discountUSD,
        shippingUSD: orderShippingUSD,
        totalUSD: orderTotalUSD,
        promoCode,
        giftOption: { ...giftOption },
      };
      setOrders((current) => [newOrder, ...current]);
      setBag([]);
      setGiftOption({ enabled: false, note: '' });
      setPromoCode(null);
      return newOrder;
    },
    [afterDiscountUSD, bag, currency, discountUSD, giftOption, promoCode, subtotalUSD]
  );

  const findOrder = useCallback(
    (orderNumber: string) => {
      const normalized = orderNumber.trim().toUpperCase().replace(/^#/, '');
      return orders.find((order) => order.orderNumber.toUpperCase() === normalized);
    },
    [orders]
  );

  const registerRestockAlert = useCallback((productId: string, email: string) => {
    setRestockAlerts((current) => [
      { productId, email: email.trim(), createdAt: new Date().toISOString() },
      ...current.filter((entry) => entry.productId !== productId),
    ]);
  }, []);

  const hasRestockAlert = useCallback(
    (productId: string) => restockAlerts.find((entry) => entry.productId === productId)?.email,
    [restockAlerts]
  );

  return (
    <StoreContext.Provider
      value={{
        bag,
        bagCount,
        subtotalUSD,
        discountUSD,
        shippingEstimateUSD,
        totalEstimateUSD,
        isBagOpen,
        setIsBagOpen,
        isSearchOpen,
        setIsSearchOpen,
        addToBag,
        updateBagQuantity,
        removeBagItem,
        clearBag,
        wishlist,
        toggleWishlist,
        isWishlisted,
        recentlyViewed,
        recordViewed,
        currency,
        setCurrency,
        promoCode,
        applyPromoCode,
        clearPromoCode,
        giftOption,
        setGiftOption,
        orders,
        placeOrder,
        findOrder,
        registerRestockAlert,
        hasRestockAlert,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
