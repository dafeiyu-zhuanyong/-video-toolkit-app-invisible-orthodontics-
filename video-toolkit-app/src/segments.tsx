import React from 'react';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  interpolate,
  spring,
  Easing,
} from 'remotion';
import { SEGMENTS } from './data';
import { Subtitles } from './captions';
import { ArchCanvas } from './ArchView';

// ---------------------------------------------------------------------------
// Shared style: dark studio gradient + ivory/sky palette, matching the sample.
// ---------------------------------------------------------------------------

export const BG_STYLE: React.CSSProperties = {
  background:
    'radial-gradient(1250px 720px at 50% 40%, #26313f 0%, #141a21 58%, #0a0e13 100%)',
  fontFamily: '"Noto Sans CJK SC", "Noto Sans SC", sans-serif',
  color: '#f3ecdd',
};

const ACCENT = '#8fd0ff';
const WARM = '#ffb27f';
const MUTED = 'rgba(243,236,221,0.62)';

const clamp = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

function SegShell({
  index,
  children,
  withAudio = true,
}: {
  index: number;
  children: React.ReactNode;
  withAudio?: boolean;
}) {
  const seg = SEGMENTS[index];
  return (
    <AbsoluteFill style={BG_STYLE}>
      {withAudio && <Audio src={staticFile(`audio/${seg.audio}`)} />}
      {children}
      <Subtitles segIndex={index} dur={seg.dur} />
    </AbsoluteFill>
  );
}

const Kicker: React.FC<{ children: React.ReactNode; color?: string }> = ({
  children,
  color = ACCENT,
}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 15], [0, 1], clamp);
  return (
    <div
      style={{
        position: 'absolute',
        top: 46,
        width: '100%',
        textAlign: 'center',
        fontSize: 25,
        letterSpacing: 10,
        color,
        opacity: o,
      }}
    >
      {children}
    </div>
  );
};

const BigTitle: React.FC<{ children: React.ReactNode; top?: number }> = ({
  children,
  top = 92,
}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [4, 22], [0, 1], clamp);
  const y = interpolate(frame, [4, 22], [18, 0], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  return (
    <div
      style={{
        position: 'absolute',
        top,
        width: '100%',
        textAlign: 'center',
        fontSize: 52,
        fontWeight: 700,
        letterSpacing: 2,
        opacity: o,
        transform: `translateY(${y}px)`,
      }}
    >
      {children}
    </div>
  );
};

