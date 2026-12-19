import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from 'framer-motion';
import { MemoryPhoto } from '../data/content';

interface MemoryUniverse3DProps {
  photos: MemoryPhoto[];
  selectedIndex: number | null;
  paused: boolean;
  onSelectPhoto: (index: number) => void;
  onActiveChange?: (index: number) => void;
}

interface OrbitSpec {
  rx: number;
  rz: number;
  tiltX: number;
  tiltZ: number;
  speed: number;
  phase: number;
  bobAmp: number;
  scale: number;
}

const ORBIT_SPECS: OrbitSpec[] = [
  { rx: 3.1, rz: 2.15, tiltX: 0.22, tiltZ: -0.14, speed: 0.22, phase: 0.0, bobAmp: 0.14, scale: 1.04 },
  { rx: 3.55, rz: 2.55, tiltX: -0.28, tiltZ: 0.18, speed: 0.17, phase: 0.95, bobAmp: 0.18, scale: 0.98 },
  { rx: 2.85, rz: 2.35, tiltX: 0.34, tiltZ: 0.22, speed: 0.25, phase: 1.9, bobAmp: 0.12, scale: 1.0 },
  { rx: 3.75, rz: 2.25, tiltX: -0.18, tiltZ: -0.26, speed: 0.16, phase: 2.85, bobAmp: 0.16, scale: 0.95 },
  { rx: 3.25, rz: 2.7, tiltX: 0.15, tiltZ: 0.28, speed: 0.2, phase: 3.75, bobAmp: 0.15, scale: 1.02 },
  { rx: 3.45, rz: 2.05, tiltX: -0.32, tiltZ: -0.12, speed: 0.19, phase: 4.65, bobAmp: 0.17, scale: 0.97 },
  { rx: 2.95, rz: 2.5, tiltX: 0.26, tiltZ: -0.24, speed: 0.23, phase: 5.5, bobAmp: 0.13, scale: 1.01 },
];

function createHeartGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.3);
  shape.bezierCurveTo(0, 0.55, -0.45, 0.65, -0.62, 0.32);
  shape.bezierCurveTo(-0.78, -0.02, -0.42, -0.38, 0, -0.68);
  shape.bezierCurveTo(0.42, -0.38, 0.78, -0.02, 0.62, 0.32);
  shape.bezierCurveTo(0.45, 0.65, 0, 0.55, 0, 0.3);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize: 0.06,
    bevelThickness: 0.06,
  });
  geo.center();
  return geo;
}

function createGlowTexture(innerColor: string, midColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.4, midColor);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(canvas);
}

function computeOrbitPosition(
  spec: OrbitSpec,
  angle: number,
  elapsed: number,
  target: THREE.Vector3
): THREE.Vector3 {
  const x0 = Math.cos(angle) * spec.rx;
  const z0 = Math.sin(angle) * spec.rz;
  const y0 = Math.sin(elapsed * 1.3 + spec.phase) * spec.bobAmp;

  // Apply tiltX and tiltZ
  const cosX = Math.cos(spec.tiltX);
  const sinX = Math.sin(spec.tiltX);
  const y1 = y0 * cosX - z0 * sinX;
  const z1 = y0 * sinX + z0 * cosX;

  const cosZ = Math.cos(spec.tiltZ);
  const sinZ = Math.sin(spec.tiltZ);
  const x2 = x0 * cosZ - y1 * sinZ;
  const y2 = x0 * sinZ + y1 * cosZ;

  return target.set(x2, y2, z1);
}

