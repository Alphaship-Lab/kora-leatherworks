import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PROMO_CODE_VALID } from '../data/products';

const SESSION_KEY = 'kora_promo_dismissed_v2';

export function PromoSheet() {
  const { promoCode, applyPromoCode } = useStore();
  const [visible, setVisible] = useState(false);
  const [appliedFeedback, setAppliedFeedback] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const touchStartY = useRef<number | null>(null);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === '1') return;
    } catch {
      // Ignore storage errors.
    }
    if (promoCode === PROMO_CODE_VALID) return;

    let triggered = false;
    const show = () => {
      if (triggered) return;
      triggered = true;
      setVisible(true);
    };

    const timer = window.setTimeout(show, 4000);

    const handleScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;
      const ratio = window.scrollY / docHeight;
      if (ratio >= 0.25) {
        show();
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [promoCode]);

  const dismissForSession = () => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage errors.
    }
    setVisible(false);
    setDragOffset(0);
  };

  const handleApply = () => {
    applyPromoCode(PROMO_CODE_VALID);
    setAppliedFeedback(true);
    try {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage errors.
    }
    window.setTimeout(() => {
      setVisible(false);
    }, 1200);
  };

  if (!visible) return null;

  return (
    <div
      className="fixed inset-x-3 bottom-3 z-40 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[340px]"
      onTouchStart={(event) => {
        touchStartY.current = event.touches[0].clientY;
      }}
      onTouchMove={(event) => {
        if (touchStartY.current === null) return;
        const delta = event.touches[0].clientY - touchStartY.current;
        if (delta > 0) setDragOffset(delta);
      }}
      onTouchEnd={() => {
        if (dragOffset > 55) {
          dismissForSession();
        } else {
          setDragOffset(0);
        }
        touchStartY.current = null;
      }}
    >
      <div
        role="region"
        aria-label="First order offer"
        className="border border-[#DDD5C7] bg-[#FFFFFF] p-4 shadow-sm transition-transform duration-200 ease-out"
        style={dragOffset > 0 ? { transform: `translateY(${dragOffset}px)` } : undefined}
      >
        <div className="mx-auto mb-3 h-1 w-9 bg-[#DDD5C7] sm:hidden" aria-hidden="true" />
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm leading-snug text-[#1C1917]">
            {appliedFeedback
              ? 'Code KORA10 saved and ready in your bag.'
              : '10% off your first order with code KORA10'}
          </p>
          <button
            type="button"
            onClick={dismissForSession}
            aria-label="Dismiss"
            className="flex h-7 w-7 items-center justify-center text-[#57534E] hover:text-[#1C1917] cursor-pointer shrink-0 -mt-1 -mr-1"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {!appliedFeedback && (
          <div className="mt-3.5 flex items-center gap-4">
            <button
              type="button"
              onClick={handleApply}
              className="bg-[#8C4A27] px-4 py-2 text-xs font-medium text-[#F7F4EE] transition-colors duration-150 hover:bg-[#743B1E] cursor-pointer whitespace-nowrap"
            >
              Apply Code
            </button>
            <button
              type="button"
              onClick={dismissForSession}
              className="text-xs text-[#57534E] underline underline-offset-4 hover:text-[#1C1917] cursor-pointer whitespace-nowrap"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
