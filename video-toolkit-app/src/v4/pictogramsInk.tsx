import React from 'react';

// ---------------------------------------------------------------------------
// v4 Style 01 — 逐帧手绘 / 线条沸腾 (cel-boil) pictograms.
// Ink outlines (near-black warm), flat fills printed slightly off-register,
// warm accent palette: tomato red / sunny yellow / muted sky blue on cream.
// Every SVG group carries filter="url(#boilF)" — the shell defines that
// filter with a frame-stepped feTurbulence seed, so all linework boils.
// Geometry (tooth path, crooked angles) is shared with v3 pictograms.
// ---------------------------------------------------------------------------

export const INK = '#2b251c';
export const CREAM = '#fffaf0';
export const RED = '#dd4433';
export const SUN = '#f2b21b';
export const SKY = '#5ea4c4';
export const SOFT = 'rgba(43,37,28,0.55)';

export const TOOTH_PATH =
  'M50 6 C38 6 22 4 16 14 C10 24 14 38 17 52 C20 66 22 84 24 100 ' +
  'C25 110 28 116 33 116 C39 116 40 104 43 92 C45 84 48 80 50 80 ' +
  'C52 80 55 84 57 92 C60 104 61 116 67 116 C72 116 75 110 76 100 ' +
  'C78 84 80 66 83 52 C86 38 90 24 84 14 C78 4 62 6 50 6 Z';

const CROOKED_R = [-13, 9, -7, 16, -11, 7];
const CROOKED_Y = [5, -3, 7, -4, 4, 0];

// One hand-inked tooth: fill printed ~2px off-register under the ink outline.
const InkTooth: React.FC<{ fill?: string }> = ({ fill = CREAM }) => (
  <>
    <path d={TOOTH_PATH} transform="translate(2.6 2.2)" fill={fill} stroke="none" />
    <path d={TOOTH_PATH} fill="none" stroke={INK} strokeWidth="4.6" strokeLinejoin="round" />
  </>
);

