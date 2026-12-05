import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  interpolate,
  spring,
  Easing,
} from 'remotion';
import { SEGMENTS } from './data';
import { CAPTIONS, Subtitles, sentenceStartFrames } from './captions';
import { BG_STYLE } from './segments';
import { Seg6 as Seg6V2 } from './segments';
import {
  TeethRow, AlignerSteps, HeadScanner, ComputerSim, GapZoom, ForceTooth,
  ClockPic, BowlPic, BrushPic, MoonPic, AcheTooth, AttachTooth,
  CalendarPic, XrayTooth, IVORY, ACCENT, WARM,
} from './pictograms';

// ---------------------------------------------------------------------------
// v3: 2D motion graphics. ONE timing source — sentenceStartFrames() (the
// same char-proportional timestamps the subtitles use). Every pictogram
// pops exactly when its narration sentence starts. No evenly-spaced timing.
// ---------------------------------------------------------------------------

const MUTED = 'rgba(243,236,221,0.62)';
const clamp = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

function Shell({ index, children }: { index: number; children: React.ReactNode }) {
  const seg = SEGMENTS[index];
  return (
    <AbsoluteFill style={BG_STYLE}>
      <Audio src={staticFile(`audio/${seg.audio}`)} />
      {children}
      <Subtitles segIndex={index} dur={seg.dur} />
    </AbsoluteFill>
  );
}

// Spring pop with overshoot. Returns 0..~1.15..1 progress.
function popP(frame: number, start: number, damping = 12) {
  return spring({ frame: frame - Math.round(start), fps: 30, config: { damping } });
}

const Kicker: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 15], [0, 1], clamp);
  return (
    <div style={{ position: 'absolute', top: 44, width: '100%', textAlign: 'center', fontSize: 25, letterSpacing: 10, color: ACCENT, opacity: o }}>
      {children}
    </div>
  );
};

// A stage item: pops in at `start`, fades out at `end` (when the next
// sentence's item takes the stage).
const StageItem: React.FC<{
  start: number; end: number; label?: string; children: React.ReactNode;
}> = ({ start, end, label, children }) => {
  const frame = useCurrentFrame();
  const p = popP(frame, start);
  const out = interpolate(frame, [end - 8, end], [1, 0], clamp);
  if (frame < start - 1 || frame >= end) return null;
  return (
    <div style={{
      position: 'absolute', top: 128, left: 0, width: '100%', height: 452,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      opacity: Math.min(p, out),
      transform: `scale(${0.55 + 0.45 * p})`,
    }}>
      {children}
      {label && (
        <div style={{ marginTop: 18, fontSize: 34, fontWeight: 700, letterSpacing: 3 }}>{label}</div>
      )}
    </div>
  );
};

const Badge: React.FC<{ start: number; ok: boolean; size?: number }> = ({ start, ok, size = 44 }) => {
  const frame = useCurrentFrame();
  const p = popP(frame, start, 11);
  if (frame < start) return null;
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', flexShrink: 0,
      background: ok ? '#3ecf6e' : '#ef5350', color: '#0d141b',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.58, fontWeight: 900, transform: `scale(${p})`,
    }}>
      {ok ? '✓' : '✗'}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Seg 1 — Opening three-pop combo
// ---------------------------------------------------------------------------

