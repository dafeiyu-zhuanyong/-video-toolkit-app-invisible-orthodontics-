import React from 'react';

// ---------------------------------------------------------------------------
// v4 Style 09 — 拼贴剪贴 (collage / cutout) pictograms.
// Every shape is a "cutout": thick cream-white scissor edge (paint-order
// stroke), flat constructivist colour, halftone dot overlay (pattern
// url(#htDots), defined once by the shell). Slight per-element rotation is
// applied by the choreography layer. Geometry shared with v3 pictograms.
// ---------------------------------------------------------------------------

export const EDGE = '#f8f3e4';
export const INKP = '#262019';
export const REDP = '#c8352a';
export const CREAMP = '#efe3c8';
export const TEAL = '#3d6a7d';
export const MUST = '#d9a441';
export const TOOTHFILL = '#eae1cb';

export const TOOTH_PATH =
  'M50 6 C38 6 22 4 16 14 C10 24 14 38 17 52 C20 66 22 84 24 100 ' +
  'C25 110 28 116 33 116 C39 116 40 104 43 92 C45 84 48 80 50 80 ' +
  'C52 80 55 84 57 92 C60 104 61 116 67 116 C72 116 75 110 76 100 ' +
  'C78 84 80 66 83 52 C86 38 90 24 84 14 C78 4 62 6 50 6 Z';

const CROOKED_R = [-13, 9, -7, 16, -11, 7];
const CROOKED_Y = [5, -3, 7, -4, 4, 0];

// A cutout shape: white scissor edge + flat fill + halftone overlay.
export const Cut: React.FC<{ d: string; fill: string; ht?: boolean }> = ({ d, fill, ht = true }) => (
  <>
    <path d={d} fill={fill} stroke={EDGE} strokeWidth="9" strokeLinejoin="round" style={{ paintOrder: 'stroke' } as React.CSSProperties} />
    {ht && <path d={d} fill="url(#htDots)" />}
  </>
);

const CutTooth: React.FC<{ fill?: string }> = ({ fill = TOOTHFILL }) => <Cut d={TOOTH_PATH} fill={fill} />;

