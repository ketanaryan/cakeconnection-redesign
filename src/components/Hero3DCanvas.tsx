import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export type HeroSceneId = 'velvet-crumb' | 'perfect-cheesecake' | 'cacao-floral';

interface Hero3DCanvasProps {
  sceneId: HeroSceneId;
}

/**
 * Helper to create a lathe-turned white porcelain cake pedestal.
 */
function createPorcelainPedestal(): THREE.Group {
  const group = new THREE.Group();
  const porcelainMat = new THREE.MeshPhysicalMaterial({
    color: 0xfbf9f5,
    roughness: 0.14,
    metalness: 0.02,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
  });

  // Pedestal profile points (x = radius, y = height)
  const points = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(1.05, 0),
    new THREE.Vector2(1.02, 0.08),
    new THREE.Vector2(0.45, 0.16),
    new THREE.Vector2(0.28, 0.45),
    new THREE.Vector2(0.32, 0.85),
    new THREE.Vector2(1.95, 1.02),
    new THREE.Vector2(2.02, 1.08),
    new THREE.Vector2(1.98, 1.14),
    new THREE.Vector2(0, 1.14),
  ];

  const latheGeo = new THREE.LatheGeometry(points, 64);
  const pedestal = new THREE.Mesh(latheGeo, porcelainMat);
  pedestal.castShadow = true;
  pedestal.receiveShadow = true;
  group.add(pedestal);

  // Subtle gold rim accent on the plate edge
  const rimGeo = new THREE.TorusGeometry(1.99, 0.018, 12, 64);
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd4a373,
    metalness: 0.9,
    roughness: 0.22,
  });
  const rim = new THREE.Mesh(rimGeo, goldMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.11;
  group.add(rim);

  return group;
}

/**
 * Helper to create glossy chocolate drip beads around a cake tier rim.
 */
function createGanacheDrips(
  radius: number,
  topY: number,
  count: number,
  dripColor: number
): THREE.Group {
  const drips = new THREE.Group();
  const dripMat = new THREE.MeshPhysicalMaterial({
    color: dripColor,
    roughness: 0.1,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });

  // Top glossy ganache disc
  const capGeo = new THREE.CylinderGeometry(radius + 0.015, radius + 0.015, 0.06, 64);
  const cap = new THREE.Mesh(capGeo, dripMat);
  cap.position.y = topY - 0.01;
  cap.castShadow = true;
  drips.add(cap);

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const len = 0.22 + ((i * 7) % 5) * 0.11;
    const dripGeo = new THREE.CapsuleGeometry(0.055, len, 8, 12);
    const drip = new THREE.Mesh(dripGeo, dripMat);
    drip.position.set(
      Math.cos(angle) * (radius + 0.005),
      topY - len * 0.55 - 0.02,
      Math.sin(angle) * (radius + 0.005)
    );
    drip.castShadow = true;
    drips.add(drip);
  }

  return drips;
}

/**
 * Helper to create a 3D French Macaron.
 */
function createMacaron(shellColor: number, creamColor = 0xfff6eb): THREE.Group {
  const macaron = new THREE.Group();
  const shellMat = new THREE.MeshPhysicalMaterial({
    color: shellColor,
    roughness: 0.35,
    clearcoat: 0.2,
  });
  const creamMat = new THREE.MeshStandardMaterial({
    color: creamColor,
    roughness: 0.5,
  });

  const shellGeo = new THREE.SphereGeometry(0.24, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55);
  const topShell = new THREE.Mesh(shellGeo, shellMat);
  topShell.scale.set(1, 0.55, 1);
  topShell.position.y = 0.04;
  macaron.add(topShell);

  const bottomShell = new THREE.Mesh(shellGeo, shellMat);
  bottomShell.rotation.x = Math.PI;
  bottomShell.scale.set(1, 0.55, 1);
  bottomShell.position.y = -0.04;
  macaron.add(bottomShell);

  const fillingGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.07, 24);
  const filling = new THREE.Mesh(fillingGeo, creamMat);
  macaron.add(filling);

  return macaron;
}

/**
 * Helper to create a 3D Strawberry or Blueberry.
 */
function createBerry(type: 'strawberry' | 'blueberry'): THREE.Group {
  const group = new THREE.Group();
  if (type === 'blueberry') {
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0x263159,
      roughness: 0.28,
      clearcoat: 0.45,
    });
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 16), mat);
    berry.scale.set(1, 0.88, 1);
    berry.castShadow = true;
    group.add(berry);
  } else {
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0xb91c1c,
      roughness: 0.25,
      clearcoat: 0.6,
    });
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.28, 18), mat);
    body.rotation.x = Math.PI;
    body.castShadow = true;
    group.add(body);

    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.6 });
    const leaf = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.02, 0.04, 6), leafMat);
    leaf.position.y = 0.14;
    group.add(leaf);
  }
  return group;
}

