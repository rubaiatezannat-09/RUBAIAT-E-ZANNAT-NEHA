import React from 'react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="rounded-2xl border border-[#E8DFF0] bg-[#FFFFFF] px-6 py-12 text-center max-w-lg mx-auto">
      {icon && (
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#D9EAF7]/60 text-[#68458A]">
          {icon}
        </div>
      )}
      <h2 className="text-xl font-semibold text-[#23192D]">{title}</h2>
      <p className="mt-2 text-sm text-[#5C4D6E] leading-relaxed">{description}</p>
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}
