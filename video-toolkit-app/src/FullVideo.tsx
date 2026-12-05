import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { SEGMENTS } from './data';
import { BG_STYLE, Seg1, Seg2, Seg3, Seg4, Seg5, Seg6, Seg7, Seg8 } from './segments';

const SEGS = [Seg1, Seg2, Seg3, Seg4, Seg5, Seg6, Seg7, Seg8];

export const FullVideo: React.FC = () => {
  return (
    <AbsoluteFill style={BG_STYLE}>
      {SEGS.map((Comp, i) => (
        <Sequence
          key={SEGMENTS[i].id}
          from={SEGMENTS[i].start}
          durationInFrames={SEGMENTS[i].dur}
          premountFor={30}
        >
          <Comp />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
