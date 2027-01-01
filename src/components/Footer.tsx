import { Link } from '../context/RouterContext';
import { useStore } from '../context/StoreContext';
import { CURRENCY_CONFIG, type CurrencyCode } from '../data/products';

const CURRENCY_OPTIONS: CurrencyCode[] = ['USD', 'EUR', 'GBP'];

export function Footer() {
  const { currency, setCurrency } = useStore();

  return (
    <footer className="border-t border-[#DDD5C7] bg-[#EFEAE1]">
      <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-8 sm:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand Signature */}
          <div className="lg:col-span-4">
            <Link
              to="/"
              className="font-display text-2xl font-medium tracking-tight text-[#1C1917] transition-colors hover:text-[#8C4A27]"
            >
              Kora Leatherworks
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#57534E]">
              Small-batch vegetable-tanned leather goods built for daily carry.
              Clear shipping thresholds and 30-day unused returns.
            </p>
            <a
              href="mailto:hello@koraleather.example"
              className="mt-4 inline-block text-sm font-medium text-[#8C4A27] underline decoration-[#8C4A27]/35 underline-offset-4 transition-colors hover:text-[#743B1E] hover:decoration-[#743B1E]"
            >
              hello@koraleather.example
            </a>
          </div>

          {/* Shop Links */}
          <div className="lg:col-span-2 lg:col-start-6">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1C1917]">
              Shop
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#57534E]">
              <li>
                <Link
                  to="/shop"
                  className="transition-colors hover:text-[#1C1917] hover:underline underline-offset-4"
                >
                  All Goods
                </Link>
              </li>
              <li>
                <Link
                  to="/shop?category=Bags"
                  className="transition-colors hover:text-[#1C1917] hover:underline underline-offset-4"
                >
                  Bags
                </Link>
              </li>
              <li>
                <Link
                  to="/shop?category=Wallets"
                  className="transition-colors hover:text-[#1C1917] hover:underline underline-offset-4"
                >
                  Wallets
                </Link>
              </li>
              <li>
                <Link
                  to="/shop?category=Travel"
                  className="transition-colors hover:text-[#1C1917] hover:underline underline-offset-4"
                >
                  Travel
                </Link>
              </li>
              <li>
                <Link
                  to="/shop?category=Care%20%26%20Accessories"
                  className="transition-colors hover:text-[#1C1917] hover:underline underline-offset-4"
                >
                  Care &amp; Accessories
                </Link>
              </li>
            </ul>
          </div>

          {/* Support Links */}
          <div className="lg:col-span-2">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1C1917]">
              Support
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#57534E]">
              <li>
                <Link
                  to="/care"
                  className="transition-colors hover:text-[#1C1917] hover:underline underline-offset-4"
                >
                  Care Guide
                </Link>
              </li>
              <li>
                <Link
                  to="/policies"
                  className="transition-colors hover:text-[#1C1917] hover:underline underline-offset-4"
                >
                  Shipping &amp; Returns
                </Link>
              </li>
              <li>
                <Link
                  to="/track"
                  className="transition-colors hover:text-[#1C1917] hover:underline underline-offset-4"
                >
                  Track Order
                </Link>
              </li>
              <li>
                <Link
                  to="/bag"
                  className="transition-colors hover:text-[#1C1917] hover:underline underline-offset-4"
                >
                  Bag
                </Link>
              </li>
            </ul>
          </div>

          {/* Interactive Currency Switcher */}
          <div className="lg:col-span-3">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1C1917]">
              Currency
            </h2>
            <div
              className="mt-4 inline-flex rounded-full border border-[#DDD5C7] bg-[#F7F4EE] p-1"
              role="group"
              aria-label="Select store currency"
            >
              {CURRENCY_OPTIONS.map((code) => {
                const active = currency === code;
                return (
                  <button
                    key={code}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCurrency(code)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium tabular-nums transition-all cursor-pointer ${
                      active
                        ? 'bg-[#1D1712] text-[#F7F4EE] shadow-sm'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    {CURRENCY_CONFIG[code].label}
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#57534E]">
              Prices convert across the catalog, bag, and checkout.
            </p>
          </div>
        </div>

        {/* Quiet Bottom Line */}
        <div className="mt-12 flex flex-col gap-3 border-t border-[#DDD5C7] pt-6 text-xs text-[#57534E] sm:flex-row sm:items-center sm:justify-between">
          <p>© Kora Leatherworks</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/policies" className="hover:text-[#1C1917]">
              Policies
            </Link>
            <Link to="/care" className="hover:text-[#1C1917]">
              Leather Care
            </Link>
            <Link to="/track" className="hover:text-[#1C1917]">
              Track Order
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
