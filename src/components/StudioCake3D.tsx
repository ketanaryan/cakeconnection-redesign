import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

interface StudioCake3DProps {
  tier: 'single' | 'double' | 'heart';
  bodyColor: string;
  topColor: string;
  dripColor: string;
  pearlColor: string;
  textColor: string;
  frosting: string;
  topper: string;
  message: string;
  candleLit: boolean;
  mode: '3d' | 'top';
}

/**
 * Generates a transparent CanvasTexture containing the hand-piped calligraphy message.
 */
function createMessageTexture(text: string, color: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 512);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Soft drop shadow for piped frosting depth
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;

    ctx.fillStyle = color;
    ctx.font = 'italic bold 52px "Georgia", serif';

    const display = text.trim() || 'Happy Birthday';
    // Simple word wrap if long
    const words = display.split(' ');
    if (words.length > 2) {
      const mid = Math.ceil(words.length / 2);
      ctx.fillText(words.slice(0, mid).join(' '), 256, 224, 420);
      ctx.fillText(words.slice(mid).join(' '), 256, 288, 420);
    } else {
      ctx.fillText(display, 256, 256, 420);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds a 3D beveled Heart Shape geometry for the Royal Heart Silhouette.
 */
function createHeartGeometry(scale = 0.08, depth = 0.85): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 5 * scale);
  shape.bezierCurveTo(0, 5 * scale, -1 * scale, 10 * scale, -7 * scale, 10 * scale);
  shape.bezierCurveTo(-15 * scale, 10 * scale, -15 * scale, 0, -15 * scale, 0);
  shape.bezierCurveTo(-15 * scale, -7 * scale, -8 * scale, -13 * scale, 0, -18 * scale);
  shape.bezierCurveTo(8 * scale, -13 * scale, 15 * scale, -7 * scale, 15 * scale, 0);
  shape.bezierCurveTo(15 * scale, 0, 15 * scale, 10 * scale, 7 * scale, 10 * scale);
  shape.bezierCurveTo(1 * scale, 10 * scale, 0, 5 * scale, 0, 5 * scale);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.06,
    bevelThickness: 0.06,
  });
  geo.rotateX(Math.PI / 2);
  geo.center();
  return geo;
}