const Card: React.FC<{
  start: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
  accent?: string;
}> = ({ start, style, children, accent }) => {
  const frame = useCurrentFrame();
  const p = spring({
    frame: frame - start,
    fps: 30,
    config: { damping: 200 },
  });
  return (
    <div
      style={{
        background: 'rgba(255,255,255,0.055)',
        border: `1px solid ${accent ?? 'rgba(255,255,255,0.13)'}`,
        borderRadius: 18,
        padding: '20px 26px',
        opacity: p,
        transform: `translateY(${(1 - p) * 26}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Seg 1 — Hook: crooked arch + popping title
// ---------------------------------------------------------------------------

export const Seg1: React.FC = () => {
  const seg = SEGMENTS[0];
  const frame = useCurrentFrame();
  const titleP = spring({ frame: frame - 12, fps: 30, config: { damping: 13 } });
  const subO = interpolate(frame, [45, 70], [0, 1], clamp);
  return (
    <SegShell index={0}>
      <ArchCanvas
        dur={seg.dur}
        kFor={() => 1.3}
        camFrom={[0, 1.4, 12.2]}
        camTo={[0, 0.9, 10.6]}
      />
      <div
        style={{
          position: 'absolute',
          top: 64,
          width: '100%',
          textAlign: 'center',
          transform: `scale(${0.7 + 0.3 * titleP})`,
          opacity: titleP,
        }}
      >
        <div style={{ fontSize: 66, fontWeight: 800, letterSpacing: 2 }}>
          不戴钢牙，也能排齐牙齿？
        </div>
        <div
          style={{
            marginTop: 20,
            fontSize: 32,
            color: ACCENT,
            letterSpacing: 8,
            opacity: subO,
          }}
        >
          隐形矫正 · 3 分钟讲透
        </div>
      </div>
    </SegShell>
  );
};

// ---------------------------------------------------------------------------
// Seg 2 — Principle: staged aligner progression + step counter
// ---------------------------------------------------------------------------

const STAGES = 6;
const ALIGNERS = 24;

function seg2Progress(frame: number, dur: number, idx: number): number {
  const stageLen = dur / STAGES;
  const stage = Math.min(STAGES - 1, Math.floor(frame / stageLen));
  const within = (frame - stage * stageLen) / stageLen;
  const local = interpolate(within, [idx * 0.02, 0.55 + idx * 0.02], [0, 1], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  return Math.min(1, (stage + local) / STAGES);
}

const PHASES: Array<[number, string]> = [
  [0.16, '第一步 · 三维扫描，生成数字牙模'],
  [0.4, '第二步 · 电脑模拟从乱到齐的全过程'],
  [0.66, '第三步 · 拆成几十个小步骤'],
  [1.01, '每副牙套，把牙齿推一小步'],
];

export const Seg2: React.FC = () => {
  const seg = SEGMENTS[1];
  const frame = useCurrentFrame();
  const frac = frame / seg.dur;
  const phase = PHASES.find(([until]) => frac < until)?.[1] ?? PHASES[3][1];
  const p0 = seg2Progress(frame, seg.dur, 0);
  const alignerNo = Math.max(1, Math.round(p0 * ALIGNERS));
  return (
    <SegShell index={1}>
      <ArchCanvas
        dur={seg.dur}
        kFor={(f, idx) => (1 - seg2Progress(f, seg.dur, idx)) * 1.3}
        camFrom={[-0.7, 1.5, 11.8]}
        camTo={[0, 0.6, 8.8]}
      />
      <Kicker>隐形矫正 · 原理</Kicker>
      <div
        style={{
          position: 'absolute',
          top: 96,
          width: '100%',
          textAlign: 'center',
          fontSize: 34,
          fontWeight: 600,
        }}
      >
        {phase}
      </div>
      <div
        style={{
          position: 'absolute',
          top: 52,
          right: 56,
          textAlign: 'right',
          color: ACCENT,
        }}
      >
        <div style={{ fontSize: 21, letterSpacing: 3, color: MUTED }}>
          正在佩戴
        </div>
        <div style={{ fontSize: 44, fontWeight: 800 }}>
          第 {alignerNo} 副
          <span style={{ fontSize: 24, color: MUTED, fontWeight: 400 }}>
            {' '}
            / 共 {ALIGNERS} 副
          </span>
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 108,
          left: 0,
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            width: 760,
            height: 8,
            borderRadius: 4,
            background: 'rgba(255,255,255,0.14)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${p0 * 100}%`,
              height: '100%',
              background: ACCENT,
              borderRadius: 4,
            }}
          />
        </div>
      </div>
    </SegShell>
  );
};

// ---------------------------------------------------------------------------
// Seg 3 — Process: five-step timeline lighting up
// ---------------------------------------------------------------------------

const STEPS = [
  { label: '检查拍片', desc: '看牙根和骨头条件' },
  { label: '口内扫描', desc: '不用咬难受的牙模泥' },
  { label: '确认方案', desc: '提前看到预计的最终效果' },
  { label: '佩戴复诊', desc: '定期复诊检查进度' },
  { label: '保持器', desc: '排齐之后，把成果稳住' },
];

export const Seg3: React.FC = () => {
  const seg = SEGMENTS[2];
  const frame = useCurrentFrame();
  const stepAt = (i: number) => 25 + i * ((seg.dur - 90) / STEPS.length);
  const lineP = interpolate(
    frame,
    [stepAt(0), stepAt(STEPS.length - 1) + 40],
    [0, 1],
    { ...clamp, easing: Easing.inOut(Easing.cubic) },
  );
  return (
    <SegShell index={2}>
      <Kicker>矫正流程</Kicker>
      <BigTitle>一共五步</BigTitle>
      <div
        style={{
          position: 'absolute',
          top: 330,
          left: 110,
          width: 1060,
          height: 6,
          borderRadius: 3,
          background: 'rgba(255,255,255,0.13)',
        }}
      >
        <div
          style={{
            width: `${lineP * 100}%`,
            height: '100%',
            borderRadius: 3,
            background: ACCENT,
          }}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          top: 262,
          left: 40,
          width: 1200,
          display: 'flex',
          justifyContent: 'space-between',
        }}
      >
        {STEPS.map((s, i) => {
          const active = frame >= stepAt(i);
          const p = spring({
            frame: frame - stepAt(i),
            fps: 30,
            config: { damping: 15 },
          });
          return (
            <div
              key={s.label}
              style={{
                width: 216,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  width: 84,
                  height: 84,
                  borderRadius: '50%',
                  background: active ? ACCENT : '#232d38',
                  border: `2px solid ${active ? ACCENT : 'rgba(255,255,255,0.2)'}`,
                  color: active ? '#0d141b' : MUTED,
                  fontSize: 38,
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: `scale(${0.6 + 0.4 * p})`,
                }}
              >
                {i + 1}
              </div>
              <div
                style={{
                  marginTop: 66,
                  fontSize: 33,
                  fontWeight: 700,
                  opacity: active ? 1 : 0.35,
                }}
              >
                {s.label}
              </div>
              <div
                style={{
                  marginTop: 10,
                  fontSize: 23,
                  lineHeight: 1.5,
                  color: MUTED,
                  opacity: active ? 1 : 0.25,
                }}
              >
                {s.desc}
              </div>
            </div>
          );
        })}
      </div>
    </SegShell>
  );
};

