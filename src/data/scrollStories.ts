import type { LayoutInput } from '../hooks/useScrollFrames';

/** A pinned, scroll-scrubbed product story (see ScrollStoryShowcase). */
export interface StoryChapter {
  eyebrow: string;
  title: string;
  body: string;
  spec: string;
}

export interface StoryConfig {
  id: string;
  ariaLabel: string;
  framesPath: string;
  heightVh: number;
  theme: 'light' | 'dark';
  /** Backdrop shown before the first frame is decoded (avoids a colour flash). */
  initialBg: string;
  hud: { label: string; section: string; progressWord: string };
  intro: { eyebrow: string; titleLead: string; titleAccent: string; body: string; cue: string };
  chapters: StoryChapter[];
  /** [start, end] scroll progress per chapter. */
  chapterRanges: [number, number][];
  /** Scroll progress → frame fraction keyframes. */
  scrollToFrame: [number, number][];
  /** Horizontal centre of the subject (0..1 of frame) over frame fraction keyframes. */
  subjectKeys: [number, number][];
  layout: (input: LayoutInput, subjectX: number, topInset: number) => { scale: number; offX: number; offY: number };
  cta: { eyebrow: string; title: string; body: string; secondaryLabel: string };
}

const clampOffX = (want: number, cssW: number, dw: number, slack = 0) =>
  Math.max(cssW - dw - slack, Math.min(slack, want));

/* -------------------------------------------------------------------------- */

export const CHEESECAKE_STORY: StoryConfig = {
  id: 'cheesecake-story',
  ariaLabel: 'The art of perfect cheesecake: the ganache pour',
  framesPath: '/sequences/cheesecake-story',
  heightVh: 420,
  theme: 'light',
  initialBg: '#EFE6D6',
  hud: { label: 'Signature Cheesecake', section: 'The Ganache Pour', progressWord: 'Poured' },
  intro: {
    eyebrow: 'Cacao & Cream · 100% Eggless',
    titleLead: 'The Art of Perfect',
    titleAccent: 'Cheesecake',
    body: 'Rich, creamy and bursting with wild blueberries under a warm pour of Belgian dark chocolate ganache.',
    cue: 'Scroll to pour',
  },
  // Ordered to match what the camera reveals: berries → the pour → the filling → the crust.
  chapters: [
    {
      eyebrow: 'The crown',
      title: 'Wild Canadian Blueberries',
      body: 'Plump, hand-sorted berries crown every cake, with a tart-sweet compote folded through.',
      spec: 'Hand-sorted · Tart & jammy',
    },
    {
      eyebrow: 'The pour',
      title: 'Belgian Ganache, Poured Warm',
      body: 'Callebaut dark chocolate poured slowly over the top until it spills into a glossy mirror drip.',
      spec: '54% Callebaut cocoa · Mirror-gloss finish',
    },
    {
      eyebrow: 'The heart',
      title: 'Philadelphia Cream Cheese',
      body: 'Slow-baked New York style for a dense, silky, crack-free set. 100% eggless.',
      spec: 'Slow-baked · Silky & rich',
    },
    {
      eyebrow: 'The base',
      title: 'Buttery Graham Crust',
      body: 'Toasted crumb, hand-pressed for a crisp, golden snap under every slice.',
      spec: 'Hand-pressed · Golden snap',
    },
  ],
  chapterRanges: [
    [0.14, 0.33],
    [0.33, 0.52],
    [0.52, 0.7],
    [0.7, 0.86],
  ],
  scrollToFrame: [
    [0, 0],
    [0.06, 0.02],
    [0.5, 0.52],
    [0.88, 1],
    [1, 1],
  ],
  subjectKeys: [
    [0, 0.733],
    [0.29, 0.713],
    [0.39, 0.69],
    [0.49, 0.637],
    [0.58, 0.597],
    [0.68, 0.573],
    [0.78, 0.536],
    [1, 0.534],
  ],
  layout: ({ cssW, cssH, frameW, frameH, isWide }, c, topInset) => {
    if (cssW / cssH >= 1) {
      // Landscape: full-bleed cover; cheesecake right of centre on desktop (copy lives left).
      const scale = Math.max(cssW / frameW, cssH / frameH);
      const dw = frameW * scale;
      return { scale, offX: clampOffX((isWide ? 0.66 : 0.5) * cssW - c * dw, cssW, dw), offY: (cssH - frameH * scale) / 2 };
    }
    // Portrait: frame starts just under the header and fills to the bottom, so the pour enters
    // from the top of the screen (never "cut" mid-air) and the cake stays a comfortable size.
    const offY = topInset * 0.4;
    const scale = (cssH - offY) / frameH;
    const dw = frameW * scale;
    return { scale, offX: clampOffX(0.5 * cssW - c * dw, cssW, dw), offY };
  },
  cta: {
    eyebrow: 'Chilled & ready · 100% eggless',
    title: 'Wild Blueberry Baked Cheesecake',
    body: 'Philadelphia cream cheese, a buttery graham crust and wild blueberries, finished with our Belgian ganache pour.',
    secondaryLabel: 'Size & Message',
  },
};