export const StudioCake3D: React.FC<StudioCake3DProps> = ({
  tier,
  bodyColor,
  topColor,
  dripColor,
  pearlColor,
  textColor,
  frosting,
  topper,
  message,
  candleLit,
  mode,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    if (mode === 'top') {
      camera.position.set(0, 6.2, 0.35);
    } else {
      camera.position.set(0, 3.2, 6.4);
    }

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 4.2;
    controls.maxDistance = 8.5;
    controls.target.set(0, 1.45, 0);

    // Studio Lighting
    const hemi = new THREE.HemisphereLight(0xfff4e0, 0x1c120c, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.2);
    keyLight.position.set(4, 7, 5);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const rimLight = new THREE.SpotLight(0xe5b97a, 3.0, 20, Math.PI * 0.4, 0.5);
    rimLight.position.set(-4, 5, -4);
    scene.add(rimLight);

    // Turntable Pedestal
    const cakeGroup = new THREE.Group();
    scene.add(cakeGroup);

    const standMat = new THREE.MeshPhysicalMaterial({
      color: 0xf7f3ed,
      roughness: 0.16,
      clearcoat: 0.85,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd4a373,
      metalness: 0.9,
      roughness: 0.22,
    });

    const board = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 1.88, 0.12, 64), standMat);
    board.position.y = 0.65;
    board.castShadow = true;
    board.receiveShadow = true;
    cakeGroup.add(board);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.48, 0.6, 32), brassMat);
    stem.position.y = 0.32;
    cakeGroup.add(stem);

    const baseFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.08, 48), brassMat);
    baseFoot.position.y = 0.04;
    cakeGroup.add(baseFoot);

    // Determine Glossiness from Frosting Selection
    const isMirror = frosting.includes('Mirror');
    const isGoldLeaf = frosting.includes('Gold Leaf');

    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(bodyColor),
      roughness: isMirror ? 0.14 : 0.72,
      clearcoat: isMirror ? 1.0 : 0.1,
      clearcoatRoughness: isMirror ? 0.06 : 0.4,
    });

    const topMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(topColor),
      roughness: isMirror ? 0.12 : 0.55,
      clearcoat: isMirror ? 1.0 : 0.25,
    });

    const dripMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(dripColor),
      roughness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });

    const pearlMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(pearlColor),
      roughness: 0.3,
      metalness: 0.25,
    });

    let topSurfaceY = 1.62;

    if (tier === 'heart') {
      const heartGeo = createHeartGeometry(0.088, 0.92);
      const heartMesh = new THREE.Mesh(heartGeo, bodyMat);
      heartMesh.position.y = 1.18;
      heartMesh.castShadow = true;
      cakeGroup.add(heartMesh);
      topSurfaceY = 1.7;
    } else {
      // Main / Base Tier
      const mainTier = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.44, 0.92, 64), bodyMat);
      mainTier.position.y = 1.18;
      mainTier.castShadow = true;
      cakeGroup.add(mainTier);

      // Top Glaze Cap
      const mainCap = new THREE.Mesh(new THREE.CylinderGeometry(1.43, 1.43, 0.06, 64), topMat);
      mainCap.position.y = 1.64;
      cakeGroup.add(mainCap);

      // Dripping Ganache around Main Tier
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        const len = 0.2 + ((i * 5) % 4) * 0.11;
        const drip = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, len, 8, 12), dripMat);
        drip.position.set(Math.cos(a) * 1.425, 1.62 - len * 0.55, Math.sin(a) * 1.425);
        cakeGroup.add(drip);
      }

      // Base Pearl Trim Ring
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), pearlMat);
        pearl.position.set(Math.cos(a) * 1.46, 0.76, Math.sin(a) * 1.46);
        cakeGroup.add(pearl);
      }

      topSurfaceY = 1.68;

      if (tier === 'double') {
        const crownTier = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.94, 0.78, 64), bodyMat);
        crownTier.position.y = 2.04;
        crownTier.castShadow = true;
        cakeGroup.add(crownTier);

        const crownCap = new THREE.Mesh(new THREE.CylinderGeometry(0.93, 0.93, 0.06, 64), topMat);
        crownCap.position.y = 2.43;
        cakeGroup.add(crownCap);

        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * Math.PI * 2;
          const len = 0.18 + ((i * 3) % 4) * 0.09;
          const drip = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, len, 8, 10), dripMat);
          drip.position.set(Math.cos(a) * 0.925, 2.41 - len * 0.55, Math.sin(a) * 0.925);
          cakeGroup.add(drip);
        }

        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * Math.PI * 2;
          const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), pearlMat);
          pearl.position.set(Math.cos(a) * 0.96, 1.69, Math.sin(a) * 0.96);
          cakeGroup.add(pearl);
        }

        topSurfaceY = 2.47;
      }
    }

    // Piped Custom Message Plane on Top Surface
    const msgTexture = createMessageTexture(message, textColor);
    const msgMat = new THREE.MeshBasicMaterial({ map: msgTexture, transparent: true });
    const msgSize = tier === 'double' ? 1.55 : 2.15;
    const msgPlane = new THREE.Mesh(new THREE.PlaneGeometry(msgSize, msgSize), msgMat);
    msgPlane.rotation.x = -Math.PI / 2;
    msgPlane.position.y = topSurfaceY + 0.015;
    cakeGroup.add(msgPlane);

    // Metallic Gold Acrylic Topper Plaque (when selected)
    if (topper !== 'Classic Candle & Knife Only') {
      const plaqueGroup = new THREE.Group();
      plaqueGroup.position.set(0, topSurfaceY + 0.42, -0.25);

      const post1 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 8), brassMat);
      post1.position.set(-0.25, -0.22, 0);
      plaqueGroup.add(post1);

      const post2 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 8), brassMat);
      post2.position.set(0.25, -0.22, 0);
      plaqueGroup.add(post2);

      const arch = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.035, 10, 32, Math.PI), brassMat);
      arch.position.y = 0.02;
      plaqueGroup.add(arch);

      const crownStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), brassMat);
      crownStar.position.y = 0.48;
      plaqueGroup.add(crownStar);

      cakeGroup.add(plaqueGroup);
    }

    // Lit Celebration Candle + Real-Time Flickering PointLight
    let flameMesh: THREE.Mesh | null = null;
    let candleLight: THREE.PointLight | null = null;

    if (candleLit) {
      const candleStick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.05, 0.48, 16),
        new THREE.MeshStandardMaterial({ color: 0xe86c60, roughness: 0.4 })
      );
      candleStick.position.set(0, topSurfaceY + 0.24, 0.25);
      cakeGroup.add(candleStick);

      const flameMat = new THREE.MeshBasicMaterial({ color: 0xffcf40 });
      flameMesh = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.18, 12), flameMat);
      flameMesh.position.set(0, topSurfaceY + 0.58, 0.25);
      cakeGroup.add(flameMesh);

      candleLight = new THREE.PointLight(0xffb732, 1.6, 5);
      candleLight.position.set(0, topSurfaceY + 0.72, 0.25);
      cakeGroup.add(candleLight);
    }

    // Orbiting 24K Gold Leaf Flakes
    const goldFlakes: { mesh: THREE.Mesh; baseY: number; phase: number }[] = [];
    if (isGoldLeaf) {
      const flakeMat = new THREE.MeshStandardMaterial({
        color: 0xffd700,
        metalness: 0.95,
        roughness: 0.15,
      });
      for (let i = 0; i < 18; i++) {
        const flake = new THREE.Mesh(new THREE.OctahedronGeometry(0.04, 0), flakeMat);
        const a = (i / 18) * Math.PI * 2;
        const r = 1.7 + (i % 3) * 0.25;
        const baseY = 0.9 + (i % 4) * 0.4;
        flake.position.set(Math.cos(a) * r, baseY, Math.sin(a) * r);
        cakeGroup.add(flake);
        goldFlakes.push({ mesh: flake, baseY, phase: i });
      }
    }

    let frameId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (mode === '3d') {
        cakeGroup.rotation.y = t * 0.28;
      }

      if (flameMesh && candleLight) {
        flameMesh.scale.y = 1 + Math.sin(t * 14) * 0.15;
        flameMesh.scale.x = 1 + Math.cos(t * 12) * 0.1;
        candleLight.intensity = 1.4 + Math.sin(t * 16) * 0.35;
      }

      goldFlakes.forEach((f) => {
        f.mesh.position.y = f.baseY + Math.sin(t * 2 + f.phase) * 0.1;
        f.mesh.rotation.y += 0.03;
      });

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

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

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      msgTexture.dispose();
      controls.dispose();
      renderer.dispose();
    };
  }, [tier, bodyColor, topColor, dripColor, pearlColor, textColor, frosting, topper, message, candleLit, mode]);

  return (
    <div
      ref={mountRef}
      className="w-full h-full cursor-grab active:cursor-grabbing select-none"
      title="Drag 360° or scroll to zoom"
    />
  );
};