// ---------------------------------------------------------------------------
// Seg 4 — Daily wear: big 20–22h number + routine cards + clock
// ---------------------------------------------------------------------------

const DAILY_CARDS = [
  { t: '吃饭时', d: '摘下牙套，收进盒子' },
  { t: '饭后', d: '刷完牙，再把牙套戴回' },
  { t: '睡觉时', d: '也要戴着，不能偷懒' },
  { t: '刚换新一副', d: '头两三天有点酸胀，是牙齿在移动' },
  { t: '附件 + 橡皮筋', d: '帮牙套更好发力，别嫌它丑' },
];

export const Seg4: React.FC = () => {
  const frame = useCurrentFrame();
  const count = Math.round(interpolate(frame, [12, 66], [0, 22], clamp));
  const handAngle = interpolate(frame, [0, SEGMENTS[3].dur], [0, 360], clamp);
  return (
    <SegShell index={3}>
      <Kicker>佩戴日常</Kicker>
      <div
        style={{
          position: 'absolute',
          left: 90,
          top: 190,
          width: 470,
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: 27, color: MUTED, letterSpacing: 4 }}>
          每天佩戴时长
        </div>
        <div style={{ fontSize: 118, fontWeight: 800, marginTop: 8 }}>
          20–{count}
          <span style={{ fontSize: 44, fontWeight: 600 }}> 小时</span>
        </div>
        <div
          style={{
            margin: '34px auto 0',
            width: 128,
            height: 128,
            borderRadius: '50%',
            border: '5px solid rgba(255,255,255,0.35)',
            position: 'relative',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: 5,
              height: 46,
              background: ACCENT,
              borderRadius: 3,
              transformOrigin: '50% 0%',
              transform: `translateX(-50%) rotate(${handAngle + 180}deg)`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: 13,
              height: 13,
              borderRadius: '50%',
              background: '#f3ecdd',
              transform: 'translate(-50%,-50%)',
            }}
          />
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          right: 80,
          top: 148,
          width: 560,
          display: 'flex',
          flexDirection: 'column',
          gap: 15,
        }}
      >
        {DAILY_CARDS.map((c, i) => (
          <Card key={c.t} start={36 + i * 92} style={{ padding: '15px 24px' }}>
            <span style={{ fontSize: 28, fontWeight: 700, color: ACCENT }}>
              {c.t}
            </span>
            <span style={{ fontSize: 26, marginLeft: 16 }}>{c.d}</span>
          </Card>
        ))}
      </div>
    </SegShell>
  );
};

// ---------------------------------------------------------------------------
// Seg 5 — Pros vs cons, two columns
// ---------------------------------------------------------------------------

const PROS = [
  '透明隐形，社交距离基本看不出来',
  '能自己摘，吃饭刷牙不受影响',
  '复诊间隔相对长，对上班族友好',
];
const CONS = [
  '靠自律：戴不够时间，效果直接打折',
  '吃完忘戴，是最常见的翻车原因',
  '复杂的骨性问题，不一定 hold 得住',
];

