/*
 * Luz difusa e inclinada atrás do topo da página inicial. Server Component, sem
 * JavaScript no navegador: um gradiente radial alongado, girado e desfocado,
 * que surge uma única vez (`animate-glow-in`, em globals.css). A cor vem de
 * `currentColor`; com prefers-reduced-motion aparece já no estado final.
 */
export function HeroGlow({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute z-0 ${className}`}>
      <div className="h-[16rem] w-[72rem] rotate-[36deg] rounded-[50%] bg-[radial-gradient(closest-side,currentColor,transparent)] opacity-0 blur-3xl motion-safe:animate-glow-in motion-reduce:opacity-[0.22]" />
    </div>
  );
}
