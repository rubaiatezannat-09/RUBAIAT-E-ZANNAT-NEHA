interface ColourOption {
  name: string;
  hex: string;
}

interface ColourSelectorProps {
  colours: ColourOption[];
  selected: string;
  onSelect: (colour: string) => void;
  label?: string;
}

export function ColourSelector({
  colours,
  selected,
  onSelect,
  label = 'Select colour',
}: ColourSelectorProps) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-3">
      {colours.map((c) => {
        const active = c.name === selected;
        return (
          <button
            key={c.name}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onSelect(c.name)}
            className={`min-h-[44px] inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl border text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              active
                ? 'bg-[#FFF9F2] text-[#23192D] border-[#68458A] ring-1 ring-[#68458A]'
                : 'bg-[#FFFFFF] text-[#23192D] border-[#E8DFF0] hover:border-[#C8A9E8]'
            }`}
          >
            <span
              className="h-5 w-5 rounded-full border border-[#23192D]/20 shrink-0"
              style={{ backgroundColor: c.hex }}
              aria-hidden="true"
            />
            <span>{c.name}</span>
          </button>
        );
      })}
    </div>
  );
}
