import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export interface CupcakeFlavor {
  frosting: string;
  glaze: string;
  sponge: string;
  liner: string;
}

export interface CupcakeStage {
  setFlavor: (flavor: CupcakeFlavor) => void;
  pour: () => void;
  addToppings: () => void;
  reset: () => void;
  dispose: () => void;
}

const TURNS = 3.4;
const SWIRL_BASE_Y = 0.36;
const SWIRL_HEIGHT = 1.12;
const STAR_DEPTH = 0.16;
const MAX_TOPPINGS = 90;

/** Centre line of the piped frosting spiral, t = 0 (outer base) .. 1 (peak). */
function swirlCentre(t: number, out = new THREE.Vector3()) {
  const angle = t * TURNS * Math.PI * 2;
  const radius = 0.74 * Math.pow(1 - t, 0.92);
  return out.set(Math.cos(angle) * radius, SWIRL_BASE_Y + SWIRL_HEIGHT * Math.pow(t, 0.93), -Math.sin(angle) * radius);
}

const swirlThickness = (t: number) => 0.31 * Math.pow(1 - t, 0.62) + 0.012;

/** A point on the frosting surface. phi = 0 faces outward, PI/2 faces up. */
function swirlSurface(t: number, phi: number, lift: number) {
  const centre = swirlCentre(t);
  const outward = new THREE.Vector3(centre.x, 0, centre.z);
  if (outward.lengthSq() < 1e-6) outward.set(1, 0, 0);
  outward.normalize();
  const normal = outward.multiplyScalar(Math.cos(phi)).add(new THREE.Vector3(0, Math.sin(phi), 0)).normalize();
  const reach = swirlThickness(t) * (1 + STAR_DEPTH) + lift;
  return { position: centre.addScaledVector(normal, reach), normal };
}

