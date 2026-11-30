import React from 'react';
import { ScrollSpriteStage, ScrollChapter } from './ScrollSpriteStage';

interface CakeLayerScrollShowcaseProps {
  onExploreTruffles: () => void;
}

const CRAFT_CHAPTERS: ScrollChapter[] = [
  {
    step: '01',
    eyebrow: 'Layer by Layer • Scroll to Craft',
    titleLead: 'SPONGE &',
    titleAccent: 'VELVET SOUL',
    description:
      '100% Eggless Belgian cocoa sponge baked fresh to order—stacked with airy Madagascar vanilla bean cream.',
  },
  {
    step: '02',
    eyebrow: '54% Callebaut Pour',
    titleLead: 'SILKEN DARK',
    titleAccent: 'GANACHE',
    description:
      'Keep scrolling as warm, glossy Belgian dark chocolate cascades over three rich tiers in slow, hypnotic ribbons.',
  },
  {
    step: '03',
    eyebrow: 'Atelier Masterpiece',
    titleLead: 'THE ART OF',
    titleAccent: 'THE CAKE',
    description:
      'Crowned with hand-curled dark chocolate shards and whipped cream rosettes—delivered chilled in 90 minutes across Vadodara.',
  },
];

export const CakeLayerScrollShowcase: React.FC<CakeLayerScrollShowcaseProps> = ({
  onExploreTruffles,
}) => {
  return (
    <ScrollSpriteStage
      id="cake-craft"
      theme="dark"
      bgHex="#120E0C"
      borderClass="border-[#2A201B]"
      sequenceBasePath="/sequences/cake"
      posterSrc="/images/cake-layers-poster.jpg"
      chapters={CRAFT_CHAPTERS}
      ctaLabel="Explore Belgian Truffles"
      onCtaClick={onExploreTruffles}
      progressLabel="Craft"
      scrollCueText="Scroll to Layer"
    />
  );
};
