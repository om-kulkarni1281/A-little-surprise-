import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from 'framer-motion';
import { SITE_ASSETS } from '../data/content';

export type CandleState = 'lit' | 'blowing' | 'blown';

interface BirthdayCake3DProps {
  candleState: CandleState;
}

interface SmokePuff {
  mesh: THREE.Mesh;
  material: THREE.MeshBasicMaterial;
  age: number;
  life: number;
  vx: number;
  vz: number;
  vy: number;
}

function createShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
    grad.addColorStop(0, 'rgba(12, 2, 22, 0.58)');
    grad.addColorStop(0.55, 'rgba(12, 2, 22, 0.28)');
    grad.addColorStop(1, 'rgba(12, 2, 22, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

function createFlameHaloTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
    grad.addColorStop(0, 'rgba(255, 243, 176, 0.95)');
    grad.addColorStop(0.28, 'rgba(251, 191, 36, 0.55)');
    grad.addColorStop(0.6, 'rgba(249, 115, 22, 0.18)');
    grad.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(canvas);
}

export const BirthdayCake3D: React.FC<BirthdayCake3DProps> = ({ candleState }) => {
  const isExtinguished = candleState !== 'lit';
  const containerRef = useRef<HTMLDivElement | null>(null);
  const candleBlownRef = useRef(isExtinguished);
  const prevBlownRef = useRef(isExtinguished);
  const prefersReducedMotion = useReducedMotion();
  const reducedMotionRef = useRef(Boolean(prefersReducedMotion));
  const [webglUnsupported, setWebglUnsupported] = useState(false);

  useEffect(() => {
    candleBlownRef.current = isExtinguished;
  }, [isExtinguished]);

  useEffect(() => {
    reducedMotionRef.current = Boolean(prefersReducedMotion);
  }, [prefersReducedMotion]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnsupported(true);
      return;
    }

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 320;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.style.cursor = 'grab';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 30);
    camera.position.set(0, 1.55, 5.55);
    camera.lookAt(0, 0.18, 0);

    // Lighting
    const hemiLight = new THREE.HemisphereLight(0xffe4f2, 0x3b134e, 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 1.55);
    keyLight.position.set(2.8, 4.5, 3.6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 12;
    keyLight.shadow.bias = -0.001;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf472b6, 1.15);
    rimLight.position.set(-3.2, 2.5, -2.8);
    scene.add(rimLight);

    const backSpot = new THREE.SpotLight(0xfde68a, 2.2, 12, Math.PI / 4, 0.65);
    backSpot.position.set(0, 3.2, -3.4);
    scene.add(backSpot);

    // Root Cake Assembly Group
    const cakeGroup = new THREE.Group();
    scene.add(cakeGroup);

    // Track geometries & materials for clean disposal
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    // Soft Ground Shadow under Pedestal
    const shadowTex = createShadowTexture();
    textures.push(shadowTex);
    const shadowGeo = trackGeo(new THREE.CircleGeometry(1.55, 48));
    const shadowMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.36;
    cakeGroup.add(shadowPlane);

    // Materials
    const porcelainMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xfff5f8,
        roughness: 0.2,
        metalness: 0.05,
        clearcoat: 0.8,
        clearcoatRoughness: 0.15,
      })
    );
    const goldMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        roughness: 0.25,
        metalness: 0.78,
      })
    );
    const bottomFrostingMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf9a8d4,
        roughness: 0.62,
        metalness: 0.03,
      })
    );
    const topFrostingMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfff0f5,
        roughness: 0.58,
        metalness: 0.03,
      })
    );
    const creamPipingMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfffafc,
        roughness: 0.5,
        metalness: 0.02,
      })
    );
    const ganacheMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xec4899,
        roughness: 0.22,
        metalness: 0.04,
        clearcoat: 0.75,
        clearcoatRoughness: 0.18,
      })
    );
    const berryMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xe11d48,
        roughness: 0.22,
        metalness: 0.05,
        clearcoat: 0.85,
      })
    );
    const leafMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x16a34a,
        roughness: 0.55,
      })
    );

    // 1. 3D Porcelain Cake Pedestal (y = -1.35 to -0.48)
    const baseFoot = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.55, 0.76, 0.12, 48)),
      porcelainMat
    );
    baseFoot.position.y = -1.29;
    baseFoot.receiveShadow = true;
    cakeGroup.add(baseFoot);

    const stemPoints = [
      new THREE.Vector2(0.42, 0.0),
      new THREE.Vector2(0.24, 0.15),
      new THREE.Vector2(0.18, 0.34),
      new THREE.Vector2(0.26, 0.5),
      new THREE.Vector2(0.44, 0.62),
    ];
    const stem = new THREE.Mesh(
      trackGeo(new THREE.LatheGeometry(stemPoints, 40)),
      porcelainMat
    );
    stem.position.y = -1.24;
    stem.castShadow = true;
    stem.receiveShadow = true;
    cakeGroup.add(stem);

    const platter = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.42, 1.32, 0.14, 56)),
      porcelainMat
    );
    platter.position.y = -0.55;
    platter.castShadow = true;
    platter.receiveShadow = true;
    cakeGroup.add(platter);

    const platterRim = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.4, 0.024, 16, 64)),
      goldMat
    );
    platterRim.rotation.x = Math.PI / 2;
    platterRim.position.y = -0.49;
    cakeGroup.add(platterRim);

    // 2. Bottom Cake Tier (seated at y = -0.48, height 0.78 -> top at y = +0.30)
    const bottomTier = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.12, 1.13, 0.78, 56)),
      bottomFrostingMat
    );
    bottomTier.position.y = -0.09;
    bottomTier.castShadow = true;
    bottomTier.receiveShadow = true;
    cakeGroup.add(bottomTier);

    const bottomBasePiping = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(1.12, 0.052, 14, 56)),
      creamPipingMat
    );
    bottomBasePiping.rotation.x = Math.PI / 2;
    bottomBasePiping.position.y = -0.45;
    cakeGroup.add(bottomBasePiping);

    const bottomTopCap = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.13, 1.13, 0.05, 56)),
      creamPipingMat
    );
    bottomTopCap.position.y = 0.285;
    bottomTopCap.receiveShadow = true;
    cakeGroup.add(bottomTopCap);

    // Piped cream rosettes around bottom tier top
    const rosetteGeo = trackGeo(new THREE.SphereGeometry(0.088, 14, 12));
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const rosette = new THREE.Mesh(rosetteGeo, creamPipingMat);
      rosette.scale.set(1, 0.72, 1);
      rosette.position.set(Math.cos(angle) * 1.03, 0.34, Math.sin(angle) * 1.03);
      rosette.castShadow = true;
      cakeGroup.add(rosette);
    }

    // Gold pearl beads along bottom tier side
    const pearlGeo = trackGeo(new THREE.SphereGeometry(0.032, 10, 10));
    for (let i = 0; i < 20; i++) {
      const angle = (i / 20) * Math.PI * 2;
      const pearl = new THREE.Mesh(pearlGeo, goldMat);
      const waveY = -0.1 + Math.sin(angle * 4) * 0.09;
      pearl.position.set(Math.cos(angle) * 1.135, waveY, Math.sin(angle) * 1.135);
      cakeGroup.add(pearl);
    }

    // 3. Top Cake Tier (seated at y = +0.30, height 0.64 -> top at y = +0.94)
    const topTier = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.76, 0.77, 0.64, 52)),
      topFrostingMat
    );
    topTier.position.y = 0.62;
    topTier.castShadow = true;
    topTier.receiveShadow = true;
    cakeGroup.add(topTier);

    const goldRibbon = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.778, 0.778, 0.075, 52)),
      goldMat
    );
    goldRibbon.position.y = 0.34;
    cakeGroup.add(goldRibbon);

    // Glossy pink ganache top & drips
    const ganacheCap = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.785, 0.785, 0.065, 52)),
      ganacheMat
    );
    ganacheCap.position.y = 0.92;
    ganacheCap.receiveShadow = true;
    cakeGroup.add(ganacheCap);

    const dripGeo = trackGeo(new THREE.SphereGeometry(0.048, 12, 10));
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const dripLen = 1.6 + (i % 3) * 0.8;
      const drip = new THREE.Mesh(dripGeo, ganacheMat);
      drip.scale.set(0.9, dripLen, 0.9);
      drip.position.set(
        Math.cos(angle) * 0.775,
        0.87 - (dripLen - 1.6) * 0.04,
        Math.sin(angle) * 0.775
      );
      cakeGroup.add(drip);
    }

    // Top cream rosettes
    const topRosetteGeo = trackGeo(new THREE.SphereGeometry(0.075, 14, 12));
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const rosette = new THREE.Mesh(topRosetteGeo, creamPipingMat);
      rosette.scale.set(1, 0.75, 1);
      rosette.position.set(Math.cos(angle) * 0.65, 0.98, Math.sin(angle) * 0.65);
      rosette.castShadow = true;
      cakeGroup.add(rosette);
    }

    // 3D Strawberries arranged around the candle
    const berryGeo = trackGeo(new THREE.SphereGeometry(0.082, 14, 12));
    const leafGeo = trackGeo(new THREE.ConeGeometry(0.045, 0.04, 5));
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 + 0.25;
      const bx = Math.cos(angle) * 0.36;
      const bz = Math.sin(angle) * 0.36;

      const berry = new THREE.Mesh(berryGeo, berryMat);
      berry.scale.set(0.85, 1.12, 0.85);
      berry.position.set(bx, 1.0, bz);
      berry.castShadow = true;
      cakeGroup.add(berry);

      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.position.set(bx, 1.09, bz);
      leaf.rotation.y = angle;
      cakeGroup.add(leaf);
    }

    // 4. Separate 3D Candle & Flame (seated at y = +0.94)
    const candleMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfda4af,
        roughness: 0.38,
      })
    );
    const candleBody = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.052, 0.056, 0.54, 24)),
      candleMat
    );
    candleBody.position.y = 1.21;
    candleBody.castShadow = true;
    cakeGroup.add(candleBody);

    // Gold candle spiral bands
    for (let b = 0; b < 3; b++) {
      const band = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.055, 0.008, 8, 24)),
        goldMat
      );
      band.rotation.x = Math.PI / 2 - 0.22;
      band.position.y = 1.05 + b * 0.14;
      cakeGroup.add(band);
    }

    const wickMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1f1624, roughness: 0.9 }));
    const wick = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 10)),
      wickMat
    );
    wick.position.y = 1.51;
    cakeGroup.add(wick);

    // Flame Group attached to candle wick tip (y = 1.55)
    const flameGroup = new THREE.Group();
    flameGroup.position.set(0, 1.65, 0);
    cakeGroup.add(flameGroup);

    // Subtle Blue Flame Base
    const blueBaseMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.85,
      })
    );
    const blueBase = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.044, 14, 14)),
      blueBaseMat
    );
    blueBase.scale.set(0.85, 0.95, 0.85);
    blueBase.position.y = -0.065;
    flameGroup.add(blueBase);

    // Outer Warm Yellow-Orange Teardrop Flame
    const outerFlameMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xff9f1c,
        transparent: true,
        opacity: 0.95,
      })
    );
    const outerFlame = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.072, 16, 16)),
      outerFlameMat
    );
    outerFlame.scale.set(0.78, 1.95, 0.78);
    flameGroup.add(outerFlame);

    // Inner Bright White-Gold Core
    const innerFlameMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xfffbeb,
      })
    );
    const innerFlame = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.04, 14, 14)),
      innerFlameMat
    );
    innerFlame.scale.set(0.68, 1.55, 0.68);
    innerFlame.position.y = -0.02;
    flameGroup.add(innerFlame);

    // Soft Surrounding Halo Sprite
    const haloTex = createFlameHaloTexture();
    textures.push(haloTex);
    const haloMat = trackMat(
      new THREE.SpriteMaterial({
        map: haloTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const flameHalo = new THREE.Sprite(haloMat);
    flameHalo.scale.set(0.62, 0.62, 1);
    flameGroup.add(flameHalo);

    const candleLight = new THREE.PointLight(0xffb703, 2.8, 6.5);
    candleLight.position.set(0, 1.72, 0);
    cakeGroup.add(candleLight);

    // 3D Smoke Puffs System
    const smokePuffs: SmokePuff[] = [];
    const smokeGeo = trackGeo(new THREE.SphereGeometry(0.055, 12, 10));
    const spawnSmoke = () => {
      for (let i = 0; i < 8; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: 0xfce7f3,
          transparent: true,
          opacity: 0.55,
          depthWrite: false,
        });
        const mesh = new THREE.Mesh(smokeGeo, mat);
        mesh.position.set(
          (Math.random() - 0.5) * 0.04,
          1.53 + i * 0.03,
          (Math.random() - 0.5) * 0.04
        );
        cakeGroup.add(mesh);
        smokePuffs.push({
          mesh,
          material: mat,
          age: -i * 0.12,
          life: 1.6 + Math.random() * 0.6,
          vx: (Math.random() - 0.5) * 0.12,
          vz: (Math.random() - 0.5) * 0.12,
          vy: 0.42 + Math.random() * 0.2,
        });
      }
    };

    // Pointer / Touch Rotation State
    let isDragging = false;
    let prevPointerX = 0;
    let prevPointerY = 0;
    let targetRotY = -0.25;
    let targetRotX = 0.08;
    let currentRotY = -0.25;
    let currentRotX = 0.08;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevPointerX = e.clientX;
      prevPointerY = e.clientY;
      renderer.domElement.style.cursor = 'grabbing';
      try {
        renderer.domElement.setPointerCapture(e.pointerId);
      } catch {
        // Ignore in non-supporting environments
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevPointerX;
      const dy = e.clientY - prevPointerY;
      prevPointerX = e.clientX;
      prevPointerY = e.clientY;
      targetRotY += dx * 0.011;
      targetRotX = Math.max(-0.14, Math.min(0.36, targetRotX + dy * 0.007));
    };

    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      renderer.domElement.style.cursor = 'grab';
      try {
        renderer.domElement.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 320;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation Loop
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let flameScale = candleBlownRef.current ? 0 : 1;

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      // Trigger smoke when candle transitions to blown
      if (candleBlownRef.current && !prevBlownRef.current) {
        spawnSmoke();
      }
      prevBlownRef.current = candleBlownRef.current;

      // Gentle auto-turntable when not dragging
      if (!isDragging && !reducedMotionRef.current) {
        targetRotY += dt * 0.26;
      }

      currentRotY += (targetRotY - currentRotY) * 0.1;
      currentRotX += (targetRotX - currentRotX) * 0.1;
      cakeGroup.rotation.y = currentRotY;
      cakeGroup.rotation.x = currentRotX;

      // Candle flame flicker & smooth extinguish
      const targetFlame = candleBlownRef.current ? 0 : 1;
      flameScale += (targetFlame - flameScale) * Math.min(1, dt * 8);

      if (flameScale > 0.01) {
        flameGroup.visible = true;
        const flicker = reducedMotionRef.current
          ? 1
          : 1 + Math.sin(elapsed * 14) * 0.08 + Math.cos(elapsed * 23) * 0.05;
        flameGroup.scale.set(
          flameScale * flicker,
          flameScale * (1 + Math.sin(elapsed * 11) * 0.09),
          flameScale * flicker
        );
        candleLight.intensity = 2.4 * flameScale * flicker;
      } else {
        flameGroup.visible = false;
        candleLight.intensity = 0;
      }

      // Update 3D rising smoke puffs
      for (let i = smokePuffs.length - 1; i >= 0; i--) {
        const p = smokePuffs[i];
        p.age += dt;
        if (p.age < 0) {
          p.mesh.visible = false;
          continue;
        }
        if (p.age >= p.life) {
          cakeGroup.remove(p.mesh);
          p.material.dispose();
          smokePuffs.splice(i, 1);
          continue;
        }
        p.mesh.visible = true;
        const progress = p.age / p.life;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.x += (p.vx + Math.sin(elapsed * 3 + i) * 0.05) * dt;
        p.mesh.position.z += p.vz * dt;
        const s = 0.7 + progress * 2.2;
        p.mesh.scale.set(s, s, s);
        p.material.opacity = 0.55 * (1 - progress);
      }

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);

      for (const p of smokePuffs) {
        p.material.dispose();
      }
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      for (const t of textures) t.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglUnsupported) {
    return (
      <div className="relative flex flex-col items-center pt-5">
        <div className="relative inline-block w-48 sm:w-64">
          {!isExtinguished ? (
            <div
              style={{ left: '47.2%', top: '2.1%' }}
              className="candle-flame absolute z-20 h-7 w-4 -translate-y-[92%] rounded-full bg-gradient-to-t from-amber-500 via-yellow-300 to-white shadow-[0_0_20px_rgba(251,191,36,0.95)]"
              aria-label="Lit candle flame"
            />
          ) : (
            <div
              style={{ left: '47.2%', top: '2.1%' }}
              className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full"
              aria-label="Candle smoke"
            >
              <span className="smoke-wisp inline-block text-lg text-pink-100/80">
                💨
              </span>
            </div>
          )}
          <img
            src={SITE_ASSETS.birthdayCake}
            alt="Pink and white birthday cake with candle"
            className="relative z-10 block h-auto w-full select-none object-contain drop-shadow-[0_18px_28px_rgba(10,2,18,0.55)]"
          />
          <span className="sr-only">
            {isExtinguished ? 'Candle smoke' : 'Lit candle flame'}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex flex-col items-center">
      <div
        ref={containerRef}
        role="img"
        aria-label={
          isExtinguished
            ? '3D Birthday cake with extinguished candle and rising smoke'
            : '3D Birthday cake with lit candle flame'
        }
        className="h-64 w-64 sm:h-80 sm:w-80"
      />
      <span className="sr-only">
        {isExtinguished ? 'Candle smoke' : 'Lit candle flame'}
      </span>
      <p className="mt-1 text-[11px] font-medium tracking-wide text-pink-100/65">
        Drag to rotate 3D cake ✨
      </p>
    </div>
  );
};
