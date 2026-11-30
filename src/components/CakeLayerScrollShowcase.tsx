import React from 'react';
import { ScrollSpriteStage, ScrollChapter } from './ScrollSpriteStage';

interface CakeLayerScrollShowcaseProps {
  onExploreTruffles: () => void;
}

const CRAFT_CHAPTERS: ScrollChapter[] = [
  {
    step: '01',
    eyebrow: '54% Callebaut • 100% Eggless',
    titleLead: 'THE ART OF',
    titleAccent: 'THE CAKE',
    description:
      'Three tiers of fresh Belgian cocoa sponge & Madagascar vanilla cream, draped in warm 54% Callebaut dark ganache—delivered chilled in 90 minutes across Vadodara.',
  },
];

export const CakeLayerScrollShowcase: React.FC<CakeLayerScrollShowcaseProps> = ({
  onExploreTruffles,
}) => {
  return (
    <ScrollSpriteStage
      id="cake-craft"
      mode="autonomous"
      theme="dark"
      bgHex="#120E0C"
      borderClass="border-[#2A201B]"
      sequenceBasePath="/sequences/cake"
      posterSrc="/images/cake-layers-poster.jpg"
      chapters={CRAFT_CHAPTERS}
      ctaLabel="Explore Belgian Truffles"
      onCtaClick={onExploreTruffles}
      progressLabel="Craft"
      scrollCueText=""
    />
  );
};
