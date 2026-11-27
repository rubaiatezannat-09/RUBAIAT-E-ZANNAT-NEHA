interface SizeSelectorProps {
  sizes: string[];
  selected: string;
  onSelect: (size: string) => void;
  label?: string;
}

export function SizeSelector({
  sizes,
  selected,
  onSelect,
  label = 'Select size or pack',
}: SizeSelectorProps) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2.5">
      {sizes.map((size) => {
        const active = size === selected;
        return (
          <button
            key={size}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onSelect(size)}
            className={`min-h-[44px] min-w-[52px] px-4 py-2 rounded-xl border text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              active
                ? 'bg-[#68458A] text-[#FFFFFF] border-[#68458A]'
                : 'bg-[#FFFFFF] text-[#23192D] border-[#E8DFF0] hover:border-[#68458A]/50 hover:bg-[#FFF9F2]'
            }`}
          >
            {size}
          </button>
        );
      })}
    </div>
  );
}