export const TeethRow: React.FC<{
  mode?: 'crooked' | 'aligned' | 'braces';
  align?: number;
  shell?: boolean;
  width?: number;
}> = ({ mode = 'aligned', align, shell = false, width = 640 }) => {
  const a = align !== undefined ? align : mode === 'crooked' ? 0 : 1;
  return (
    <svg width={width} height={width * 0.234} viewBox="0 0 640 150">
      <g filter="url(#boilF)">
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const r = CROOKED_R[i] * (1 - a);
          const y = CROOKED_Y[i] * (1 - a) + 12;
          const x = 14 + i * 104;
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${r} 46 58) scale(0.92)`}>
              <InkTooth />
              {mode === 'braces' && (
                <>
                  <rect x="34" y="47" width="25" height="20" rx="4" fill="#c8ccd2" stroke={INK} strokeWidth="3.4" />
                </>
              )}
            </g>
          );
        })}
        {mode === 'braces' && (
          <path d="M8 70 Q320 62 632 70" fill="none" stroke={INK} strokeWidth="4.4" />
        )}
        {shell && (
          <>
            <path d="M8 28 Q320 -12 632 28 L632 84 Q320 52 8 84 Z" fill={SKY} opacity="0.28" transform="translate(2.4 2)" />
            <path d="M8 28 Q320 -12 632 28 L632 84 Q320 52 8 84 Z" fill="none" stroke={INK} strokeWidth="4.2" />
          </>
        )}
      </g>
    </svg>
  );
};

export const HeadScanner: React.FC<{ sweep: number; width?: number }> = ({ sweep, width = 400 }) => {
  const barY = 46 + sweep * 296;
  return (
    <svg width={width} height={width * 0.95} viewBox="0 0 420 400">
      <g filter="url(#boilF)">
        <path d="M52 26 V374 M368 26 V374" stroke={SOFT} strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="212" cy="198" rx="104" ry="126" fill={CREAM} transform="translate(2.4 2)" />
        <ellipse cx="210" cy="196" rx="104" ry="126" fill="none" stroke={INK} strokeWidth="4.6" />
        <circle cx="168" cy="168" r="7" fill={INK} />
        <circle cx="252" cy="168" r="7" fill={INK} />
        <path d="M210 178 l-7 26 q7 6 15 3" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        <rect x="148" y="242" width="124" height="48" rx="22" fill={INK} />
        <clipPath id="scanClipInk">
          <rect x="148" y="242" width="124" height={48 * Math.min(1, Math.max(0, (barY - 236) / 60))} />
        </clipPath>
        <g clipPath="url(#scanClipInk)">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={158 + i * 19} y="252" width="14" height="24" rx="6" fill={SUN} />
          ))}
        </g>
        <polygon points={`70,${barY} 350,${barY} 316,${barY + 74} 104,${barY + 74}`} fill={SUN} opacity="0.20" />
        <path d={`M62 ${barY} Q210 ${barY - 48} 358 ${barY}`} fill="none" stroke={RED} strokeWidth="6.4" strokeLinecap="round" />
        <circle cx="62" cy={barY} r="9" fill={RED} />
        <circle cx="358" cy={barY} r="9" fill={RED} />
      </g>
    </svg>
  );
};

export const ComputerSim: React.FC<{ t: number; width?: number }> = ({ t, width = 470 }) => (
  <svg width={width} height={width * 0.76} viewBox="0 0 460 350">
    <g filter="url(#boilF)">
      <rect x="30" y="20" width="404" height="258" rx="14" fill={CREAM} transform="translate(2.6 2.2)" />
      <rect x="28" y="18" width="404" height="258" rx="14" fill="none" stroke={INK} strokeWidth="4.6" />
      <rect x="46" y="36" width="368" height="224" rx="8" fill="#dfe9ec" />
      <g transform="translate(52 78) scale(0.60)">
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const r = CROOKED_R[i] * (1 - t);
          const y = CROOKED_Y[i] * (1 - t) + 12;
          return (
            <g key={i} transform={`translate(${14 + i * 104} ${y}) rotate(${r} 46 58) scale(0.92)`}>
              <InkTooth />
            </g>
          );
        })}
      </g>
      <rect x="52" y="238" width="356" height="13" rx="6" fill="none" stroke={INK} strokeWidth="3.4" />
      <rect x="55" y="241" width={350 * t} height="7" rx="3.5" fill={RED} />
      <rect x="204" y="276" width="52" height="36" fill={INK} />
      <rect x="148" y="312" width="164" height="11" rx="5" fill={INK} />
    </g>
  </svg>
);

export const AlignerSteps: React.FC<{ litCount: number; width?: number }> = ({ litCount, width = 660 }) => (
  <svg width={width} height={width * 0.26} viewBox="0 0 660 172">
    <g filter="url(#boilF)">
      {[0, 1, 2, 3].map((i) => {
        const x = 6 + i * 164;
        const lit = i < litCount;
        return (
          <g key={i} opacity={lit ? 1 : 0.38}>
            <path d={`M${x} 34 Q${x + 70} 4 ${x + 140} 34 L${x + 140} 72 Q${x + 70} 48 ${x} 72 Z`}
              fill={SKY} opacity={lit ? 0.35 : 0.1} transform="translate(2.4 2)" />
            <path d={`M${x} 34 Q${x + 70} 4 ${x + 140} 34 L${x + 140} 72 Q${x + 70} 48 ${x} 72 Z`}
              fill="none" stroke={INK} strokeWidth="4.2" />
            <text x={x + 70} y="124" textAnchor="middle" fontSize="30" fontWeight="700" fill={INK}>
              第{i + 1}副
            </text>
            {i < 3 && <path d={`M${x + 147} 44 l15 11 l-15 11 z`} fill={RED} />}
          </g>
        );
      })}
      <text x="330" y="164" textAnchor="middle" fontSize="24" fill={SOFT}>……一共几十副</text>
    </g>
  </svg>
);

export const GapZoom: React.FC<{ width?: number }> = ({ width = 420 }) => (
  <svg width={width} height={width * 0.72} viewBox="0 0 420 300">
    <g filter="url(#boilF)">
      <g transform="translate(118 44) scale(1.75)">
        <InkTooth />
      </g>
      <g transform="translate(142 30) scale(1.86)">
        <path d={TOOTH_PATH} fill={SKY} opacity="0.16" />
        <path d={TOOTH_PATH} fill="none" stroke={SKY} strokeWidth="2.4" strokeDasharray="6 5" />
      </g>
      <line x1="150" y1="18" x2="196" y2="18" stroke={RED} strokeWidth="4.4" strokeDasharray="7 6" />
      <path d="M150 18 l12 -6 v12 z" fill={RED} />
      <path d="M196 18 l-12 -6 v12 z" fill={RED} />
      <text x="173" y="54" textAnchor="middle" fontSize="21" fontWeight="700" fill={RED}>预设差距</text>
    </g>
  </svg>
);

export const ForceTooth: React.FC<{ pulse: number; width?: number }> = ({ pulse, width = 460 }) => {
  const dx = pulse * 10;
  return (
    <svg width={width} height={width * 0.65} viewBox="0 0 460 300">
      <g filter="url(#boilF)">
        <g transform="translate(196 52) scale(1.6)">
          <InkTooth />
          <path d={TOOTH_PATH} fill={SKY} opacity="0.15" transform="translate(4 -3) scale(1.04)" />
          <path d={TOOTH_PATH} fill="none" stroke={SKY} strokeWidth="1.8" transform="translate(4 -3) scale(1.04)" />
        </g>
        {[70, 140, 210].map((y) => (
          <g key={y} transform={`translate(${dx} 0)`}>
            <line x1="36" y1={y} x2="126" y2={y} stroke={RED} strokeWidth="7" strokeLinecap="round" />
            <path d={`M126 ${y - 13} l27 13 l-27 13 z`} fill={RED} />
          </g>
        ))}
        <text x="88" y="274" textAnchor="middle" fontSize="23" fontWeight="700" fill={RED}>轻柔的力</text>
      </g>
    </svg>
  );
};

export const ClockPic: React.FC<{ width?: number }> = ({ width = 250 }) => (
  <svg width={width} height={width} viewBox="0 0 300 300">
    <g filter="url(#boilF)">
      <circle cx="152" cy="152" r="130" fill={SUN} opacity="0.85" />
      <circle cx="150" cy="150" r="132" fill={CREAM} stroke={INK} strokeWidth="6" />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * Math.PI) / 6;
        return (
          <line key={i}
            x1={150 + 106 * Math.sin(a)} y1={150 - 106 * Math.cos(a)}
            x2={150 + 121 * Math.sin(a)} y2={150 - 121 * Math.cos(a)}
            stroke={INK} strokeWidth="5" strokeLinecap="round" />
        );
      })}
      <line x1="150" y1="150" x2="150" y2="74" stroke={INK} strokeWidth="9" strokeLinecap="round" />
      <line x1="150" y1="150" x2="214" y2="182" stroke={RED} strokeWidth="9" strokeLinecap="round" />
      <circle cx="150" cy="150" r="11" fill={RED} stroke={INK} strokeWidth="3.4" />
    </g>
  </svg>
);

export const BowlPic: React.FC<{ width?: number }> = ({ width = 190 }) => (
  <svg width={width} height={width * 0.8} viewBox="0 0 200 160">
    <g filter="url(#boilF)">
      <path d="M52 8 q8 14 0 26 M100 4 q8 14 0 26 M148 8 q8 14 0 26" fill="none" stroke={SKY} strokeWidth="5" strokeLinecap="round" />
      <line x1="118" y1="18" x2="168" y2="66" stroke={RED} strokeWidth="6" strokeLinecap="round" />
      <line x1="142" y1="10" x2="182" y2="62" stroke={RED} strokeWidth="6" strokeLinecap="round" />
      <path d="M20 68 h164 c0 46 -36 78 -82 78 s-82 -32 -82 -78 z" fill={SUN} transform="translate(2.4 2)" />
      <path d="M18 66 h164 c0 46 -36 80 -82 80 s-82 -34 -82 -80 z" fill={CREAM} stroke={INK} strokeWidth="4.4" />
      <line x1="8" y1="66" x2="192" y2="66" stroke={INK} strokeWidth="5" strokeLinecap="round" />
    </g>
  </svg>
);

export const BrushPic: React.FC<{ width?: number }> = ({ width = 190 }) => (
  <svg width={width} height={width * 0.8} viewBox="0 0 200 160">
    <g filter="url(#boilF)">
      <g transform="translate(8 18) scale(0.95)">
        <InkTooth />
      </g>
      <g transform="rotate(38 140 80)">
        <rect x="128" y="16" width="17" height="34" rx="6" fill={SKY} stroke={INK} strokeWidth="3.2" />
        {[0, 1, 2].map((i) => (
          <line key={i} x1={131 + i * 6} y1="16" x2={131 + i * 6} y2="4" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        ))}
        <rect x="131" y="50" width="11" height="96" rx="5" fill={RED} stroke={INK} strokeWidth="3" />
      </g>
    </g>
  </svg>
);

export const MoonPic: React.FC<{ width?: number }> = ({ width = 160 }) => (
  <svg width={width} height={width} viewBox="0 0 160 160">
    <g filter="url(#boilF)">
      <path d="M110 14 a58 58 0 1 0 38 96 a46 46 0 1 1 -38 -96 z" fill={SUN} transform="translate(2.4 2)" />
      <path d="M108 12 a60 60 0 1 0 40 98 a48 48 0 1 1 -40 -98 z" fill="#f7cf5e" stroke={INK} strokeWidth="4.2" strokeLinejoin="round" />
      <circle cx="118" cy="36" r="4.4" fill={INK} />
      <circle cx="136" cy="62" r="3.4" fill={INK} />
      <circle cx="112" cy="128" r="3.6" fill={INK} />
    </g>
  </svg>
);

export const AcheTooth: React.FC<{ width?: number }> = ({ width = 330 }) => (
  <svg width={width} height={width * 0.73} viewBox="0 0 330 240">
    <g filter="url(#boilF)">
      <g transform="translate(112 62) scale(1.05)">
        <InkTooth />
      </g>
      <g transform="translate(96 6) rotate(-7 60 30)">
        <path d="M8 32 Q66 4 124 32 L124 60 Q66 40 8 60 Z" fill={SKY} opacity="0.3" transform="translate(2.2 2)" />
        <path d="M6 30 Q66 2 126 30 L126 58 Q66 38 6 58 Z" fill="none" stroke={INK} strokeWidth="4" />
      </g>
      {[0, 1].map((s) => (
        <g key={s} transform={`translate(${s === 0 ? 18 : 268} 78)`} stroke={RED} strokeWidth="5" fill="none" strokeLinecap="round">
          <path d="M0 0 q12 14 0 28 q-12 14 0 28" />
          <path d="M22 8 q10 12 0 24 q-10 12 0 24" opacity="0.6" />
        </g>
      ))}
      <text x="165" y="230" textAnchor="middle" fontSize="24" fontWeight="700" fill={RED}>头两三天 · 有点酸胀</text>
    </g>
  </svg>
);

export const AttachTooth: React.FC<{ width?: number }> = ({ width = 400 }) => (
  <svg width={width} height={width * 0.72} viewBox="0 0 400 288">
    <g filter="url(#boilF)">
      <g transform="translate(140 6) scale(1.15)">
        <InkTooth />
      </g>
      <g transform="translate(140 282) scale(1.15 -1)">
        <InkTooth />
      </g>
      <rect x="182" y="96" width="17" height="13" rx="4" fill={SUN} stroke={INK} strokeWidth="3" />
      <rect x="212" y="96" width="17" height="13" rx="4" fill={SUN} stroke={INK} strokeWidth="3" />
      <rect x="197" y="180" width="17" height="13" rx="4" fill={SUN} stroke={INK} strokeWidth="3" />
      <polyline points="190,109 214,180 222,109" fill="none" stroke={RED} strokeWidth="5" strokeLinejoin="round" />
      <text x="52" y="106" fontSize="22" fontWeight="700" fill={INK}>附件</text>
      <text x="310" y="152" fontSize="22" fontWeight="700" fill={RED}>橡皮筋</text>
    </g>
  </svg>
);

export const CalendarPic: React.FC<{ width?: number }> = ({ width = 270 }) => (
  <svg width={width} height={width * 0.88} viewBox="0 0 320 280">
    <g filter="url(#boilF)">
      <rect x="20" y="36" width="284" height="228" rx="16" fill={CREAM} transform="translate(2.6 2.2)" />
      <rect x="18" y="34" width="284" height="228" rx="16" fill="none" stroke={INK} strokeWidth="4.6" />
      <path d="M18 50 a16 16 0 0 1 16 -16 h252 a16 16 0 0 1 16 16 v36 H18 z" fill={RED} />
      <rect x="76" y="16" width="14" height="42" rx="7" fill={CREAM} stroke={INK} strokeWidth="3.4" />
      <rect x="230" y="16" width="14" height="42" rx="7" fill={CREAM} stroke={INK} strokeWidth="3.4" />
      {[0, 1, 2].map((r) =>
        [0, 1, 2, 3].map((c) => (
          <circle key={`${r}-${c}`} cx={66 + c * 62} cy={128 + r * 48} r="11"
            fill={r * 4 + c < 9 ? SKY : 'rgba(43,37,28,0.18)'} stroke={INK} strokeWidth="2.6" />
        )),
      )}
    </g>
  </svg>
);

export const XrayTooth: React.FC<{ width?: number }> = ({ width = 300 }) => (
  <svg width={width} height={width * 0.8} viewBox="0 0 300 240">
    <g filter="url(#boilF)">
      <rect x="12" y="12" width="280" height="220" rx="14" fill={INK} transform="translate(2.6 2.2)" />
      <rect x="10" y="10" width="280" height="220" rx="14" fill="#33414e" stroke={INK} strokeWidth="4.4" />
      <g transform="translate(96 26) scale(0.95)">
        <path d={TOOTH_PATH} fill={SKY} opacity="0.35" />
        <path d={TOOTH_PATH} fill="none" stroke={CREAM} strokeWidth="3.4" />
      </g>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <line key={i} x1={36 + i * 38} y1="196" x2={52 + i * 38} y2="216" stroke={CREAM} strokeWidth="4" opacity="0.55" strokeLinecap="round" />
      ))}
      <text x="150" y="44" textAnchor="middle" fontSize="20" fontWeight="700" fill={CREAM} letterSpacing="4">X 光片</text>
    </g>
  </svg>
);
