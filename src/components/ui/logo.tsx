import Image from 'next/image';
import Link from 'next/link';
import { brandMark } from '@/config/site';

const DOT_COLORS = ['text-brand-green', 'text-brand-purple', 'text-brand-amber', 'text-brand-blue'];

export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-baseline font-serif text-[1.35rem] font-semibold tracking-[0.1em] ${className}`}>
      {['L', 'U', 'M', 'E'].map((letter, index) => (
        <span key={letter}>
          {letter}
          <span className={`${DOT_COLORS[index]} font-bold`}>.</span>
        </span>
      ))}
    </span>
  );
}

// Sem marca gráfica configurada (src/config/site.ts), o logo é só o nome:
// nenhuma imagem é pedida, então não há imagem quebrada nem deslocamento.
// min-h-9 mantém a altura e a área de toque de quando havia a marca. O
// aria-label evita que leitores de tela soletrem "L. U. M. E." letra a letra.
export function Logo({ href = '/' }: { href?: string }) {
  return (
    <Link href={href} aria-label="L.U.M.E., página inicial" className="group inline-flex min-h-9 items-center gap-2.5 rounded-lg text-foreground">
      {brandMark && (
        <span className="grid size-9 place-items-center rounded-[10px] bg-[#f7f6f3] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)]">
          <Image src={brandMark.src} alt="" width={brandMark.size} height={brandMark.size} priority />
        </span>
      )}
      <Wordmark />
    </Link>
  );
}