export const TeethRow: React.FC<{
  mode?: 'crooked' | 'aligned' | 'braces';
  align?: number;
  shell?: boolean;
  width?: number;
}> = ({ mode = 'aligned', align, shell = false, width = 640 }) => {
  const a = align !== undefined ? align : mode === 'crooked' ? 0 : 1;
  return (
    <svg width={width} height={width * 0.234} viewBox="0 0 640 150" style={{ overflow: 'visible' }}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const r = CROOKED_R[i] * (1 - a) + (i % 2 === 0 ? -1.2 : 1.2);
        const y = CROOKED_Y[i] * (1 - a) + 12;
        const x = 14 + i * 104;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${r} 46 58) scale(0.92)`}>
            <CutTooth />
            {mode === 'braces' && (
              <rect x="33" y="46" width="26" height="21" rx="3" fill="#b9c0c9" stroke={EDGE} strokeWidth="5" style={{ paintOrder: 'stroke' } as React.CSSProperties} />
            )}
          </g>
        );
      })}
      {mode === 'braces' && (
        <line x1="8" y1="68" x2="632" y2="68" stroke={INKP} strokeWidth="6" />
      )}
      {shell && (
        <path d="M6 26 Q320 -16 634 26 L634 82 Q320 48 6 82 Z" fill={TEAL} opacity="0.38" stroke={EDGE} strokeWidth="8" strokeLinejoin="round" style={{ paintOrder: 'stroke' } as React.CSSProperties} />
      )}
    </svg>
  );
};

export const HeadScanner: React.FC<{ sweep: number; width?: number }> = ({ sweep, width = 400 }) => {
  const barY = 46 + sweep * 296;
  return (
    <svg width={width} height={width * 0.95} viewBox="0 0 420 400" style={{ overflow: 'visible' }}>
      <line x1="52" y1="26" x2="52" y2="374" stroke={INKP} strokeWidth="5" strokeDasharray="12 9" />
      <line x1="368" y1="26" x2="368" y2="374" stroke={INKP} strokeWidth="5" strokeDasharray="12 9" />
      <ellipse cx="210" cy="196" rx="104" ry="126" fill={CREAMP} stroke={EDGE} strokeWidth="10" style={{ paintOrder: 'stroke' } as React.CSSProperties} />
      <ellipse cx="210" cy="196" rx="104" ry="126" fill="url(#htDots)" />
      <circle cx="168" cy="168" r="7.5" fill={INKP} />
      <circle cx="252" cy="168" r="7.5" fill={INKP} />
      <path d="M210 178 l-7 26 q7 6 15 3" fill="none" stroke={INKP} strokeWidth="4.4" strokeLinecap="round" />
      <rect x="148" y="242" width="124" height="48" rx="20" fill={INKP} stroke={EDGE} strokeWidth="7" style={{ paintOrder: 'stroke' } as React.CSSProperties} />
      <clipPath id="scanClipPaper">
        <rect x="148" y="242" width="124" height={48 * Math.min(1, Math.max(0, (barY - 236) / 60))} />
      </clipPath>
      <g clipPath="url(#scanClipPaper)">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={158 + i * 19} y="252" width="14" height="24" rx="6" fill={MUST} />
        ))}
      </g>
      <polygon points={`70,${barY} 350,${barY} 316,${barY + 74} 104,${barY + 74}`} fill={MUST} opacity="0.28" />
      <path d={`M62 ${barY} Q210 ${barY - 48} 358 ${barY}`} fill="none" stroke={REDP} strokeWidth="8" strokeLinecap="round" />
      <circle cx="62" cy={barY} r="10" fill={REDP} stroke={EDGE} strokeWidth="5" style={{ paintOrder: 'stroke' } as React.CSSProperties} />
      <circle cx="358" cy={barY} r="10" fill={REDP} stroke={EDGE} strokeWidth="5" style={{ paintOrder: 'stroke' } as React.CSSProperties} />
    </svg>
  );
};

export const ComputerSim: React.FC<{ t: number; width?: number }> = ({ t, width = 470 }) => (
  <svg width={width} height={width * 0.76} viewBox="0 0 460 350" style={{ overflow: 'visible' }}>
    <rect x="28" y="18" width="404" height="258" rx="10" fill="#33566b" stroke={EDGE} strokeWidth="11" style={{ paintOrder: 'stroke' } as React.CSSProperties} />
    <g transform="translate(52 78) scale(0.60)">
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const r = CROOKED_R[i] * (1 - t);
        const y = CROOKED_Y[i] * (1 - t) + 12;
        return (
          <g key={i} transform={`translate(${14 + i * 104} ${y}) rotate(${r} 46 58) scale(0.92)`}>
            <CutTooth />
          </g>
        );
      })}
    </g>
    <rect x="52" y="238" width="356" height="13" rx="6" fill="#f8f3e4" opacity="0.4" />
    <rect x="52" y="238" width={356 * t} height="13" rx="6" fill={REDP} />
    <rect x="204" y="276" width="52" height="36" fill={INKP} />
    <rect x="148" y="312" width="164" height="11" rx="5" fill={INKP} />
  </svg>
);

export const AlignerSteps: React.FC<{ litCount: number; width?: number }> = ({ litCount, width = 660 }) => (
  <svg width={width} height={width * 0.26} viewBox="0 0 660 172" style={{ overflow: 'visible' }}>
    {[0, 1, 2, 3].map((i) => {
      const x = 6 + i * 164;
      const lit = i < litCount;
      const d = `M${x} 34 Q${x + 70} 4 ${x + 140} 34 L${x + 140} 72 Q${x + 70} 48 ${x} 72 Z`;
      return (
        <g key={i} opacity={lit ? 1 : 0.4} transform={`rotate(${i % 2 === 0 ? -1.4 : 1.4} ${x + 70} 55)`}>
          <path d={d} fill={TEAL} opacity={lit ? 0.75 : 0.4} stroke={EDGE} strokeWidth="8" strokeLinejoin="round" style={{ paintOrder: 'stroke' } as React.CSSProperties} />
          {lit && <path d={d} fill="url(#htDots)" />}
          <text x={x + 70} y="126" textAnchor="middle" fontSize="30" fontWeight="800" fill={INKP}>
            第{i + 1}副
          </text>
          {i < 3 && <path d={`M${x + 147} 44 l15 11 l-15 11 z`} fill={REDP} />}
        </g>
      );
    })}
    <text x="330" y="166" textAnchor="middle" fontSize="24" fill={INKP} opacity="0.66">……一共几十副</text>
  </svg>
);

export const GapZoom: React.FC<{ width?: number }> = ({ width = 420 }) => (
  <svg width={width} height={width * 0.72} viewBox="0 0 420 300" style={{ overflow: 'visible' }}>
    <g transform="translate(118 44) scale(1.75)">
      <CutTooth />
    </g>
    <g transform="translate(142 30) scale(1.86)">
      <path d={TOOTH_PATH} fill={TEAL} opacity="0.4" stroke={EDGE} strokeWidth="6" strokeLinejoin="round" style={{ paintOrder: 'stroke' } as React.CSSProperties} />
    </g>
    <line x1="150" y1="18" x2="196" y2="18" stroke={REDP} strokeWidth="5" strokeDasharray="7 6" />
    <path d="M150 18 l12 -6 v12 z" fill={REDP} />
    <path d="M196 18 l-12 -6 v12 z" fill={REDP} />
    <text x="173" y="56" textAnchor="middle" fontSize="22" fontWeight="800" fill={REDP}>预设差距</text>
  </svg>
);

export const ForceTooth: React.FC<{ pulse: number; width?: number }> = ({ pulse, width = 460 }) => {
  const dx = pulse * 10;
  return (
    <svg width={width} height={width * 0.65} viewBox="0 0 460 300" style={{ overflow: 'visible' }}>
      <g transform="translate(196 52) scale(1.6)">
        <CutTooth />
        <path d={TOOTH_PATH} fill={TEAL} opacity="0.3" transform="translate(4 -3) scale(1.04)" />
      </g>
      {[70, 140, 210].map((y) => (
        <g key={y} transform={`translate(${dx} 0)`}>
          <rect x="30" y={y - 6} width="98" height="12" fill={REDP} stroke={EDGE} strokeWidth="5" style={{ paintOrder: 'stroke' } as React.CSSProperties} />
          <path d={`M128 ${y - 14} l28 14 l-28 14 z`} fill={REDP} stroke={EDGE} strokeWidth="5" strokeLinejoin="round" style={{ paintOrder: 'stroke' } as React.CSSProperties} />
        </g>
      ))}
      <text x="88" y="276" textAnchor="middle" fontSize="23" fontWeight="800" fill={REDP}>轻柔的力</text>
    </svg>
  );
};

export const ClockPic: React.FC<{ width?: number }> = ({ width = 250 }) => (
  <svg width={width} height={width} viewBox="0 0 300 300" style={{ overflow: 'visible' }}>
    <circle cx="150" cy="150" r="130" fill={CREAMP} stroke={EDGE} strokeWidth="12" style={{ paintOrder: 'stroke' } as React.CSSProperties} />
    <circle cx="150" cy="150" r="130" fill="url(#htDots)" />
    {Array.from({ length: 12 }).map((_, i) => {
      const a = (i * Math.PI) / 6;
      return (
        <line key={i}
          x1={150 + 106 * Math.sin(a)} y1={150 - 106 * Math.cos(a)}
          x2={150 + 121 * Math.sin(a)} y2={150 - 121 * Math.cos(a)}
          stroke={INKP} strokeWidth="6" strokeLinecap="round" />
      );
    })}
    <line x1="150" y1="150" x2="150" y2="74" stroke={INKP} strokeWidth="10" strokeLinecap="round" />
    <line x1="150" y1="150" x2="214" y2="182" stroke={REDP} strokeWidth="10" strokeLinecap="round" />
    <circle cx="150" cy="150" r="12" fill={REDP} stroke={EDGE} strokeWidth="5" style={{ paintOrder: 'stroke' } as React.CSSProperties} />
  </svg>
);

export const BowlPic: React.FC<{ width?: number }> = ({ width = 190 }) => (
  <svg width={width} height={width * 0.8} viewBox="0 0 200 160" style={{ overflow: 'visible' }}>
    <path d="M52 8 q8 14 0 26 M100 4 q8 14 0 26 M148 8 q8 14 0 26" fill="none" stroke={TEAL} strokeWidth="6" strokeLinecap="round" />
    <line x1="118" y1="18" x2="168" y2="66" stroke={MUST} strokeWidth="7" strokeLinecap="round" />
    <line x1="142" y1="10" x2="182" y2="62" stroke={MUST} strokeWidth="7" strokeLinecap="round" />
    <path d="M18 66 h164 c0 46 -36 80 -82 80 s-82 -34 -82 -80 z" fill={REDP} stroke={EDGE} strokeWidth="9" strokeLinejoin="round" style={{ paintOrder: 'stroke' } as React.CSSProperties} />
    <path d="M18 66 h164 c0 46 -36 80 -82 80 s-82 -34 -82 -80 z" fill="url(#htDots)" />
    <line x1="8" y1="66" x2="192" y2="66" stroke={INKP} strokeWidth="6" strokeLinecap="round" />
  </svg>
);

export const BrushPic: React.FC<{ width?: number }> = ({ width = 190 }) => (
  <svg width={width} height={width * 0.8} viewBox="0 0 200 160" style={{ overflow: 'visible' }}>
    <g transform="translate(8 18) scale(0.95)">
      <CutTooth />
    </g>
    <g transform="rotate(38 140 80)">
      <rect x="128" y="16" width="17" height="34" rx="5" fill={TEAL} stroke={EDGE} strokeWidth="6" style={{ paintOrder: 'stroke' } as React.CSSProperties} />
      {[0, 1, 2].map((i) => (
        <line key={i} x1={131 + i * 6} y1="16" x2={131 + i * 6} y2="4" stroke={INKP} strokeWidth="4.4" strokeLinecap="round" />
      ))}
      <rect x="131" y="50" width="11" height="96" rx="5" fill={MUST} stroke={EDGE} strokeWidth="5" style={{ paintOrder: 'stroke' } as React.CSSProperties} />
    </g>
  </svg>
);

export const MoonPic: React.FC<{ width?: number }> = ({ width = 160 }) => (
  <svg width={width} height={width} viewBox="0 0 160 160" style={{ overflow: 'visible' }}>
    <path d="M108 12 a60 60 0 1 0 40 98 a48 48 0 1 1 -40 -98 z" fill={MUST} stroke={EDGE} strokeWidth="9" strokeLinejoin="round" style={{ paintOrder: 'stroke' } as React.CSSProperties} />
    <path d="M108 12 a60 60 0 1 0 40 98 a48 48 0 1 1 -40 -98 z" fill="url(#htDots)" />
    <circle cx="118" cy="36" r="4.4" fill={INKP} />
    <circle cx="136" cy="62" r="3.4" fill={INKP} />
    <circle cx="112" cy="128" r="3.6" fill={INKP} />
  </svg>
);

export const AcheTooth: React.FC<{ width?: number }> = ({ width = 330 }) => (
  <svg width={width} height={width * 0.73} viewBox="0 0 330 240" style={{ overflow: 'visible' }}>
    <g transform="translate(112 62) scale(1.05)">
      <CutTooth />
    </g>
    <g transform="translate(96 6) rotate(-7 60 30)">
      <path d="M6 30 Q66 2 126 30 L126 58 Q66 38 6 58 Z" fill={TEAL} opacity="0.6" stroke={EDGE} strokeWidth="7" strokeLinejoin="round" style={{ paintOrder: 'stroke' } as React.CSSProperties} />
    </g>
    {[0, 1].map((s) => (
      <g key={s} transform={`translate(${s === 0 ? 18 : 268} 78)`} stroke={REDP} strokeWidth="6" fill="none" strokeLinecap="round">
        <path d="M0 0 q12 14 0 28 q-12 14 0 28" />
        <path d="M22 8 q10 12 0 24 q-10 12 0 24" opacity="0.6" />
      </g>
    ))}
    <text x="165" y="232" textAnchor="middle" fontSize="24" fontWeight="800" fill={REDP}>头两三天 · 有点酸胀</text>
  </svg>
);

export const AttachTooth: React.FC<{ width?: number }> = ({ width = 400 }) => (
  <svg width={width} height={width * 0.72} viewBox="0 0 400 288" style={{ overflow: 'visible' }}>
    <g transform="translate(140 6) scale(1.15)">
      <CutTooth />
    </g>
    <g transform="translate(140 282) scale(1.15 -1)">
      <CutTooth />
    </g>
    <rect x="182" y="96" width="17" height="13" rx="3" fill={MUST} stroke={EDGE} strokeWidth="5" style={{ paintOrder: 'stroke' } as React.CSSProperties} />
    <rect x="212" y="96" width="17" height="13" rx="3" fill={MUST} stroke={EDGE} strokeWidth="5" style={{ paintOrder: 'stroke' } as React.CSSProperties} />
    <rect x="197" y="180" width="17" height="13" rx="3" fill={MUST} stroke={EDGE} strokeWidth="5" style={{ paintOrder: 'stroke' } as React.CSSProperties} />
    <polyline points="190,109 214,180 222,109" fill="none" stroke={REDP} strokeWidth="6" strokeLinejoin="round" />
    <text x="52" y="106" fontSize="22" fontWeight="800" fill={INKP}>附件</text>
    <text x="310" y="152" fontSize="22" fontWeight="800" fill={REDP}>橡皮筋</text>
  </svg>
);

export const CalendarPic: React.FC<{ width?: number }> = ({ width = 270 }) => (
  <svg width={width} height={width * 0.88} viewBox="0 0 320 280" style={{ overflow: 'visible' }}>
    <rect x="18" y="34" width="284" height="228" rx="12" fill={CREAMP} stroke={EDGE} strokeWidth="11" style={{ paintOrder: 'stroke' } as React.CSSProperties} />
    <rect x="18" y="34" width="284" height="228" rx="12" fill="url(#htDots)" />
    <path d="M18 46 a12 12 0 0 1 12 -12 h260 a12 12 0 0 1 12 12 v40 H18 z" fill={REDP} />
    <rect x="76" y="16" width="14" height="42" rx="7" fill={INKP} stroke={EDGE} strokeWidth="5" style={{ paintOrder: 'stroke' } as React.CSSProperties} />
    <rect x="230" y="16" width="14" height="42" rx="7" fill={INKP} stroke={EDGE} strokeWidth="5" style={{ paintOrder: 'stroke' } as React.CSSProperties} />
    {[0, 1, 2].map((r) =>
      [0, 1, 2, 3].map((c) => (
        <circle key={`${r}-${c}`} cx={66 + c * 62} cy={128 + r * 48} r="11"
          fill={r * 4 + c < 9 ? TEAL : 'rgba(38,32,25,0.2)'} />
      )),
    )}
  </svg>
);

export const XrayTooth: React.FC<{ width?: number }> = ({ width = 300 }) => (
  <svg width={width} height={width * 0.8} viewBox="0 0 300 240" style={{ overflow: 'visible' }}>
    <rect x="10" y="10" width="280" height="220" rx="10" fill={INKP} stroke={EDGE} strokeWidth="10" style={{ paintOrder: 'stroke' } as React.CSSProperties} />
    <g transform="translate(96 26) scale(0.95)">
      <path d={TOOTH_PATH} fill={TEAL} opacity="0.55" />
      <path d={TOOTH_PATH} fill="url(#htDots)" />
    </g>
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <line key={i} x1={36 + i * 38} y1="196" x2={52 + i * 38} y2="216" stroke={CREAMP} strokeWidth="4.4" opacity="0.6" strokeLinecap="round" />
    ))}
    <text x="150" y="44" textAnchor="middle" fontSize="20" fontWeight="800" fill={CREAMP} letterSpacing="4">X 光片</text>
  </svg>
);