export const V3Seg1: React.FC = () => {
  const seg = SEGMENTS[0];
  const frame = useCurrentFrame();
  const s = sentenceStartFrames(CAPTIONS[0], seg.dur); // [0, ~84, ~191]
  const pop2At = s[0] + (5 / 16) * (s[1] - s[0]);      // 「又不想戴钢牙套？」 inside sentence 1
  const questionAt = s[1] + (9 / 17) * (s[2] - s[1]);  // 「凭什么能把牙齿排齐？」
  const block = (start: number, pic: React.ReactNode, label: string, labelColor = IVORY) => {
    const p = popP(frame, start, 11);
    if (frame < start) return <div style={{ width: 384 }} />;
    return (
      <div style={{ width: 384, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: p, transform: `scale(${0.45 + 0.55 * p})` }}>
        {pic}
        <div style={{ marginTop: 16, fontSize: 37, fontWeight: 800, color: labelColor, textAlign: 'center' }}>{label}</div>
      </div>
    );
  };
  const titleP = popP(frame, s[2], 13);
  const qP = popP(frame, questionAt, 12);
  return (
    <Shell index={0}>
      <div style={{ position: 'absolute', top: 62, width: '100%', textAlign: 'center', opacity: titleP, transform: `scale(${0.6 + 0.4 * titleP})` }}>
        <span style={{ fontSize: 62, fontWeight: 800, letterSpacing: 3 }}>隐形矫正</span>
        <span style={{ fontSize: 34, color: ACCENT, letterSpacing: 6, marginLeft: 20 }}>3 分钟讲透</span>
      </div>
      <div style={{ position: 'absolute', top: 218, left: 0, width: '100%', display: 'flex', justifyContent: 'center', gap: 18 }}>
        {block(3, <TeethRow mode="crooked" width={370} />, '牙齿不齐')}
        {block(pop2At, <TeethRow mode="braces" width={370} />, '又不想戴钢牙套？', WARM)}
        {block(s[1], <TeethRow mode="aligned" shell width={370} />, '这副透明的小东西', ACCENT)}
      </div>
      <div style={{ position: 'absolute', top: 512, width: '100%', textAlign: 'center', opacity: qP, transform: `scale(${0.6 + 0.4 * qP})` }}>
        <span style={{ fontSize: 40, fontWeight: 700 }}>凭什么能把牙齿排齐？</span>
      </div>
    </Shell>
  );
};

// ---------------------------------------------------------------------------
// Seg 2 — Principle: one pictogram per sentence, on the sentence's start
// ---------------------------------------------------------------------------

