import { ImageResponse } from 'next/og';

export const alt = 'L.U.M.E. — Gestão psicopedagógica para clínicas ABA';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const DOTS = ['#5fbf92', '#b183ca', '#feb016', '#59ade4'];

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 80, background: '#f5f2ec', color: '#12213a' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 30, letterSpacing: 6, fontWeight: 700 }}>
          {['L', 'U', 'M', 'E'].map((letter, index) => (
            <div key={letter} style={{ display: 'flex', alignItems: 'flex-end', gap: 6 }}>
              {letter}
              <div style={{ width: 9, height: 9, borderRadius: 9, background: DOTS[index], marginBottom: 8 }} />
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ fontSize: 68, lineHeight: 1.08, maxWidth: 940 }}>O acompanhamento de cada paciente, em um só lugar.</div>
          <div style={{ fontSize: 28, color: '#545f71' }}>Gestão psicopedagógica para clínicas ABA</div>
        </div>
        <div style={{ display: 'flex', height: 10, borderRadius: 10, overflow: 'hidden' }}>
          {DOTS.map(color => (
            <div key={color} style={{ flex: 1, background: color }} />
          ))}
        </div>
      </div>
    ),
    size,
  );
}
