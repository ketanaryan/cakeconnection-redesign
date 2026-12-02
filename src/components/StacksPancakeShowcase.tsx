import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Maximize2, ShoppingBag, X, ChevronDown } from 'lucide-react';
import { CakeProduct } from '../types';

interface StacksPancakeShowcaseProps {
  stacksProducts: CakeProduct[];
  onAddToCart: (cake: CakeProduct, weight: string, message?: string) => void;
}

type SyrupKey = 'honey' | 'vanilla' | 'straw' | 'cocoa';
type BeatId = 'hero' | 'syrup' | 'more' | 'told';

const BG_COLOR = '#FAF2D8';

const STILLS_URLS: Record<'hero' | SyrupKey | 'three' | 'seated', string> = {
  hero: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261201_064826_180e5be9-7b69-4397-b0bd-d42953e9bc8b.png&w=1920&q=85',
  honey:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261201_064900_a814f648-5361-4144-8702-5565b0a058fe.png&w=1920&q=85',
  vanilla:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261201_064938_9e351d09-258e-4b7c-bfef-c8ab63ce88c9.png&w=1920&q=85',
  straw:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261201_064942_0eb4000d-6ed7-41c4-87c4-7c9a757fc0c6.png&w=1920&q=85',
  cocoa:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261201_064946_f0d3ce72-1fae-423a-8000-889dd3cceae5.png&w=1920&q=85',
  three:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261201_064950_55427a9a-006f-4ddd-a99f-02659141874a.png&w=1920&q=85',
  seated:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261201_065031_edb169b4-37d5-4e4e-bb5f-94a23adad1b4.png&w=1920&q=85',
};

const CLIPS = [
  {
    id: 'c1' as const,
    url: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261201_071946_40ed96f8-fbe7-46a9-96bd-b30b1275eb54.mp4',
    lastFrame: 105,
    startStill: 'hero' as const,
    endStill: 'honey' as const,
  },
  {
    id: 'c2' as const,
    url: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261201_065031_63806a5c-4d8e-455c-b359-1b564cb85bdd.mp4',
    lastFrame: 72,
    startStill: 'honey' as const,
    endStill: 'three' as const,
  },
  {
    id: 'c3' as const,
    url: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261201_065112_8bec2082-ad59-4ac7-9821-9ae353a54f5c.mp4',
    lastFrame: 70,
    startStill: 'three' as const,
    endStill: 'seated' as const,
  },
];

const SYRUPS: { key: SyrupKey; label: string; color: string; weight: string }[] = [
  { key: 'honey', label: 'Honey Gold', color: '#E8A829', weight: 'Double Stack (Honey Gold)' },
  { key: 'vanilla', label: 'Vanilla Cream', color: '#EDE1C9', weight: 'Double Stack (Vanilla Cream)' },
  { key: 'straw', label: 'Strawberry', color: '#E89298', weight: 'Double Stack (Strawberry)' },
  { key: 'cocoa', label: 'Cocoa Maple', color: '#6E4226', weight: 'Double Stack (Cocoa Maple)' },
];

const BEAT_JUMP_TARGETS: { id: BeatId; label: string; norm: number }[] = [
  { id: 'hero', label: '01 · Meet Stacks', norm: 0.04 },
  { id: 'syrup', label: '02 · Pick Syrup', norm: 0.44 },
  { id: 'more', label: '03 · One More', norm: 0.72 },
  { id: 'told', label: '04 · Finale', norm: 0.96 },
];

