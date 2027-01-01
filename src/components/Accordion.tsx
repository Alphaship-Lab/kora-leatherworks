import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface AccordionItem {
  id: string;
  question: string;
  answer: string;
}

export function Accordion({ items }: { items: AccordionItem[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="divide-y divide-[#DDD5C7] border-y border-[#DDD5C7]">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 py-5 text-left transition-colors duration-150 hover:text-[#8C4A27] cursor-pointer"
            >
              <span className="font-display text-xl font-medium leading-snug text-[#1C1917]">
                {item.question}
              </span>
              <ChevronDown
                className={`h-4 w-4 text-[#57534E] shrink-0 transition-transform duration-200 ${
                  isOpen ? 'rotate-180' : 'rotate-0'
                }`}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div className="pb-5 pr-8 text-[15px] leading-[1.65] text-[#57534E]">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
