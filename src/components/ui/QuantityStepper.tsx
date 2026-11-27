import { Minus, Plus } from 'lucide-react';

interface QuantityStepperProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
  disabled?: boolean;
  label?: string;
}

export function QuantityStepper({
  value,
  min = 1,
  max = 20,
  onChange,
  disabled = false,
  label = 'Quantity',
}: QuantityStepperProps) {
  return (
    <div
      className="inline-flex items-center rounded-xl border border-[#E8DFF0] bg-[#FFFFFF]"
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || value <= min}
        aria-label={`Decrease ${label.toLowerCase()}`}
        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-l-xl text-[#23192D] hover:bg-[#FFF9F2] disabled:opacity-40 cursor-pointer"
      >
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>
      <span
        className="min-w-[40px] px-2 text-center text-sm font-semibold tabular-nums text-[#23192D]"
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={disabled || value >= max}
        aria-label={`Increase ${label.toLowerCase()}`}
        className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-r-xl text-[#23192D] hover:bg-[#FFF9F2] disabled:opacity-40 cursor-pointer"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
