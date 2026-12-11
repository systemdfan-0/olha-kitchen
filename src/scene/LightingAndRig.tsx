import React, { type ComponentRef, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import type { CameraPresetId, KitchenConfigState } from '../data/kitchenConfig';

interface CameraKeyframe {
  t: number;
  pos: [number, number, number];
  target: [number, number, number];
}

const SCROLL_KEYFRAMES: CameraKeyframe[] = [
  // Chapter 01 (0.00 -> 0.25): Wide establishing architectural gallery hero
  { t: 0.0, pos: [2.62, 1.80, 4.46], target: [-0.04, 1.16, -0.40] },
  { t: 0.24, pos: [2.18, 1.54, 3.65], target: [-0.02, 1.04, -0.15] },
  // Chapter 02 (0.25 -> 0.55): Low-angle monolithic waterfall island, sink & arc faucet
  { t: 0.44, pos: [1.62, 1.20, 2.04], target: [0.30, 0.88, 0.36] },
  { t: 0.56, pos: [-0.88, 1.32, 2.48], target: [0.22, 1.06, -0.45] },
  // Chapter 03 (0.55 -> 0.80): Tall fluted oak joinery, backlit stone niche & smoked vitrine
  { t: 0.72, pos: [-0.52, 1.54, 2.62], target: [0.92, 1.40, -1.62] },
  // Chapter 04 (0.80 -> 1.00): Symmetrical evening gallery finale with full pendant + niche + vitrine
  { t: 0.88, pos: [0.35, 1.66, 4.55], target: [0.06, 1.26, -0.48] },
  { t: 1.0, pos: [0.42, 1.68, 4.72], target: [0.06, 1.28, -0.50] },
];

const CAMERA_PRESET_VIEWS: Record<
  CameraPresetId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  overview: {
    pos: [2.15, 1.72, 4.55],
    target: [0.02, 1.20, -0.45],
  },
  island: {
    pos: [-1.52, 1.36, 2.68],
    target: [-0.08, 0.78, 0.42],
  },
  vitrine: {
    pos: [0.58, 1.50, 2.25],
    target: [1.56, 1.42, -1.68],
  },
  detail: {
    pos: [1.38, 1.20, 1.72],
    target: [0.46, 0.90, 0.34],
  },
};

const MORNING_BG = new THREE.Color('#191714');
const EVENING_BG = new THREE.Color('#090807');
const MORNING_KEY_COLOR = new THREE.Color('#FFF2DF');
const EVENING_KEY_COLOR = new THREE.Color('#B5C6E0');
const MORNING_FILL_COLOR = new THREE.Color('#DDE5F0');
const EVENING_FILL_COLOR = new THREE.Color('#5A667E');

function sampleScrollCamera(
  progress: number,
  outPos: THREE.Vector3,
  outTarget: THREE.Vector3
) {
  const p = THREE.MathUtils.clamp(progress, 0, 1);
  let i = 0;
  while (i < SCROLL_KEYFRAMES.length - 2 && p > SCROLL_KEYFRAMES[i + 1].t) {
    i++;
  }
  const k0 = SCROLL_KEYFRAMES[i];
  const k1 = SCROLL_KEYFRAMES[i + 1];
  const span = Math.max(0.0001, k1.t - k0.t);
  const localT = THREE.MathUtils.clamp((p - k0.t) / span, 0, 1);
  // Smoothstep easing for architectural camera glide
  const s = localT * localT * (3 - 2 * localT);

  outPos.set(
    THREE.MathUtils.lerp(k0.pos[0], k1.pos[0], s),
    THREE.MathUtils.lerp(k0.pos[1], k1.pos[1], s),
    THREE.MathUtils.lerp(k0.pos[2], k1.pos[2], s)
  );
  outTarget.set(
    THREE.MathUtils.lerp(k0.target[0], k1.target[0], s),
    THREE.MathUtils.lerp(k0.target[1], k1.target[1], s),
    THREE.MathUtils.lerp(k0.target[2], k1.target[2], s)
  );
}

export interface LightingAndRigProps {
  config: KitchenConfigState;
  scrollProgress?: number;
  scrollProgressRef?: React.MutableRefObject<number>;
  interactive: boolean;
  eveningRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  onFirstFrame?: () => void;
}

