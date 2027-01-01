import { FINISH_STYLES, type FinishName } from '../data/products';

interface MonogramPreviewProps {
  initials: string;
  finish: FinishName;
}

export function MonogramPreview({ initials, finish }: MonogramPreviewProps) {
  const display = initials.trim().toUpperCase() || 'KRL';
  const isPlaceholder = initials.trim().length === 0;
  const finishStyle = FINISH_STYLES[finish];

  // Crisp realistic blind-deboss color harmony per leather finish
  const debossStyle =
    finish === 'Saddle Tan'
      ? {
          bg: 'bg-[#9D5F32]',
          text: 'text-[#5A3013]/82',
          shadow: 'drop-shadow-[0_1px_0_rgba(255,228,196,0.28)]',
          stitch: 'border-[#EBD9C1]/60',
        }
      : finish === 'Espresso'
        ? {
            bg: 'bg-[#452B1E]',
            text: 'text-[#1D0F08]/88',
            shadow: 'drop-shadow-[0_1px_0_rgba(216,197,175,0.22)]',
            stitch: 'border-[#CBB69D]/45',
          }
        : {
            bg: 'bg-[#312E2C]',
            text: 'text-[#121110]/90',
            shadow: 'drop-shadow-[0_1px_0_rgba(190,182,174,0.22)]',
            stitch: 'border-[#A59D93]/40',
          };

  return (
    <div className="mt-3 flex flex-wrap items-center gap-4">
      <div
        className={`relative flex h-16 w-40 items-center justify-center rounded-md border border-black/15 monogram-leather-grain ${debossStyle.bg}`}
        aria-label={`Blind-deboss monogram preview showing ${display} on ${finish} leather`}
      >
        <div
          className={`flex h-12 w-36 items-center justify-center rounded-[4px] border border-dashed ${debossStyle.stitch}`}
        >
          <span
            className={`font-display text-2xl font-semibold tracking-[0.28em] pl-[0.28em] select-none ${debossStyle.text} ${debossStyle.shadow} ${
              isPlaceholder ? 'opacity-55' : 'opacity-100'
            }`}
          >
            {display}
          </span>
        </div>
      </div>

      <div className="min-w-0 text-xs text-[#5C5248]">
        <p className="font-medium text-[#1D1712]">{finishStyle.name} patch preview</p>
        <p className="mt-0.5 max-w-[26ch] leading-relaxed">
          {isPlaceholder
            ? 'Type 1–3 letters above to preview your heated blind-deboss stamp.'
            : 'Pressed without foil for a quiet tone-on-tone imprint.'}
        </p>
      </div>
    </div>
  );
}