export const MemoryUniverse3D: React.FC<MemoryUniverse3DProps> = ({
  photos,
  selectedIndex,
  paused,
  onSelectPhoto,
  onActiveChange,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const selectedRef = useRef<number | null>(selectedIndex);
  const pausedRef = useRef(paused);
  const reducedMotionRef = useRef(prefersReducedMotion);
  const onSelectRef = useRef(onSelectPhoto);
  const onActiveRef = useRef(onActiveChange);
  const [webglUnsupported, setWebglUnsupported] = useState(false);

  useEffect(() => {
    selectedRef.current = selectedIndex;
  }, [selectedIndex]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    reducedMotionRef.current = prefersReducedMotion;
  }, [prefersReducedMotion]);

  useEffect(() => {
    onSelectRef.current = onSelectPhoto;
    onActiveRef.current = onActiveChange;
  }, [onSelectPhoto, onActiveChange]);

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

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'pan-y';
    renderer.domElement.style.cursor = 'grab';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 40);
    const updateCameraDistance = (w: number) => {
      camera.position.set(0, 0.85, w < 560 ? 10.6 : w < 900 ? 9.0 : 8.1);
      camera.lookAt(0, 0, 0);
    };
    updateCameraDistance(width);

    // Track resources for disposal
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

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffe4f2, 1.0);
    scene.add(ambientLight);

    const heartLight = new THREE.PointLight(0xff4d94, 3.2, 12);
    heartLight.position.set(0, 0, 0);
    scene.add(heartLight);

    const goldRimLight = new THREE.DirectionalLight(0xfde68a, 1.3);
    goldRimLight.position.set(4, 5, 4);
    scene.add(goldRimLight);

    const softFillLight = new THREE.DirectionalLight(0xf9a8d4, 0.9);
    softFillLight.position.set(-4, -2, 3);
    scene.add(softFillLight);

    // Universe Root Group (rotatable by drag/touch)
    const universeGroup = new THREE.Group();
    scene.add(universeGroup);

    // Central Glowing 3D Heart
    const heartGeo = trackGeo(createHeartGeometry());
    const heartMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xf43f5e,
        emissive: 0xec4899,
        emissiveIntensity: 0.65,
        roughness: 0.2,
        metalness: 0.12,
        clearcoat: 0.9,
        clearcoatRoughness: 0.12,
      })
    );
    const heartMesh = new THREE.Mesh(heartGeo, heartMat);
    heartMesh.scale.set(0.95, 0.95, 0.95);
    universeGroup.add(heartMesh);

    const heartHaloTex = trackTex(
      createGlowTexture('rgba(255, 228, 242, 0.9)', 'rgba(244, 63, 94, 0.35)')
    );
    const heartHaloMat = trackMat(
      new THREE.SpriteMaterial({
        map: heartHaloTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    const heartHalo = new THREE.Sprite(heartHaloMat);
    heartHalo.scale.set(3.4, 3.4, 1);
    universeGroup.add(heartHalo);

    // Starfield & Golden Dust Particles
    const starCount = 180;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 4.2 + Math.random() * 7.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi) * 0.72;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = trackGeo(new THREE.BufferGeometry());
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starTex = trackTex(
      createGlowTexture('rgba(255, 248, 220, 0.95)', 'rgba(251, 191, 36, 0.35)')
    );
    const starMat = trackMat(
      new THREE.PointsMaterial({
        size: 0.16,
        map: starTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.85,
      })
    );
    const starField = new THREE.Points(starGeo, starMat);
    universeGroup.add(starField);

    // Orbital Rings + 7 Memory Photo Frames + Glowing Trails
    const texLoader = new THREE.TextureLoader();
    const trailTex = trackTex(
      createGlowTexture('rgba(253, 230, 138, 0.85)', 'rgba(244, 114, 182, 0.25)')
    );

    const frameBackingGeo = trackGeo(new THREE.BoxGeometry(1.18, 1.34, 0.045));
    const photoPlaneGeo = trackGeo(new THREE.PlaneGeometry(1.04, 1.12));
    const glassOverlayGeo = trackGeo(new THREE.PlaneGeometry(1.04, 1.12));
    const glassMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.08,
        roughness: 0.08,
        metalness: 0.1,
        clearcoat: 1.0,
        depthWrite: false,
      })
    );

    interface PhotoNode {
      index: number;
      spec: OrbitSpec;
      angle: number;
      group: THREE.Group;
      hitMesh: THREE.Mesh;
      backingMat: THREE.MeshStandardMaterial;
      trails: THREE.Sprite[];
      currentScale: number;
    }

    const photoNodes: PhotoNode[] = [];
    const hitMeshes: THREE.Mesh[] = [];

    photos.forEach((photo, index) => {
      const spec = ORBIT_SPECS[index % ORBIT_SPECS.length];

      // Subtle glowing elliptical orbit ring
      const ringPts: THREE.Vector3[] = [];
      const tempV = new THREE.Vector3();
      for (let s = 0; s <= 64; s++) {
        const a = (s / 64) * Math.PI * 2;
        computeOrbitPosition(spec, a, 0, tempV);
        ringPts.push(tempV.clone());
      }
      const orbitGeo = trackGeo(new THREE.BufferGeometry().setFromPoints(ringPts));
      const orbitMat = trackMat(
        new THREE.LineBasicMaterial({
          color: index % 2 === 0 ? 0xf9a8d4 : 0xfde68a,
          transparent: true,
          opacity: 0.16,
        })
      );
      const orbitLine = new THREE.Line(orbitGeo, orbitMat);
      universeGroup.add(orbitLine);

      // Photo Polaroid Frame Group
      const cardGroup = new THREE.Group();
      universeGroup.add(cardGroup);

      const backingMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xfffaf6,
          roughness: 0.35,
          metalness: 0.05,
          emissive: 0x000000,
        })
      );
      const backing = new THREE.Mesh(frameBackingGeo, backingMat);
      cardGroup.add(backing);

      const photoTex = trackTex(texLoader.load(photo.src));
      photoTex.colorSpace = THREE.SRGBColorSpace;
      const photoMat = trackMat(
        new THREE.MeshBasicMaterial({
          map: photoTex,
        })
      );
      const photoPlane = new THREE.Mesh(photoPlaneGeo, photoMat);
      photoPlane.position.set(0, 0.05, 0.026);
      cardGroup.add(photoPlane);

      const glassOverlay = new THREE.Mesh(glassOverlayGeo, glassMat);
      glassOverlay.position.set(0, 0.05, 0.03);
      cardGroup.add(glassOverlay);

      backing.userData.photoIndex = index;
      photoPlane.userData.photoIndex = index;
      hitMeshes.push(backing, photoPlane);

      // Soft trailing glow sprites behind moving frame
      const trails: THREE.Sprite[] = [];
      for (let t = 0; t < 3; t++) {
        const tMat = trackMat(
          new THREE.SpriteMaterial({
            map: trailTex,
            transparent: true,
            opacity: 0.38 - t * 0.1,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        const sprite = new THREE.Sprite(tMat);
        const sz = 0.24 - t * 0.05;
        sprite.scale.set(sz, sz, 1);
        universeGroup.add(sprite);
        trails.push(sprite);
      }

      photoNodes.push({
        index,
        spec,
        angle: spec.phase,
        group: cardGroup,
        hitMesh: photoPlane,
        backingMat,
        trails,
        currentScale: spec.scale,
      });
    });

    // Interaction: Drag to Rotate Universe + Raycast Click + Hover
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let isDragging = false;
    let movedDist = 0;
    let prevX = 0;
    let prevY = 0;
    let targetYaw = 0;
    let targetPitch = 0.08;
    let currentYaw = 0;
    let currentPitch = 0.08;
    let hoveredIndex: number | null = null;

    const updateNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (selectedRef.current !== null) return;
      isDragging = true;
      movedDist = 0;
      prevX = e.clientX;
      prevY = e.clientY;
      renderer.domElement.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (selectedRef.current !== null) return;
      if (isDragging) {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        movedDist += Math.abs(dx) + Math.abs(dy);
        prevX = e.clientX;
        prevY = e.clientY;
        targetYaw += dx * 0.0085;
        targetPitch = Math.max(-0.45, Math.min(0.55, targetPitch + dy * 0.0055));
        return;
      }

      // Hover raycast
      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.photoIndex as number;
        hoveredIndex = idx;
        renderer.domElement.style.cursor = 'pointer';
      } else {
        hoveredIndex = null;
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      renderer.domElement.style.cursor = hoveredIndex !== null ? 'pointer' : 'grab';
      if (movedDist < 9 && selectedRef.current === null) {
        updateNdc(e.clientX, e.clientY);
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(hitMeshes, false);
        if (hits.length > 0) {
          const idx = hits[0].object.userData.photoIndex as number;
          onSelectRef.current(idx);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      updateCameraDistance(w);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation Loop
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let lastReportedFront = -1;
    const worldPos = new THREE.Vector3();
    const orbitTarget = new THREE.Vector3();
    const trailPos = new THREE.Vector3();
    const camFrontWorld = new THREE.Vector3();
    const camFrontLocal = new THREE.Vector3();

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const isPaused =
        pausedRef.current || selectedRef.current !== null || reducedMotionRef.current;

      if (!isPaused) {
        elapsed += dt;
        if (!isDragging) {
          targetYaw += dt * 0.06;
        }
      }

      currentYaw += (targetYaw - currentYaw) * 0.08;
      currentPitch += (targetPitch - currentPitch) * 0.08;
      universeGroup.rotation.y = currentYaw;
      universeGroup.rotation.x = currentPitch;

      // Central heart gentle pulse & rotation
      const beat = reducedMotionRef.current
        ? 1
        : 1 + Math.sin(elapsed * 2.8) * 0.055;
      heartMesh.scale.set(0.95 * beat, 0.95 * beat, 0.95 * beat);
      if (!isPaused) {
        heartMesh.rotation.y += dt * 0.45;
      }
      heartHalo.scale.set(3.2 * beat, 3.2 * beat, 1);
      heartLight.intensity = 2.8 + Math.sin(elapsed * 2.8) * 0.6;
      starField.rotation.y -= isPaused ? 0 : dt * 0.03;

      // Update each orbiting photo frame & identify front-most card
      let frontIdx = 0;
      let maxZ = -Infinity;

      // Compute camera-front point in universeGroup local space for selected photo transition
      camFrontWorld.set(0, 0.25, camera.position.z - 2.65);
      camFrontLocal.copy(camFrontWorld);
      universeGroup.worldToLocal(camFrontLocal);

      for (const node of photoNodes) {
        if (!isPaused) {
          node.angle += dt * node.spec.speed;
        }

        const isSelected = selectedRef.current === node.index;
        computeOrbitPosition(
          node.spec,
          node.angle,
          elapsed,
          orbitTarget
        );

        if (isSelected) {
          node.group.position.lerp(camFrontLocal, Math.min(1, dt * 8));
        } else {
          node.group.position.lerp(orbitTarget, Math.min(1, dt * 7));
        }

        // Face camera smoothly for clarity
        node.group.quaternion.copy(universeGroup.quaternion).invert();
        node.group.rotateZ(
          Math.sin(elapsed * 1.1 + node.spec.phase) * 0.045
        );

        // Scale based on selection / hover
        const targetScale = isSelected
          ? node.spec.scale * 1.32
          : hoveredIndex === node.index
            ? node.spec.scale * 1.14
            : node.spec.scale;
        node.currentScale += (targetScale - node.currentScale) * Math.min(1, dt * 8);
        node.group.scale.setScalar(node.currentScale);

        node.backingMat.emissive.setHex(
          hoveredIndex === node.index || isSelected ? 0x4c1d3d : 0x000000
        );

        // Update trailing glow particles behind orbiting photo
        node.trails.forEach((sprite, tIdx) => {
          sprite.visible = !isSelected;
          if (!isSelected) {
            const lagAngle = node.angle - (tIdx + 1) * 0.14;
            computeOrbitPosition(node.spec, lagAngle, elapsed, trailPos);
            sprite.position.copy(trailPos);
          }
        });

        node.group.getWorldPosition(worldPos);
        if (worldPos.z > maxZ) {
          maxZ = worldPos.z;
          frontIdx = node.index;
        }
      }

      if (frontIdx !== lastReportedFront && selectedRef.current === null) {
        lastReportedFront = frontIdx;
        onActiveRef.current?.(frontIdx);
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

      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      for (const t of textures) t.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [photos]);

  // Lightweight accessible fallback when WebGL is unavailable (e.g. jsdom or low-end browser)
  if (webglUnsupported) {
    return (
      <div className="mx-auto grid w-full max-w-4xl grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {photos.map((photo, idx) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => onSelectPhoto(idx)}
            aria-label={`View memory ${idx + 1}: ${photo.caption}`}
            className="polaroid-frame group flex cursor-pointer flex-col transition hover:-translate-y-1"
          >
            <img
              src={photo.src}
              alt={photo.caption}
              className="aspect-[4/4.2] w-full rounded-sm object-cover"
            />
            <p className="font-handwritten mt-2 text-center text-sm text-rose-950">
              {photo.caption}
            </p>
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="relative w-full">
      <div
        ref={containerRef}
        aria-label="Interactive 3D Memory Universe"
        className={`h-[390px] w-full transition duration-300 sm:h-[470px] md:h-[520px] ${
          selectedIndex !== null ? 'blur-[3px] brightness-75' : ''
        }`}
      />
      {/* Screen-reader / keyboard-accessible photo list */}
      <div className="sr-only">
        {photos.map((photo, idx) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => onSelectPhoto(idx)}
          >
            {photo.caption}
          </button>
        ))}
      </div>
    </div>
  );
};