export const StacksPancakeShowcase: React.FC<StacksPancakeShowcaseProps> = ({
  stacksProducts,
  onAddToCart,
}) => {
  const storyRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [activeBeat, setActiveBeat] = useState<BeatId>('hero');
  const [selectedSyrup, setSelectedSyrup] = useState<SyrupKey>('honey');
  const [fullscreenOpen, setFullscreenOpen] = useState(false);

  const stillsRef = useRef<Record<string, HTMLImageElement | null>>({});
  const clipFramesRef = useRef<{
    c1: (HTMLImageElement | 'pending' | null)[];
    c2: (HTMLImageElement | 'pending' | null)[];
    c3: (HTMLImageElement | 'pending' | null)[];
  }>({
    c1: new Array(106).fill(null),
    c2: new Array(73).fill(null),
    c3: new Array(71).fill(null),
  });

  const animStateRef = useRef({
    target: 0,
    shown: 0,
    fromSyrup: 'honey' as SyrupKey,
    toSyrup: 'honey' as SyrupKey,
    currentSyrup: 'honey' as SyrupKey,
    dyeAnimating: false,
    dyeStart: 0,
    dyeSeed: 1.7,
    dirty: true,
    clipsStarted: false,
  });

  // Esc key for fullscreen overlay
  useEffect(() => {
    if (!fullscreenOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreenOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreenOpen]);

  // Listen for ADD clicks from fullscreen /stacks.html iframe -> add directly into Cake Connection Cart!
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (e.data?.type === 'STACKS_ADD_ITEM') {
        const doubleProduct = stacksProducts[0];
        const tripleProduct = stacksProducts[1] || stacksProducts[0];
        if (e.data.sourceBeat === 'two' && doubleProduct) {
          const matchingWeight =
            doubleProduct.weights.find((w) =>
              w.weight.toLowerCase().includes((e.data.syrup || 'honey').toLowerCase())
            )?.weight || doubleProduct.weights[0].weight;
          onAddToCart(doubleProduct, matchingWeight);
        } else if (tripleProduct) {
          onAddToCart(tripleProduct, tripleProduct.weights[0].weight);
        }
        setFullscreenOpen(false);
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [stacksProducts, onAddToCart]);

  const handleSelectSyrup = useCallback((next: SyrupKey) => {
    const st = animStateRef.current;
    setSelectedSyrup(next);
    if (next === st.currentSyrup) return;
    if (st.dyeAnimating) {
      const elapsedFrac = (performance.now() - st.dyeStart) / 760;
      st.fromSyrup = elapsedFrac >= 0.5 ? st.toSyrup : st.fromSyrup;
    } else {
      st.fromSyrup = st.currentSyrup;
    }
    st.currentSyrup = next;
    st.toSyrup = next;
    st.dyeAnimating = true;
    st.dyeStart = performance.now();
    st.dyeSeed = Math.random() * Math.PI * 2;
    st.dirty = true;
  }, []);

  const jumpToBeat = (norm: number) => {
    const el = storyRef.current;
    if (!el) return;
    const headerOffset = 64;
    const scrollable = Math.max(1, el.offsetHeight - (window.innerHeight - headerOffset));
    const top = el.getBoundingClientRect().top + window.scrollY - headerOffset + norm * scrollable;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  const handleOrderCurrentStack = (kind: 'double' | 'triple') => {
    const doubleProduct = stacksProducts[0];
    const tripleProduct = stacksProducts[1] || stacksProducts[0];
    if (kind === 'double' && doubleProduct) {
      const syrupInfo = SYRUPS.find((s) => s.key === selectedSyrup) || SYRUPS[0];
      onAddToCart(doubleProduct, syrupInfo.weight);
    } else if (tripleProduct) {
      onAddToCart(tripleProduct, tripleProduct.weights[0].weight);
    }
  };

  useEffect(() => {
    const story = storyRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!story || !stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let disposed = false;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const maskCanvas = document.createElement('canvas');
    const maskCtx = maskCanvas.getContext('2d');
    const compCanvas = document.createElement('canvas');
    const compCtx = compCanvas.getContext('2d');

    // Load 7 high-res still images first (lightweight WebP)
    for (const [k, url] of Object.entries(STILLS_URLS)) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        stillsRef.current[k] = img;
        animStateRef.current.dirty = true;
      };
      img.src = url;
    }

    // Cache clips sequentially once section is near/inside viewport
    const cacheClip = async (clip: (typeof CLIPS)[number]) => {
      if (reduceMotion || disposed) return;
      const cw = window.innerWidth < 700 ? 720 : 1024;
      const ch = Math.round((cw * 9) / 16);
      const grabCanvas = document.createElement('canvas');
      grabCanvas.width = cw;
      grabCanvas.height = ch;
      const grabCtx = grabCanvas.getContext('2d');
      if (!grabCtx) return;

      const slots = clipFramesRef.current[clip.id];
      const totalSlots = clip.lastFrame + 1;

      const video = document.createElement('video');
      video.crossOrigin = 'anonymous';
      video.muted = true;
      video.playsInline = true;
      video.preload = 'auto';
      video.src = clip.url;

      await new Promise<void>((res) => {
        const done = () => res();
        video.addEventListener('canplay', done, { once: true });
        video.addEventListener('error', done, { once: true });
        video.load();
      });

      if (disposed || video.readyState < 2) {
        video.removeAttribute('src');
        return;
      }

      const storeSlot = (idx: number) => {
        if (disposed || idx < 0 || idx > clip.lastFrame || slots[idx]) return;
        slots[idx] = 'pending';
        try {
          grabCtx.drawImage(video, 0, 0, cw, ch);
          grabCanvas.toBlob(
            (blob) => {
              if (!blob || disposed) {
                slots[idx] = null;
                return;
              }
              const objUrl = URL.createObjectURL(blob);
              const img = new Image();
              img.onload = () => {
                slots[idx] = img;
                animStateRef.current.dirty = true;
              };
              img.onerror = () => {
                URL.revokeObjectURL(objUrl);
                slots[idx] = null;
              };
              img.src = objUrl;
            },
            'image/jpeg',
            0.85
          );
        } catch {
          slots[idx] = null;
        }
      };

      for (let n = 0; n < totalSlots; n += 2) {
        if (disposed) break;
        await new Promise<void>((res) => {
          let done = false;
          const finish = () => {
            if (done) return;
            done = true;
            storeSlot(n);
            res();
          };
          const timer = setTimeout(finish, 260);
          video.addEventListener(
            'seeked',
            () => {
              clearTimeout(timer);
              finish();
            },
            { once: true }
          );
          video.currentTime = (n + 0.5) / 25;
        });
      }

      video.pause();
      video.removeAttribute('src');
      video.load();
    };

    const startClipsIfNeeded = () => {
      if (animStateRef.current.clipsStarted || reduceMotion) return;
      animStateRef.current.clipsStarted = true;
      (async () => {
        for (const clip of CLIPS) {
          if (disposed) break;
          await cacheClip(clip);
        }
      })();
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) startClipsIfNeeded();
      },
      { rootMargin: '250px 0px' }
    );
    io.observe(story);

    const getR = () => {
      const W = stage.clientWidth || window.innerWidth;
      const H = stage.clientHeight || window.innerHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const tw = Math.round(W * dpr);
      const th = Math.round(H * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }
      let rx: number, ry: number, rw: number, rh: number;
      if (W / H >= 1.1 && W > 760) {
        const s = (0.9 * H) / 1080;
        rw = 1920 * s;
        rh = 1080 * s;
        rx = (W - rw) / 2;
        ry = (H - rh) / 2 - 0.02 * H;
      } else {
        const s = Math.min((W * 2.15) / 1920, (H * 0.96) / 1080);
        rw = 1920 * s;
        rh = 1080 * s;
        rx = (W - rw) / 2;
        ry = (H - rh) / 2;
      }
      return { rx, ry, rw, rh, W, H, dpr };
    };

    const findNearest = (slots: (HTMLImageElement | 'pending' | null)[], idx: number) => {
      const exact = slots[idx];
      if (exact && exact !== 'pending') return exact;
      for (let d = 1; d <= 8; d++) {
        const a = slots[idx - d];
        if (a && a !== 'pending') return a;
        const b = slots[idx + d];
        if (b && b !== 'pending') return b;
      }
      return null;
    };

    const updateScrollTarget = () => {
      const rect = story.getBoundingClientRect();
      const headerOffset = 64;
      const scrollable = Math.max(1, story.offsetHeight - stage.offsetHeight);
      const norm = Math.max(0, Math.min(1, -(rect.top - headerOffset) / scrollable));
      animStateRef.current.target = norm;
      animStateRef.current.dirty = true;
    };
    window.addEventListener('scroll', updateScrollTarget, { passive: true });
    window.addEventListener('resize', () => { animStateRef.current.dirty = true; }, { passive: true });
    updateScrollTarget();

    let lastBeat: BeatId = 'hero';
    let lastNow = performance.now();
    let rafId = 0;

    const renderScene = (now: number) => {
      const R = getR();
      ctx.setTransform(R.dpr, 0, 0, R.dpr, 0, 0);
      ctx.fillStyle = BG_COLOR;
      ctx.fillRect(0, 0, R.W, R.H);

      const drawImg = (img: HTMLImageElement | null | undefined, alpha = 1) => {
        if (!img) return;
        ctx.globalAlpha = alpha;
        ctx.drawImage(img, R.rx, R.ry, R.rw, R.rh);
        ctx.globalAlpha = 1;
      };

      const drawClip = (clip: (typeof CLIPS)[number], p: number) => {
        const slots = clipFramesRef.current[clip.id];
        const f = Math.max(0, Math.min(clip.lastFrame, p * clip.lastFrame));
        const img = findNearest(slots, Math.round(f));
        if (img) drawImg(img);
        else drawImg(stillsRef.current[p < 0.5 ? clip.startStill : clip.endStill]);
      };

      const st = animStateRef.current;
      const s = st.shown;

      if (s < 0.08) {
        drawImg(stillsRef.current.hero);
      } else if (s < 0.34) {
        drawClip(CLIPS[0], (s - 0.08) / 0.26);
      } else if (s < 0.58) {
        const fromImg = stillsRef.current[st.fromSyrup] || stillsRef.current.honey;
        const toImg = stillsRef.current[st.toSyrup] || stillsRef.current.honey;
        if (!st.dyeAnimating || !maskCtx || !compCtx) {
          drawImg(toImg);
        } else {
          const t = Math.min(1, Math.max(0, (now - st.dyeStart) / 760));
          if (t >= 1) {
            st.dyeAnimating = false;
            st.fromSyrup = st.toSyrup;
            drawImg(toImg);
          } else {
            drawImg(fromImg);
            const mw = Math.max(40, Math.round(R.rw / 3));
            const mh = Math.max(30, Math.round(R.rh / 3));
            if (maskCanvas.width !== mw || maskCanvas.height !== mh) {
              maskCanvas.width = mw;
              maskCanvas.height = mh;
            }
            const cw = Math.max(80, Math.round(R.rw));
            const ch = Math.max(60, Math.round(R.rh));
            if (compCanvas.width !== cw || compCanvas.height !== ch) {
              compCanvas.width = cw;
              compCanvas.height = ch;
            }
            maskCtx.clearRect(0, 0, mw, mh);
            maskCtx.save();
            maskCtx.fillStyle = '#FFFFFF';
            maskCtx.beginPath();
            const e = t * (1.15 - 0.15 * t);
            const baseR = 0.2 * mw * e;
            const cx = 0.5 * mw;
            const cy = 0.6 * mh;
            for (let k = 0; k < 64; k++) {
              const a = (k / 64) * Math.PI * 2;
              const mult =
                1 +
                0.16 * Math.sin(5 * a + st.dyeSeed + 5 * t) +
                0.09 * Math.sin(9 * a - 1.7 * st.dyeSeed - 3.4 * t);
              const px = cx + baseR * mult * 1.25 * Math.cos(a);
              const py = cy + baseR * mult * 0.9 * Math.sin(a);
              if (k === 0) maskCtx.moveTo(px, py);
              else maskCtx.lineTo(px, py);
            }
            maskCtx.closePath();
            maskCtx.fill();
            maskCtx.restore();

            if (toImg) {
              compCtx.clearRect(0, 0, cw, ch);
              compCtx.globalCompositeOperation = 'source-over';
              compCtx.drawImage(toImg, 0, 0, cw, ch);
              compCtx.globalCompositeOperation = 'destination-in';
              compCtx.drawImage(maskCanvas, 0, 0, cw, ch);
              compCtx.globalCompositeOperation = 'source-over';
              ctx.drawImage(compCanvas, R.rx, R.ry, R.rw, R.rh);
            }
          }
        }
      } else if (s < 0.72) {
        drawClip(CLIPS[1], (s - 0.58) / 0.14);
      } else if (s < 0.8) {
        drawImg(stillsRef.current.three);
      } else if (s < 0.92) {
        drawClip(CLIPS[2], (s - 0.8) / 0.12);
      } else {
        drawImg(stillsRef.current.seated);
      }

      // Soft cream feathered edges
      if (R.rx > 1) {
        const fw = 0.18 * R.rw;
        const gL = ctx.createLinearGradient(R.rx, 0, R.rx + fw, 0);
        gL.addColorStop(0, BG_COLOR);
        gL.addColorStop(1, 'rgba(250,242,216,0)');
        ctx.fillStyle = gL;
        ctx.fillRect(R.rx - 1, R.ry, fw + 1, R.rh);

        const gR = ctx.createLinearGradient(R.rx + R.rw, 0, R.rx + R.rw - fw, 0);
        gR.addColorStop(0, BG_COLOR);
        gR.addColorStop(1, 'rgba(250,242,216,0)');
        ctx.fillStyle = gR;
        ctx.fillRect(R.rx + R.rw - fw, R.ry, fw + 1, R.rh);
      }
    };

    const tick = (now: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(64, Math.max(0, now - lastNow));
      lastNow = now;
      const st = animStateRef.current;

      const diff = st.target - st.shown;
      if (reduceMotion || Math.abs(diff) < 0.0008) {
        if (st.shown !== st.target) {
          st.shown = st.target;
          st.dirty = true;
        }
      } else {
        st.shown += diff * (1 - Math.exp(-dt / 140));
        st.dirty = true;
      }

      const nextBeat: BeatId =
        st.target < 0.25 ? 'hero' : st.target < 0.62 ? 'syrup' : st.target < 0.86 ? 'more' : 'told';
      if (nextBeat !== lastBeat) {
        lastBeat = nextBeat;
        setActiveBeat(nextBeat);
      }

      if (st.dyeAnimating) st.dirty = true;
      if (st.dirty) {
        st.dirty = false;
        renderScene(now);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('scroll', updateScrollTarget);
    };
  }, []);

  return (
    <section
      ref={storyRef}
      id="pancake-stacks"
      className="relative w-full h-[300vh] bg-[#FAF2D8] text-[#3F2E12] border-y border-[#E6DAC0] scroll-mt-16"
    >
      <div
        ref={stageRef}
        className="sticky top-16 h-[calc(100svh-4rem)] w-full overflow-hidden bg-[#FAF2D8] flex flex-col justify-between"
      >
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />

        {/* Top Bar Inside STACKS Stage */}
        <div className="relative z-20 flex items-center justify-between px-4 sm:px-8 pt-4 sm:pt-6 pointer-events-none">
          <div className="pointer-events-auto flex items-center gap-2.5">
            <span className="font-serif text-xl sm:text-2xl font-black uppercase tracking-tight text-[#B8501A]">
              STACKS
            </span>
            <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-[#3F2E12]/10 text-[#3F2E12] text-[10px] font-bold uppercase tracking-widest">
              100% Eggless Buttermilk Bar
            </span>
          </div>

          <button
            type="button"
            onClick={() => setFullscreenOpen(true)}
            className="pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FFFBEF]/90 hover:bg-white border border-[#D8CBB0] text-[#3F2E12] text-[11px] font-bold uppercase tracking-wider shadow-xs transition-all cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5 text-[#B8501A]" />
            <span className="hidden sm:inline">Full 8-Beat Story</span>
            <span className="sm:hidden">Fullscreen</span>
          </button>
        </div>

        {/* Center Beat Copy Overlays */}
        <div className="relative z-20 flex-1 flex flex-col justify-between px-4 sm:px-8 pb-5 pointer-events-none">
          {/* Top-Center Header Copy */}
          <div className="text-center max-w-md mx-auto mt-1 sm:mt-2">
            {activeBeat === 'hero' && (
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A7A5C]">
                  STACKS · WARM GRIDDLE ADDITION
                </div>
                <p className="text-xs sm:text-sm font-medium text-[#3F2E12] mt-1">
                  Thick eggless buttermilk stacks griddled live with whipped butter &amp; signature syrups.
                </p>
              </div>
            )}

            {activeBeat === 'syrup' && (
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A7A5C]">
                  PICK YOUR SYRUP GLAZE · ₹390
                </div>
                <p className="text-xs sm:text-sm font-medium text-[#3F2E12] mt-1">
                  Tap a swatch below to watch the warm glaze soak across the stack.
                </p>
              </div>
            )}

            {activeBeat === 'more' && (
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A7A5C]">
                  STACKS · THE TRIPLE · ₹520
                </div>
                <p className="text-xs sm:text-sm font-medium text-[#3F2E12] mt-1">
                  A third warm layer dropped straight onto butter &amp; honey.
                </p>
              </div>
            )}

            {activeBeat === 'told' && (
              <div className="inline-block px-3.5 py-1 rounded-full bg-[#FFFBEF]/80 border border-[#E6DAC0] text-[10px] font-bold uppercase tracking-[0.18em] text-[#8A7A5C]">
                100% Eggless · Delivered Warm in 25m
              </div>
            )}
          </div>

          {/* Left Syrup Picker during Scene 2 */}
          {activeBeat === 'syrup' && (
            <div className="pointer-events-auto self-start sm:ml-4 my-auto flex flex-col gap-2.5 bg-[#FFFBEF]/90 backdrop-blur-xs border border-[#E6DAC0] p-2.5 rounded-2xl shadow-md">
              {SYRUPS.map((s) => {
                const active = selectedSyrup === s.key;
                return (
                  <button
                    key={s.key}
                    type="button"
                    onClick={() => handleSelectSyrup(s.key)}
                    className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-left transition-all cursor-pointer ${
                      active ? 'bg-[#3F2E12] text-[#FFFBEF] shadow' : 'hover:bg-[#FAF2D8] text-[#3F2E12]'
                    }`}
                  >
                    <span
                      className="w-5 h-5 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: s.color }}
                    />
                    <span className="text-[11px] font-bold whitespace-nowrap">{s.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Bottom Beat Title + Step Navigation + Instant Order CTA */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            {/* Stepper Pills */}
            <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 order-2 sm:order-1">
              {BEAT_JUMP_TARGETS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => jumpToBeat(b.norm)}
                  className={`px-3 py-1.5 rounded-full text-[10px] sm:text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer border ${
                    activeBeat === b.id
                      ? 'bg-[#3F2E12] text-[#FAF2D8] border-[#3F2E12]'
                      : 'bg-[#FFFBEF]/85 text-[#3F2E12] border-[#D8CBB0] hover:bg-white'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>

            {/* Big Display Title */}
            <h2 className="font-serif font-black uppercase text-center text-3xl sm:text-5xl lg:text-6xl leading-[0.95] text-[#B8501A] tracking-tight order-1 sm:order-2 drop-shadow-[0_2px_12px_rgba(250,242,216,0.9)]">
              {activeBeat === 'hero' && 'STACKS.'}
              {activeBeat === 'syrup' && 'STACKS TWO.'}
              {activeBeat === 'more' && 'ONE MORE.'}
              {activeBeat === 'told' && 'TOLD YOU.'}
            </h2>

            {/* Right Action CTA */}
            <div className="pointer-events-auto flex items-center justify-end gap-2 order-3">
              {activeBeat === 'hero' ? (
                <button
                  type="button"
                  onClick={() => jumpToBeat(0.44)}
                  className="px-4 py-2.5 rounded-full bg-[#B8501A] hover:bg-[#9D4214] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-md cursor-pointer"
                >
                  <span>Pick Syrup</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleOrderCurrentStack(activeBeat === 'syrup' ? 'double' : 'triple')}
                  className="px-5 py-2.5 rounded-full bg-[#B8501A] hover:bg-[#9D4214] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg cursor-pointer active:scale-95"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>
                    {activeBeat === 'syrup'
                      ? `Order Double (${SYRUPS.find((s) => s.key === selectedSyrup)?.label}) · ₹390`
                      : 'Order Triple Stack · ₹520'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen 8-Beat Story Overlay (/stacks.html) */}
      {fullscreenOpen && (
        <div className="fixed inset-0 z-[80] bg-[#FAF2D8]">
          <button
            type="button"
            onClick={() => setFullscreenOpen(false)}
            className="fixed bottom-5 left-5 z-[90] px-4 py-2 rounded-full bg-[#3F2E12] text-[#FAF2D8] text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-2xl hover:bg-[#B8501A] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Back to Cake Connection</span>
          </button>
          <iframe
            src="/stacks.html"
            title="STACKS Fullscreen Scroll Story"
            className="w-full h-full border-0"
          />
        </div>
      )}
    </section>
  );
};
