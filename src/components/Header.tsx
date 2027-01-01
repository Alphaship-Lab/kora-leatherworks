import { useState } from 'react';
import { Heart, Menu, Search, X } from 'lucide-react';
import { Link, useRouter } from '../context/RouterContext';
import { useStore } from '../context/StoreContext';

const NAV_ITEMS = [
  {
    label: 'Shop',
    to: '/shop',
    match: (path: string, cat: string | null) => path === '/shop' && !cat,
  },
  {
    label: 'Bags',
    to: '/shop?category=Bags',
    match: (path: string, cat: string | null) =>
      path === '/shop' && cat === 'Bags',
  },
  {
    label: 'Wallets',
    to: '/shop?category=Wallets',
    match: (path: string, cat: string | null) =>
      path === '/shop' && cat === 'Wallets',
  },
  {
    label: 'Travel',
    to: '/shop?category=Travel',
    match: (path: string, cat: string | null) =>
      path === '/shop' && cat === 'Travel',
  },
  {
    label: 'Care',
    to: '/care',
    match: (path: string) => path === '/care',
  },
];

export function Header() {
  const { pathname, getSearchParam } = useRouter();
  const { bagCount, wishlist, setIsBagOpen, setIsSearchOpen } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeCategory = getSearchParam('category');

  return (
    <header className="sticky top-0 z-40 border-b border-[#DDD5C7] bg-[#F7F4EE]/95 backdrop-blur-xs">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-4 py-3.5 sm:px-8 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        {/* Left: Primary nav (desktop) / Wordmark (mobile) */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-6 text-[13px] tracking-[0.01em] text-[#1C1917]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = item.match(pathname, activeCategory);
            return (
              <Link
                key={item.label}
                to={item.to}
                className={`whitespace-nowrap shrink-0 underline-offset-[6px] transition-colors duration-150 ${
                  isActive
                    ? 'font-medium text-[#8C4A27] underline decoration-[#8C4A27]'
                    : 'text-[#1C1917] hover:text-[#8C4A27] hover:underline'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Center Wordmark (desktop) / Left Wordmark (mobile) */}
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="font-display text-xl font-medium tracking-[0.02em] text-[#1C1917] whitespace-nowrap shrink-0 sm:text-[1.45rem] lg:text-center"
        >
          Kora Leatherworks
        </Link>

        {/* Right: Utilities */}
        <div className="flex items-center justify-end gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            aria-label="Open search"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#1C1917] transition-colors duration-150 hover:bg-[#EFE7DA] hover:text-[#8C4A27] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C4A27] cursor-pointer"
          >
            <Search className="h-[17px] w-[17px]" strokeWidth={1.6} aria-hidden="true" />
          </button>

          <Link
            to="/wishlist"
            aria-label={`Wishlist (${wishlist.length})`}
            className="relative flex h-9 items-center justify-center gap-1 rounded-full px-2 text-[#1C1917] transition-colors duration-150 hover:bg-[#EFE7DA] hover:text-[#8C4A27] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C4A27]"
          >
            <Heart className="h-[17px] w-[17px]" strokeWidth={1.6} aria-hidden="true" />
            {wishlist.length > 0 && (
              <span className="text-xs font-medium tabular-nums text-[#8C4A27]">
                {wishlist.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setIsBagOpen(true)}
            aria-label={`Open bag with ${bagCount} items`}
            className="ml-0.5 rounded-full border border-[#D4C6B2] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-medium text-[#1C1917] transition-colors duration-150 hover:border-[#1D1712] hover:bg-[#1D1712] hover:text-[#FAF6F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C4A27] tabular-nums whitespace-nowrap shrink-0 cursor-pointer sm:px-4 sm:py-2 sm:text-[13px]"
          >
            Bag ({bagCount})
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={
              mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            aria-expanded={mobileMenuOpen}
            className="flex h-9 w-9 items-center justify-center text-[#1C1917] lg:hidden cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#E0D5C5] bg-[#FAF6F0] px-4 py-3 lg:hidden"
        >
          <div className="flex flex-col divide-y divide-[#E0D5C5]/60">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className="py-3 text-sm font-medium text-[#1C1917] hover:text-[#8C4A27]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/track"
              onClick={() => setMobileMenuOpen(false)}
              className="py-3 text-sm text-[#5C5248] hover:text-[#1C1917]"
            >
              Track Order
            </Link>
            <Link
              to="/policies"
              onClick={() => setMobileMenuOpen(false)}
              className="py-3 text-sm text-[#5C5248] hover:text-[#1C1917]"
            >
              Shipping &amp; Returns
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