export const V3Seg2: React.FC = () => {
  const seg = SEGMENTS[1];
  const frame = useCurrentFrame();
  const s = sentenceStartFrames(CAPTIONS[1], seg.dur);
  const stepsAt = s[2] + (22 / 41) * (s[3] - s[2]); // 「再拆成几十个小步骤」 inside sentence 3
  const sweep = interpolate(frame, [s[1], s[1] + (s[2] - s[1]) * 0.85], [0, 1], clamp);
  const simT = interpolate(frame, [s[2], stepsAt], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const lit = Math.max(0, Math.min(4, 1 + Math.floor((frame - stepsAt) / 16)));
  const pulse = 0.5 + 0.5 * Math.sin((frame - s[4]) / 9);
  return (
    <Shell index={1}>
      <Kicker>隐形矫正 · 原理</Kicker>
      <StageItem start={0} end={s[1]}>
        <div style={{ fontSize: 74, fontWeight: 800, letterSpacing: 6 }}>先说原理</div>
      </StageItem>
      <StageItem start={s[1]} end={s[2]} label="第一步 · 三维扫描">
        <HeadScanner sweep={sweep} width={392} />
      </StageItem>
      <StageItem start={s[2]} end={stepsAt} label="电脑模拟 · 从乱到齐">
        <ComputerSim t={simT} width={500} />
      </StageItem>
      <StageItem start={stepsAt} end={s[3]} label="拆成几十个小步骤">
        <AlignerSteps litCount={frame >= stepsAt ? lit : 0} width={680} />
      </StageItem>
      <StageItem start={s[3]} end={s[4]} label="每副都留了一点点差距">
        <GapZoom width={430} />
      </StageItem>
      <StageItem start={s[4]} end={s[5]} label="持续、轻柔地推">
        <ForceTooth pulse={pulse} width={470} />
      </StageItem>
      <StageItem start={s[5]} end={seg.dur + 10} label="积少成多 · 到达目标位置">
        <div style={{ position: 'relative' }}>
          <TeethRow mode="aligned" shell width={660} />
          <div style={{ position: 'absolute', right: -16, top: -34 }}>
            <Badge start={s[5] + 14} ok size={52} />
          </div>
        </div>
      </StageItem>
    </Shell>
  );
};

// ---------------------------------------------------------------------------
// Seg 3 — Five steps: STEPWISE progress bar keyed to the step sentences
// ---------------------------------------------------------------------------

const STEP_DEFS = [
  { label: '检查拍片', desc: '看牙根和骨头条件' },
  { label: '口内扫描', desc: '不用咬难受的牙模泥' },
  { label: '确认方案', desc: '提前看到预计的最终效果' },
  { label: '佩戴复诊', desc: '定期复诊检查进度' },
  { label: '保持器', desc: '排齐之后，把成果稳住' },
];

export const V3Seg3: React.FC = () => {
  const seg = SEGMENTS[2];
  const frame = useCurrentFrame();
  const s = sentenceStartFrames(CAPTIONS[2], seg.dur);
  const stepAt = [s[1], s[2], s[3], s[4], s[5]];
  // Stepwise fill: flows only in the 14 frames after a step sentence starts.
  let fill = 0;
  for (let i = 1; i <= 4; i++) {
    if (frame > stepAt[i]) {
      fill = interpolate(frame, [stepAt[i], stepAt[i] + 14], [(i - 1) / 4, i / 4], clamp);
    }
  }
  const stagePic = (i: number) => {
    if (i === 0) return <XrayTooth width={300} />;
    if (i === 1) return <HeadScanner sweep={interpolate(frame, [stepAt[1], stepAt[1] + 90], [0, 1], clamp)} width={268} />;
    if (i === 2) return <ComputerSim t={interpolate(frame, [stepAt[2], stepAt[2] + 110], [0, 1], clamp)} width={368} />;
    if (i === 3) return <TeethRow mode="aligned" shell width={520} />;
    return (
      <div style={{ textAlign: 'center' }}>
        <TeethRow mode="aligned" shell width={520} />
        <div style={{ fontSize: 27, color: ACCENT, marginTop: 10 }}>保持器 · 把成果稳住</div>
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
        const p = popP(frame, start);
        return (
          <div key={i} style={{ position: 'absolute', top: 92, left: 0, width: '100%', display: 'flex', justifyContent: 'center', opacity: p, transform: `scale(${0.6 + 0.4 * p})` }}>
            {stagePic(i)}
          </div>
        );
      })}
      {/* timeline */}
      <div style={{ position: 'absolute', top: 424, left: 110, width: 1060, height: 7, borderRadius: 4, background: 'rgba(255,255,255,0.13)' }}>
        <div style={{ width: `${fill * 100}%`, height: '100%', borderRadius: 4, background: ACCENT }} />
      </div>
      <div style={{ position: 'absolute', top: 380, left: 40, width: 1200, display: 'flex', justifyContent: 'space-between' }}>
        {STEP_DEFS.map((st, i) => {
          const active = frame >= stepAt[i];
          const bounceAt = stepAt[i] + (i === 0 ? 2 : 12); // when the bar arrives
          const bp = popP(frame, bounceAt, 10);
          return (
            <div key={st.label} style={{ width: 216, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <div style={{
                width: 88, height: 88, borderRadius: '50%',
                background: active ? ACCENT : '#232d38',
                border: `2px solid ${active ? ACCENT : 'rgba(255,255,255,0.2)'}`,
                color: active ? '#0d141b' : MUTED, fontSize: 40, fontWeight: 800,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transform: `scale(${active ? 0.55 + 0.45 * bp : 0.85})`,
              }}>
                {i + 1}
              </div>
              <div style={{ marginTop: 46, fontSize: 31, fontWeight: 700, opacity: active ? 1 : 0.35 }}>{st.label}</div>
              <div style={{ marginTop: 6, fontSize: 20, lineHeight: 1.4, color: MUTED, opacity: active ? 1 : 0.25 }}>{st.desc}</div>
            </div>
          );
        })}
      </div>
    </Shell>
  );
};

// ---------------------------------------------------------------------------
// Seg 4 — Daily wear
// ---------------------------------------------------------------------------

export const V3Seg4: React.FC = () => {
  const seg = SEGMENTS[3];
  const frame = useCurrentFrame();
  const s = sentenceStartFrames(CAPTIONS[3], seg.dur);
  const s2dur = s[3] - s[2];
  const iconAt = [s[2] + 0.12 * s2dur, s[2] + 0.27 * s2dur, s[2] + 0.87 * s2dur]; // 吃饭 / 刷牙 / 睡觉
  const iconBlock = (start: number, pic: React.ReactNode, label: string) => {
    const p = popP(frame, start, 11);
    if (frame < start) return <div style={{ width: 300 }} />;
    return (
      <div style={{ width: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: p, transform: `scale(${0.5 + 0.5 * p})` }}>
        {pic}
        <div style={{ marginTop: 14, fontSize: 30, fontWeight: 700 }}>{label}</div>
      </div>
    );
  };
  return (
    <Shell index={3}>
      <Kicker>佩戴日常</Kicker>
      <StageItem start={0} end={s[1]}>
        <div style={{ fontSize: 66, fontWeight: 800 }}>戴起来是什么感觉？</div>
      </StageItem>
      <StageItem start={s[1]} end={s[2]} label="每天佩戴时长">
        <div style={{ display: 'flex', alignItems: 'center', gap: 44 }}>
          <ClockPic width={240} />
          <div style={{ fontSize: 104, fontWeight: 800 }}>20–22<span style={{ fontSize: 42, fontWeight: 600 }}> 小时</span></div>
        </div>
      </StageItem>
      {frame >= s[2] && frame < s[3] && (
        <div style={{ position: 'absolute', top: 190, left: 0, width: '100%', display: 'flex', justifyContent: 'center', gap: 30 }}>
          {iconBlock(iconAt[0], <BowlPic width={185} />, '吃饭 · 摘下')}
          {iconBlock(iconAt[1], <BrushPic width={185} />, '刷牙 · 再戴回')}
          {iconBlock(iconAt[2], <MoonPic width={150} />, '睡觉 · 也要戴')}
        </div>
      )}
      <StageItem start={s[3]} end={s[4]} label="刚换新一副的时候">
        <AcheTooth width={360} />
      </StageItem>
      <StageItem start={s[4]} end={seg.dur + 10} label="帮牙套更好发力">
        <AttachTooth width={430} />
      </StageItem>
    </Shell>
  );
};

// ---------------------------------------------------------------------------
// Seg 5 — Pros / cons: items pop on their sentence starts, ✓ / ✗ badges
// ---------------------------------------------------------------------------

const PROS = ['透明隐形，社交距离基本看不出来', '能自己摘，吃饭刷牙不受影响', '复诊间隔相对长，对上班族友好'];
const CONS = ['靠自律：戴不够时间，效果直接打折', '吃完忘戴，是最常见的翻车原因', '复杂的骨性问题，不一定 hold 得住'];

export const V3Seg5: React.FC = () => {
  const seg = SEGMENTS[4];
  const frame = useCurrentFrame();
  const s = sentenceStartFrames(CAPTIONS[4], seg.dur);
  const noteO = interpolate(frame, [seg.dur - 120, seg.dur - 70], [0, 1], clamp);
  const item = (start: number, text: string, ok: boolean) => {
    const p = popP(frame, start, 13);
    if (frame < start) return <div style={{ height: 96 }} />;
    return (
      <div style={{
        height: 96, display: 'flex', alignItems: 'center', gap: 16,
        background: 'rgba(255,255,255,0.055)', border: `1px solid ${ok ? 'rgba(143,208,255,0.35)' : 'rgba(255,178,127,0.35)'}`,
        borderRadius: 18, padding: '0 22px', opacity: p, transform: `scale(${0.7 + 0.3 * p})`,
      }}>
        <div style={{ flex: 1, fontSize: 27, lineHeight: 1.45 }}>{text}</div>
        <Badge start={start + 6} ok={ok} size={42} />
      </div>
    );
  };
  const col = (title: string, items: string[], starts: number[], ok: boolean, color: string) => (
    <div style={{ width: 520 }}>
      <div style={{ fontSize: 38, fontWeight: 800, color, marginBottom: 22, letterSpacing: 4, opacity: frame >= starts[0] ? 1 : 0.25 }}>{title}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {items.map((t, i) => item(starts[i], t, ok))}
      </div>
    </div>
  );
  return (
    <Shell index={4}>
      <Kicker>优点与短板</Kicker>
      <div style={{ position: 'absolute', top: 128, left: 90, width: 1100, display: 'flex', justifyContent: 'space-between' }}>
        {col('优 点', PROS, [s[0], s[1], s[2]], true, ACCENT)}
        {col('短 板', CONS, [s[3], s[4], s[5]], false, WARM)}
      </div>
      <div style={{ position: 'absolute', bottom: 118, width: '100%', textAlign: 'center', fontSize: 30, color: MUTED, opacity: noteO }}>
        它把一半的治疗权，交给了你自己
      </div>
    </Shell>
  );
};

// ---------------------------------------------------------------------------
// Seg 6 — unchanged from v2 (Casey approved the ✓/✗ panels)
// ---------------------------------------------------------------------------

export const V3Seg6: React.FC = () => <Seg6V2 />;

// ---------------------------------------------------------------------------
// Seg 7 — Cost & duration
// ---------------------------------------------------------------------------

export const V3Seg7: React.FC = () => {
  const seg = SEGMENTS[6];
  const frame = useCurrentFrame();
  const s = sentenceStartFrames(CAPTIONS[6], seg.dur);
  const s2dur = s[3] - s[2];
  const chipAt = [s[2], s[2] + 0.12 * s2dur, s[2] + 0.5 * s2dur];
  const stampAt = s[2] + 0.74 * s2dur;
  const qs = ['报价包不包含中途重启方案？', '包不包保持器？', '复诊怎么安排？'];
  const qAt = [s[3] + 0.3 * (seg.dur - s[3]), s[3] + 0.52 * (seg.dur - s[3]), s[3] + 0.74 * (seg.dur - s[3])];
  const chip = (start: number, text: string) => {
    const p = popP(frame, start, 12);
    if (frame < start) return <div style={{ width: 250 }} />;
    return (
      <div style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 999, padding: '16px 30px', fontSize: 29, fontWeight: 600, opacity: p, transform: `scale(${0.5 + 0.5 * p})` }}>
        {text}
      </div>
    );
  };
  const stampP = popP(frame, stampAt, 11);
  return (
    <Shell index={6}>
      <Kicker>周期与费用</Kicker>
      <StageItem start={0} end={s[1]} label="治疗周期 · 因人而异">
        <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
          <CalendarPic width={250} />
          <div style={{ fontSize: 84, fontWeight: 800 }}>1 – 2.5<span style={{ fontSize: 44 }}> 年</span></div>
        </div>
      </StageItem>
      <StageItem start={s[1]} end={s[2]} label="越乱、越不配合，越久">
        <TeethRow mode="crooked" width={620} />
      </StageItem>
      {frame >= s[2] && frame < s[3] && (
        <div style={{ position: 'absolute', top: 210, left: 0, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ fontSize: 30, color: MUTED, letterSpacing: 3, marginBottom: 30 }}>费用主要贵在</div>
          <div style={{ display: 'flex', gap: 18 }}>
            {chip(chipAt[0], '方案设计')}
            {chip(chipAt[1], '几十副定制牙套')}
            {chip(chipAt[2], '不同城市 · 难度差别大')}
          </div>
          {frame >= stampAt && (
            <div style={{ marginTop: 54, border: `4px solid ${WARM}`, color: WARM, borderRadius: 12, padding: '10px 34px', fontSize: 40, fontWeight: 800, letterSpacing: 6, transform: `rotate(-6deg) scale(${stampP})`, opacity: stampP }}>
              我不在这儿报数
            </div>
          )}
        </div>
      )}
      {frame >= s[3] && (
        <div style={{ position: 'absolute', top: 150, left: 0, width: '100%', display: 'flex', justifyContent: 'center' }}>
          <div style={{ width: 880, background: 'rgba(255,255,255,0.055)', border: `1px solid rgba(255,178,127,0.4)`, borderRadius: 18, padding: '26px 34px', opacity: popP(frame, s[3]) }}>
            <div style={{ fontSize: 30, fontWeight: 700, color: WARM, marginBottom: 14 }}>比价格更该问的三件事</div>
            {qs.map((q, i) => {
              const p = popP(frame, qAt[i], 12);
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

// ---------------------------------------------------------------------------
// Seg 8 — Closing: drift-back warning, retainer rescue, end card
// ---------------------------------------------------------------------------

export const V3Seg8: React.FC = () => {
  const seg = SEGMENTS[7];
  const frame = useCurrentFrame();
  const s = sentenceStartFrames(CAPTIONS[7], seg.dur);
  // Teeth drift crooked during sentence 2, retainer snaps them back in S3.
  const drift = interpolate(frame, [s[1], s[1] + 110], [0, 1], clamp);
  const back = interpolate(frame, [s[2], s[2] + 22], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const align = 1 - 0.75 * drift * (1 - back);
  const retainerP = popP(frame, s[2], 11);
  const cardO = interpolate(frame, [s[3], s[3] + 26], [0, 1], clamp);
  return (
    <Shell index={7}>
      <div style={{ position: 'absolute', top: 120, left: 0, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 1 - cardO }}>
        <div style={{ position: 'relative' }}>
          <TeethRow align={align} shell={frame >= s[2]} width={680} />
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
          <div style={{ marginTop: 44, fontSize: 44, fontWeight: 700, color: WARM, opacity: drift }}>
            不戴保持器，会慢慢移回去
          </div>
        )}
        {frame >= s[2] && (
          <div style={{ marginTop: 44, fontSize: 44, fontWeight: 700, opacity: retainerP }}>
            <span style={{ color: ACCENT }}>保持器</span> · 把成果稳住
          </div>
        )}
      </div>
      <AbsoluteFill style={{ ...BG_STYLE, opacity: cardO, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 110px' }}>
        <div style={{ fontSize: 56, fontWeight: 800, letterSpacing: 2 }}>矫正结束 ≠ 结束</div>
        <div style={{ fontSize: 31, marginTop: 26, color: MUTED }}>先去做一次正畸检查，再决定</div>
        <div style={{ fontSize: 29, marginTop: 54, color: ACCENT, letterSpacing: 2 }}>
          钢牙 vs 隐形，详细对比想听吗？评论区告诉我
        </div>
        <div style={{ position: 'absolute', bottom: 96, width: '100%', textAlign: 'center', fontSize: 20, lineHeight: 1.7, color: 'rgba(243,236,221,0.45)', padding: '0 90px' }}>
          本视频为一般科普信息，不构成医疗建议；具体是否适合及治疗方案，请咨询正畸专科医生。
        </div>
      </AbsoluteFill>
    </Shell>
  );
};

// ---------------------------------------------------------------------------

export const V3_SEGS = [V3Seg1, V3Seg2, V3Seg3, V3Seg4, V3Seg5, V3Seg6, V3Seg7, V3Seg8];

export const FullVideoV3: React.FC = () => {
  return (
    <AbsoluteFill style={BG_STYLE}>
      {V3_SEGS.map((Comp, i) => (
        <Sequence key={SEGMENTS[i].id} from={SEGMENTS[i].start} durationInFrames={SEGMENTS[i].dur} premountFor={30}>
          <Comp />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
