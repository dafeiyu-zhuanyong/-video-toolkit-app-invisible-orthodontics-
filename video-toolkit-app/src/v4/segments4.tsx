import React from 'react';
import {
  AbsoluteFill,
  Img,
  Sequence,
  staticFile,
  useCurrentFrame,
  interpolate,
  spring,
  Easing,
} from 'remotion';
import { SEGMENTS } from '../data';
import { CAPTIONS, sentenceStartFrames } from '../captions';
import * as InkPics from './pictogramsInk';
import * as PaperPics from './pictogramsPaper';

// ---------------------------------------------------------------------------
// v4 — ONE choreography, TWO skins. All animation timing comes from
// sentenceStartFrames() (the same char-proportional sentence timeline the
// subtitle sidecar uses) — talkcraft rule: sentence boundaries are the
// film's only time anchors; nothing is evenly spaced, nothing moves at
// constant speed unless the narration itself drives it.
// NO burned-in subtitles: the Shell renders no caption component. Captions
// ship as an .srt sidecar + a soft mov_text track (see build pipeline).
// Segments render SILENT; narration/SFX/BGM are mixed in post from the
// central cue table (shotcraft sound-design §4.1/§4.6).
// ---------------------------------------------------------------------------

type Pics = typeof InkPics;

const clamp = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

// deterministic hash → 0..1 (seeded randomness only, frames are pure)
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

type Skin = {
  pics: Pics;
  quantize: boolean; // collage: motion held on a 12 fps grid
  main: string;
  accent: string;
  onAccent: string;
  warm: string;
  muted: string;
  panelBg: string;
  panelBorder: string;
  chipBg: string;
  fontFamily: string;
};

const INK_SKIN: Skin = {
  pics: InkPics,
  quantize: false,
  main: InkPics.INK,
  accent: '#c23a2a',
  onAccent: '#fffaf0',
  warm: '#a86e00',
  muted: 'rgba(43,37,28,0.62)',
  panelBg: 'rgba(255,250,240,0.55)',
  panelBorder: 'rgba(43,37,28,0.75)',
  chipBg: '#fffaf0',
  fontFamily: '"Noto Sans CJK SC", "Noto Sans SC", sans-serif',
};

const PAPER_SKIN: Skin = {
  pics: PaperPics,
  quantize: true,
  main: PaperPics.INKP,
  accent: PaperPics.REDP,
  onAccent: '#f8f3e4',
  warm: '#8a5a00',
  muted: 'rgba(248,243,228,0.78)',
  panelBg: '#efe3c8',
  panelBorder: '#f8f3e4',
  chipBg: '#efe3c8',
  fontFamily: '"Noto Sans CJK SC", "Noto Sans SC", sans-serif',
};

// motion frame: collage quantizes element motion to 12 fps (stop-motion)
const mFrame = (skin: Skin, frame: number) =>
  skin.quantize ? Math.floor(frame / 2.5) * 2.5 : frame;

function popP(skin: Skin, frame: number, start: number, damping = 12) {
  return spring({ frame: mFrame(skin, frame) - Math.round(start), fps: 30, config: { damping } });
}

// per-element micro offset: ink boils (±0.35° every 2 frames), paper gets
// the ±2px hand-placement jitter on its 12 fps grid.
function microT(skin: Skin, frame: number, id: number): string {
  if (skin.quantize) {
    const step = Math.floor(frame / 2.5);
    const x = (hash(id * 91 + step * 7) - 0.5) * 4;
    const y = (hash(id * 57 + step * 13) - 0.5) * 4;
    return `translate(${x}px ${y}px)`;
  }
  const step = Math.floor(frame / 2);
  const r = (hash(id * 31 + step * 17) - 0.5) * 0.7;
  return `rotate(${r}deg)`;
}

// ---------------------------------------------------------------------------
// Shells — background texture, style defs (boil filter / halftone pattern),
// corner marks, and the 1280x720 -> 1920x1080 scale stage.
// ---------------------------------------------------------------------------

const InkDefs: React.FC = () => {
  const frame = useCurrentFrame();
  const seed = [3, 17, 29][Math.floor(frame / 2) % 3];
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }}>
      <defs>
        <filter id="boilF" x="-6%" y="-6%" width="112%" height="112%">
          <feTurbulence type="fractalNoise" baseFrequency="0.013" numOctaves="2" seed={seed} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="5.5" />
        </filter>
      </defs>
    </svg>
  );
};

const PaperDefs: React.FC = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }}>
    <defs>
      <pattern id="htDots" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(15)">
        <circle cx="2" cy="2" r="1.7" fill="rgba(20,16,10,0.15)" />
      </pattern>
    </defs>
  </svg>
);

