import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from 'framer-motion';

function createHeartShape(scale = 1): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, 0.3 * scale);
  s.bezierCurveTo(0, 0.55 * scale, -0.45 * scale, 0.65 * scale, -0.62 * scale, 0.32 * scale);
  s.bezierCurveTo(-0.78 * scale, -0.02 * scale, -0.42 * scale, -0.38 * scale, 0, -0.68 * scale);
  s.bezierCurveTo(0.42 * scale, -0.38 * scale, 0.78 * scale, -0.02 * scale, 0.62 * scale, 0.32 * scale);
  s.bezierCurveTo(0.45 * scale, 0.65 * scale, 0, 0.55 * scale, 0, 0.3 * scale);
  return s;
}

function createGlowTexture(inner: string, mid: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 3, 64, 64, 60);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.35, mid);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(canvas);
}

export const BirthdayWorld3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const reducedMotionRef = useRef(prefersReducedMotion);
  const [webglUnsupported, setWebglUnsupported] = useState(false);

  useEffect(() => {
    reducedMotionRef.current = prefersReducedMotion;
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

    const width = container.clientWidth || window.innerWidth || 800;
    const height = container.clientHeight || window.innerHeight || 600;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 40);
    const updateCamera = (w: number) => {
      camera.position.set(0, 0.55, w < 640 ? 9.4 : 7.6);
      camera.lookAt(0, 0.0, 0);
    };
    updateCamera(width);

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
    const trackTex = <T extends THREE.Texture>(t: T): T => {
      textures.push(t);
      return t;
    };

    // Atmospheric Lighting
    scene.add(new THREE.HemisphereLight(0xffe4f2, 0x2a0e3a, 1.0));

    const keyLight = new THREE.DirectionalLight(0xfff5e6, 1.5);
    keyLight.position.set(3.2, 5.2, 4.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.001;
    scene.add(keyLight);

    const pinkRim = new THREE.DirectionalLight(0xf472b6, 1.25);
    pinkRim.position.set(-4, 2.8, -3);
    scene.add(pinkRim);

    const goldGlow = new THREE.PointLight(0xfde68a, 2.2, 12);
    goldGlow.position.set(0, 2.0, -1.6);
    scene.add(goldGlow);

    // Root Scene Group for subtle parallax
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // Ground Stage Disc with subtle reflection
    const floorMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x2e103d,
        roughness: 0.35,
        metalness: 0.25,
        clearcoat: 0.65,
        transparent: true,
        opacity: 0.72,
      })
    );
    const floor = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(3.2, 3.35, 0.08, 64)),
      floorMat
    );
    floor.position.y = -1.78;
    floor.receiveShadow = true;
    worldGroup.add(floor);

    const floorRim = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(3.22, 0.018, 12, 72)),
      trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfde68a,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.35,
          roughness: 0.25,
          metalness: 0.85,
        })
      )
    );
    floorRim.rotation.x = Math.PI / 2;
    floorRim.position.y = -1.74;
    worldGroup.add(floorRim);

    // Shared Materials
    const goldMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        roughness: 0.22,
        metalness: 0.84,
      })
    );
    const porcelainMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xfff5f8,
        roughness: 0.18,
        metalness: 0.06,
        clearcoat: 0.85,
      })
    );
    const shadowTex = trackTex(createGlowTexture('rgba(10,2,18,0.6)', 'rgba(10,2,18,0.22)'));
    const shadowMat = trackMat(
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
    );

    // ─── 1. Hero Transparent Glass Heart Balloon (Center-Upper) ───
    const heroHeartGeo = trackGeo(
      new THREE.ExtrudeGeometry(createHeartShape(1.55), {
        depth: 0.42,
        bevelEnabled: true,
        bevelSegments: 8,
        steps: 1,
        bevelSize: 0.12,
        bevelThickness: 0.14,
      })
    );
    heroHeartGeo.center();

    const heroHeartGroup = new THREE.Group();
    heroHeartGroup.position.set(0, 0.78, -0.55);
    worldGroup.add(heroHeartGroup);

    const glassHeartMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xf9a8d4,
        emissive: 0xec4899,
        emissiveIntensity: 0.24,
        transparent: true,
        opacity: 0.36,
        roughness: 0.08,
        metalness: 0.12,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        depthWrite: false,
      })
    );
    const heroHeart = new THREE.Mesh(heroHeartGeo, glassHeartMat);
    heroHeartGroup.add(heroHeart);

    // Soft glowing halo behind hero heart
    const heartHaloTex = trackTex(
      createGlowTexture('rgba(255,228,242,0.75)', 'rgba(244,114,182,0.28)')
    );
    const heroHalo = new THREE.Sprite(
      trackMat(
        new THREE.SpriteMaterial({
          map: heartHaloTex,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );
    heroHalo.scale.set(4.1, 4.1, 1);
    heroHeartGroup.add(heroHalo);

    // Golden sparkling particles suspended INSIDE the glass heart
    const innerSparkCount = 34;
    const innerSparkPos = new Float32Array(innerSparkCount * 3);
    for (let i = 0; i < innerSparkCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * 0.62;
      innerSparkPos[i * 3] = Math.cos(a) * r;
      innerSparkPos[i * 3 + 1] = Math.sin(a) * r * 0.8 + 0.08;
      innerSparkPos[i * 3 + 2] = (Math.random() - 0.5) * 0.36;
    }
    const innerSparkGeo = trackGeo(new THREE.BufferGeometry());
    innerSparkGeo.setAttribute('position', new THREE.BufferAttribute(innerSparkPos, 3));
    const sparkTex = trackTex(
      createGlowTexture('rgba(255,251,235,1)', 'rgba(251,191,36,0.4)')
    );
    const innerSparks = new THREE.Points(
      innerSparkGeo,
      trackMat(
        new THREE.PointsMaterial({
          size: 0.14,
          map: sparkTex,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );
    heroHeartGroup.add(innerSparks);

    // ─── 2. Smaller Depth-Layered Heart Balloons ───
    const miniHeartGeo = trackGeo(
      new THREE.ExtrudeGeometry(createHeartShape(0.46), {
        depth: 0.14,
        bevelEnabled: true,
        bevelSegments: 4,
        steps: 1,
        bevelSize: 0.04,
        bevelThickness: 0.05,
      })
    );
    miniHeartGeo.center();

    const miniBalloonSpecs = [
      { pos: [-2.45, 0.95, -1.2], color: 0xf472b6, speed: 1.1, phase: 0.3, scale: 1.0 },
      { pos: [2.5, 1.05, -1.1], color: 0xfbbf24, speed: 0.95, phase: 1.4, scale: 0.95 },
      { pos: [-1.95, -0.15, -2.0], color: 0xc084fc, speed: 1.2, phase: 2.2, scale: 0.78 },
      { pos: [2.05, 0.0, -1.85], color: 0xfb7185, speed: 1.05, phase: 3.1, scale: 0.85 },
      { pos: [1.55, 1.55, -2.2], color: 0xfde68a, speed: 0.85, phase: 4.0, scale: 0.72 },
    ];
    const miniBalloons: { mesh: THREE.Mesh; baseY: number; speed: number; phase: number }[] = [];
    for (const sp of miniBalloonSpecs) {
      const m = new THREE.Mesh(
        miniHeartGeo,
        trackMat(
          new THREE.MeshPhysicalMaterial({
            color: sp.color,
            emissive: sp.color,
            emissiveIntensity: 0.25,
            transparent: true,
            opacity: 0.76,
            roughness: 0.14,
            clearcoat: 0.95,
          })
        )
      );
      m.position.set(sp.pos[0], sp.pos[1], sp.pos[2]);
      m.scale.setScalar(sp.scale);
      worldGroup.add(m);
      miniBalloons.push({ mesh: m, baseY: sp.pos[1], speed: sp.speed, phase: sp.phase });
    }

    // ─── 3. Grounded 3D Birthday Cake & Stand (Lower-Middle) ───
    const cakeRoot = new THREE.Group();
    cakeRoot.position.set(0, -1.04, 0.35);
    worldGroup.add(cakeRoot);

    const cakeShadow = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(1.15, 36)), shadowMat);
    cakeShadow.rotation.x = -Math.PI / 2;
    cakeShadow.position.y = -0.69;
    cakeRoot.add(cakeShadow);

    const foot = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.38, 0.56, 0.1, 36)),
      porcelainMat
    );
    foot.position.y = -0.64;
    cakeRoot.add(foot);

    const stemPts = [
      new THREE.Vector2(0.28, 0.0),
      new THREE.Vector2(0.14, 0.14),
      new THREE.Vector2(0.18, 0.28),
      new THREE.Vector2(0.34, 0.38),
    ];
    const stem = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(stemPts, 32)), porcelainMat);
    stem.position.y = -0.6;
    cakeRoot.add(stem);

    const platter = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.98, 0.9, 0.09, 44)),
      porcelainMat
    );
    platter.position.y = -0.2;
    platter.receiveShadow = true;
    cakeRoot.add(platter);

    const bottomTier = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.78, 0.79, 0.52, 44)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.58 }))
    );
    bottomTier.position.y = 0.11;
    bottomTier.castShadow = true;
    bottomTier.receiveShadow = true;
    cakeRoot.add(bottomTier);

    const topTier = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.54, 0.55, 0.42, 40)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xfff0f5, roughness: 0.55 }))
    );
    topTier.position.y = 0.58;
    topTier.castShadow = true;
    cakeRoot.add(topTier);

    const goldBand = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.556, 0.556, 0.055, 40)),
      goldMat
    );
    goldBand.position.y = 0.4;
    cakeRoot.add(goldBand);

    const ganache = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.56, 0.56, 0.05, 40)),
      trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0xec4899,
          roughness: 0.2,
          clearcoat: 0.85,
        })
      )
    );
    ganache.position.y = 0.79;
    cakeRoot.add(ganache);

    // Cream rosettes
    const rosetteGeo = trackGeo(new THREE.SphereGeometry(0.06, 10, 10));
    const creamMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfffafc, roughness: 0.5 }));
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const r = new THREE.Mesh(rosetteGeo, creamMat);
      r.scale.set(1, 0.72, 1);
      r.position.set(Math.cos(a) * 0.46, 0.84, Math.sin(a) * 0.46);
      cakeRoot.add(r);
    }

    // Candle & Flickering 3D Flame
    const candle = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.036, 0.04, 0.38, 16)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.38 }))
    );
    candle.position.y = 1.0;
    cakeRoot.add(candle);

    const flameGroup = new THREE.Group();
    flameGroup.position.set(0, 1.26, 0);
    cakeRoot.add(flameGroup);

    const flameOuter = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.052, 12, 12)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0xff9f1c, transparent: true, opacity: 0.95 }))
    );
    flameOuter.scale.set(0.75, 1.85, 0.75);
    flameGroup.add(flameOuter);

    const flameCore = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.028, 10, 10)),
      trackMat(new THREE.MeshBasicMaterial({ color: 0xfffbeb }))
    );
    flameCore.scale.set(0.65, 1.45, 0.65);
    flameCore.position.y = -0.015;
    flameGroup.add(flameCore);

    const flameHalo = new THREE.Sprite(
      trackMat(
        new THREE.SpriteMaterial({
          map: sparkTex,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );
    flameHalo.scale.set(0.45, 0.45, 1);
    flameGroup.add(flameHalo);

    const candleLight = new THREE.PointLight(0xffb703, 2.2, 5.5);
    candleLight.position.set(0, 1.32, 0);
    cakeRoot.add(candleLight);

    // ─── 4. Two Grounded 3D Gift Boxes & Floral Rose Accents ───
    const addGiftBox = (
      x: number,
      z: number,
      boxColor: number,
      ribbonColor: number,
      rotY: number,
      size: number
    ) => {
      const g = new THREE.Group();
      g.position.set(x, -1.74 + size / 2, z);
      g.rotation.y = rotY;
      worldGroup.add(g);

      const box = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(size, size, size)),
        trackMat(new THREE.MeshStandardMaterial({ color: boxColor, roughness: 0.4 }))
      );
      box.castShadow = true;
      box.receiveShadow = true;
      g.add(box);

      const ribMat = trackMat(
        new THREE.MeshStandardMaterial({ color: ribbonColor, roughness: 0.25, metalness: 0.65 })
      );
      const r1 = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(size + 0.02, size + 0.02, size * 0.18)),
        ribMat
      );
      const r2 = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(size * 0.18, size + 0.02, size + 0.02)),
        ribMat
      );
      g.add(r1, r2);

      const bowGeo = trackGeo(new THREE.TorusGeometry(size * 0.16, size * 0.045, 8, 16));
      const b1 = new THREE.Mesh(bowGeo, ribMat);
      b1.position.set(-size * 0.12, size / 2 + 0.06, 0);
      b1.rotation.z = 0.45;
      const b2 = new THREE.Mesh(bowGeo, ribMat);
      b2.position.set(size * 0.12, size / 2 + 0.06, 0);
      b2.rotation.z = -0.45;
      g.add(b1, b2);
    };

    addGiftBox(-1.62, 0.2, 0xe11d48, 0xfde68a, 0.35, 0.62);
    addGiftBox(1.58, 0.25, 0x9333ea, 0xf9a8d4, -0.42, 0.56);

    // Small 3D Rose Blooms at base
    const roseMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0x881337, emissiveIntensity: 0.2, roughness: 0.45 })
    );
    const rosePositions = [
      [-1.12, -1.64, 0.72],
      [-0.96, -1.65, 0.85],
      [1.06, -1.64, 0.76],
      [1.22, -1.65, 0.62],
    ];
    for (const [rx, ry, rz] of rosePositions) {
      const rose = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.11, 1)), roseMat);
      rose.position.set(rx, ry, rz);
      worldGroup.add(rose);
    }

    // ─── 5. Floating Golden Atmospheric Particles ───
    const dustCount = 120;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 11;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1;
    }
    const dustGeo = trackGeo(new THREE.BufferGeometry());
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dust = new THREE.Points(
      dustGeo,
      trackMat(
        new THREE.PointsMaterial({
          size: 0.13,
          map: sparkTex,
          transparent: true,
          opacity: 0.78,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );
    worldGroup.add(dust);

    // Subtle pointer parallax
    let targetPx = 0;
    let targetPy = 0;
    const onPointerMove = (e: PointerEvent) => {
      targetPx = (e.clientX / window.innerWidth - 0.5) * 0.45;
      targetPy = (e.clientY / window.innerHeight - 0.5) * 0.25;
    };
    window.addEventListener('pointermove', onPointerMove);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      updateCamera(w);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation loop
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!reducedMotionRef.current) {
        elapsed += dt;
      }

      // Smooth camera parallax
      worldGroup.rotation.y += (targetPx - worldGroup.rotation.y) * 0.05;
      worldGroup.rotation.x += (targetPy - worldGroup.rotation.x) * 0.05;

      // Hero glass heart gentle float & spin
      heroHeartGroup.position.y = 0.78 + Math.sin(elapsed * 1.4) * 0.12;
      heroHeart.rotation.y = Math.sin(elapsed * 0.65) * 0.35;
      innerSparks.rotation.y += reducedMotionRef.current ? 0 : dt * 0.55;

      // Secondary heart balloons
      for (const b of miniBalloons) {
        b.mesh.position.y = b.baseY + Math.sin(elapsed * b.speed + b.phase) * 0.18;
        b.mesh.rotation.y = Math.sin(elapsed * 0.5 + b.phase) * 0.45;
      }

      // Slow turntable on cake & flicker candle flame
      cakeRoot.rotation.y = elapsed * 0.18;
      const flicker = reducedMotionRef.current
        ? 1
        : 1 + Math.sin(elapsed * 15) * 0.09 + Math.cos(elapsed * 23) * 0.05;
      flameGroup.scale.set(flicker, 1 + Math.sin(elapsed * 11) * 0.1, flicker);
      candleLight.intensity = 2.1 * flicker;

      dust.rotation.y += reducedMotionRef.current ? 0 : dt * 0.03;

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);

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
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(236,72,153,0.32),rgba(42,14,58,0.88)_65%,rgba(16,4,24,0.96))]"
      />
    );
  }

  return (
    <div
      ref={containerRef}
      aria-label="3D Birthday Celebration World"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
};
