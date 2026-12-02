import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Sparkles, ShoppingBag, Maximize2, X, Droplets, RotateCcw } from 'lucide-react';
import { CakeProduct } from '../types';

interface CupcakeAtelierShowcaseProps {
  onAddToCart: (cake: CakeProduct, weight: string, message?: string) => void;
}

type GlazeKey = 'caramel' | 'cocoa' | 'berry' | 'lilac';

interface GlazeOption {
  id: GlazeKey;
  label: string;
  subtitle: string;
  swatch: string;
  streamColor: string;
  holeColor: string;
  accentColor: string;
}

const GLAZE_OPTIONS: GlazeOption[] = [
  {
    id: 'caramel',
    label: 'Salted Caramel',
    subtitle: 'Slow-cooked amber butter caramel',
    swatch: '#D9A066',
    streamColor: '#D9A066',
    holeColor: '#6B3812',
    accentColor: '#C9894A',
  },
  {
    id: 'cocoa',
    label: 'Belgian 54% Cocoa',
    subtitle: 'Silken Callebaut dark ganache',
    swatch: '#4A2311',
    streamColor: '#562916',
    holeColor: '#2A1208',
    accentColor: '#8B4A2B',
  },
  {
    id: 'berry',
    label: 'Wild Berry Ruby',
    subtitle: 'Mahabaleshwar strawberry reduction',
    swatch: '#D85A6F',
    streamColor: '#E06B7E',
    holeColor: '#7A1727',
    accentColor: '#C92A42',
  },
  {
    id: 'lilac',
    label: 'Lilac Vanilla Taro',
    subtitle: 'Madagascar bean & whipped taro',
    swatch: '#AF97CB',
    streamColor: '#B59BD2',
    holeColor: '#4B2A6E',
    accentColor: '#8E6CB5',
  },
];

const BOX_SIZES = [
  { id: 'box-4', label: 'Box of 4', price: 420 },
  { id: 'box-6', label: 'Box of 6', price: 620 },
  { id: 'box-12', label: 'Party 12', price: 1180 },
] as const;

function drawSparklePath(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.bezierCurveTo(cx + 0.12 * r, cy - 0.3 * r, cx + 0.3 * r, cy - 0.12 * r, cx + r, cy);
  ctx.bezierCurveTo(cx + 0.3 * r, cy + 0.12 * r, cx + 0.12 * r, cy + 0.3 * r, cx, cy + r);
  ctx.bezierCurveTo(cx - 0.12 * r, cy + 0.3 * r, cx - 0.3 * r, cy + 0.12 * r, cx - r, cy);
  ctx.bezierCurveTo(cx - 0.3 * r, cy - 0.12 * r, cx - 0.12 * r, cy - 0.3 * r, cx, cy - r);
  ctx.closePath();
}

function makeFrostingTopTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#F2E6D5';
  ctx.fillRect(0, 0, 512, 512);

  for (let ring = 240; ring >= 36; ring -= 22) {
    ctx.strokeStyle = ring % 44 === 0 ? 'rgba(201,137,74,0.14)' : 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    for (let a = 0; a <= Math.PI * 2.1; a += 0.14) {
      const r = ring + Math.sin(a * 8) * 3.5;
      const x = 256 + Math.cos(a) * r;
      const y = 256 + Math.sin(a) * r;
      if (a === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const g = ctx.createRadialGradient(210, 200, 18, 256, 256, 256);
  g.addColorStop(0, 'rgba(255,255,255,0.22)');
  g.addColorStop(0.6, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(130,85,45,0.22)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  const marks: [number, number, 'sparkle' | 'dots' | 'outlined', number][] = [
    [-0.02, -0.33, 'sparkle', 0.08],
    [0.25, -0.24, 'dots', 0.068],
    [-0.32, -0.12, 'outlined', 0.07],
    [0.3, 0.08, 'sparkle', 0.072],
    [-0.15, 0.14, 'dots', 0.07],
    [0.14, 0.26, 'sparkle', 0.068],
    [-0.31, 0.25, 'sparkle', 0.068],
  ];

  ctx.fillStyle = '#C9894A';
  ctx.strokeStyle = '#C9894A';
  ctx.lineWidth = 3.5;
  for (const [fx, fy, kind, fs] of marks) {
    const cx = (0.5 + fx) * 512;
    const cy = (0.5 + fy) * 512;
    const R = fs * 512;
    if (kind === 'sparkle') {
      drawSparklePath(ctx, cx, cy, R);
      ctx.fill();
    } else if (kind === 'outlined') {
      drawSparklePath(ctx, cx, cy, R);
      ctx.stroke();
    } else {
      for (const [dx, dy] of [[-0.45, 0.3], [0.45, 0.3], [0, -0.4]]) {
        ctx.beginPath();
        ctx.arc(cx + dx * R, cy + dy * R, 0.42 * R, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBakeryToppingsSheet(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  const drawSphere = (cx: number, cy: number, r: number, c0: string, c1: string, c2: string) => {
    const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.08, cx, cy, r);
    g.addColorStop(0, c2);
    g.addColorStop(0.38, c1);
    g.addColorStop(1, c0);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath();
    ctx.ellipse(cx - r * 0.34, cy - r * 0.34, r * 0.18, r * 0.1, -0.7, 0, Math.PI * 2);
    ctx.fill();
  };

  const drawCube = (cx: number, cy: number, sz: number, topC: string, leftC: string, rightC: string) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.18);
    ctx.fillStyle = topC;
    ctx.beginPath();
    ctx.moveTo(0, -sz * 0.56);
    ctx.lineTo(sz * 0.5, -sz * 0.28);
    ctx.lineTo(0, 0);
    ctx.lineTo(-sz * 0.5, -sz * 0.28);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = leftC;
    ctx.beginPath();
    ctx.moveTo(-sz * 0.5, -sz * 0.28);
    ctx.lineTo(0, 0);
    ctx.lineTo(0, sz * 0.56);
    ctx.lineTo(-sz * 0.5, sz * 0.28);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = rightC;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(sz * 0.5, -sz * 0.28);
    ctx.lineTo(sz * 0.5, sz * 0.28);
    ctx.lineTo(0, sz * 0.56);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  drawSphere(128, 128, 90, '#2A1208', '#4A200E', '#9C5E35');
  drawSphere(384, 128, 90, '#7A1727', '#C92A42', '#FF9EAD');
  drawCube(128, 384, 105, '#F5C66E', '#D9923B', '#A35E18');
  drawCube(384, 384, 105, '#DFCBF2', '#B797D8', '#7B54A6');

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export const CupcakeAtelierShowcase: React.FC<CupcakeAtelierShowcaseProps> = ({
  onAddToCart,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);

  const [selectedGlaze, setSelectedGlaze] = useState<GlazeKey>('caramel');
  const [selectedBox, setSelectedBox] = useState<(typeof BOX_SIZES)[number]>(BOX_SIZES[1]);
  const [boxNote, setBoxNote] = useState('');
  const [isPoured, setIsPoured] = useState(false);
  const [dropCount, setDropCount] = useState(0);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);

  const activeGlaze = GLAZE_OPTIONS.find((g) => g.id === selectedGlaze) || GLAZE_OPTIONS[0];
  const glazeRef = useRef(activeGlaze);
  glazeRef.current = activeGlaze;

  const pourActionRef = useRef<{
    triggerPour: () => void;
    resetCupcake: () => void;
    rainToppings: (cx?: number, cy?: number) => void;
  } | null>(null);

  // Sync Escape for fullscreen WebGL modal
  useEffect(() => {
    if (!fullscreenOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreenOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreenOpen]);

  // Listen to cart messages if user clicks actions in fullscreen /pearl-tea.html
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (e.data?.type === 'CAKE_CONNECTION_CLOSE_MODAL') {
        setFullscreenOpen(false);
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  // Three.js WebGL interactive cupcake stage (runs only while visible)
  useEffect(() => {
    const host = canvasHostRef.current;
    const section = sectionRef.current;
    if (!host || !section) return;

    let disposed = false;
    let isVisible = false;
    let rafId = 0;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    const cupScene = new THREE.Scene();
    const fgScene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 30);
    camera.position.set(0, 0.25, 5.2);
    camera.lookAt(0, -0.05, 0);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    cupScene.environment = envRT.texture;
    cupScene.environmentIntensity = 0.65;

    const hemi = new THREE.HemisphereLight('#FFF5E6', '#2B1409', 0.75);
    cupScene.add(hemi);
    const keyLight = new THREE.DirectionalLight('#FFFFFF', 1.25);
    keyLight.position.set(-2.5, 4, 5);
    cupScene.add(keyLight);
    const rimLight = new THREE.DirectionalLight('#FFD7A8', 0.65);
    rimLight.position.set(3.5, -1, 3);
    cupScene.add(rimLight);

    // Offscreen RenderTargets for silky 2D Metaball Glaze Cascade
    const makeRT = (w: number, h: number) =>
      new THREE.WebGLRenderTarget(Math.max(4, w), Math.max(4, h), {
        type: THREE.HalfFloatType,
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
      });
    const baseRT = makeRT(700, 460);
    const liqRT = makeRT(350, 230);

    // 3D Cupcake assembly (smooth fluted wrapper, cocoa sponge crown, piped cream collar)
    const cupRoot = new THREE.Group();
    cupRoot.rotation.x = 0.82;
    cupRoot.position.y = 0.38;
    cupScene.add(cupRoot);

    const linerGeo = new THREE.CylinderGeometry(1.03, 0.72, 1.12, 88, 1, false);
    const pos = linerGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i), vz = pos.getZ(i);
      const rad = Math.hypot(vx, vz);
      if (rad > 0.1) {
        const ang = Math.atan2(vz, vx);
        const sc = (rad + Math.cos(ang * 24) * 0.026) / rad;
        pos.setX(i, vx * sc);
        pos.setZ(i, vz * sc);
      }
    }
    linerGeo.computeVertexNormals();
    const linerMat = new THREE.MeshStandardMaterial({ color: '#C9894A', roughness: 0.42, metalness: 0.04 });
    const liner = new THREE.Mesh(linerGeo, linerMat);
    liner.position.y = -0.68;
    cupRoot.add(liner);

    const spongeGeo = new THREE.SphereGeometry(0.99, 48, 22, 0, Math.PI * 2, 0, Math.PI * 0.52);
    spongeGeo.scale(1, 0.2, 1);
    const sponge = new THREE.Mesh(
      spongeGeo,
      new THREE.MeshStandardMaterial({ color: '#4A2311', roughness: 0.78 })
    );
    sponge.position.y = -0.22;
    cupRoot.add(sponge);

    const collarMat = new THREE.MeshStandardMaterial({ color: '#F2E6D5', roughness: 0.44 });
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.125, 24, 80), collarMat);
    collar.rotation.x = Math.PI * 0.5;
    collar.position.y = -0.04;
    cupRoot.add(collar);

    const frostTex = makeFrostingTopTexture();
    const lidMat = new THREE.MeshStandardMaterial({ map: frostTex, roughness: 0.44 });
    const lid = new THREE.Mesh(new THREE.CircleGeometry(0.96, 64), lidMat);
    lid.rotation.x = -Math.PI * 0.5;
    lid.position.y = 0.005;
    cupRoot.add(lid);

    const holeMat = new THREE.MeshBasicMaterial({ color: glazeRef.current.holeColor });
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.19, 36), holeMat);
    hole.rotation.x = -Math.PI * 0.5;
    hole.position.y = 0.009;
    hole.scale.setScalar(0.001);
    cupRoot.add(hole);

    // Golden Caramel Drizzler Stick
    const toolAxis = new THREE.Group();
    toolAxis.rotation.y = 0.24 * Math.PI;
    cupRoot.add(toolAxis);

    const toolGroup = new THREE.Group();
    const stickMat = new THREE.MeshPhysicalMaterial({
      color: '#C98A4E',
      roughness: 0.26,
      clearcoat: 0.65,
      side: THREE.DoubleSide,
    });
    const stickGeo = new THREE.CylinderGeometry(0.095, 0.085, 1.3, 32, 1, true);
    stickGeo.translate(0, 0.65, 0);
    toolGroup.add(new THREE.Mesh(stickGeo, stickMat));
    toolGroup.position.set(0.32, 0.06, 0.04);
    toolGroup.rotation.z = -0.72;
    toolAxis.add(toolGroup);

    // Metaball Glaze Density Particle System (fuses cleanly into silky liquid stream!)
    const MAX_GLAZE_PTS = 160;
    const liqPositions = new Float32Array(MAX_GLAZE_PTS * 3);
    const liqSizes = new Float32Array(MAX_GLAZE_PTS);
    const liqGeo = new THREE.BufferGeometry();
    liqGeo.setAttribute('position', new THREE.BufferAttribute(liqPositions, 3));
    liqGeo.setAttribute('aSize', new THREE.BufferAttribute(liqSizes, 1));

    const liqScene = new THREE.Scene();
    const orthoCam = new THREE.OrthographicCamera(0, 1, 1, 0, -1, 1);
    const liqPtMat = new THREE.ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uDpr: { value: 1 } },
      vertexShader: `
        attribute float aSize;
        uniform float uDpr;
        void main() {
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy, 0.0, 1.0);
          gl_PointSize = aSize * uDpr;
        }
      `,
      fragmentShader: `
        void main() {
          float r = length(gl_PointCoord - 0.5) * 2.0;
          if (r > 1.0) discard;
          float d = exp(-r * r * 3.1);
          gl_FragColor = vec4(d, d, d, 1.0);
        }
      `,
    });
    const liqPoints = new THREE.Points(liqGeo, liqPtMat);
    liqPoints.frustumCulled = false;
    liqScene.add(liqPoints);

    // Metaball Liquid Composite Pass (Base 3D Cupcake + Silky Glaze Ribbon + Studio Gloss)
    const compScene = new THREE.Scene();
    const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const compMat = new THREE.ShaderMaterial({
      uniforms: {
        uBase: { value: baseRT.texture },
        uLiq: { value: liqRT.texture },
        uGlazeCol: { value: new THREE.Color(glazeRef.current.streamColor) },
        uShadowCol: { value: new THREE.Color(glazeRef.current.holeColor) },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uBase;
        uniform sampler2D uLiq;
        uniform vec3 uGlazeCol;
        uniform vec3 uShadowCol;
        varying vec2 vUv;
        void main() {
          vec4 base = texture2D(uBase, vUv);
          float d = texture2D(uLiq, vUv).r;
          float px = 0.0025;
          float dR = texture2D(uLiq, vUv + vec2(px, 0.0)).r;
          float dL = texture2D(uLiq, vUv - vec2(px, 0.0)).r;
          float dU = texture2D(uLiq, vUv + vec2(0.0, px)).r;
          float dD = texture2D(uLiq, vUv - vec2(0.0, px)).r;

          float alpha = smoothstep(0.42, 0.48, d);
          // Smooth meniscus bevel + specular highlight streak on viscous glaze
          float rimL = clamp((d - dL) * 2.4, 0.0, 1.0);
          float rimU = clamp((d - dU) * 1.6, 0.0, 1.0);
          float depthGrad = smoothstep(0.42, 1.35, d);
          float spec = smoothstep(0.55, 0.95, rimL * 0.75 + (1.0 - depthGrad) * 0.45) * 0.24;

          vec3 liquid = mix(uShadowCol * 0.9 + uGlazeCol * 0.25, uGlazeCol, mix(0.62, 1.0, depthGrad));
          liquid = mix(liquid, uGlazeCol * 1.18 + vec3(0.12, 0.09, 0.06), clamp(rimU * 0.55 + spec, 0.0, 0.45));

          vec3 col = mix(base.rgb, liquid, alpha);
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }
      `,
    });
    compScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), compMat));

    interface GlazeParticle {
      active: boolean;
      x: number;
      y: number;
      vx: number;
      vy: number;
      baseSize: number;
      wobblePhase: number;
    }
    const glazeParticles: GlazeParticle[] = Array.from({ length: MAX_GLAZE_PTS }, () => ({
      active: false,
      x: -2,
      y: -2,
      vx: 0,
      vy: 0,
      baseSize: 0,
      wobblePhase: 0,
    }));

    // Glossy Dark Chocolate Pearls inside the Glaze (crisp textured sprites, zero polygon facets)
    const toppingSheet = makeBakeryToppingsSheet();
    interface StreamPearl {
      sprite: THREE.Sprite;
      active: boolean;
      x: number;
      y: number;
      vx: number;
      vy: number;
    }
    const streamPearls: StreamPearl[] = [];
    const pearlTex = toppingSheet.clone();
    pearlTex.needsUpdate = true;
    pearlTex.repeat.set(0.5, 0.5);
    pearlTex.offset.set(0, 0.5); // Dark chocolate sphere quadrant
    for (let i = 0; i < 14; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: pearlTex, transparent: true }));
      sp.visible = false;
      sp.position.z = 1.08;
      fgScene.add(sp);
      streamPearls.push({ sprite: sp, active: false, x: 0, y: 0, vx: 0, vy: 0 });
    }

    // Interactive Falling Bakery Toppings (circle collisions inside canvas)
    interface ToppingItem {
      sprite: THREE.Sprite;
      active: boolean;
      x: number;
      y: number;
      vx: number;
      vy: number;
      rot: number;
      vrot: number;
      r: number;
    }
    const toppings: ToppingItem[] = [];
    for (let i = 0; i < 48; i++) {
      const kind = i % 4;
      const texClone = toppingSheet.clone();
      texClone.needsUpdate = true;
      texClone.repeat.set(0.5, 0.5);
      texClone.offset.set((kind % 2) * 0.5, kind < 2 ? 0.5 : 0);
      const mat = new THREE.SpriteMaterial({ map: texClone, transparent: true });
      const sp = new THREE.Sprite(mat);
      sp.visible = false;
      sp.position.z = 1.15;
      fgScene.add(sp);
      toppings.push({
        sprite: sp,
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        rot: 0,
        vrot: 0,
        r: 0.17,
      });
    }

    let pourState: 'idle' | 'plunging' | 'pouring' = 'idle';
    let plungeElapsed = 0;
    let streamSpawnAcc = 0;
    let pearlSpawnAcc = 0;
    let pointerX = 0;
    let pointerY = 0;
    let stageW = 700;
    let stageH = 460;
    const holeWorldPos = new THREE.Vector3();

    const triggerPour = () => {
      if (pourState === 'idle') {
        pourState = 'plunging';
        plungeElapsed = 0;
        setIsPoured(true);
      } else {
        rainToppings(0, 0.9);
      }
    };

    const resetCupcake = () => {
      pourState = 'idle';
      plungeElapsed = 0;
      hole.scale.setScalar(0.001);
      toolGroup.visible = true;
      toolGroup.position.set(0.32, 0.06, 0.04);
      toolGroup.rotation.z = -0.72;
      glazeParticles.forEach((p, idx) => {
        p.active = false;
        liqPositions[idx * 3] = -2;
        liqPositions[idx * 3 + 1] = -2;
        liqSizes[idx] = 0;
      });
      liqGeo.attributes.position.needsUpdate = true;
      liqGeo.attributes.aSize.needsUpdate = true;
      streamPearls.forEach((p) => {
        p.active = false;
        p.sprite.visible = false;
      });
      toppings.forEach((t) => {
        t.active = false;
        t.sprite.visible = false;
      });
      setIsPoured(false);
      setDropCount(0);
    };

    const rainToppings = (cx = 0, cy = 1.1) => {
      let spawned = 0;
      for (const item of toppings) {
        if (!item.active && spawned < 6) {
          item.active = true;
          item.x = cx + (Math.random() - 0.5) * 0.7;
          item.y = cy + Math.random() * 0.4;
          item.vx = (Math.random() - 0.5) * 1.4;
          item.vy = -0.3 - Math.random() * 0.6;
          item.rot = Math.random() * Math.PI * 2;
          item.vrot = (Math.random() - 0.5) * 4;
          item.sprite.scale.setScalar(item.r * 2);
          item.sprite.visible = true;
          spawned++;
        }
      }
      if (spawned > 0) {
        setDropCount((c) => c + spawned);
      }
    };

    pourActionRef.current = { triggerPour, resetCupcake, rainToppings };

    const handleResize = () => {
      if (!host) return;
      stageW = Math.max(200, host.clientWidth);
      stageH = Math.max(200, host.clientHeight);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      renderer.setPixelRatio(dpr);
      renderer.setSize(stageW, stageH, false);
      camera.aspect = stageW / stageH;
      camera.updateProjectionMatrix();
      baseRT.setSize(Math.round(stageW * dpr), Math.round(stageH * dpr));
      liqRT.setSize(Math.max(64, Math.round(stageW * 0.55)), Math.max(64, Math.round(stageH * 0.55)));
      liqPtMat.uniforms.uDpr.value = 0.55;
    };
    handleResize();

    const ro = new ResizeObserver(handleResize);
    ro.observe(host);

    const onPointerMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * -2;
    };
    host.addEventListener('pointermove', onPointerMove);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    io.observe(section);

    let prev = performance.now();
    const animate = (now: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      if (!isVisible) {
        prev = now;
        return;
      }

      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;

      // Keep shader colors aligned to selected glaze
      compMat.uniforms.uGlazeCol.value.lerp(new THREE.Color(glazeRef.current.streamColor), 0.14);
      compMat.uniforms.uShadowCol.value.lerp(new THREE.Color(glazeRef.current.holeColor), 0.14);
      holeMat.color.lerp(new THREE.Color(glazeRef.current.holeColor), 0.14);

      // Gentle cursor tilt on cupcake
      cupRoot.rotation.y += (pointerX * 0.22 - cupRoot.rotation.y) * 0.06;
      cupRoot.rotation.x += (0.82 - pointerY * 0.08 - cupRoot.rotation.x) * 0.06;

      if (pourState === 'plunging') {
        plungeElapsed += dt;
        const p = Math.min(1, plungeElapsed / 0.85);
        if (p < 0.45) {
          const u = p / 0.45;
          const e = 1 - Math.pow(1 - u, 3);
          toolGroup.position.set(0.32 * (1 - e), 0.06 + 0.18 * e, 0.04 * (1 - e));
          toolGroup.rotation.z = -0.72 * (1 - e);
        } else {
          const u = (p - 0.45) / 0.55;
          const e = u * u * u;
          toolGroup.position.y = 0.24 - 1.55 * e;
          hole.scale.setScalar(Math.max(0.001, Math.min(1, (u - 0.15) * 1.4)));
        }
        if (p >= 1) {
          pourState = 'pouring';
          toolGroup.visible = false;
        }
      }

      // Project molten glaze hole coordinates cleanly into normalized UV space [0..1]
      cupScene.updateMatrixWorld();
      hole.getWorldPosition(holeWorldPos);
      holeWorldPos.project(camera);
      const holeUvX = (holeWorldPos.x + 1) * 0.5;
      const holeUvY = (holeWorldPos.y + 1) * 0.5;

      if (pourState === 'pouring') {
        hole.scale.setScalar(1);
        streamSpawnAcc += dt * 42;
        while (streamSpawnAcc >= 1) {
          streamSpawnAcc -= 1;
          const idle = glazeParticles.find((d) => !d.active);
          if (idle) {
            idle.active = true;
            idle.x = holeUvX + (Math.random() - 0.5) * 0.015;
            idle.y = holeUvY;
            idle.vx = (Math.random() - 0.5) * 0.025;
            idle.vy = -0.34 - Math.random() * 0.14;
            idle.baseSize = Math.min(stageW, stageH) * (0.20 + Math.random() * 0.08);
            idle.wobblePhase = Math.random() * Math.PI * 2;
          }
        }

        pearlSpawnAcc += dt * 4.5;
        while (pearlSpawnAcc >= 1) {
          pearlSpawnAcc -= 1;
          const idleP = streamPearls.find((p) => !p.active);
          if (idleP) {
            idleP.active = true;
            idleP.x = (Math.random() - 0.5) * 0.24;
            idleP.y = 0.34;
            idleP.vx = (Math.random() - 0.5) * 0.16;
            idleP.vy = -1.05 - Math.random() * 0.45;
            const s = 0.11 + Math.random() * 0.07;
            idleP.sprite.scale.setScalar(s);
            idleP.sprite.visible = true;
          }
        }
      }

      // Update silky metaball glaze cascade particles
      let liqDirty = false;
      for (let i = 0; i < MAX_GLAZE_PTS; i++) {
        const p = glazeParticles[i];
        if (!p.active) continue;
        liqDirty = true;
        p.vy -= 0.38 * dt;
        p.x += (p.vx + Math.sin(now * 0.004 + p.wobblePhase) * 0.022) * dt;
        p.y += p.vy * dt;
        const fallen = Math.max(0, holeUvY - p.y);
        liqPositions[i * 3] = p.x;
        liqPositions[i * 3 + 1] = p.y;
        liqSizes[i] = p.baseSize * (1 + fallen * 0.72);
        if (p.y < -0.15) {
          p.active = false;
          liqPositions[i * 3] = -2;
          liqPositions[i * 3 + 1] = -2;
          liqSizes[i] = 0;
        }
      }
      if (liqDirty) {
        liqGeo.attributes.position.needsUpdate = true;
        liqGeo.attributes.aSize.needsUpdate = true;
      }

      // Update chocolate drops inside glaze stream
      for (const sp of streamPearls) {
        if (!sp.active) continue;
        sp.vy -= 1.6 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.sprite.position.set(sp.x, sp.y, 1.08);
        if (sp.y < -1.55) {
          sp.active = false;
          sp.sprite.visible = false;
        }
      }

      // Update toppings physics (floor at y = -1.16)
      const floorY = -1.16;
      const wallX = 1.65;
      for (let i = 0; i < toppings.length; i++) {
        const a = toppings[i];
        if (!a.active) continue;
        a.vy -= 3.6 * dt;
        a.x += a.vx * dt;
        a.y += a.vy * dt;
        a.rot += a.vrot * dt;

        if (a.y < floorY) {
          a.y = floorY;
          a.vy = Math.abs(a.vy) < 0.35 ? 0 : -a.vy * 0.32;
          a.vx *= 0.88;
          a.vrot *= 0.7;
        }
        if (a.x < -wallX) { a.x = -wallX; a.vx = Math.abs(a.vx) * 0.5; }
        if (a.x > wallX) { a.x = wallX; a.vx = -Math.abs(a.vx) * 0.5; }

        for (let j = i + 1; j < toppings.length; j++) {
          const b = toppings[j];
          if (!b.active) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          const minD = a.r + b.r;
          if (dist > 0.0001 && dist < minD) {
            const nx = dx / dist, ny = dy / dist;
            const ov = (minD - dist) * 0.5;
            a.x -= nx * ov; a.y -= ny * ov;
            b.x += nx * ov; b.y += ny * ov;
            a.vx *= 0.92; b.vx *= 0.92;
          }
        }

        a.sprite.position.set(a.x, a.y, 1.15);
        (a.sprite.material as THREE.SpriteMaterial).rotation = a.rot;
      }

      // 4-Pass Seamless Render:
      // 1) 3D Cupcake into baseRT
      renderer.autoClear = true;
      renderer.setClearColor(0x150803, 1);
      renderer.setRenderTarget(baseRT);
      renderer.clear();
      renderer.render(cupScene, camera);

      // 2) Metaball Liquid Density Field into liqRT
      renderer.setClearColor(0x000000, 1);
      renderer.setRenderTarget(liqRT);
      renderer.clear();
      renderer.render(liqScene, orthoCam);

      // 3) Smooth Metaball Composite to Screen
      renderer.setRenderTarget(null);
      renderer.clear();
      renderer.render(compScene, fsCam);

      // 4) Glossy Chocolate Pearls & Bakery Toppings Sprites Overlay
      renderer.autoClear = false;
      renderer.clearDepth();
      renderer.render(fgScene, camera);
      renderer.autoClear = true;
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener('pointermove', onPointerMove);
      baseRT.dispose();
      liqRT.dispose();
      envRT.dispose();
      pmrem.dispose();
      roomEnv.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleOrderBox = () => {
    const unitProduct: CakeProduct = {
      id: `cupcake-atelier-${selectedGlaze}-${selectedBox.id}`,
      name: `Frost & Pour Cupcake Box (${activeGlaze.label})`,
      category: 'cupcakes',
      tagline: `Hand-piped buttercream with ${activeGlaze.label} core & luxury bakery toppings`,
      description: `100% eggless artisan Belgian sponge cupcakes topped with swirled cream frosting, ${activeGlaze.label.toLowerCase()} pour core, truffles, and meringue jewels.`,
      basePrice: selectedBox.price,
      originalPrice: Math.round(selectedBox.price * 1.18),
      rating: 4.96,
      reviewsCount: 164,
      image: 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?auto=format&fit=crop&w=900&q=80',
      prepTime: 'Piped Fresh (35m)',
      flavors: [activeGlaze.label, 'Belgian Truffles', 'Madagascar Buttercream'],
      allergens: ['Dairy', 'Gluten', '100% Eggless'],
      weights: [{ weight: `${selectedBox.label} · ${activeGlaze.label}`, priceMultiplier: 1 }],
    };
    onAddToCart(unitProduct, `${selectedBox.label} · ${activeGlaze.label}`, boxNote.trim() || undefined);
    setBoxNote('');
  };

  return (
    <section
      ref={sectionRef}
      id="cupcake-atelier"
      className="relative bg-[#1B0B04] text-[#F2E6D5] py-16 md:py-24 overflow-hidden border-y border-[#3B1E10] scroll-mt-16"
    >
      {/* Subtle Ambient Warm Glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 28% 50%, rgba(217,160,102,0.16) 0%, transparent 56%), radial-gradient(circle at 85% 20%, rgba(175,151,203,0.12) 0%, transparent 45%)',
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10">
        {/* Top Utility Strip inside Atelier */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8 pb-4 border-b border-[#D9A066]/20">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full bg-[#D9A066] text-[#1B0B04] font-mono text-[10px] font-bold uppercase tracking-[0.18em]">
              Interactive 3D WebGL
            </span>
            <span className="font-mono text-xs text-[#D9A066]/90 tracking-wider uppercase">
              Frost Responsibly · 100% Eggless Cupcake Bar
            </span>
          </div>

          <button
            type="button"
            onClick={() => setFullscreenOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#2A1308] hover:bg-[#3A1C0E] border border-[#D9A066]/40 text-[#D9A066] text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Open Fullscreen 3D Experience</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Real-Time Interactive Three.js 3D Cupcake Canvas */}
          <div className="lg:col-span-7 relative">
            <div className="relative rounded-3xl bg-[#150803] border border-[#D9A066]/25 shadow-[0_30px_80px_rgba(0,0,0,0.55)] overflow-hidden">
              {/* Background Vertical Editorial Stamp */}
              <div className="pointer-events-none select-none absolute inset-y-0 left-4 flex items-center opacity-15">
                <span className="font-serif text-6xl sm:text-7xl font-black tracking-tight text-[#D9A066] -rotate-90 origin-center whitespace-nowrap">
                  FROST
                </span>
              </div>
              <div className="pointer-events-none select-none absolute inset-y-0 right-4 flex items-center opacity-15">
                <span className="font-serif text-6xl sm:text-7xl font-black tracking-tight text-[#D9A066] rotate-90 origin-center whitespace-nowrap">
                  CAKE
                </span>
              </div>

              {/* 100% Eggless Starburst Badge */}
              <div className="absolute top-4 left-4 z-20 px-3 py-1.5 rounded-full bg-[#D9A066] text-[#1B0B04] text-[10px] font-extrabold uppercase tracking-wider shadow-md flex items-center gap-1.5">
                <Sparkles className="w-3 h-3" />
                <span>Belgian Cocoa · Piped Live</span>
              </div>

              {/* Top-Right Sprinkle Counter */}
              {dropCount > 0 && (
                <div className="absolute top-4 right-4 z-20 px-3 py-1.5 rounded-full bg-[#4B2A6E] text-[#F2E6D5] text-[10px] font-bold uppercase tracking-wider shadow-md border border-[#AF97CB]/40">
                  {dropCount} Toppings Dropped
                </div>
              )}

              {/* WebGL Canvas Host */}
              <div
                ref={canvasHostRef}
                onClick={() => pourActionRef.current?.triggerPour()}
                className="w-full h-[380px] sm:h-[460px] cursor-pointer touch-pan-y"
                title="Click to plunge drizzler & pour warm glaze"
              />

              {/* Interactive Action HUD at bottom of Stage */}
              <div className="p-4 sm:px-6 bg-[#1F0D05]/95 border-t border-[#D9A066]/20 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => pourActionRef.current?.triggerPour()}
                    className="px-4 py-2 rounded-full bg-[#D9A066] hover:bg-[#E5B079] text-[#1B0B04] font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 shadow cursor-pointer active:scale-95"
                  >
                    <Droplets className="w-3.5 h-3.5" />
                    <span>{isPoured ? 'Extra Glaze Splash' : 'Pour the Glaze'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => pourActionRef.current?.rainToppings()}
                    className="px-4 py-2 rounded-full bg-[#4B2A6E] hover:bg-[#5B3584] text-[#F2E6D5] border border-[#AF97CB]/40 font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#AF97CB]" />
                    <span>Drop Toppings</span>
                  </button>
                </div>

                {isPoured && (
                  <button
                    type="button"
                    onClick={() => pourActionRef.current?.resetCupcake()}
                    className="px-3 py-2 rounded-full bg-white/5 hover:bg-white/10 text-[#D9A066] text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Cup</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right: Glaze Customization & Instant Add-to-Cart */}
          <div className="lg:col-span-5 flex flex-col items-start">
            <span className="font-script text-3xl text-[#D9A066] mb-1">
              Artisan Cupcake Atelier
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F2E6D5] tracking-tight leading-[1.08] mb-3">
              Warm Pour Core.<br />
              <span className="text-[#D9A066]">Piped to Order.</span>
            </h2>
            <p className="text-sm text-[#D7C6B6] leading-relaxed mb-6">
              Tap the 3D cupcake to plunge the caramel drizzler, release molten glaze ribbons, and customize your box with Callebaut truffles &amp; meringue toppings.
            </p>

            {/* Step 1: Glaze Selector */}
            <div className="w-full mb-5">
              <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#D9A066] mb-2.5">
                1. Choose Molten Core &amp; Glaze
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {GLAZE_OPTIONS.map((opt) => {
                  const active = selectedGlaze === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedGlaze(opt.id)}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                        active
                          ? 'bg-[#2C140A] border-[#D9A066] shadow-[0_0_20px_rgba(217,160,102,0.2)]'
                          : 'bg-[#1F0D05] border-[#D9A066]/20 hover:border-[#D9A066]/50'
                      }`}
                    >
                      <span
                        className="w-5 h-5 rounded-full shrink-0 border border-white/30"
                        style={{ backgroundColor: opt.swatch }}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#F2E6D5] truncate">{opt.label}</div>
                        <div className="text-[10px] text-[#B9A493] truncate">{opt.subtitle}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Box Pack Size */}
            <div className="w-full mb-5">
              <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#D9A066] mb-2.5">
                2. Select Tasting Box Size
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {BOX_SIZES.map((sz) => {
                  const active = selectedBox.id === sz.id;
                  return (
                    <button
                      key={sz.id}
                      type="button"
                      onClick={() => setSelectedBox(sz)}
                      className={`py-2.5 px-3 rounded-xl border text-center transition-all cursor-pointer ${
                        active
                          ? 'bg-[#D9A066] text-[#1B0B04] border-[#D9A066] font-bold shadow'
                          : 'bg-[#1F0D05] text-[#F2E6D5] border-[#D9A066]/20 hover:border-[#D9A066]/50'
                      }`}
                    >
                      <div className="text-xs font-bold">{sz.label}</div>
                      <div className={`text-[11px] font-mono ${active ? 'text-[#1B0B04]/80' : 'text-[#D9A066]'}`}>
                        ₹{sz.price}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Box Note + CTA */}
            <div className="w-full space-y-3">
              <input
                type="text"
                value={boxNote}
                onChange={(e) => setBoxNote(e.target.value)}
                placeholder="Optional ribbon note (e.g. Happy Birthday Ananya!)"
                className="w-full px-4 py-2.5 rounded-xl bg-[#1F0D05] border border-[#D9A066]/25 text-xs text-[#F2E6D5] placeholder:text-[#8E7766] focus:outline-none focus:border-[#D9A066]"
              />

              <button
                type="button"
                onClick={handleOrderBox}
                className="w-full py-3.5 px-6 rounded-full bg-[#D9A066] hover:bg-[#E7B179] text-[#1B0B04] font-bold text-xs uppercase tracking-widest transition-all shadow-xl flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  Order {selectedBox.label} ({activeGlaze.label}) · ₹{selectedBox.price}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen WebGL Scroll Story Modal (/pearl-tea.html) */}
      {fullscreenOpen && (
        <div className="fixed inset-0 z-[80] bg-[#1B0B04]">
          <button
            type="button"
            onClick={() => setFullscreenOpen(false)}
            className="fixed top-4 right-4 z-[90] px-4 py-2 rounded-full bg-[#1B0B04]/90 text-[#F2E6D5] border border-[#D9A066] text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-2xl hover:bg-[#D9A066] hover:text-[#1B0B04] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Back to Website</span>
          </button>
          <iframe
            src="/pearl-tea.html"
            title="Cake Connection Fullscreen Cupcake WebGL Atelier"
            className="w-full h-full border-0"
          />
        </div>
      )}
    </section>
  );
};