function makeShell(skin: Skin, kind: 'ink' | 'paper') {
  const Shell: React.FC<{ index: number; children: React.ReactNode }> = ({ index, children }) => {
    const frame = useCurrentFrame();
    return (
      <AbsoluteFill style={{ fontFamily: skin.fontFamily, color: skin.main, overflow: 'hidden' }}>
        {kind === 'ink' ? (
          <>
            <Img src={staticFile('textures/paper-cream.png')} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover' }} />
            <InkDefs />
            <div style={{
              position: 'absolute', top: 34, left: 44, color: '#c23a2a', fontSize: 27, fontWeight: 700,
              letterSpacing: 3, transform: `rotate(-3deg)`, opacity: 0.85,
            }}>
              SC.0{index + 1}
            </div>
          </>
        ) : (
          <>
            <Img src={staticFile('textures/paper-kraft.png')} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover' }} />
            <PaperDefs />
            <Img src={staticFile('textures/newsprint.png')} style={{
              position: 'absolute', top: -190, left: -120, width: 340, opacity: 0.9,
              transform: `rotate(-9deg)`, boxShadow: '10px 14px 24px rgba(30,20,8,0.35)',
            }} />
            <Img src={staticFile('textures/newsprint.png')} style={{
              position: 'absolute', bottom: -330, right: -170, width: 300, opacity: 0.9,
              transform: `rotate(7deg)`, boxShadow: '-10px -12px 24px rgba(30,20,8,0.35)',
            }} />
            <div style={{
              position: 'absolute', bottom: 40, right: 52, background: PaperPics.REDP, color: '#f8f3e4',
              fontSize: 30, fontWeight: 800, letterSpacing: 2, padding: '8px 20px',
              transform: `rotate(-6deg)`, boxShadow: '6px 8px 0 rgba(30,20,8,0.3)',
            }}>
              Nº0{index + 1}
            </div>
          </>
        )}
        <div style={{
          position: 'absolute', width: 1280, height: 720,
          transform: 'scale(1.5)', transformOrigin: '0 0',
        }}>
          {children}
        </div>
        {/* frame-stepped micro texture shift keeps the ground alive (boil) */}
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.05, transform: microT(skin, frame, 999) }} />
      </AbsoluteFill>
    );
  };
  return Shell;
}

// ---------------------------------------------------------------------------
// Shared building blocks (skin-aware)
// ---------------------------------------------------------------------------

