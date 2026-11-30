'use client';

import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useSyncExternalStore } from 'react';

const OPTIONS = [
  { value: 'light', label: 'Tema claro', icon: Sun },
  { value: 'dark', label: 'Tema escuro', icon: Moon },
  { value: 'system', label: 'Tema automático (segue o sistema)', icon: Monitor },
] as const;

const subscribe = () => () => {};

// `lg` (44px) no menu móvel, onde o uso é por toque; `md` (36px) no cabeçalho desktop.
export function ThemeSwitcher({ className = '', size = 'md' }: { className?: string; size?: 'md' | 'lg' }) {
  const box = size === 'lg' ? 'size-11' : 'size-9';
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const current = mounted ? theme : undefined;
  const activeIndex = OPTIONS.findIndex(option => option.value === current);

  return (
    <div role="group" aria-label="Tema" className={`relative inline-flex items-center rounded-full border border-border bg-surface p-0.5 ${className}`}>
      {/* Indicador deslizante da opção ativa. */}
      <span
        aria-hidden="true"
        className={`absolute left-0.5 top-0.5 ${box} rounded-full bg-surface-muted shadow-[inset_0_0_0_1px_var(--border)] transition-[transform,opacity] duration-300 ease-[var(--ease-out-soft)] ${
          activeIndex < 0 ? 'opacity-0' : 'opacity-100'
        }`}
        style={{ transform: `translateX(${Math.max(activeIndex, 0) * 100}%)` }}
      />
      {OPTIONS.map(({ value, label, icon: Icon }) => {
        const checked = current === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={checked}
            disabled={!mounted}
            aria-label={label}
            title={label}
            onClick={() => setTheme(value)}
            className={`relative grid ${box} place-items-center rounded-full transition-colors ${checked ? 'text-foreground' : 'text-muted hover:text-foreground'}`}
          >
            <Icon aria-hidden="true" className="size-4" />
          </button>
        );
      })}
    </div>
  );
}
