import React from 'react';

// ---------------------------------------------------------------------------
// Bold, simple SVG pictograms for v3 (2D motion graphics, no 3D).
// Palette matches the existing segments: ivory #f3ecdd, accent #8fd0ff,
// warm #ffb27f on the dark studio background.
// ---------------------------------------------------------------------------

export const IVORY = '#f3ecdd';
export const ACCENT = '#8fd0ff';
export const WARM = '#ffb27f';
export const PANEL = '#10161d';

export const TOOTH_PATH =
  'M50 6 C38 6 22 4 16 14 C10 24 14 38 17 52 C20 66 22 84 24 100 ' +
  'C25 110 28 116 33 116 C39 116 40 104 43 92 C45 84 48 80 50 80 ' +
  'C52 80 55 84 57 92 C60 104 61 116 67 116 C72 116 75 110 76 100 ' +
  'C78 84 80 66 83 52 C86 38 90 24 84 14 C78 4 62 6 50 6 Z';

const CROOKED_R = [-13, 9, -7, 16, -11, 7];
const CROOKED_Y = [5, -3, 7, -4, 4, 0];

// A row of 6 teeth. mode: crooked | aligned | braces. `align` 0..1 morphs
// crooked -> aligned. Optional transparent aligner shell over the crowns.
export const TeethRow: React.FC<{
  mode?: 'crooked' | 'aligned' | 'braces';
  align?: number;
  shell?: boolean;
  width?: number;
}> = ({ mode = 'aligned', align, shell = false, width = 640 }) => {
  const a = align !== undefined ? align : mode === 'crooked' ? 0 : 1;
  return (
    <svg width={width} height={width * 0.234} viewBox="0 0 640 150">
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const r = CROOKED_R[i] * (1 - a);
        const y = CROOKED_Y[i] * (1 - a) + 12;
        const x = 14 + i * 104;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${r} 46 58)`}>
            <path d={TOOTH_PATH} fill={IVORY} transform="scale(0.92)" />
            {mode === 'braces' && (
              <rect x="33" y="46" width="26" height="21" rx="4" fill="#cfd8e3" stroke="#8a97a5" strokeWidth="2" />
            )}
          </g>
        );
      })}
      {mode === 'braces' && (
        <line x1="8" y1="68" x2="632" y2="68" stroke="#aeb9c6" strokeWidth="5" />
      )}
      {shell && (
        <path
          d="M6 26 Q320 -16 634 26 L634 82 Q320 48 6 82 Z"
          fill="rgba(143,208,255,0.30)"
          stroke={ACCENT}
          strokeWidth="3"
        />
      )}
    </svg>
  );
};

// Transparent aligner shell alone (band over an implied teeth row).
export const AlignerShellPic: React.FC<{ width?: number }> = ({ width = 640 }) => (
  <svg width={width} height={width * 0.22} viewBox="0 0 640 140">
    <path
      d="M6 34 Q320 -14 634 34 L634 96 Q320 58 6 96 Z"
      fill="rgba(143,208,255,0.30)"
      stroke={ACCENT}
      strokeWidth="4"
    />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <line key={i} x1={70 + i * 100} y1="34" x2={70 + i * 100} y2="80" stroke="rgba(143,208,255,0.55)" strokeWidth="3" />
    ))}
  </svg>
);

// Front-view head with an intraoral-scanner arc sweeping down; the teeth in
// the mouth are revealed (accent dots) as the sweep passes. sweep: 0..1.
export const HeadScanner: React.FC<{ sweep: number; width?: number }> = ({ sweep, width = 400 }) => {
  const barY = 46 + sweep * 296;
  return (
    <svg width={width} height={width * 0.95} viewBox="0 0 420 400">
      <line x1="52" y1="26" x2="52" y2="374" stroke="rgba(255,255,255,0.16)" strokeWidth="4" />
      <line x1="368" y1="26" x2="368" y2="374" stroke="rgba(255,255,255,0.16)" strokeWidth="4" />
      <ellipse cx="210" cy="196" rx="104" ry="126" fill="#1c2632" stroke={IVORY} strokeWidth="3" />
      <circle cx="168" cy="168" r="7" fill={IVORY} />
      <circle cx="252" cy="168" r="7" fill={IVORY} />
      <path d="M210 178 l-7 26 q7 6 15 3" fill="none" stroke="rgba(243,236,221,0.65)" strokeWidth="4" strokeLinecap="round" />
      <rect x="148" y="242" width="124" height="48" rx="22" fill="#0d141b" stroke="rgba(243,236,221,0.55)" strokeWidth="2" />
      <clipPath id="scanClip">
        <rect x="148" y="242" width="124" height={48 * Math.min(1, Math.max(0, (barY - 236) / 60))} />
      </clipPath>
      <g clipPath="url(#scanClip)">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={158 + i * 19} y="252" width="14" height="24" rx="6" fill={ACCENT} />
        ))}
      </g>
      <polygon points={`70,${barY} 350,${barY} 316,${barY + 74} 104,${barY + 74}`} fill="rgba(143,208,255,0.08)" />
      <path d={`M62 ${barY} Q210 ${barY - 48} 358 ${barY}`} fill="none" stroke={ACCENT} strokeWidth="7" strokeLinecap="round" />
      <circle cx="62" cy={barY} r="9" fill={ACCENT} />
      <circle cx="358" cy={barY} r="9" fill={ACCENT} />
    </svg>
  );
};

// Computer monitor whose screen morphs teeth crooked -> aligned. t: 0..1.
export const ComputerSim: React.FC<{ t: number; width?: number }> = ({ t, width = 470 }) => (
  <svg width={width} height={width * 0.76} viewBox="0 0 460 350">
    <rect x="28" y="18" width="404" height="258" rx="14" fill={PANEL} stroke={IVORY} strokeWidth="3" />
    <g transform="translate(52 78) scale(0.60)">
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const r = CROOKED_R[i] * (1 - t);
        const y = CROOKED_Y[i] * (1 - t) + 12;
        return (
          <g key={i} transform={`translate(${14 + i * 104} ${y}) rotate(${r} 46 58)`}>
            <path d={TOOTH_PATH} fill={IVORY} transform="scale(0.92)" />
          </g>
        );
      })}
    </g>
    <rect x="52" y="238" width="356" height="12" rx="6" fill="rgba(255,255,255,0.14)" />
    <rect x="52" y="238" width={356 * t} height="12" rx="6" fill={ACCENT} />
    <rect x="204" y="276" width="52" height="36" fill="#232d38" />
    <rect x="148" y="312" width="164" height="11" rx="5" fill="#232d38" />
  </svg>
);

// Row of aligner shells = the "dozens of small steps". litCount shells lit.
export const AlignerSteps: React.FC<{ litCount: number; width?: number }> = ({ litCount, width = 660 }) => (
  <svg width={width} height={width * 0.26} viewBox="0 0 660 172">
    {[0, 1, 2, 3].map((i) => {
      const x = 6 + i * 164;
      const lit = i < litCount;
      return (
        <g key={i} opacity={lit ? 1 : 0.35}>
          <path
            d={`M${x} 34 Q${x + 70} 4 ${x + 140} 34 L${x + 140} 72 Q${x + 70} 48 ${x} 72 Z`}
            fill={lit ? 'rgba(143,208,255,0.32)' : 'rgba(255,255,255,0.06)'}
            stroke={lit ? ACCENT : 'rgba(255,255,255,0.4)'}
            strokeWidth="3.5"
          />
          <text x={x + 70} y="122" textAnchor="middle" fontSize="30" fontWeight="700" fill={lit ? IVORY : 'rgba(243,236,221,0.5)'}>
            第{i + 1}副
          </text>
          {i < 3 && (
            <path d={`M${x + 146} 46 l14 10 l-14 10 z`} fill={ACCENT} opacity="0.85" />
          )}
        </g>
      );
    })}
    <text x="330" y="162" textAnchor="middle" fontSize="24" fill="rgba(243,236,221,0.6)">
      ……一共几十副
    </text>
  </svg>
);

// One tooth + its aligner shell, with a dashed double-arrow showing the gap.
export const GapZoom: React.FC<{ width?: number }> = ({ width = 420 }) => (
  <svg width={width} height={width * 0.72} viewBox="0 0 420 300">
    <g transform="translate(118 44) scale(1.75)">
      <path d={TOOTH_PATH} fill={IVORY} />
    </g>
    <g transform="translate(142 30) scale(1.86)">
      <path d={TOOTH_PATH} fill="rgba(143,208,255,0.13)" stroke={ACCENT} strokeWidth="2.2" />
    </g>
    <line x1="150" y1="18" x2="196" y2="18" stroke={WARM} strokeWidth="4" strokeDasharray="7 6" />
    <path d="M150 18 l12 -6 v12 z" fill={WARM} />
    <path d="M196 18 l-12 -6 v12 z" fill={WARM} />
    <text x="173" y="52" textAnchor="middle" fontSize="21" fill={WARM}>预设差距</text>
  </svg>
);

// Tooth being pushed by gentle force arrows. pulse shifts arrows 0..1.
export const ForceTooth: React.FC<{ pulse: number; width?: number }> = ({ pulse, width = 460 }) => {
  const dx = pulse * 10;
  return (
    <svg width={width} height={width * 0.65} viewBox="0 0 460 300">
      <g transform="translate(196 52) scale(1.6)">
        <path d={TOOTH_PATH} fill={IVORY} />
        <path d={TOOTH_PATH} fill="rgba(143,208,255,0.15)" stroke={ACCENT} strokeWidth="1.8" transform="translate(4 -3) scale(1.04)" />
      </g>
      {[70, 140, 210].map((y) => (
        <g key={y} transform={`translate(${dx} 0)`}>
          <line x1="36" y1={y} x2="128" y2={y} stroke={ACCENT} strokeWidth="7" strokeLinecap="round" />
          <path d={`M128 ${y - 13} l26 13 l-26 13 z`} fill={ACCENT} />
        </g>
      ))}
      <text x="88" y="272" textAnchor="middle" fontSize="23" fill={ACCENT}>轻柔的力</text>
    </svg>
  );
};

export const ClockPic: React.FC<{ width?: number }> = ({ width = 250 }) => (
  <svg width={width} height={width} viewBox="0 0 300 300">
    <circle cx="150" cy="150" r="132" fill={PANEL} stroke={IVORY} strokeWidth="8" />
    {Array.from({ length: 12 }).map((_, i) => {
      const a = (i * Math.PI) / 6;
      return (
        <line key={i}
          x1={150 + 108 * Math.sin(a)} y1={150 - 108 * Math.cos(a)}
          x2={150 + 122 * Math.sin(a)} y2={150 - 122 * Math.cos(a)}
          stroke="rgba(243,236,221,0.6)" strokeWidth="5" />
      );
    })}
    <line x1="150" y1="150" x2="150" y2="72" stroke={IVORY} strokeWidth="9" strokeLinecap="round" />
    <line x1="150" y1="150" x2="216" y2="182" stroke={ACCENT} strokeWidth="9" strokeLinecap="round" />
    <circle cx="150" cy="150" r="11" fill={ACCENT} />
  </svg>
);

export const BowlPic: React.FC<{ width?: number }> = ({ width = 190 }) => (
  <svg width={width} height={width * 0.8} viewBox="0 0 200 160">
    <path d="M52 8 q8 14 0 26 M100 4 q8 14 0 26 M148 8 q8 14 0 26" fill="none" stroke="rgba(143,208,255,0.8)" strokeWidth="5" strokeLinecap="round" />
    <line x1="118" y1="18" x2="168" y2="66" stroke={WARM} strokeWidth="6" strokeLinecap="round" />
    <line x1="142" y1="10" x2="182" y2="62" stroke={WARM} strokeWidth="6" strokeLinecap="round" />
    <path d="M18 66 h164 c0 46 -36 80 -82 80 s-82 -34 -82 -80 z" fill="#22303e" stroke={IVORY} strokeWidth="4" />
    <line x1="8" y1="66" x2="192" y2="66" stroke={IVORY} strokeWidth="5" strokeLinecap="round" />
  </svg>
);

export const BrushPic: React.FC<{ width?: number }> = ({ width = 190 }) => (
  <svg width={width} height={width * 0.8} viewBox="0 0 200 160">
    <g transform="translate(8 18) scale(0.95)">
      <path d={TOOTH_PATH} fill={IVORY} />
    </g>
    <g transform="rotate(38 140 80)">
      <rect x="128" y="16" width="17" height="34" rx="6" fill={ACCENT} />
      {[0, 1, 2].map((i) => (
        <line key={i} x1={131 + i * 6} y1="16" x2={131 + i * 6} y2="4" stroke={ACCENT} strokeWidth="4" />
      ))}
      <rect x="131" y="50" width="11" height="96" rx="5" fill="#cfd8e3" />
    </g>
  </svg>
);

export const MoonPic: React.FC<{ width?: number }> = ({ width = 160 }) => (
  <svg width={width} height={width} viewBox="0 0 160 160">
    <path d="M108 12 a60 60 0 1 0 40 98 a48 48 0 1 1 -40 -98 z" fill="#f5d78a" />
    <circle cx="118" cy="36" r="4" fill="#f5d78a" />
    <circle cx="136" cy="62" r="3" fill="#f5d78a" />
    <circle cx="112" cy="128" r="3.4" fill="#f5d78a" />
  </svg>
);

// Tooth with ache waves + a fresh aligner shell tilted above it.
export const AcheTooth: React.FC<{ width?: number }> = ({ width = 330 }) => (
  <svg width={width} height={width * 0.73} viewBox="0 0 330 240">
    <g transform="translate(112 62) scale(1.05)">
      <path d={TOOTH_PATH} fill={IVORY} />
    </g>
    <g transform="translate(96 6) rotate(-7 60 30)">
      <path d="M6 30 Q66 2 126 30 L126 58 Q66 38 6 58 Z" fill="rgba(143,208,255,0.3)" stroke={ACCENT} strokeWidth="3" />
    </g>
    {[0, 1].map((s) => (
      <g key={s} transform={`translate(${s === 0 ? 18 : 268} 78)`} stroke={WARM} strokeWidth="5" fill="none" strokeLinecap="round">
        <path d="M0 0 q12 14 0 28 q-12 14 0 28" />
        <path d="M22 8 q10 12 0 24 q-10 12 0 24" opacity="0.65" />
      </g>
    ))}
    <text x="165" y="228" textAnchor="middle" fontSize="24" fill={WARM}>头两三天 · 有点酸胀</text>
  </svg>
);

// Upper + lower tooth with attachment bumps and an elastic band between them.
export const AttachTooth: React.FC<{ width?: number }> = ({ width = 400 }) => (
  <svg width={width} height={width * 0.72} viewBox="0 0 400 288">
    <g transform="translate(140 6) scale(1.15)">
      <path d={TOOTH_PATH} fill={IVORY} />
    </g>
    <g transform="translate(140 282) scale(1.15 -1)">
      <path d={TOOTH_PATH} fill={IVORY} />
    </g>
    <rect x="182" y="96" width="17" height="13" rx="4" fill={ACCENT} />
    <rect x="212" y="96" width="17" height="13" rx="4" fill={ACCENT} />
    <rect x="197" y="180" width="17" height="13" rx="4" fill={ACCENT} />
    <polyline points="190,109 214,180 222,109" fill="none" stroke={WARM} strokeWidth="5" strokeLinejoin="round" />
    <text x="52" y="106" fontSize="22" fill={ACCENT}>附件</text>
    <text x="316" y="152" fontSize="22" fill={WARM}>橡皮筋</text>
  </svg>
);

export const CalendarPic: React.FC<{ width?: number }> = ({ width = 270 }) => (
  <svg width={width} height={width * 0.88} viewBox="0 0 320 280">
    <rect x="18" y="34" width="284" height="228" rx="16" fill={PANEL} stroke={IVORY} strokeWidth="4" />
    <path d="M18 50 a16 16 0 0 1 16 -16 h252 a16 16 0 0 1 16 16 v36 H18 z" fill={WARM} />
    <rect x="76" y="16" width="14" height="42" rx="7" fill="#cfd8e3" />
    <rect x="230" y="16" width="14" height="42" rx="7" fill="#cfd8e3" />
    {[0, 1, 2].map((r) =>
      [0, 1, 2, 3].map((c) => (
        <circle key={`${r}-${c}`} cx={66 + c * 62} cy={128 + r * 48} r="11"
          fill={r * 4 + c < 9 ? 'rgba(143,208,255,0.75)' : 'rgba(255,255,255,0.18)'} />
      )),
    )}
  </svg>
);

// X-ray style tooth (outline + roots + bone hatch) for Seg3 step 1.
export const XrayTooth: React.FC<{ width?: number }> = ({ width = 300 }) => (
  <svg width={width} height={width * 0.8} viewBox="0 0 300 240">
    <rect x="10" y="10" width="280" height="220" rx="14" fill="#0a1017" stroke="rgba(143,208,255,0.5)" strokeWidth="3" />
    <g transform="translate(96 26) scale(0.95)">
      <path d={TOOTH_PATH} fill="rgba(143,208,255,0.16)" stroke={ACCENT} strokeWidth="3" />
    </g>
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <line key={i} x1={36 + i * 38} y1="196" x2={52 + i * 38} y2="216" stroke="rgba(243,236,221,0.4)" strokeWidth="4" />
    ))}
    <text x="150" y="42" textAnchor="middle" fontSize="20" fill={ACCENT} letterSpacing="4">X 光片</text>
  </svg>
);
