export function Spinner({ label = 'Loading...' }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3 py-12 text-[#5C4D6E]"
    >
      <div
        className="h-8 w-8 rounded-full border-3 border-[#C8A9E8] border-t-[#68458A] animate-spin"
        aria-hidden="true"
      />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}
