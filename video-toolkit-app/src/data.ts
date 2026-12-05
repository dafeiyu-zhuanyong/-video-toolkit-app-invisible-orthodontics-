// Segment layout for the full invisible-orthodontics video.
// Frame boundaries derived from audio/timing.md cumulative start times (30fps).
export const FPS = 30;

export type SegDef = {
  id: string;
  audio: string;
  start: number; // frames, in the full composition
  dur: number; // frames
};

const STARTS_SEC = [0, 8.59, 40.22, 62.78, 83.73, 112.36, 131.73, 156.98, 172.77];
const STARTS = STARTS_SEC.map((s) => Math.round(s * FPS));
const AUDIOS = [
  'seg1-hook.mp3',
  'seg2-principle.mp3',
  'seg3-process.mp3',
  'seg4-daily.mp3',
  'seg5-pros-cons.mp3',
  'seg6-who.mp3',
  'seg7-cost.mp3',
  'seg8-closing.mp3',
];

export const SEGMENTS: SegDef[] = AUDIOS.map((audio, i) => ({
  id: `Seg${i + 1}`,
  audio,
  start: STARTS[i],
  dur: STARTS[i + 1] - STARTS[i],
}));

export const TOTAL_FRAMES = STARTS[STARTS.length - 1];
