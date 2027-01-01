import { formatMoney, FREE_SHIPPING_THRESHOLD_USD } from '../data/products';
import { useStore } from '../context/StoreContext';

interface FreeShippingBarProps {
  subtotalAfterDiscountUSD: number;
}

export function FreeShippingBar({ subtotalAfterDiscountUSD }: FreeShippingBarProps) {
  const { currency } = useStore();
  const remainingUSD = Math.max(0, FREE_SHIPPING_THRESHOLD_USD - subtotalAfterDiscountUSD);
  const progress = Math.min(100, (subtotalAfterDiscountUSD / FREE_SHIPPING_THRESHOLD_USD) * 100);
  const qualified = remainingUSD <= 0 && subtotalAfterDiscountUSD > 0;

  return (
    <div className="rounded-xl border border-[#DDD5C7] bg-[#FFFFFF]/80 p-3.5">
      <div className="flex items-baseline justify-between gap-3 text-xs">
        <span className="font-medium text-[#1C1917]">
          {qualified
            ? 'Free standard shipping unlocked'
            : `${formatMoney(remainingUSD, currency)} away from free standard shipping`}
        </span>
        <span className="text-[#57534E] tabular-nums shrink-0">
          Over {formatMoney(FREE_SHIPPING_THRESHOLD_USD, currency)}
        </span>
      </div>
      <div
        className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EFEAE1]"
        role="progressbar"
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Free standard shipping progress"
      >
        <div
          className="h-full rounded-full bg-[#8C4A27] transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
