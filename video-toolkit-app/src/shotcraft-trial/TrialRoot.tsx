import React from 'react';
import { Composition } from 'remotion';
import { SpotlightHeroCard, SPOTLIGHT_HERO_CARD_DURATION } from './SpotlightHeroCard';

export const TrialRoot: React.FC = () => (
  <Composition
    id="SpotlightHeroCard"
    component={SpotlightHeroCard}
    durationInFrames={SPOTLIGHT_HERO_CARD_DURATION}
    fps={30}
    width={1920}
    height={1080}
  />
);
