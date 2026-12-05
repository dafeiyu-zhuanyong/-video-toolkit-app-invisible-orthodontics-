import React from 'react';
import { Composition } from 'remotion';
import { PrincipleScene } from './PrincipleScene';
import { SEGMENTS, TOTAL_FRAMES } from './data';
import { Seg1, Seg2, Seg3, Seg4, Seg5, Seg6, Seg7, Seg8 } from './segments';
import { FullVideo } from './FullVideo';
import { V3_SEGS, FullVideoV3 } from './segments3';
import { V4A_SEGS, V4B_SEGS, FullVideoV4Ink, FullVideoV4Paper } from './v4/segments4';

const SEG_COMPS = [Seg1, Seg2, Seg3, Seg4, Seg5, Seg6, Seg7, Seg8];

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PrincipleSample"
        component={PrincipleScene}
        durationInFrames={240}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="PrincipleSample720"
        component={PrincipleScene}
        durationInFrames={240}
        fps={30}
        width={1280}
        height={720}
      />
      {SEG_COMPS.map((comp, i) => (
        <Composition
          key={SEGMENTS[i].id}
          id={SEGMENTS[i].id}
          component={comp}
          durationInFrames={SEGMENTS[i].dur}
          fps={30}
          width={1280}
          height={720}
        />
      ))}
      <Composition
        id="FullVideo"
        component={FullVideo}
        durationInFrames={TOTAL_FRAMES}
        fps={30}
        width={1280}
        height={720}
      />
      {V3_SEGS.map((comp, i) => (
        <Composition
          key={`V3Seg${i + 1}`}
          id={`V3Seg${i + 1}`}
          component={comp}
          durationInFrames={SEGMENTS[i].dur}
          fps={30}
          width={1280}
          height={720}
        />
      ))}
      <Composition
        id="FullVideoV3"
        component={FullVideoV3}
        durationInFrames={TOTAL_FRAMES}
        fps={30}
        width={1280}
        height={720}
      />
      {V4A_SEGS.map((comp, i) => (
        <Composition
          key={`V4ASeg${i + 1}`}
          id={`V4ASeg${i + 1}`}
          component={comp}
          durationInFrames={SEGMENTS[i].dur}
          fps={30}
          width={1920}
          height={1080}
        />
      ))}
      <Composition
        id="FullVideoV4Ink"
        component={FullVideoV4Ink}
        durationInFrames={TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
      {V4B_SEGS.map((comp, i) => (
        <Composition
          key={`V4BSeg${i + 1}`}
          id={`V4BSeg${i + 1}`}
          component={comp}
          durationInFrames={SEGMENTS[i].dur}
          fps={30}
          width={1920}
          height={1080}
        />
      ))}
      <Composition
        id="FullVideoV4Paper"
        component={FullVideoV4Paper}
        durationInFrames={TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