export const LightingAndRig: React.FC<LightingAndRigProps> = ({
  config,
  scrollProgress = 0,
  scrollProgressRef,
  interactive,
  eveningRef,
  reducedMotion,
  onFirstFrame,
}) => {
  const { camera, scene } = useThree();
  const pointerNormRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (window.innerWidth <= 0 || window.innerHeight <= 0) return;
      pointerNormRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerNormRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const fillLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const pendantLightRef = useRef<THREE.PointLight>(null);
  const nicheLightRef = useRef<THREE.PointLight>(null);
  const vitrineLightRef = useRef<THREE.PointLight>(null);
  const plinthLightRef = useRef<THREE.PointLight>(null);

  const firstFrameFired = useRef(false);
  const presetAnimatingRef = useRef(false);
  const prevInteractiveRef = useRef(interactive);
  const prevPresetRef = useRef<CameraPresetId>(config.cameraPreset);

  // Scratch vectors to avoid per-frame allocations
  const desiredPos = useMemo(() => new THREE.Vector3(2.62, 1.80, 4.36), []);
  const desiredTarget = useMemo(() => new THREE.Vector3(-0.08, 1.08, -0.35), []);
  const currentLookAt = useMemo(() => new THREE.Vector3(-0.08, 1.08, -0.35), []);
  const bgScratch = useMemo(() => new THREE.Color('#191714'), []);
  const lightScratch = useMemo(() => new THREE.Color('#FFF2DF'), []);

  // Ensure initial scene background & fog exist cleanly
  useEffect(() => {
    scene.background = new THREE.Color('#191714');
    scene.fog = new THREE.Fog('#191714', 9.5, 22);
    camera.position.set(2.62, 1.80, 4.36);
    camera.lookAt(-0.08, 1.08, -0.35);
  }, [scene, camera]);

  // Trigger smooth camera preset glide when entering interactive mode or changing preset
  useEffect(() => {
    if (interactive && (!prevInteractiveRef.current || prevPresetRef.current !== config.cameraPreset)) {
      presetAnimatingRef.current = true;
    }
    prevInteractiveRef.current = interactive;
    prevPresetRef.current = config.cameraPreset;
  }, [interactive, config.cameraPreset]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const kLight = 1 - Math.exp(-3.6 * dt);
    const kCam = 1 - Math.exp(-4.8 * dt);
    const progress = scrollProgressRef ? scrollProgressRef.current : scrollProgress;

    // 1. Dynamic Morning <-> Evening transition
    const targetEvening = interactive
      ? config.lighting === 'evening'
        ? 1
        : 0
      : config.lighting === 'evening'
        ? 1
        : THREE.MathUtils.smoothstep(progress, 0.72, 0.92);

    eveningRef.current += (targetEvening - eveningRef.current) * kLight;
    const ev = eveningRef.current;

    // Background & atmospheric fog tone
    bgScratch.copy(MORNING_BG).lerp(EVENING_BG, ev);
    if (scene.background instanceof THREE.Color) {
      scene.background.copy(bgScratch);
    }
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.copy(bgScratch);
    }

    // Key & fill architectural lights
    if (keyLightRef.current) {
      keyLightRef.current.intensity = THREE.MathUtils.lerp(2.45, 0.34, ev);
      lightScratch.copy(MORNING_KEY_COLOR).lerp(EVENING_KEY_COLOR, ev);
      keyLightRef.current.color.copy(lightScratch);
    }
    if (fillLightRef.current) {
      fillLightRef.current.intensity = THREE.MathUtils.lerp(0.55, 0.14, ev);
      lightScratch.copy(MORNING_FILL_COLOR).lerp(EVENING_FILL_COLOR, ev);
      fillLightRef.current.color.copy(lightScratch);
    }
    if (hemiLightRef.current) {
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(0.50, 0.12, ev);
    }

    // Warm 2700K architectural accent lights (4 consolidated lights for fast iGPU shading)
    if (pendantLightRef.current) {
      pendantLightRef.current.intensity = THREE.MathUtils.lerp(0.65, 5.2, ev);
    }
    if (nicheLightRef.current) {
      nicheLightRef.current.intensity = THREE.MathUtils.lerp(0.85, 3.6, ev);
    }
    if (vitrineLightRef.current) {
      vitrineLightRef.current.intensity = THREE.MathUtils.lerp(1.05, 4.4, ev);
    }
    if (plinthLightRef.current) {
      plinthLightRef.current.intensity = THREE.MathUtils.lerp(0.10, 1.45, ev);
    }

    // 2. Camera Choreography (Scroll vs Interactive OrbitControls + Presets)
    if (!interactive) {
      sampleScrollCamera(progress, desiredPos, desiredTarget);
      if (!reducedMotion) {
        desiredPos.x += pointerNormRef.current.x * 0.15;
        desiredPos.y += pointerNormRef.current.y * 0.07;
      }
      camera.position.lerp(desiredPos, kCam);
      currentLookAt.lerp(desiredTarget, kCam);
      camera.lookAt(currentLookAt);
    } else if (presetAnimatingRef.current && controlsRef.current) {
      const preset = CAMERA_PRESET_VIEWS[config.cameraPreset];
      desiredPos.set(preset.pos[0], preset.pos[1], preset.pos[2]);
      desiredTarget.set(preset.target[0], preset.target[1], preset.target[2]);

      camera.position.lerp(desiredPos, kCam);
      controlsRef.current.target.lerp(desiredTarget, kCam);
      currentLookAt.copy(controlsRef.current.target);
      controlsRef.current.update();

      if (
        camera.position.distanceTo(desiredPos) < 0.018 &&
        controlsRef.current.target.distanceTo(desiredTarget) < 0.018
      ) {
        presetAnimatingRef.current = false;
      }
    } else if (controlsRef.current) {
      currentLookAt.copy(controlsRef.current.target);
    }

    // 3. Fire onFirstFrame once WebGL is actively rendering
    if (!firstFrameFired.current) {
      firstFrameFired.current = true;
      if (onFirstFrame) {
        requestAnimationFrame(() => onFirstFrame());
      }
    }
  });

  return (
    <>
      {/* Procedural Offline Studio HDRI for realistic brass, glass & honed stone reflections */}
      <Environment resolution={256} frames={1}>
        {/* Overhead architectural gallery diffuser softbox */}
        <Lightformer
          form="rect"
          intensity={1.32}
          color="#FFF7EC"
          scale={[9, 5, 1]}
          position={[0, 5.2, 1.2]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        {/* Warm raking side window softbox (camera-right, tuned below bloom threshold) */}
        <Lightformer
          form="rect"
          intensity={1.55}
          color="#FFEAD0"
          scale={[4.8, 3.8, 1]}
          position={[6.5, 2.2, 2.4]}
          rotation={[0, -Math.PI / 2.3, 0]}
        />
        {/* Subtle cool architectural left rim bounce */}
        <Lightformer
          form="rect"
          intensity={0.68}
          color="#D5DFEC"
          scale={[4.2, 3.4, 1]}
          position={[-6.2, 2.4, 2.0]}
          rotation={[0, Math.PI / 2.3, 0]}
        />
        {/* Soft warm frontal fill strip */}
        <Lightformer
          form="rect"
          intensity={0.45}
          color="#F5E4CC"
          scale={[6.5, 1.4, 1]}
          position={[0, 1.2, 5.4]}
          rotation={[0, Math.PI, 0]}
        />
      </Environment>

      {/* Primary raking architectural daylight with fast 1024×1024 soft shadows */}
      <directionalLight
        ref={keyLightRef}
        position={[5.4, 4.9, 4.4]}
        intensity={2.45}
        color="#FFF2DF"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={0.5}
        shadow-camera-far={16}
        shadow-camera-left={-4.6}
        shadow-camera-right={4.6}
        shadow-camera-top={4.2}
        shadow-camera-bottom={-2.0}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
      />

      {/* Cool-neutral gallery fill bounce */}
      <directionalLight
        ref={fillLightRef}
        position={[-4.8, 3.0, 3.2]}
        intensity={0.55}
        color="#DDE5F0"
      />

      {/* Subtle architectural hemisphere bounce */}
      <hemisphereLight
        ref={hemiLightRef}
        args={['#F6ECE0', '#1C1814', 0.50]}
      />

      {/* Linear Pendant warm 2700K downward gallery light over island */}
      <pointLight
        ref={pendantLightRef}
        position={[-0.08, 2.00, 0.42]}
        color="#FFC078"
        intensity={0.65}
        distance={5.6}
        decay={1.8}
      />

      {/* Recessed Monolithic Stone Niche linear wash light */}
      <pointLight
        ref={nicheLightRef}
        position={[0.10, 1.90, -1.98]}
        color="#FFC27B"
        intensity={0.85}
        distance={3.4}
        decay={1.8}
      />

      {/* Backlit Smoked-Glass Architectural Vitrine warm interior light */}
      <pointLight
        ref={vitrineLightRef}
        position={[1.76, 1.54, -1.86]}
        color="#FFBA6B"
        intensity={1.05}
        distance={3.4}
        decay={1.8}
      />

      {/* Island floor-plinth soft evening halo */}
      <pointLight
        ref={plinthLightRef}
        position={[-0.08, 0.14, 1.05]}
        color="#FFB463"
        intensity={0.10}
        distance={3.4}
        decay={2}
      />

      {/* Interactive OrbitControls ONLY when in Stage 5 Configurator (never hijacks wheel scroll!) */}
      {interactive && (
        <OrbitControls
          ref={controlsRef}
          makeDefault
          enableDamping
          dampingFactor={0.055}
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI * 0.22}
          maxPolarAngle={Math.PI * 0.485}
          minAzimuthAngle={-Math.PI * 0.38}
          maxAzimuthAngle={Math.PI * 0.38}
          onStart={() => {
            presetAnimatingRef.current = false;
          }}
        />
      )}

      {/* Lightweight post-processing (multisampling=0 + 4-level mipmap Bloom for 60fps on iGPUs) */}
      <EffectComposer multisampling={0}>
        <Bloom
          mipmapBlur
          luminanceThreshold={1.18}
          intensity={0.40}
          radius={0.55}
          levels={4}
        />
        <Vignette eskil={false} offset={0.22} darkness={0.46} />
      </EffectComposer>
    </>
  );
};