function makeBlocks(skin: Skin) {
  const Kicker: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const frame = useCurrentFrame();
    const o = interpolate(frame, [0, 15], [0, 1], clamp);
    if (!skin.quantize) {
      return (
        <div style={{ position: 'absolute', top: 44, width: '100%', textAlign: 'center', fontSize: 25, letterSpacing: 10, color: skin.accent, opacity: o, fontWeight: 700 }}>
          {children}
        </div>
      );
    }
    return (
      <div style={{ position: 'absolute', top: 40, width: '100%', display: 'flex', justifyContent: 'center', opacity: o }}>
        <div style={{
          background: skin.accent, color: skin.onAccent, fontSize: 24, fontWeight: 800, letterSpacing: 8,
          padding: '8px 26px 8px 34px', transform: 'rotate(-1.6deg)', boxShadow: '5px 6px 0 rgba(30,20,8,0.3)',
        }}>
          {children}
        </div>
      </div>
    );
  };

  const StageItem: React.FC<{
    start: number; end: number; label?: string; id?: number; children: React.ReactNode;
  }> = ({ start, end, label, id = 1, children }) => {
    const frame = useCurrentFrame();
    const p = popP(skin, frame, start);
    const out = interpolate(frame, [end - 8, end], [1, 0], clamp);
    if (frame < start - 1 || frame >= end) return null;
    return (
      <div style={{
        position: 'absolute', top: 128, left: 0, width: '100%', height: 452,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        opacity: Math.min(p, out),
        transform: `scale(${0.55 + 0.45 * p}) ${microT(skin, frame, id)}`,
        filter: skin.quantize ? 'drop-shadow(10px 14px 10px rgba(30,20,8,0.35))' : undefined,
      }}>
        {children}
        {label && (
          skin.quantize ? (
            <div style={{
              marginTop: 20, background: skin.chipBg, color: skin.main, fontSize: 32, fontWeight: 800,
              letterSpacing: 3, padding: '8px 24px', transform: 'rotate(-1.2deg)',
              boxShadow: '5px 7px 0 rgba(30,20,8,0.28)',
            }}>{label}</div>
          ) : (
            <div style={{ marginTop: 18, fontSize: 34, fontWeight: 700, letterSpacing: 3, color: skin.main }}>{label}</div>
          )
        )}
      </div>
    );
  };

  const Badge: React.FC<{ start: number; ok: boolean; size?: number }> = ({ start, ok, size = 44 }) => {
    const frame = useCurrentFrame();
    const p = popP(skin, frame, start, 11);
    if (frame < start) return null;
    const bg = skin.quantize
      ? (ok ? PaperPics.TEAL : PaperPics.REDP)
      : (ok ? InkPics.SUN : InkPics.RED);
    const fg = skin.quantize ? '#f8f3e4' : (ok ? InkPics.INK : '#fffaf0');
    return (
      <div style={{
        width: size, height: size, borderRadius: '50%', flexShrink: 0,
        background: bg, color: fg,
        border: skin.quantize ? `3px solid #f8f3e4` : `3px solid ${InkPics.INK}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: size * 0.58, fontWeight: 900, transform: `scale(${p})`,
      }}>
        {ok ? '✓' : '✗'}
      </div>
    );
  };

  return { Kicker, StageItem, Badge };
}

// ---------------------------------------------------------------------------
// Segment factory — the v3-verified choreography, re-skinned.
// ---------------------------------------------------------------------------

function makeSegs(skin: Skin, kind: 'ink' | 'paper') {
  const Shell = makeShell(skin, kind);
  const { Kicker, StageItem, Badge } = makeBlocks(skin);
  const P = skin.pics;

  // --- Seg 1 — Opening three-pop combo -------------------------------------
  const Seg1: React.FC = () => {
    const seg = SEGMENTS[0];
    const frame = useCurrentFrame();
    const s = sentenceStartFrames(CAPTIONS[0], seg.dur);
    const pop2At = s[0] + (5 / 16) * (s[1] - s[0]);
    const questionAt = s[1] + (9 / 17) * (s[2] - s[1]);
    const block = (start: number, pic: React.ReactNode, label: string, labelColor = skin.main, id = 1) => {
      const p = popP(skin, frame, start, 11);
      if (frame < start) return <div style={{ width: 384 }} />;
      return (
        <div style={{
          width: 384, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: p,
          transform: `scale(${0.45 + 0.55 * p}) ${microT(skin, frame, id)}`,
          filter: skin.quantize ? 'drop-shadow(8px 12px 9px rgba(30,20,8,0.35))' : undefined,
        }}>
          {pic}
          <div style={{ marginTop: 16, fontSize: 37, fontWeight: 800, color: labelColor, textAlign: 'center' }}>{label}</div>
        </div>
      );
    };
    const titleP = popP(skin, frame, s[2], 13);
    const qP = popP(skin, frame, questionAt, 12);
    return (
      <Shell index={0}>
        <div style={{ position: 'absolute', top: 62, width: '100%', textAlign: 'center', opacity: titleP, transform: `scale(${0.6 + 0.4 * titleP})` }}>
          <span style={{ fontSize: 62, fontWeight: 800, letterSpacing: 3 }}>隐形矫正</span>
          <span style={{ fontSize: 34, color: skin.accent, letterSpacing: 6, marginLeft: 20, fontWeight: 700 }}>3 分钟讲透</span>
        </div>
        <div style={{ position: 'absolute', top: 218, left: 0, width: '100%', display: 'flex', justifyContent: 'center', gap: 18 }}>
          {block(3, <P.TeethRow mode="crooked" width={370} />, '牙齿不齐', skin.main, 11)}
          {block(pop2At, <P.TeethRow mode="braces" width={370} />, '又不想戴钢牙套？', skin.warm, 12)}
          {block(s[1], <P.TeethRow mode="aligned" shell width={370} />, '这副透明的小东西', skin.accent, 13)}
        </div>
        <div style={{ position: 'absolute', top: 512, width: '100%', textAlign: 'center', opacity: qP, transform: `scale(${0.6 + 0.4 * qP})` }}>
          <span style={{ fontSize: 40, fontWeight: 700 }}>凭什么能把牙齿排齐？</span>
        </div>
      </Shell>
    );
  };

  // --- Seg 2 — Principle -----------------------------------------------------
  const Seg2: React.FC = () => {
    const seg = SEGMENTS[1];
    const frame = useCurrentFrame();
    const s = sentenceStartFrames(CAPTIONS[1], seg.dur);
    const stepsAt = s[2] + (22 / 41) * (s[3] - s[2]);
    const sweep = interpolate(frame, [s[1], s[1] + (s[2] - s[1]) * 0.85], [0, 1], clamp);
    const simT = interpolate(frame, [s[2], stepsAt], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    const lit = Math.max(0, Math.min(4, 1 + Math.floor((frame - stepsAt) / 16)));
    const pulse = 0.5 + 0.5 * Math.sin((frame - s[4]) / 9);
    return (
      <Shell index={1}>
        <Kicker>隐形矫正 · 原理</Kicker>
        <StageItem start={0} end={s[1]} id={21}>
          <div style={{ fontSize: 74, fontWeight: 800, letterSpacing: 6 }}>先说原理</div>
        </StageItem>
        <StageItem start={s[1]} end={s[2]} label="第一步 · 三维扫描" id={22}>
          <P.HeadScanner sweep={sweep} width={392} />
        </StageItem>
        <StageItem start={s[2]} end={stepsAt} label="电脑模拟 · 从乱到齐" id={23}>
          <P.ComputerSim t={simT} width={500} />
        </StageItem>
        <StageItem start={stepsAt} end={s[3]} label="拆成几十个小步骤" id={24}>
          <P.AlignerSteps litCount={frame >= stepsAt ? lit : 0} width={680} />
        </StageItem>
        <StageItem start={s[3]} end={s[4]} label="每副都留了一点点差距" id={25}>
          <P.GapZoom width={430} />
        </StageItem>
        <StageItem start={s[4]} end={s[5]} label="持续、轻柔地推" id={26}>
          <P.ForceTooth pulse={pulse} width={470} />
        </StageItem>
        <StageItem start={s[5]} end={seg.dur + 10} label="积少成多 · 到达目标位置" id={27}>
          <div style={{ position: 'relative' }}>
            <P.TeethRow mode="aligned" shell width={660} />
            <div style={{ position: 'absolute', right: -16, top: -34 }}>
              <Badge start={s[5] + 14} ok size={52} />
            </div>
          </div>
        </StageItem>
      </Shell>
    );
  };

  // --- Seg 3 — Five steps, stepwise progress --------------------------------
  const STEP_DEFS = [
    { label: '检查拍片', desc: '看牙根和骨头条件' },
    { label: '口内扫描', desc: '不用咬难受的牙模泥' },
    { label: '确认方案', desc: '提前看到预计的最终效果' },
    { label: '佩戴复诊', desc: '定期复诊检查进度' },
    { label: '保持器', desc: '排齐之后，把成果稳住' },
  ];

  const Seg3: React.FC = () => {
    const seg = SEGMENTS[2];
    const frame = useCurrentFrame();
    const s = sentenceStartFrames(CAPTIONS[2], seg.dur);
    const stepAt = [s[1], s[2], s[3], s[4], s[5]];
    let fill = 0;
    for (let i = 1; i <= 4; i++) {
      if (frame > stepAt[i]) {
        fill = interpolate(frame, [stepAt[i], stepAt[i] + 14], [(i - 1) / 4, i / 4], clamp);
      }
    }
    const stagePic = (i: number) => {
      if (i === 0) return <P.XrayTooth width={300} />;
      if (i === 1) return <P.HeadScanner sweep={interpolate(frame, [stepAt[1], stepAt[1] + 90], [0, 1], clamp)} width={268} />;
      if (i === 2) return <P.ComputerSim t={interpolate(frame, [stepAt[2], stepAt[2] + 110], [0, 1], clamp)} width={368} />;
      if (i === 3) return <P.TeethRow mode="aligned" shell width={520} />;
      return (
        <div style={{ textAlign: 'center' }}>
          <P.TeethRow mode="aligned" shell width={520} />
          <div style={{ fontSize: 27, color: skin.accent, marginTop: 10, fontWeight: 700 }}>保持器 · 把成果稳住</div>
        </div>
      );
    };
    return (
      <Shell index={2}>
        <Kicker>矫正流程</Kicker>
        {frame < stepAt[0] && (
          <div style={{ position: 'absolute', top: 250, width: '100%', textAlign: 'center', fontSize: 68, fontWeight: 800 }}>
            流程一共五步
          </div>
        )}
        {STEP_DEFS.map((_, i) => {
          const start = stepAt[i];
          const end = i < 4 ? stepAt[i + 1] : seg.dur + 10;
          if (frame < start || frame >= end) return null;
          const p = popP(skin, frame, start);
          return (
            <div key={i} style={{
              position: 'absolute', top: 92, left: 0, width: '100%', display: 'flex', justifyContent: 'center',
              opacity: p, transform: `scale(${0.6 + 0.4 * p}) ${microT(skin, frame, 30 + i)}`,
              filter: skin.quantize ? 'drop-shadow(9px 13px 9px rgba(30,20,8,0.35))' : undefined,
            }}>
              {stagePic(i)}
            </div>
          );
        })}
        <div style={{
          position: 'absolute', top: 424, left: 110, width: 1060, height: 9, borderRadius: 4,
          background: skin.quantize ? 'rgba(248,243,228,0.35)' : 'rgba(43,37,28,0.18)',
        }}>
          <div style={{ width: `${fill * 100}%`, height: '100%', borderRadius: 4, background: skin.accent }} />
        </div>
        <div style={{ position: 'absolute', top: 380, left: 40, width: 1200, display: 'flex', justifyContent: 'space-between' }}>
          {STEP_DEFS.map((st, i) => {
            const active = frame >= stepAt[i];
            const bounceAt = stepAt[i] + (i === 0 ? 2 : 12);
            const bp = popP(skin, frame, bounceAt, 10);
            return (
              <div key={st.label} style={{ width: 216, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                <div style={{
                  width: 88, height: 88, borderRadius: '50%',
                  background: active ? skin.accent : skin.panelBg,
                  border: `3px solid ${active ? skin.accent : skin.panelBorder}`,
                  color: active ? skin.onAccent : skin.muted, fontSize: 40, fontWeight: 800,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transform: `scale(${active ? 0.55 + 0.45 * bp : 0.85})`,
                  boxShadow: skin.quantize ? '5px 7px 0 rgba(30,20,8,0.3)' : undefined,
                }}>
                  {i + 1}
                </div>
                <div style={{ marginTop: 46, fontSize: 31, fontWeight: 700, opacity: active ? 1 : 0.4, color: skin.quantize && !active ? skin.muted : skin.main }}>{st.label}</div>
                <div style={{ marginTop: 6, fontSize: 20, lineHeight: 1.4, color: skin.muted, opacity: active ? 1 : 0.35 }}>{st.desc}</div>
              </div>
            );
          })}
        </div>
      </Shell>
    );
  };

  // --- Seg 4 — Daily wear ----------------------------------------------------
  const Seg4: React.FC = () => {
    const seg = SEGMENTS[3];
    const frame = useCurrentFrame();
    const s = sentenceStartFrames(CAPTIONS[3], seg.dur);
    const s2dur = s[3] - s[2];
    const iconAt = [s[2] + 0.12 * s2dur, s[2] + 0.27 * s2dur, s[2] + 0.87 * s2dur];
    const iconBlock = (start: number, pic: React.ReactNode, label: string, id: number) => {
      const p = popP(skin, frame, start, 11);
      if (frame < start) return <div style={{ width: 300 }} />;
      return (
        <div style={{
          width: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: p,
          transform: `scale(${0.5 + 0.5 * p}) ${microT(skin, frame, id)}`,
          filter: skin.quantize ? 'drop-shadow(8px 12px 9px rgba(30,20,8,0.35))' : undefined,
        }}>
          {pic}
          <div style={{ marginTop: 14, fontSize: 30, fontWeight: 700 }}>{label}</div>
        </div>
      );
    };
    return (
      <Shell index={3}>
        <Kicker>佩戴日常</Kicker>
        <StageItem start={0} end={s[1]} id={41}>
          <div style={{ fontSize: 66, fontWeight: 800 }}>戴起来是什么感觉？</div>
        </StageItem>
        <StageItem start={s[1]} end={s[2]} label="每天佩戴时长" id={42}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 44 }}>
            <P.ClockPic width={240} />
            <div style={{ fontSize: 104, fontWeight: 800 }}>20–22<span style={{ fontSize: 42, fontWeight: 600 }}> 小时</span></div>
          </div>
        </StageItem>
        {frame >= s[2] && frame < s[3] && (
          <div style={{ position: 'absolute', top: 190, left: 0, width: '100%', display: 'flex', justifyContent: 'center', gap: 30 }}>
            {iconBlock(iconAt[0], <P.BowlPic width={185} />, '吃饭 · 摘下', 43)}
            {iconBlock(iconAt[1], <P.BrushPic width={185} />, '刷牙 · 再戴回', 44)}
            {iconBlock(iconAt[2], <P.MoonPic width={150} />, '睡觉 · 也要戴', 45)}
          </div>
        )}
        <StageItem start={s[3]} end={s[4]} label="刚换新一副的时候" id={46}>
          <P.AcheTooth width={360} />
        </StageItem>
        <StageItem start={s[4]} end={seg.dur + 10} label="帮牙套更好发力" id={47}>
          <P.AttachTooth width={430} />
        </StageItem>
      </Shell>
    );
  };

  // --- Seg 5 — Pros / cons -----------------------------------------------------
  const PROS = ['透明隐形，社交距离基本看不出来', '能自己摘，吃饭刷牙不受影响', '复诊间隔相对长，对上班族友好'];
  const CONS = ['靠自律：戴不够时间，效果直接打折', '吃完忘戴，是最常见的翻车原因', '复杂的骨性问题，不一定 hold 得住'];

  const Seg5: React.FC = () => {
    const seg = SEGMENTS[4];
    const frame = useCurrentFrame();
    const s = sentenceStartFrames(CAPTIONS[4], seg.dur);
    const noteO = interpolate(frame, [seg.dur - 120, seg.dur - 70], [0, 1], clamp);
    const item = (start: number, text: string, ok: boolean) => {
      const p = popP(skin, frame, start, 13);
      if (frame < start) return <div style={{ height: 96 }} />;
      return (
        <div style={{
          height: 96, display: 'flex', alignItems: 'center', gap: 16,
          background: skin.panelBg, border: `${skin.quantize ? 3 : 2.4}px solid ${ok ? skin.accent : skin.warm}`,
          borderRadius: skin.quantize ? 4 : 18, padding: '0 22px', opacity: p,
          transform: `scale(${0.7 + 0.3 * p}) ${microT(skin, frame, text.length)}`,
          boxShadow: skin.quantize ? '6px 8px 0 rgba(30,20,8,0.28)' : undefined,
          color: skin.main,
        }}>
          <div style={{ flex: 1, fontSize: 27, lineHeight: 1.45 }}>{text}</div>
          <Badge start={start + 6} ok={ok} size={42} />
        </div>
      );
    };
    const col = (title: string, items: string[], starts: number[], ok: boolean, color: string) => (
      <div style={{ width: 520 }}>
        <div style={{ fontSize: 38, fontWeight: 800, color, marginBottom: 22, letterSpacing: 4, opacity: frame >= starts[0] ? 1 : 0.3 }}>{title}</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {items.map((t, i) => item(starts[i], t, ok))}
        </div>
      </div>
    );
    return (
      <Shell index={4}>
        <Kicker>优点与短板</Kicker>
        <div style={{ position: 'absolute', top: 128, left: 90, width: 1100, display: 'flex', justifyContent: 'space-between' }}>
          {col('优 点', PROS, [s[0], s[1], s[2]], true, skin.accent)}
          {col('短 板', CONS, [s[3], s[4], s[5]], false, skin.warm)}
        </div>
        <div style={{
          position: 'absolute', bottom: 118, width: '100%', textAlign: 'center', fontSize: 30,
          color: skin.quantize ? skin.onAccent : skin.muted, opacity: noteO,
          fontWeight: skin.quantize ? 700 : 400,
        }}>
          它把一半的治疗权，交给了你自己
        </div>
      </Shell>
    );
  };

  // --- Seg 6 — Who suits / who waits (re-choreographed on sentence starts) ----
  const Seg6: React.FC = () => {
    const seg = SEGMENTS[5];
    const frame = useCurrentFrame();
    const s = sentenceStartFrames(CAPTIONS[5], seg.dur);
    const noteO = interpolate(frame, [s[3], s[3] + 40], [0, 1], clamp);
    const panel = (
      title: string, items: string[], ok: boolean, base: number, fromX: number, color: string,
    ) => {
      const p = popP(skin, frame, base, 16);
      if (frame < base) return <div style={{ width: 520 }} />;
      return (
        <div style={{
          width: 520, background: skin.panelBg, border: `${skin.quantize ? 3 : 2.6}px solid ${color}`,
          borderRadius: skin.quantize ? 4 : 20, padding: '30px 34px',
          opacity: Math.min(1, p), transform: `translateX(${(1 - Math.min(1, p)) * fromX}px) ${microT(skin, frame, base)}`,
          boxShadow: skin.quantize ? '8px 10px 0 rgba(30,20,8,0.3)' : undefined,
          color: skin.main,
        }}>
          <div style={{ fontSize: 36, fontWeight: 800, color, marginBottom: 20 }}>{title}</div>
          {items.map((t, i) => {
            const itemStart = base + 14 + i * 16;
            const ip = popP(skin, frame, itemStart, 14);
            if (frame < itemStart) return <div key={t} style={{ height: 53 }} />;
            return (
              <div key={t} style={{
                fontSize: 28, lineHeight: 1.9, display: 'flex', alignItems: 'center',
                justifyContent: 'space-between', opacity: Math.min(1, ip),
                transform: `translateY(${(1 - Math.min(1, ip)) * 12}px)`,
              }}>
                <span>· {t}</span>
                <Badge start={itemStart + 6} ok={ok} size={36} />
              </div>
            );
          })}
        </div>
      );
    };
    return (
      <Shell index={5}>
        <Kicker>谁适合 · 谁先等等</Kicker>
        {frame < s[1] && (
          <div style={{ position: 'absolute', top: 250, width: '100%', textAlign: 'center', fontSize: 66, fontWeight: 800 }}>
            所以谁适合？
          </div>
        )}
        <div style={{ position: 'absolute', top: 140, left: 90, width: 1100, display: 'flex', justifyContent: 'space-between' }}>
          {panel('比较适合', ['轻中度拥挤、有牙缝', '对美观要求高', '自律性不错的成年人'], true, s[1], -40, skin.accent)}
          {panel('先处理，再评估', ['牙周炎还没控制住', '问题比较严重', '先把基础问题处理好'], false, s[2], 40, skin.warm)}
        </div>
        <div style={{
          position: 'absolute', bottom: 118, width: '100%', textAlign: 'center', fontSize: 31,
          opacity: noteO, color: skin.quantize ? skin.onAccent : skin.main, fontWeight: skin.quantize ? 700 : 400,
        }}>
          适不适合，不是销售说了算，是<span style={{ color: skin.quantize ? '#ffd98a' : skin.accent, fontWeight: 800 }}>检查和片子</span>说了算
        </div>
      </Shell>
    );
  };

  // --- Seg 7 — Cost & duration --------------------------------------------------
  const Seg7: React.FC = () => {
    const seg = SEGMENTS[6];
    const frame = useCurrentFrame();
    const s = sentenceStartFrames(CAPTIONS[6], seg.dur);
    const s2dur = s[3] - s[2];
    const chipAt = [s[2], s[2] + 0.12 * s2dur, s[2] + 0.5 * s2dur];
    const stampAt = s[2] + 0.74 * s2dur;
    const qs = ['报价包不包含中途重启方案？', '包不包保持器？', '复诊怎么安排？'];
    const qAt = [s[3] + 0.3 * (seg.dur - s[3]), s[3] + 0.52 * (seg.dur - s[3]), s[3] + 0.74 * (seg.dur - s[3])];
    const chip = (start: number, text: string, id: number) => {
      const p = popP(skin, frame, start, 12);
      if (frame < start) return <div style={{ width: 250 }} />;
      return (
        <div style={{
          background: skin.panelBg, border: `${skin.quantize ? 3 : 2.4}px solid ${skin.panelBorder}`,
          borderRadius: 999, padding: '16px 30px', fontSize: 29, fontWeight: 600,
          opacity: p, transform: `scale(${0.5 + 0.5 * p}) ${microT(skin, frame, id)}`,
          boxShadow: skin.quantize ? '5px 7px 0 rgba(30,20,8,0.28)' : undefined, color: skin.main,
        }}>
          {text}
        </div>
      );
    };
    const stampP = popP(skin, frame, stampAt, 11);
    return (
      <Shell index={6}>
        <Kicker>周期与费用</Kicker>
        <StageItem start={0} end={s[1]} label="治疗周期 · 因人而异" id={71}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
            <P.CalendarPic width={250} />
            <div style={{ fontSize: 84, fontWeight: 800 }}>1 – 2.5<span style={{ fontSize: 44 }}> 年</span></div>
          </div>
        </StageItem>
        <StageItem start={s[1]} end={s[2]} label="越乱、越不配合，越久" id={72}>
          <P.TeethRow mode="crooked" width={620} />
        </StageItem>
        {frame >= s[2] && frame < s[3] && (
          <div style={{ position: 'absolute', top: 210, left: 0, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ fontSize: 30, color: skin.quantize ? skin.onAccent : skin.muted, letterSpacing: 3, marginBottom: 30, fontWeight: skin.quantize ? 700 : 400 }}>费用主要贵在</div>
            <div style={{ display: 'flex', gap: 18 }}>
              {chip(chipAt[0], '方案设计', 73)}
              {chip(chipAt[1], '几十副定制牙套', 74)}
              {chip(chipAt[2], '不同城市 · 难度差别大', 75)}
            </div>
            {frame >= stampAt && (
              <div style={{
                marginTop: 54, border: `4px solid ${skin.accent}`, color: skin.accent, borderRadius: 12,
                padding: '10px 34px', fontSize: 40, fontWeight: 800, letterSpacing: 6,
                transform: `rotate(-6deg) scale(${stampP})`, opacity: stampP,
                background: skin.quantize ? skin.accent : 'transparent',
                ...(skin.quantize ? { color: skin.onAccent } : {}),
              }}>
                我不在这儿报数
              </div>
            )}
          </div>
        )}
        {frame >= s[3] && (
          <div style={{ position: 'absolute', top: 150, left: 0, width: '100%', display: 'flex', justifyContent: 'center' }}>
            <div style={{
              width: 880, background: skin.panelBg, border: `${skin.quantize ? 3 : 2.4}px solid ${skin.warm}`,
              borderRadius: skin.quantize ? 4 : 18, padding: '26px 34px', opacity: popP(skin, frame, s[3]),
              boxShadow: skin.quantize ? '8px 10px 0 rgba(30,20,8,0.3)' : undefined, color: skin.main,
            }}>
              <div style={{ fontSize: 30, fontWeight: 700, color: skin.warm, marginBottom: 14 }}>比价格更该问的三件事</div>
              {qs.map((q, i) => {
                const p = popP(skin, frame, qAt[i], 12);
                if (frame < qAt[i]) return <div key={q} style={{ height: 44 }} />;
                return (
                  <div key={q} style={{ fontSize: 27, lineHeight: 1.65, opacity: p, transform: `translateX(${(1 - p) * 26}px)` }}>
                    {i + 1}. {q}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Shell>
    );
  };

  // --- Seg 8 — Closing ------------------------------------------------------------
  const Seg8: React.FC = () => {
    const seg = SEGMENTS[7];
    const frame = useCurrentFrame();
    const s = sentenceStartFrames(CAPTIONS[7], seg.dur);
    const drift = interpolate(frame, [s[1], s[1] + 110], [0, 1], clamp);
    const back = interpolate(frame, [s[2], s[2] + 22], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
    const align = 1 - 0.75 * drift * (1 - back);
    const retainerP = popP(skin, frame, s[2], 11);
    const cardO = interpolate(frame, [s[3], s[3] + 26], [0, 1], clamp);
    return (
      <Shell index={7}>
        <div style={{ position: 'absolute', top: 120, left: 0, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 1 - cardO }}>
          <div style={{ position: 'relative', transform: microT(skin, frame, 81), filter: skin.quantize ? 'drop-shadow(9px 13px 9px rgba(30,20,8,0.35))' : undefined }}>
            <P.TeethRow align={align} shell={frame >= s[2]} width={680} />
            {frame >= s[2] && (
              <div style={{ position: 'absolute', right: -14, top: -36 }}>
                <Badge start={s[2] + 10} ok size={52} />
              </div>
            )}
          </div>
          {frame < s[1] && (
            <div style={{ marginTop: 44, fontSize: 52, fontWeight: 800 }}>矫正结束 ≠ 结束</div>
          )}
          {frame >= s[1] && frame < s[2] && (
            <div style={{ marginTop: 44, fontSize: 44, fontWeight: 700, color: skin.warm, opacity: drift }}>
              不戴保持器，会慢慢移回去
            </div>
          )}
          {frame >= s[2] && (
            <div style={{ marginTop: 44, fontSize: 44, fontWeight: 700, opacity: retainerP }}>
              <span style={{ color: skin.accent }}>保持器</span> · 把成果稳住
            </div>
          )}
        </div>
        <AbsoluteFill style={{
          opacity: cardO, display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', padding: '0 110px',
        }}>
          <div style={{ fontSize: 56, fontWeight: 800, letterSpacing: 2 }}>矫正结束 ≠ 结束</div>
          <div style={{ fontSize: 31, marginTop: 26, color: skin.quantize ? skin.onAccent : skin.muted }}>先去做一次正畸检查，再决定</div>
          <div style={{ fontSize: 29, marginTop: 54, color: skin.quantize ? '#ffd98a' : skin.accent, letterSpacing: 2, fontWeight: 700 }}>
            钢牙 vs 隐形，详细对比想听吗？评论区告诉我
          </div>
          <div style={{
            position: 'absolute', bottom: 96, width: '100%', textAlign: 'center', fontSize: 20,
            lineHeight: 1.7, color: skin.quantize ? 'rgba(248,243,228,0.6)' : 'rgba(43,37,28,0.5)', padding: '0 90px',
          }}>
            本视频为一般科普信息，不构成医疗建议；具体是否适合及治疗方案，请咨询正畸专科医生。
          </div>
        </AbsoluteFill>
      </Shell>
    );
  };

  return { Seg1, Seg2, Seg3, Seg4, Seg5, Seg6, Seg7, Seg8 };
}

const ink = makeSegs(INK_SKIN, 'ink');
const paper = makeSegs(PAPER_SKIN, 'paper');

export const V4A_SEGS = [ink.Seg1, ink.Seg2, ink.Seg3, ink.Seg4, ink.Seg5, ink.Seg6, ink.Seg7, ink.Seg8];
export const V4B_SEGS = [paper.Seg1, paper.Seg2, paper.Seg3, paper.Seg4, paper.Seg5, paper.Seg6, paper.Seg7, paper.Seg8];

function makeFull(segs: React.FC[]) {
  const Full: React.FC = () => (
    <AbsoluteFill>
      {segs.map((Comp, i) => (
        <Sequence key={SEGMENTS[i].id} from={SEGMENTS[i].start} durationInFrames={SEGMENTS[i].dur} premountFor={30}>
          <Comp />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
  return Full;
}

export const FullVideoV4Ink = makeFull(V4A_SEGS);
export const FullVideoV4Paper = makeFull(V4B_SEGS);