/* -------------------------------------------------------------------------- */

export const ART_OF_CAKE_STORY: StoryConfig = {
  id: 'art-of-cake-story',
  ariaLabel: 'The art of the cake: built tier by tier',
  framesPath: '/sequences/art-of-cake-story',
  heightVh: 440,
  theme: 'dark',
  initialBg: '#1B1712',
  hud: { label: 'Belgian Truffle Noir', section: 'Built Tier by Tier', progressWord: 'Built' },
  intro: {
    eyebrow: 'Live-baked · 100% Eggless',
    titleLead: 'The Art of',
    titleAccent: 'the Cake',
    body: 'Three tiers of fresh Belgian cocoa sponge and Madagascar vanilla cream under warm 54% Callebaut dark ganache.',
    cue: 'Scroll to build',
  },
  // Follows the assembly in the film: sponge → cream → tiers → ganache → finish.
  chapters: [
    {
      eyebrow: 'The foundation',
      title: 'Belgian Cocoa Sponge',
      body: 'Baked fresh every morning: a deep, tender cocoa crumb that holds its shape under every layer.',
      spec: 'Baked daily · Moist cocoa crumb',
    },
    {
      eyebrow: 'The filling',
      title: 'Madagascar Vanilla Cream',
      body: 'Whipped with real vanilla bean and spread by hand, thick and cloud-light between each tier.',
      spec: 'Real vanilla bean · Hand-spread',
    },
    {
      eyebrow: 'The build',
      title: 'Three Tiers, Hand-Stacked',
      body: 'Sponge, cream, sponge, cream, sponge, levelled by eye so every slice shows perfect stripes.',
      spec: '3 sponges · 2 cream layers',
    },
    {
      eyebrow: 'The pour',
      title: '54% Callebaut Ganache',
      body: 'Warm dark ganache poured over the crown until it rolls down the sides in glossy drips.',
      spec: 'Belgian couverture · Glossy drip',
    },
    {
      eyebrow: 'The finish',
      title: 'Curls & Chantilly',
      body: 'Piped chantilly rosettes and shaved chocolate curls, finished by hand just before delivery.',
      spec: 'Hand-finished · Ready to celebrate',
    },
  ],
  // Timed to the film: sponge lands → cream arrives → third tier → ganache pour → curls & rosettes.
  chapterRanges: [
    [0.12, 0.2],
    [0.2, 0.36],
    [0.36, 0.5],
    [0.5, 0.68],
    [0.68, 0.86],
  ],
  scrollToFrame: [
    [0, 0],
    [0.05, 0.02],
    [0.88, 1],
    [1, 1],
  ],
  subjectKeys: [
    [0, 0.5],
    [1, 0.5],
  ],
  layout: ({ cssW, cssH, frameW, frameH, isWide }, c, topInset) => {
    if (cssW / cssH >= 1) {
      // Landscape: cover, with the cake nudged right so the copy has the dark wall on the left.
      const scale = Math.max(cssW / frameW, cssH / frameH);
      const dw = frameW * scale;
      return {
        scale,
        offX: clampOffX((isWide ? 0.62 : 0.5) * cssW - c * dw, cssW, dw, cssW * 0.12),
        offY: (cssH - frameH * scale) / 2,
      };
    }
    // Portrait: the cake fills the width; the dark studio continues above and below it.
    const scale = (cssW * 1.8) / frameW;
    const dh = frameH * scale;
    const usable = cssH - topInset;
    return { scale, offX: 0.5 * cssW - c * frameW * scale, offY: topInset + usable * 0.47 - dh * 0.5 };
  },
  cta: {
    eyebrow: 'Live-baked in 45m · 100% eggless',
    title: 'Belgian Truffle Noir',
    body: 'Three tiers of cocoa sponge and vanilla cream under 54% Callebaut ganache, crowned with curls and chantilly.',
    secondaryLabel: 'Size & Message',
  },
};