export const Seg5: React.FC = () => {
  const seg = SEGMENTS[4];
  const frame = useCurrentFrame();
  const noteO = interpolate(frame, [seg.dur - 120, seg.dur - 70], [0, 1], clamp);
  const col = (
    title: string,
    items: string[],
    color: string,
    base: number,
  ) => (
    <div style={{ width: 520 }}>
      <div
        style={{
          fontSize: 38,
          fontWeight: 800,
          color,
          marginBottom: 22,
          letterSpacing: 4,
        }}
      >
        {title}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {items.map((t, i) => (
          <Card key={t} start={base + i * 105} accent={`${color}55`}>
            <div style={{ fontSize: 27, lineHeight: 1.5 }}>{t}</div>
          </Card>
        ))}
      </div>
    </div>
  );
  return (
    <SegShell index={4}>
      <Kicker>优点与短板</Kicker>
      <div
        style={{
          position: 'absolute',
          top: 130,
          left: 90,
          width: 1100,
          display: 'flex',
          justifyContent: 'space-between',
        }}
      >
        {col('优 点', PROS, ACCENT, 25)}
        {col('短 板', CONS, WARM, Math.round(seg.dur * 0.48))}
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 118,
          width: '100%',
          textAlign: 'center',
          fontSize: 30,
          color: MUTED,
          opacity: noteO,
        }}
      >
        它把一半的治疗权，交给了你自己
      </div>
    </SegShell>
  );
};

// ---------------------------------------------------------------------------
// Seg 6 — Who it suits / who should wait
// ---------------------------------------------------------------------------

export const Seg6: React.FC = () => {
  const frame = useCurrentFrame();
  const leftP = spring({ frame: frame - 20, fps: 30, config: { damping: 200 } });
  const rightP = spring({
    frame: frame - 150,
    fps: 30,
    config: { damping: 200 },
  });
  const noteO = interpolate(
    frame,
    [SEGMENTS[5].dur - 150, SEGMENTS[5].dur - 100],
    [0, 1],
    clamp,
  );
  // Items stagger in after their panel lands; the ✓/✗ mark pops (spring,
  // slight overshoot) 6 frames after its item. Left items at frames
  // 35/65/95 (marks 41/71/101), right items at 165/195/225 (marks 171/201/231).
  const panel = (
    title: string,
    items: string[],
    color: string,
    p: number,
    fromX: number,
    base: number,
    mark: string,
    markColor: string,
  ) => (
    <div
      style={{
        width: 520,
        background: 'rgba(255,255,255,0.055)',
        border: `1px solid ${color}66`,
        borderRadius: 20,
        padding: '30px 34px',
        opacity: p,
        transform: `translateX(${(1 - p) * fromX}px)`,
      }}
    >
      <div
        style={{ fontSize: 36, fontWeight: 800, color, marginBottom: 20 }}
      >
        {title}
      </div>
      {items.map((t, i) => {
        const itemStart = base + i * 30;
        const itemP = spring({
          frame: frame - itemStart,
          fps: 30,
          config: { damping: 200 },
        });
        const markP = spring({
          frame: frame - (itemStart + 6),
          fps: 30,
          config: { damping: 11 },
        });
        return (
          <div
            key={t}
            style={{
              fontSize: 28,
              lineHeight: 1.9,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              opacity: itemP,
              transform: `translateY(${(1 - itemP) * 12}px)`,
            }}
          >
            <span>· {t}</span>
            <span
              style={{
                fontSize: 34,
                fontWeight: 800,
                color: markColor,
                marginLeft: 14,
                transform: `scale(${markP})`,
                opacity: markP,
              }}
            >
              {mark}
            </span>
          </div>
        );
      })}
    </div>
  );
  return (
    <SegShell index={5}>
      <Kicker>谁适合 · 谁先等等</Kicker>
      <div
        style={{
          position: 'absolute',
          top: 140,
          left: 90,
          width: 1100,
          display: 'flex',
          justifyContent: 'space-between',
        }}
      >
        {panel(
          '比较适合',
          ['轻中度拥挤、有牙缝', '对美观要求高', '自律性不错的成年人'],
          ACCENT,
          leftP,
          -40,
          35,
          '✓',
          '#7ee787',
        )}
        {panel(
          '先处理，再评估',
          ['牙周炎还没控制住', '问题比较严重', '先把基础问题处理好'],
          WARM,
          rightP,
          40,
          165,
          '✗',
          '#ff7b72',
        )}
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 118,
          width: '100%',
          textAlign: 'center',
          fontSize: 31,
          opacity: noteO,
        }}
      >
        适不适合，不是销售说了算，是<span style={{ color: ACCENT }}>检查和片子</span>说了算
      </div>
    </SegShell>
  );
};

// ---------------------------------------------------------------------------
// Seg 7 — Cost & duration (composition only, no specific prices)
// ---------------------------------------------------------------------------

