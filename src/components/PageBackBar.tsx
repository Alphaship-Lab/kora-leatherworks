import { ArrowLeft } from 'lucide-react';
import { useRouter } from '../context/RouterContext';

function getPathLabel(pathname: string | null): string {
  if (!pathname) return 'Back to Home';
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  if (normalized === '/') return 'Home';
  if (normalized === '/shop') return 'Shop';
  if (normalized.startsWith('/product/')) return 'Product';
  if (normalized === '/bag') return 'Bag';
  if (normalized === '/checkout') return 'Checkout';
  if (normalized === '/track') return 'Track Order';
  if (normalized === '/care') return 'Care Guide';
  if (normalized === '/policies') return 'Shipping & Returns';
  if (normalized === '/wishlist') return 'Wishlist';
  return 'Back';
}

export function PageBackBar() {
  const { pathname, previousPath, canGoBack, goBack } = useRouter();
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;

  if (normalized === '/') {
    return null;
  }

  const label = canGoBack ? `Back to ${getPathLabel(previousPath)}` : 'Back to Home';

  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-5 sm:px-8 sm:pt-6">
      <button
        type="button"
        onClick={() => goBack('/')}
        className="group inline-flex items-center gap-2 rounded-full border border-[#DDD5C7] bg-[#FFFFFF]/80 px-3.5 py-1.5 text-xs font-medium text-[#57534E] transition-all hover:border-[#8C4A27]/50 hover:bg-[#FFFFFF] hover:text-[#1C1917] cursor-pointer"
        aria-label={label}
      >
        <ArrowLeft
          className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
          strokeWidth={1.9}
        />
        <span>{label}</span>
      </button>
    </div>
  );
}
