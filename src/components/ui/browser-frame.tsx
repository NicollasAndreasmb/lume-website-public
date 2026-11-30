import type { ReactNode } from 'react';

export function BrowserFrame({ children, label, className = '' }: { children: ReactNode; label: string; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-[14px] border border-border bg-surface shadow-deep ring-1 ring-black/[0.03] dark:ring-white/[0.04] ${className}`}>
      <div className="flex items-center gap-3 border-b border-border bg-surface-muted/80 px-3.5 py-2 sm:px-4">
        <span aria-hidden="true" className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-border-strong" />
          <span className="size-2.5 rounded-full bg-border-strong" />
          <span className="size-2.5 rounded-full bg-border-strong" />
        </span>
        <span className="min-w-0 truncate rounded-md bg-surface px-3 py-0.5 font-mono text-[0.68rem] text-muted">{label}</span>
      </div>
      {children}
    </div>
  );
}