export const Seg7: React.FC = () => {
  const frame = useCurrentFrame();
  const chips = ['方案设计', '几十副定制牙套', '复诊', '保持器'];
  const qs = [
    '报价包不包含中途重启方案？',
    '包不包保持器？',
    '复诊怎么安排？',
  ];
  return (
    <SegShell index={6}>
      <Kicker>周期与费用</Kicker>
      <div
        style={{
          position: 'absolute',
          top: 100,
          width: '100%',
          textAlign: 'center',
        }}
      >
        <span style={{ fontSize: 30, color: MUTED, letterSpacing: 3 }}>
          治疗周期
        </span>
        <span style={{ fontSize: 62, fontWeight: 800, marginLeft: 22 }}>
          1 – 2.5 年
        </span>
        <span style={{ fontSize: 26, color: MUTED, marginLeft: 22 }}>
          越乱、越不配合，越久
        </span>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 232,
          width: '100%',
          textAlign: 'center',
          fontSize: 27,
          color: MUTED,
          letterSpacing: 3,
        }}
      >
        费用主要花在
      </div>
      <div
        style={{
          position: 'absolute',
          top: 278,
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          gap: 18,
        }}
      >
        {chips.map((c, i) => (
          <Card
            key={c}
            start={70 + i * 55}
            style={{ padding: '16px 30px', borderRadius: 999 }}
          >
            <span style={{ fontSize: 29, fontWeight: 600 }}>{c}</span>
          </Card>
        ))}
      </div>
      <div
        style={{
          position: 'absolute',
          top: 378,
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <Card start={330} style={{ width: 880, padding: '18px 30px' }} accent={`${WARM}66`}>
          <div style={{ fontSize: 27, fontWeight: 700, color: WARM, marginBottom: 8 }}>
            比价格更该问的三件事
          </div>
          {qs.map((q, i) => {
            const o = interpolate(frame, [360 + i * 55, 390 + i * 55], [0, 1], clamp);
            return (
              <div key={q} style={{ fontSize: 25, lineHeight: 1.55, opacity: o }}>
                {i + 1}. {q}
              </div>
            );
          })}
        </Card>
      </div>
    </SegShell>
  );
};

// ---------------------------------------------------------------------------
// Seg 8 — Closing: replay to aligned, retainer note, end card + disclaimer
// ---------------------------------------------------------------------------

export const Seg8: React.FC = () => {
  const seg = SEGMENTS[7];
  const frame = useCurrentFrame();
  const replayEnd = seg.dur * 0.52;
  const retainerO = interpolate(
    frame,
    [replayEnd + 10, replayEnd + 40],
    [0, 1],
    clamp,
  );
  const cardO = interpolate(frame, [seg.dur * 0.68, seg.dur * 0.8], [0, 1], clamp);
  return (
    <SegShell index={7}>
      <ArchCanvas
        dur={seg.dur}
        kFor={(f, idx) =>
          (1 -
            interpolate(f, [8 + idx * 3, replayEnd + idx * 3], [0, 1], {
              ...clamp,
              easing: Easing.inOut(Easing.cubic),
            })) *
          1.3
        }
        camFrom={[0, 1.2, 11.2]}
        camTo={[0, 0.7, 9.2]}
      />
      <div
        style={{
          position: 'absolute',
          top: 70,
          width: '100%',
          textAlign: 'center',
          fontSize: 40,
          fontWeight: 700,
          opacity: retainerO * (1 - cardO),
        }}
      >
        排齐之后，<span style={{ color: WARM }}>保持器</span>不能省
      </div>
      <AbsoluteFill
        style={{
          ...BG_STYLE,
          opacity: cardO,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 110px',
        }}
      >
        <div style={{ fontSize: 58, fontWeight: 800, letterSpacing: 2 }}>
          矫正结束 ≠ 结束
        </div>
        <div style={{ fontSize: 31, marginTop: 26, color: MUTED }}>
          先去做一次正畸检查，再决定
        </div>
        <div
          style={{
            fontSize: 29,
            marginTop: 54,
            color: ACCENT,
            letterSpacing: 2,
          }}
        >
          钢牙 vs 隐形，详细对比想听吗？评论区告诉我
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: 96,
            width: '100%',
            textAlign: 'center',
            fontSize: 20,
            lineHeight: 1.7,
            color: 'rgba(243,236,221,0.45)',
            padding: '0 90px',
          }}
        >
          本视频为一般科普信息，不构成医疗建议；具体是否适合及治疗方案，请咨询正畸专科医生。
          <br />
          3D tooth models: University of Dundee School of Dentistry (CC BY)
        </div>
      </AbsoluteFill>
    </SegShell>
  );
};