/** Extrudes a star-tip cross section along the spiral. */
function makeSwirlGeometry() {
  const along = 340;
  const around = 72;
  const positions: number[] = [];
  const indices: number[] = [];
  const up = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i <= along; i++) {
    const t = i / along;
    const centre = swirlCentre(t);
    const tangent = swirlCentre(Math.min(1, t + 0.002)).sub(swirlCentre(Math.max(0, t - 0.002))).normalize();
    const side = new THREE.Vector3().crossVectors(tangent, up).normalize();
    const lift = new THREE.Vector3().crossVectors(side, tangent).normalize();
    const base = swirlThickness(t) * Math.min(1, 0.35 + t * 22);

    for (let j = 0; j <= around; j++) {
      const a = (j / around) * Math.PI * 2;
      const r = base * (1 + STAR_DEPTH * Math.cos(a * 8 + t * 30));
      const p = centre.clone().addScaledVector(side, Math.cos(a) * r).addScaledVector(lift, Math.sin(a) * r);
      positions.push(p.x, p.y, p.z);
    }
  }
  for (let i = 0; i < along; i++) {
    for (let j = 0; j < around; j++) {
      const a = i * (around + 1) + j;
      const b = a + around + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Pleated paper case. */
function makeLinerGeometry() {
  const geo = new THREE.CylinderGeometry(1.02, 0.72, 0.95, 180, 12, true);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const radius = Math.hypot(x, z);
    const pleat = Math.asin(Math.sin(Math.atan2(z, x) * 30)) / (Math.PI / 2);
    const scale = (radius + pleat * 0.032) / radius;
    pos.setX(i, x * scale);
    pos.setZ(i, z * scale);
    if (pos.getY(i) > 0.47) pos.setY(i, pos.getY(i) + pleat * 0.022);
  }
  const flat = geo.toNonIndexed();
  flat.computeVertexNormals();
  geo.dispose();
  return flat;
}

function makeShadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(128, 128, 20, 128, 128, 128);
  g.addColorStop(0, 'rgba(0,0,0,0.6)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

interface Topping {
  mesh: THREE.Mesh;
  target: THREE.Vector3;
  velocity: number;
  delay: number;
  settled: boolean;
}

export function createCupcakeStage(
  host: HTMLElement,
  initial: CupcakeFlavor,
  onToppingCount: (count: number) => void,
): CupcakeStage {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  const canvas = renderer.domElement;
  canvas.style.cssText = 'width:100%;height:100%;display:block';
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 40);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.45;

  const key = new THREE.DirectionalLight('#FFF1DC', 1.9);
  key.position.set(-3, 4.5, 3.5);
  const rim = new THREE.DirectionalLight('#FFC68A', 1.4);
  rim.position.set(4, 2, -3);
  scene.add(key, rim, new THREE.HemisphereLight('#FFF3E4', '#2A1409', 0.35));

  const cupcake = new THREE.Group();
  scene.add(cupcake);

  const linerMat = new THREE.MeshStandardMaterial({ color: initial.liner, roughness: 0.62, side: THREE.DoubleSide });
  const spongeMat = new THREE.MeshStandardMaterial({ color: initial.sponge, roughness: 0.9 });
  const frostingMat = new THREE.MeshPhysicalMaterial({
    color: initial.frosting,
    roughness: 0.55,
    sheen: 0.4,
    sheenColor: new THREE.Color('#FFFFFF'),
    side: THREE.DoubleSide,
  });
  const glazeMat = new THREE.MeshPhysicalMaterial({
    color: initial.glaze,
    roughness: 0.12,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
  });

  const liner = new THREE.Mesh(makeLinerGeometry(), linerMat);
  liner.position.y = -0.37;
  cupcake.add(liner);

  const base = new THREE.Mesh(new THREE.CircleGeometry(0.73, 48), linerMat);
  base.rotation.x = Math.PI / 2;
  base.position.y = -0.845;
  cupcake.add(base);

  const dome = new THREE.LatheGeometry(
    [[0.95, 0.02], [1.07, 0.11], [1.09, 0.19], [1.0, 0.27], [0.76, 0.33], [0.4, 0.38], [0.001, 0.4]].map(
      ([x, y]) => new THREE.Vector2(x, y),
    ),
    72,
  );
  cupcake.add(new THREE.Mesh(dome, spongeMat));

  cupcake.add(new THREE.Mesh(makeSwirlGeometry(), frostingMat));

  // Glaze drizzle: a glossy ribbon zig-zagging across the ridge of the swirl.
  const drizzlePoints: THREE.Vector3[] = [];
  for (let i = 0; i <= 420; i++) {
    const u = i / 420;
    const t = 0.97 - u * 0.9;
    const phi = 0.85 + Math.sin(u * Math.PI * 2 * 21) * 0.62;
    drizzlePoints.push(swirlSurface(t, phi, -0.008).position);
  }
  const drizzleCurve = new THREE.CatmullRomCurve3(drizzlePoints);
  const drizzleGeo = new THREE.TubeGeometry(drizzleCurve, 900, 0.027, 10, false);
  const drizzle = new THREE.Mesh(drizzleGeo, glazeMat);
  cupcake.add(drizzle);

  // The pour: a thin stream from above that follows the drizzle head.
  const streamGeo = new THREE.CylinderGeometry(0.022, 0.03, 1, 12);
  streamGeo.translate(0, 0.5, 0);
  const stream = new THREE.Mesh(streamGeo, glazeMat);
  const bead = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 14), glazeMat);
  cupcake.add(stream, bead);

  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(1.55, 1.48, 0.09, 80),
    new THREE.MeshPhysicalMaterial({ color: '#EADBC6', roughness: 0.22, clearcoat: 0.8 }),
  );
  plate.position.y = -0.9;
  scene.add(plate);

  const shadowTex = makeShadowTexture();
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 2.5),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.852;
  scene.add(shadow);

  // A raspberry crowning the peak.
  const berry = new THREE.Group();
  const drupeGeo = new THREE.SphereGeometry(0.062, 16, 12);
  const berryMat = new THREE.MeshPhysicalMaterial({ color: '#B31F3D', roughness: 0.3, clearcoat: 0.6 });
  for (let i = 0; i < 38; i++) {
    const y = 1 - (i / 37) * 1.75;
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    const a = i * 2.39996;
    const drupe = new THREE.Mesh(drupeGeo, berryMat);
    drupe.position.set(Math.cos(a) * ring * 0.13, y * 0.13, Math.sin(a) * ring * 0.13);
    berry.add(drupe);
  }
  berry.position.set(0, SWIRL_BASE_Y + SWIRL_HEIGHT + 0.04, 0);
  cupcake.add(berry);

  // Toppings: sprinkles, chocolate pearls and gold flakes.
  const sprinkleGeo = new THREE.CapsuleGeometry(0.017, 0.075, 4, 8);
  const pearlGeo = new THREE.SphereGeometry(0.038, 16, 12);
  const flakeGeo = new THREE.OctahedronGeometry(0.045, 0);
  flakeGeo.scale(1, 0.22, 0.8);
  const sprinkleMats = ['#FFF6E8', '#E86C60', '#F2C14E', '#8E6CB5'].map(
    (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.35 }),
  );
  const pearlMat = new THREE.MeshPhysicalMaterial({ color: '#3A1A0C', roughness: 0.2, clearcoat: 1 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#FFCF6B', roughness: 0.25, metalness: 1 });
  const toppings: Topping[] = [];

  const addToppings = () => {
    const batch = Math.min(18, MAX_TOPPINGS - toppings.length);
    for (let i = 0; i < batch; i++) {
      const kind = i % 6;
      const mesh =
        kind === 0
          ? new THREE.Mesh(pearlGeo, pearlMat)
          : kind === 1
            ? new THREE.Mesh(flakeGeo, goldMat)
            : new THREE.Mesh(sprinkleGeo, sprinkleMats[Math.floor(Math.random() * sprinkleMats.length)]);
      const { position, normal } = swirlSurface(0.06 + Math.random() * 0.82, 0.35 + Math.random() * 1.05, 0.006);
      // Lie flat against the frosting, with a random twist.
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
      mesh.rotateY(Math.random() * Math.PI * 2);
      if (kind > 1) mesh.rotateZ(Math.PI / 2);
      mesh.position.copy(position);
      mesh.position.y += 1.4 + Math.random() * 0.5;
      mesh.visible = false;
      cupcake.add(mesh);
      toppings.push({ mesh, target: position, velocity: 0, delay: i * 0.035, settled: false });
    }
    if (batch > 0) onToppingCount(toppings.length);
  };

  let pourProgress = 0;
  let pouring = false;
  const indexCount = drizzleGeo.index!.count;
  const setDrizzle = (progress: number) => {
    drizzleGeo.setDrawRange(0, Math.floor((progress * indexCount) / 60) * 60);
    drizzle.visible = progress > 0;
    const active = pouring && progress > 0 && progress < 1;
    stream.visible = bead.visible = active;
    if (active) {
      const head = drizzleCurve.getPointAt(progress);
      bead.position.copy(head);
      stream.position.copy(head);
      stream.scale.y = 3;
    }
  };

  const pour = () => {
    pourProgress = 0;
    pouring = true;
    if (reducedMotion) {
      pourProgress = 1;
      pouring = false;
    }
    setDrizzle(pourProgress);
  };

  const reset = () => {
    toppings.splice(0).forEach((t) => cupcake.remove(t.mesh));
    pouring = false;
    pourProgress = 0;
    setDrizzle(0);
    onToppingCount(0);
  };
  setDrizzle(0);

  const target = {
    frosting: new THREE.Color(initial.frosting),
    glaze: new THREE.Color(initial.glaze),
    sponge: new THREE.Color(initial.sponge),
    liner: new THREE.Color(initial.liner),
  };
  const setFlavor = (f: CupcakeFlavor) => {
    target.frosting.set(f.frosting);
    target.glaze.set(f.glaze);
    target.sponge.set(f.sponge);
    target.liner.set(f.liner);
  };

  const resize = () => {
    const w = Math.max(1, host.clientWidth);
    const h = Math.max(1, host.clientHeight);
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Pull back on narrow stages so the plate never gets cropped.
    const distance = 7.4 * Math.max(1, 1.05 / camera.aspect);
    camera.position.set(0, 0.3 + distance * 0.34, distance * 0.94);
    camera.lookAt(0, 0.3, 0);
    camera.updateProjectionMatrix();
  };
  resize();
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);

  // Drag to spin; a tap without movement pours.
  let spin = reducedMotion ? 0 : 0.25;
  let dragging = false;
  let lastX = 0;
  let travelled = 0;
  const onDown = (e: PointerEvent) => {
    dragging = true;
    lastX = e.clientX;
    travelled = 0;
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    travelled += Math.abs(dx);
    cupcake.rotation.y += dx * 0.01;
  };
  const onUp = () => {
    if (dragging && travelled < 5) pour();
    dragging = false;
  };
  const onCancel = () => {
    dragging = false;
  };
  canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onCancel);

  let frame = 0;
  let last = 0;
  let greeted = false;
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;

    const ease = 1 - Math.exp(-dt * 7);
    frostingMat.color.lerp(target.frosting, ease);
    glazeMat.color.lerp(target.glaze, ease);
    spongeMat.color.lerp(target.sponge, ease);
    linerMat.color.lerp(target.liner, ease);

    if (pouring) {
      pourProgress = Math.min(1, pourProgress + dt / 3.2);
      setDrizzle(pourProgress);
      if (pourProgress >= 1) {
        pouring = false;
        setDrizzle(1);
      }
    }

    // Hold still-ish while pouring so the stream is easy to follow.
    if (!dragging) cupcake.rotation.y += dt * spin * (pouring ? 0.4 : 1);

    for (const t of toppings) {
      if (t.settled) continue;
      t.delay -= dt;
      if (t.delay > 0) continue;
      t.mesh.visible = true;
      t.velocity += dt * 7;
      t.mesh.position.y -= t.velocity * dt;
      if (t.mesh.position.y <= t.target.y) {
        t.mesh.position.copy(t.target);
        t.settled = true;
      }
    }

    renderer.render(scene, camera);
  };

  const visibility = new IntersectionObserver(
    ([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      if (!greeted) {
        greeted = true;
        pour();
      }
      last = 0;
      frame = requestAnimationFrame(tick);
    },
    { threshold: 0.15 },
  );
  visibility.observe(host);

  const dispose = () => {
    cancelAnimationFrame(frame);
    visibility.disconnect();
    resizeObserver.disconnect();
    canvas.removeEventListener('pointerdown', onDown);
    canvas.removeEventListener('pointermove', onMove);
    canvas.removeEventListener('pointerup', onUp);
    canvas.removeEventListener('pointercancel', onCancel);
    scene.traverse((o) => {
      if (o instanceof THREE.Mesh) o.geometry.dispose();
    });
    [sprinkleGeo, pearlGeo, flakeGeo].forEach((g) => g.dispose());
    [linerMat, spongeMat, frostingMat, glazeMat, berryMat, pearlMat, goldMat, ...sprinkleMats].forEach((m) =>
      m.dispose(),
    );
    (plate.material as THREE.Material).dispose();
    (shadow.material as THREE.Material).dispose();
    shadowTex.dispose();
    env.dispose();
    pmrem.dispose();
    room.dispose();
    renderer.dispose();
    canvas.remove();
  };

  return { setFlavor, pour, addToppings, reset, dispose };
}
