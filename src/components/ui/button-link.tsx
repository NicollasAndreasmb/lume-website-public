import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { ComponentProps } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'inverse';
type Size = 'md' | 'lg';

const base =
  'group/btn relative inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full font-medium transition-[background-color,border-color,color,box-shadow,transform] duration-300 ease-[var(--ease-out-soft)] active:scale-[0.98]';

const variants: Record<Variant, string> = {
  primary: 'bg-primary text-primary-foreground shadow-card hover:bg-primary-hover hover:shadow-float',
  secondary: 'border border-border-strong bg-surface text-foreground hover:border-foreground/50',
  ghost: 'text-foreground hover:bg-surface-muted',
  inverse: 'bg-ink-band-foreground text-ink-band hover:bg-white',
};

const sizes: Record<Size, string> = {
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-[0.95rem]',
};

export function buttonClasses(variant: Variant = 'primary', size: Size = 'md', extra = '') {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`;
}

/** Seta que avança no hover/foco do botão pai. */
export function ButtonArrow() {
  return (
    <ArrowRight
      aria-hidden="true"
      className="size-4 transition-transform duration-300 ease-[var(--ease-out-soft)] group-hover/btn:translate-x-1 group-focus-visible/btn:translate-x-1"
    />
  );
}

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: Variant; size?: Size; arrow?: boolean };

export function ButtonLink({ variant, size, arrow = false, className = '', children, ...props }: ButtonLinkProps) {
  return (
    <Link className={buttonClasses(variant, size, className)} {...props}>
      {children}
      {arrow && <ButtonArrow />}
    </Link>
  );
}