export const Hero3DCanvas: React.FC<Hero3DCanvasProps> = ({ sceneId }) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 3.1, 7.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // OrbitControls — 360° drag rotation without hijacking page scroll
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.minPolarAngle = Math.PI * 0.22;
    controls.maxPolarAngle = Math.PI * 0.54;
    controls.target.set(0, 1.9, 0);

    // Studio 3-Point + Hemisphere Lighting
    const hemiLight = new THREE.HemisphereLight(0xfff5e6, 0x2a1b12, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.3);
    keyLight.position.set(4.5, 7.5, 5.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.SpotLight(0xe5b97a, 3.5, 20, Math.PI * 0.35, 0.6);
    rimLight.position.set(-4.5, 5.5, -4);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0xf6c5c0, 1.1, 16);
    fillLight.position.set(-4, 2.5, 4);
    scene.add(fillLight);

    // Subtle Shadow Catcher Floor
    const floorGeo = new THREE.CircleGeometry(6, 64);
    const floorMat = new THREE.ShadowMaterial({ opacity: 0.28 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Main Rotating Stage Group
    const stage = new THREE.Group();
    stage.position.y = 0.15;
    scene.add(stage);

    // Pedestal
    const pedestal = createPorcelainPedestal();
    stage.add(pedestal);

    // Animated references
    const floatingItems: { mesh: THREE.Object3D; baseY: number; speed: number; phase: number; rotSpeed: number }[] = [];
    let pourStream: THREE.Mesh | null = null;
    let splashCrown: THREE.Group | null = null;

    if (sceneId === 'velvet-crumb') {
      // --- SCENE 1: VELVET CRUMB 2-TIER CAKE WITH PULLED SLICE & BRASS SERVER ---
      const buttercreamMat = new THREE.MeshPhysicalMaterial({
        color: 0xf6efe2,
        roughness: 0.68,
        clearcoat: 0.08,
      });
      const spongeMat = new THREE.MeshStandardMaterial({ color: 0xe6c17a, roughness: 0.85 });
      const cocoaSpongeMat = new THREE.MeshStandardMaterial({ color: 0x3b1f14, roughness: 0.85 });
      const jamMat = new THREE.MeshPhysicalMaterial({ color: 0x991b1b, roughness: 0.25, clearcoat: 0.7 });

      // Bottom tier (missing 42-degree slice wedge)
      const sliceAngle = Math.PI * 0.24;
      const bottomTier = new THREE.Mesh(
        new THREE.CylinderGeometry(1.42, 1.44, 0.95, 64, 1, false, sliceAngle, Math.PI * 2 - sliceAngle),
        buttercreamMat
      );
      bottomTier.position.y = 1.61;
      bottomTier.castShadow = true;
      bottomTier.receiveShadow = true;
      stage.add(bottomTier);

      // Exposed interior layers inside cut gap
      const innerGroup = new THREE.Group();
      innerGroup.position.y = 1.61;
      const innerPlane1 = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.92), spongeMat);
      innerPlane1.position.set(0.71, 0, 0);
      innerPlane1.rotation.y = Math.PI;
      innerGroup.add(innerPlane1);
      stage.add(innerGroup);

      // Chocolate drips on bottom tier
      const bottomDrips = createGanacheDrips(1.42, 2.09, 18, 0x26120b);
      stage.add(bottomDrips);

      // Top tier
      const topTier = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.97, 0.8, 64), buttercreamMat);
      topTier.position.y = 2.48;
      topTier.castShadow = true;
      stage.add(topTier);

      const topDrips = createGanacheDrips(0.95, 2.88, 14, 0x26120b);
      stage.add(topDrips);

      // Pulled-out slice on a 3D brass server
      const sliceGroup = new THREE.Group();
      sliceGroup.position.set(0.65, 1.61, 1.28);
      sliceGroup.rotation.y = 0.35;

      const sliceVanilla1 = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.28, 24, 1, false, 0, sliceAngle * 0.85), spongeMat);
      sliceVanilla1.position.y = -0.3;
      sliceGroup.add(sliceVanilla1);

      const sliceJam = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.12, 24, 1, false, 0, sliceAngle * 0.85), jamMat);
      sliceJam.position.y = -0.1;
      sliceGroup.add(sliceJam);

      const sliceCocoa = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.28, 24, 1, false, 0, sliceAngle * 0.85), cocoaSpongeMat);
      sliceCocoa.position.y = 0.1;
      sliceGroup.add(sliceCocoa);

      const sliceTop = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.26, 0.18, 24, 1, false, 0, sliceAngle * 0.85), buttercreamMat);
      sliceTop.position.y = 0.32;
      sliceGroup.add(sliceTop);

      // Brass server handle
      const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a373, metalness: 0.92, roughness: 0.2 });
      const serverBlade = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.03, 1.2), brassMat);
      serverBlade.position.set(0.28, -0.46, 0.55);
      sliceGroup.add(serverBlade);

      const serverHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 0.8, 12), brassMat);
      serverHandle.rotation.z = Math.PI / 2;
      serverHandle.rotation.y = -0.45;
      serverHandle.position.set(0.85, -0.44, 1.15);
      sliceGroup.add(serverHandle);

      stage.add(sliceGroup);

      // Berries & Gold Leaf on Crown
      for (let i = 0; i < 9; i++) {
        const angle = (i / 9) * Math.PI * 2;
        const r = i % 2 === 0 ? 0.55 : 0.25;
        const berry = createBerry(i % 2 === 0 ? 'strawberry' : 'blueberry');
        berry.position.set(Math.cos(angle) * r, 3.02, Math.sin(angle) * r);
        stage.add(berry);
      }

      // Floating 3D Gold Foil Sparks around cake
      const goldSparkMat = new THREE.MeshStandardMaterial({
        color: 0xffd700,
        metalness: 0.95,
        roughness: 0.15,
        emissive: 0x553300,
      });
      for (let i = 0; i < 24; i++) {
        const spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.045 + (i % 3) * 0.015, 0), goldSparkMat);
        const angle = (i / 24) * Math.PI * 2;
        const rad = 2.0 + (i % 4) * 0.35;
        const baseY = 1.2 + (i % 5) * 0.55;
        spark.position.set(Math.cos(angle) * rad, baseY, Math.sin(angle) * rad);
        stage.add(spark);
        floatingItems.push({ mesh: spark, baseY, speed: 1.2 + (i % 3) * 0.4, phase: i, rotSpeed: 0.02 });
      }
    } else if (sceneId === 'perfect-cheesecake') {
      // --- SCENE 2: CHEESECAKE WITH ANIMATED CHOCOLATE POUR & LEVITATING BLUEBERRIES ---
      const crustMat = new THREE.MeshStandardMaterial({ color: 0xb87e42, roughness: 0.9 });
      const cheeseMat = new THREE.MeshPhysicalMaterial({ color: 0xfbf4e4, roughness: 0.42, clearcoat: 0.18 });
      const chocoMat = new THREE.MeshPhysicalMaterial({
        color: 0x261109,
        roughness: 0.08,
        metalness: 0.04,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
      });

      // Graham cracker crust
      const crust = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.36, 0.28, 64), crustMat);
      crust.position.y = 1.28;
      crust.castShadow = true;
      stage.add(crust);

      // Creamy baked cheesecake body
      const body = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.38, 0.85, 64), cheeseMat);
      body.position.y = 1.84;
      body.castShadow = true;
      stage.add(body);

      // Top ganache pool + drips
      const drips = createGanacheDrips(1.36, 2.27, 14, 0x261109);
      stage.add(drips);

      // Animated Chocolate Pour Stream
      const streamGeo = new THREE.CylinderGeometry(0.08, 0.13, 2.6, 24);
      pourStream = new THREE.Mesh(streamGeo, chocoMat);
      pourStream.position.set(0, 3.55, 0);
      stage.add(pourStream);

      // Chocolate Splash Crown Droplets
      splashCrown = new THREE.Group();
      splashCrown.position.y = 2.3;
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const drop = new THREE.Mesh(new THREE.SphereGeometry(0.065 + (i % 2) * 0.03, 14, 12), chocoMat);
        drop.position.set(Math.cos(a) * 1.15, 0.15 + (i % 3) * 0.12, Math.sin(a) * 1.15);
        splashCrown.add(drop);
      }
      stage.add(splashCrown);

      // Crown & Levitating 3D Blueberries
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const berry = createBerry('blueberry');
        berry.position.set(Math.cos(a) * 0.55, 2.36, Math.sin(a) * 0.55);
        stage.add(berry);
      }

      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const rad = 1.65 + (i % 3) * 0.38;
        const baseY = 1.6 + (i % 4) * 0.52;
        const levBerry = createBerry('blueberry');
        levBerry.scale.setScalar(1.25);
        levBerry.position.set(Math.cos(a) * rad, baseY, Math.sin(a) * rad);
        stage.add(levBerry);
        floatingItems.push({ mesh: levBerry, baseY, speed: 1.5 + (i % 3) * 0.3, phase: i * 0.7, rotSpeed: 0.015 });
      }
    } else {
      // --- SCENE 3: CACAO & CREAM 3-TIER FLORAL CAKE + FLOATING MACARONS & FLOUR DUST ---
      const ivoryMat = new THREE.MeshPhysicalMaterial({ color: 0xf7efe5, roughness: 0.52, clearcoat: 0.12 });
      const blushMat = new THREE.MeshPhysicalMaterial({ color: 0xf0d6cf, roughness: 0.52, clearcoat: 0.12 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4a373, metalness: 0.88, roughness: 0.25 });

      const tiers = [
        { r: 1.4, h: 0.78, y: 1.53, mat: ivoryMat },
        { r: 1.05, h: 0.72, y: 2.28, mat: blushMat },
        { r: 0.72, h: 0.68, y: 2.98, mat: ivoryMat },
      ];

      tiers.forEach((t) => {
        const mesh = new THREE.Mesh(new THREE.CylinderGeometry(t.r, t.r + 0.02, t.h, 64), t.mat);
        mesh.position.y = t.y;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        stage.add(mesh);

        // Piped gold ring accent
        const ring = new THREE.Mesh(new THREE.TorusGeometry(t.r + 0.01, 0.022, 10, 64), goldMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = t.y - t.h / 2 + 0.03;
        stage.add(ring);
      });

      // Floral Rose Clusters
      const roseMat = new THREE.MeshStandardMaterial({ color: 0xe89b96, roughness: 0.6 });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const rose = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 1), roseMat);
        rose.position.set(Math.cos(a) * 0.35, 3.4, Math.sin(a) * 0.35);
        stage.add(rose);
      }

      // Levitating 3D Pastel Macarons & Cocoa Truffles
      const macaronColors = [0xf2b5b0, 0xb8d8ba, 0xf6e298, 0xd8c3e6, 0xf2b5b0, 0xb8d8ba];
      for (let i = 0; i < 6; i++) {
        const mac = createMacaron(macaronColors[i]);
        const a = (i / 6) * Math.PI * 2;
        const rad = 2.05 + (i % 2) * 0.35;
        const baseY = 1.65 + (i % 3) * 0.6;
        mac.position.set(Math.cos(a) * rad, baseY, Math.sin(a) * rad);
        mac.rotation.set(0.4, a, 0.3);
        stage.add(mac);
        floatingItems.push({ mesh: mac, baseY, speed: 1.3 + i * 0.15, phase: i, rotSpeed: 0.012 });
      }

      // Swirling White Flour / Sugar Dust Particles
      const dustGeo = new THREE.BufferGeometry();
      const dustCount = 120;
      const positions = new Float32Array(dustCount * 3);
      for (let i = 0; i < dustCount; i++) {
        const a = Math.random() * Math.PI * 2;
        const rad = 1.6 + Math.random() * 1.8;
        positions[i * 3] = Math.cos(a) * rad;
        positions[i * 3 + 1] = 1.0 + Math.random() * 2.8;
        positions[i * 3 + 2] = Math.sin(a) * rad;
      }
      dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const dustMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.045, transparent: true, opacity: 0.75 });
      const dustPoints = new THREE.Points(dustGeo, dustMat);
      stage.add(dustPoints);
      floatingItems.push({ mesh: dustPoints, baseY: 0, speed: 0, phase: 0, rotSpeed: 0.002 });
    }

    // Animation Loop
    let frameId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Gentle turntable rotation of the whole 3D cake stage
      stage.rotation.y = t * 0.22;

      // Floating berries, macarons & particles
      floatingItems.forEach((item) => {
        if (item.speed > 0) {
          item.mesh.position.y = item.baseY + Math.sin(t * item.speed + item.phase) * 0.14;
        }
        item.mesh.rotation.y += item.rotSpeed;
      });

      // Animate chocolate pour & splash pulse in Scene 2
      if (pourStream) {
        pourStream.scale.x = 1 + Math.sin(t * 5) * 0.08;
        pourStream.scale.z = 1 + Math.cos(t * 5) * 0.08;
      }
      if (splashCrown) {
        const pulse = 1 + Math.sin(t * 3.5) * 0.06;
        splashCrown.scale.set(pulse, 1 + Math.cos(t * 3.5) * 0.1, pulse);
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    // Responsive Resize Observer
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    };
    window.addEventListener('resize', handleResize);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: w, height: h } = entry.contentRect;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.dispose();
    };
  }, [sceneId]);

  return (
    <div
      ref={mountRef}
      className="w-full h-full cursor-grab active:cursor-grabbing select-none"
      title="Drag to rotate cake 360° in 3D"
    />
  );
};
