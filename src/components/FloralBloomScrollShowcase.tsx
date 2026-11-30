import React from 'react';
import { ScrollSpriteStage, ScrollChapter } from './ScrollSpriteStage';

interface FloralBloomScrollShowcaseProps {
  onExploreWedding: () => void;
}

const CHAPTERS: ScrollChapter[] = [
  {
    step: '01',
    eyebrow: 'Floral Couture • Scroll to Bloom',
    titleLead: 'PETALS THAT',
    titleAccent: 'TELL A STORY',
    description:
      'Every celebration begins with delicate botanicals and French pastry artistry—captured in sunlit 3D motion.',
  },
  {
    step: '02',
    eyebrow: 'Handcrafted Assembly',
    titleLead: 'WOVEN IN',
    titleAccent: 'PURE LUXURY',
    description:
      'Keep scrolling as blush English roses, white lilies, and pastel tulips gather organically into a bespoke centerpiece.',
  },
  {
    step: '03',
    eyebrow: 'The Royal Collection',
    titleLead: 'DESIGNED FOR',
    titleAccent: 'MILESTONES',
    description:
      'Pair our 100% eggless couture tier cakes with fresh handcrafted floral bouquets for unforgettable Vadodara celebrations.',
  },
];

export const FloralBloomScrollShowcase: React.FC<FloralBloomScrollShowcaseProps> = ({
  onExploreWedding,
}) => {
  return (
    <ScrollSpriteStage
      id="floral-couture"
      theme="light"
      bgHex="#EAE3D7"
      borderClass="border-[#DFD5C5]"
      sequenceBasePath="/sequences/floral"
      posterSrc="/images/floral-bloom-poster.jpg"
      chapters={CHAPTERS}
      ctaLabel="Explore Wedding & Gifting"
      onCtaClick={onExploreWedding}
      progressLabel="Bloom"
      scrollCueText="Scroll to Bloom"
    />
  );
};
