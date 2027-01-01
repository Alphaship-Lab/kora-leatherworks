import { useEffect, useState } from 'react';
import {
  FINISH_STYLES,
  type ArtworkType,
  type FinishName,
} from '../data/products';

interface StudioImageProps {
  artworkType: ArtworkType;
  finish: FinishName;
  baseFinish?: FinishName;
  finishImages?: Partial<Record<FinishName, string>>;
  angle?: 0 | 1 | 2;
  imageSrc?: string;
  alt?: string;
  label?: string;
  compact?: boolean;
  imgClass?: string;
  className?: string;
}

const ANGLE_IMG_CLASS: Record<0 | 1 | 2, string> = {
  0: 'object-center scale-100',
  1: 'object-[50%_58%] scale-[1.24]',
  2: 'object-[68%_45%] scale-[1.12]',
};

/**
 * Strict 4:3 product image frame.
 * Always displays the exact canonical product photograph (`imageSrc`) unless an exact
 * colorway photo for that same product exists in `finishImages`. Never mutates or swaps
 * to a different bag design or applies distorting color filters.
 */
export function StudioImage({
  artworkType,
  finish,
  baseFinish,
  finishImages,
  angle = 0,
  imageSrc,
  alt,
  label,
  compact = false,
  imgClass,
  className = '',
}: StudioImageProps) {
  const dedicatedSrc = finishImages?.[finish];
  const resolvedSrc = dedicatedSrc ?? imageSrc;
  const shownFinish = dedicatedSrc ? finish : (baseFinish ?? finish);

  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [resolvedSrc]);

  const style = FINISH_STYLES[shownFinish];
  const framingClass = imgClass ?? ANGLE_IMG_CLASS[angle];

  if (resolvedSrc && !imgFailed) {
    return (
      <div
        className={`relative aspect-[4/3] w-full overflow-hidden bg-[#EFEAE1] ${className}`}
      >
        <img
          src={resolvedSrc}
          alt={
            alt ??
            (label
              ? `${label} in ${shownFinish}`
              : `${artworkType} in ${shownFinish}`)
          }
          loading={compact ? 'lazy' : 'eager'}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`h-full w-full object-cover transition-transform duration-300 ease-out ${framingClass}`}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative aspect-[4/3] w-full overflow-hidden studio-surface select-none flex items-center justify-center p-4 text-center ${style.surfaceBgClass} ${className}`}
      role="img"
      aria-label={
        alt ??
        (label ? `${label} in ${shownFinish}` : `${artworkType} in ${shownFinish}`)
      }
    >
      <div className="flex flex-col items-center gap-2">
        <span
          className={`block h-3 w-12 ${style.swatchClass}`}
          aria-hidden="true"
        />
        <span className="text-xs font-medium text-[#57534E]">
          {label ?? shownFinish}
        </span>
      </div>
    </div>
  );
}
