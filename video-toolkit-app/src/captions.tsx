import React from 'react';
import { useCurrentFrame, interpolate } from 'remotion';

// Sentence-level captions per segment (spoken text, from storyboard.md).
// Timing inside a segment is proportional to character count.
export const CAPTIONS: string[][] = [
  [
    '牙齿不齐，又不想戴两年钢牙套？',
    '这副透明的小东西，凭什么能把牙齿排齐？',
    '今天三分钟讲透隐形矫正。',
  ],
  [
    '先说原理。',
    '它不是一副牙套把牙硬掰正，而是先把你的牙齿三维扫描下来，',
    '医生在电脑上把从现在到排齐的全过程模拟出来，再拆成几十个小步骤，每一步做一副牙套。',
    '每副牙套和牙齿之间留了一点点预设的差距，',
    '戴上之后，牙套就会持续给牙齿一个轻柔的力，把它往下一步的位置推。',
    '一副戴一到两周，再换下一副，积少成多，牙齿就走到了目标位置。',
  ],
  [
    '流程一共五步。',
    '第一步检查拍片，看牙根和骨头条件；',
    '第二步口内扫描，不用咬那种难受的牙模泥；',
    '第三步医生出三维方案，你能提前看到预计的最终效果；',
    '第四步正式佩戴，定期复诊检查进度；',
    '最后一步，排齐之后戴保持器，把成果稳住。',
  ],
  [
    '戴起来是什么感觉？',
    '记住一个数字：每天二十到二十二小时。',
    '除了吃饭和刷牙，基本都得戴着，包括睡觉。',
    '刚换上新一副的那两三天，牙齿会有点酸胀，这是牙齿在受力移动，一般几天就适应了。',
    '还有些人方案里会在牙面上粘小小的附件，或者挂橡皮筋，那是帮牙套更好发力的，别嫌它丑。',
  ],
  [
    '优点很直观：透明，社交距离基本看不出来；',
    '能自己摘，吃饭刷牙不受影响；',
    '复诊间隔相对长，对上班族友好。',
    '但短板也得说清：它把一半的治疗权交给了你自己，戴不够时间，效果直接打折；',
    '吃饭前摘、吃完忘戴，是最常见的翻车原因。',
    '另外，复杂的牙齿问题，比如严重的骨性问题，隐形矫正不一定 hold 得住，可能还是要传统方式或者联合治疗。',
  ],
  [
    '所以谁适合？',
    '轻中度拥挤、有牙缝、对美观要求高、而且自律性不错的成年人，是典型人群。',
    '反过来，牙周炎还没控制住的、问题比较严重的，建议先把基础问题处理好，再让医生评估。',
    '记住，适不适合不是销售说了算，是检查和片子说了算。',
  ],
  [
    '大家最关心的周期和费用：周期因人而异，常见在一到两年半，',
    '牙齿越乱、你戴得越不配合，就越久。',
    '费用主要贵在方案设计和几十副定制牙套上，不同城市、不同难度差别很大，我不在这儿报数，报了也不准你。',
    '比价格更该问的是：报价包不包含中途重启方案、包不包保持器、复诊怎么安排。',
  ],
  [
    '最后说一句最容易被忽略的：矫正结束不等于结束，',
    '不戴保持器，牙齿真的会慢慢移回去，前面的钱和时间就白花了。',
    '想做的，先去做一次正畸检查再决定。',
    '你们还想听钢牙和隐形的详细对比吗？评论区告诉我。',
  ],
];

// Start frame of each sentence within a segment, using the SAME
// char-proportional timing as captionAt. This is the single timing
// source for ALL animation in v3 (no evenly-spaced timing anywhere).
export function sentenceStartFrames(sentences: string[], dur: number): number[] {
  const total = sentences.reduce((a, s) => a + s.length, 0);
  let acc = 0;
  return sentences.map((s) => {
    const start = (acc / total) * dur;
    acc += s.length;
    return start;
  });
}

export function captionAt(sentences: string[], frame: number, dur: number): string {  const total = sentences.reduce((a, s) => a + s.length, 0);
  let acc = 0;
  for (const s of sentences) {
    const start = (acc / total) * dur;
    acc += s.length;
    const end = (acc / total) * dur;
    if (frame >= start && frame < end) return s;
  }
  return sentences[sentences.length - 1];
}

export const Subtitles: React.FC<{ segIndex: number; dur: number }> = ({
  segIndex,
  dur,
}) => {
  const frame = useCurrentFrame();
  const text = captionAt(CAPTIONS[segIndex], frame, dur);
  // gentle fade at segment edges
  const opacity = Math.min(
    interpolate(frame, [0, 6], [0, 1], { extrapolateRight: 'clamp' }),
    interpolate(frame, [dur - 6, dur], [1, 0], { extrapolateLeft: 'clamp' }),
  );
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 30,
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        opacity,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          maxWidth: 1060,
          background: 'rgba(0,0,0,0.55)',
          color: '#fff',
          fontSize: 31,
          lineHeight: 1.45,
          padding: '10px 24px',
          borderRadius: 12,
          textAlign: 'center',
        }}
      >
        {text}
      </div>
    </div>
  );
};
