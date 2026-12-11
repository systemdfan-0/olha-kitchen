import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import type { KitchenConfigState, MetalId } from '../data/kitchenConfig';
import {
  getFacadeTextures,
  getOakInteriorTextures,
  getRoomFloorTextures,
  getStoneTextures,
  getWallMicrocementTextures,
} from './textures';

const METAL_PARAMS: Record<
  MetalId,
  { color: string; roughness: number; metalness: number }
> = {
  brass: { color: '#C5A26E', roughness: 0.28, metalness: 0.92 },
  gunmetal: { color: '#3B3D40', roughness: 0.30, metalness: 0.90 },
  bronze: { color: '#7D6048', roughness: 0.32, metalness: 0.88 },
};

interface CabinetPanelProps {
  width: number;
  height: number;
  depth?: number;
  position?: [number, number, number];
  fluted: boolean;
  material: THREE.Material;
  grooveMaterial: THREE.Material;
}

/**
 * Architectural cabinet door/drawer front:
 * - Renders real 3D vertical fluted chamfered slats via InstancedMesh when `fluted` is true
 * - Renders crisp beveled monolithic slab when `fluted` is false
 */
const CabinetPanel: React.FC<CabinetPanelProps> = ({
  width,
  height,
  depth = 0.024,
  position = [0, 0, 0],
  fluted,
  material,
  grooveMaterial,
}) => {
  const pitch = 0.022;
  const slatWidth = 0.0155;
  const slatDepth = 0.0085;
  const count = Math.max(2, Math.floor((width - 0.012) / pitch));

  const instRef = useRef<THREE.InstancedMesh>(null);
  const slatGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);

  useEffect(() => {
    return () => {
      slatGeo.dispose();
    };
  }, [slatGeo]);

  useLayoutEffect(() => {
    if (!fluted || !instRef.current) return;
    const mesh = instRef.current;
    const dummy = new THREE.Object3D();
    const span = (count - 1) * pitch;
    const startX = -span * 0.5;
    for (let i = 0; i < count; i++) {
      dummy.position.set(startX + i * pitch, 0, depth * 0.5 - slatDepth * 0.5);
      dummy.scale.set(slatWidth, height - 0.004, slatDepth);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [fluted, count, height, depth]);

  if (!fluted) {
    return (
      <RoundedBox
        args={[width, height, depth]}
        radius={0.003}
        smoothness={2}
        position={position}
        material={material}
        receiveShadow
      />
    );
  }

  const backDepth = depth - slatDepth;
  return (
    <group position={position}>
      {/* Slightly recessed dark-toned architectural groove backing */}
      <mesh
        position={[0, 0, -slatDepth * 0.5]}
        material={grooveMaterial}
        receiveShadow
      >
        <boxGeometry args={[width - 0.002, height - 0.002, backDepth]} />
      </mesh>
      {/* Perimeter flush frame edge so panel edges stay clean */}
      <mesh
        position={[-width * 0.5 + 0.005, 0, depth * 0.5 - slatDepth * 0.5]}
        material={material}
      >
        <boxGeometry args={[0.01, height - 0.002, slatDepth]} />
      </mesh>
      <mesh
        position={[width * 0.5 - 0.005, 0, depth * 0.5 - slatDepth * 0.5]}
        material={material}
      >
        <boxGeometry args={[0.01, height - 0.002, slatDepth]} />
      </mesh>
      {/* True 3D vertical fluted slats (no per-slat shadow casting for 60fps iGPU speed) */}
      <instancedMesh
        ref={instRef}
        args={[slatGeo, material, count]}
        receiveShadow
      />
    </group>
  );
};

/** Lathe-turned sculptural architectural ceramic vessel */
const SculpturalVessel: React.FC<{
  position: [number, number, number];
  profile: Array<[number, number]>;
  material: THREE.Material;
  scale?: number;
}> = ({ position, profile, material, scale = 1 }) => {
  const geometry = useMemo(() => {
    const pts = profile.map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 18);
  }, [profile]);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  return (
    <mesh
      position={position}
      scale={scale}
      geometry={geometry}
      material={material}
    />
  );
};

/** Architectural Callout Pin rendered ONLY when Exploded Anatomy mode is active */
const ExplodedCallout: React.FC<{
  position: [number, number, number];
  label: string;
  spec: string;
}> = ({ position, label, spec }) => (
  <Html
    position={position}
    center
    zIndexRange={[10, 0]}
    style={{ pointerEvents: 'none', userSelect: 'none' }}
  >
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '6px 11px',
        background: 'rgba(14, 13, 11, 0.88)',
        border: '1px solid rgba(197, 162, 110, 0.55)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        borderRadius: '2px',
        whiteSpace: 'nowrap',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.45)',
      }}
    >
      <span
        style={{
          width: '6px',
          height: '6px',
          borderRadius: '9999px',
          background: '#C5A26E',
          flexShrink: 0,
        }}
      />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
        <span
          style={{
            fontFamily: '"IBM Plex Mono", monospace',
            fontSize: '10px',
            letterSpacing: '0.09em',
            textTransform: 'uppercase',
            color: '#EAE3D7',
            lineHeight: 1.2,
          }}
        >
          {label}
        </span>
        <span
          style={{
            fontFamily: '"Manrope", sans-serif',
            fontSize: '10px',
            color: '#9D9589',
            lineHeight: 1.2,
          }}
        >
          {spec}
        </span>
      </div>
    </div>
  </Html>
);

export interface KitchenModelProps {
  config: KitchenConfigState;
  eveningRef: React.MutableRefObject<number>;
}

export const KitchenModel: React.FC<KitchenModelProps> = React.memo(({ config, eveningRef }) => {
  const isFluted = config.facade === 'smoked-oak' || config.facade === 'natural-oak';

  // Fetch lazy-cached procedural PBR textures
  const facadeTex = useMemo(() => getFacadeTextures(config.facade), [config.facade]);
  const stoneTex = useMemo(() => getStoneTextures(config.stone), [config.stone]);
  const floorTex = useMemo(() => getRoomFloorTextures(), []);
  const wallTex = useMemo(() => getWallMicrocementTextures(), []);
  const oakIntTex = useMemo(() => getOakInteriorTextures(), []);

  // Strict isolated material instances
  const facadeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        roughness: 0.68,
        metalness: 0.04,
        bumpScale: 0.008,
      }),
    []
  );

  const facadeGrooveMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#2B241E',
        roughness: 0.85,
        metalness: 0.02,
        bumpScale: 0.006,
      }),
    []
  );

  const stoneMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        roughness: 0.45,
        metalness: 0.04,
        bumpScale: 0.012,
      }),
    []
  );

  const metalMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#C5A26E',
        roughness: 0.28,
        metalness: 0.92,
      }),
    []
  );

  const oakInteriorMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: oakIntTex.map,
        bumpMap: oakIntTex.bumpMap,
        bumpScale: 0.004,
        roughnessMap: oakIntTex.roughnessMap,
        roughness: 0.65,
        metalness: 0.02,
      }),
    [oakIntTex]
  );

  const floorMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: floorTex.map,
        bumpMap: floorTex.bumpMap,
        bumpScale: 0.006,
        roughnessMap: floorTex.roughnessMap,
        roughness: 0.62,
        metalness: 0.04,
      }),
    [floorTex]
  );

  const wallMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: wallTex.map,
        bumpMap: wallTex.bumpMap,
        bumpScale: 0.005,
        roughnessMap: wallTex.roughnessMap,
        roughness: 0.88,
        metalness: 0.02,
      }),
    [wallTex]
  );

  const ceilingMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#191714',
        roughness: 0.92,
        metalness: 0.0,
      }),
    []
  );

  const obsidianCarcassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#0D0C0B',
        roughness: 0.76,
        metalness: 0.14,
      }),
    []
  );

  const subframeMetalMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#202124',
        roughness: 0.42,
        metalness: 0.78,
      }),
    []
  );

  const ceramicGlassMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#09090B',
        roughness: 0.06,
        metalness: 0.18,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        reflectivity: 0.95,
      }),
    []
  );

  const smokedGlassMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#1A1613',
        transparent: true,
        opacity: 0.22,
        roughness: 0.14,
        metalness: 0.12,
        clearcoat: 0.35,
        clearcoatRoughness: 0.20,
        envMapIntensity: 0.42,
        depthWrite: false,
      }),
    []
  );

  const shelfGlassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#221C17',
        transparent: true,
        opacity: 0.45,
        roughness: 0.14,
        metalness: 0.18,
      }),
    []
  );

  const matteCeramicLightMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#D5CBBF',
        roughness: 0.78,
        metalness: 0.02,
      }),
    []
  );

  const matteCeramicDarkMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#262320',
        roughness: 0.72,
        metalness: 0.05,
      }),
    []
  );

  const matteCeramicClayMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#8E7866',
        roughness: 0.76,
        metalness: 0.03,
      }),
    []
  );

  const castIronMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#181819',
        roughness: 0.52,
        metalness: 0.38,
      }),
    []
  );

  const crystalGlassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#463C35',
        transparent: true,
        opacity: 0.40,
        roughness: 0.10,
        metalness: 0.20,
        depthWrite: false,
      }),
    []
  );

  // Dynamic emissive materials (toneMapped: false for selective bloom)
  const pendantLedMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#FFF1D9',
        emissive: new THREE.Color('#FFC680'),
        emissiveIntensity: 0.7,
        roughness: 0.2,
        toneMapped: false,
      }),
    []
  );

  const vitrineLedMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#FFEBD0',
        emissive: new THREE.Color('#FFBA6B'),
        emissiveIntensity: 0.9,
        roughness: 0.25,
        toneMapped: false,
      }),
    []
  );

  const nicheLedMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#FFEED6',
        emissive: new THREE.Color('#FFC27A'),
        emissiveIntensity: 0.8,
        roughness: 0.25,
        toneMapped: false,
      }),
    []
  );

  const plinthLedMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#FFD9A8',
        emissive: new THREE.Color('#FFB25C'),
        emissiveIntensity: 0.25,
        roughness: 0.3,
        toneMapped: false,
      }),
    []
  );

  const subframeLedMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#FFE4BE',
        emissive: new THREE.Color('#FFBA6B'),
        emissiveIntensity: 0.15,
        roughness: 0.25,
        toneMapped: false,
      }),
    []
  );

  const ovenAccentLedMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#FFD4A0',
        emissive: new THREE.Color('#FFAA55'),
        emissiveIntensity: 1.15,
        toneMapped: false,
      }),
    []
  );

  // Sync material textures & parameters cleanly when config changes
  useEffect(() => {
    facadeMat.map = facadeTex.map;
    facadeMat.bumpMap = facadeTex.bumpMap;
    facadeMat.roughnessMap = facadeTex.roughnessMap;
    facadeMat.color.set('#FFFFFF');
    if (config.facade === 'sage' || config.facade === 'clay') {
      facadeMat.roughness = 0.78;
      facadeMat.bumpScale = 0.003;
    } else if (config.facade === 'walnut') {
      facadeMat.roughness = 0.56;
      facadeMat.bumpScale = 0.007;
    } else {
      facadeMat.roughness = 0.70;
      facadeMat.bumpScale = 0.008;
    }
    facadeMat.needsUpdate = true;

    // Subtle darker groove backing matching the active oak tone
    if (config.facade === 'natural-oak') {
      facadeGrooveMat.color.set('#7A5C3E');
    } else {
      facadeGrooveMat.color.set('#18130F');
    }
    facadeGrooveMat.needsUpdate = true;
  }, [facadeTex, config.facade, facadeMat, facadeGrooveMat]);

  useEffect(() => {
    stoneMat.map = stoneTex.map;
    stoneMat.bumpMap = stoneTex.bumpMap;
    stoneMat.roughnessMap = stoneTex.roughnessMap;
    stoneMat.color.set('#FFFFFF');
    if (config.stone === 'nero-marquina') {
      stoneMat.roughness = 0.30;
      stoneMat.bumpScale = 0.006;
    } else if (config.stone === 'calacatta') {
      stoneMat.roughness = 0.34;
      stoneMat.bumpScale = 0.007;
    } else if (config.stone === 'slate') {
      stoneMat.roughness = 0.64;
      stoneMat.bumpScale = 0.011;
    } else {
      stoneMat.roughness = 0.54;
      stoneMat.bumpScale = 0.013;
    }
    stoneMat.needsUpdate = true;
  }, [stoneTex, config.stone, stoneMat]);

  useEffect(() => {
    const p = METAL_PARAMS[config.metal];
    metalMat.color.set(p.color);
    metalMat.roughness = p.roughness;
    metalMat.metalness = p.metalness;
    metalMat.needsUpdate = true;
  }, [config.metal, metalMat]);

  // Dispose materials on unmount
  useEffect(() => {
    return () => {
      facadeMat.dispose();
      facadeGrooveMat.dispose();
      stoneMat.dispose();
      metalMat.dispose();
      oakInteriorMat.dispose();
      floorMat.dispose();
      wallMat.dispose();
      ceilingMat.dispose();
      obsidianCarcassMat.dispose();
      subframeMetalMat.dispose();
      ceramicGlassMat.dispose();
      smokedGlassMat.dispose();
      shelfGlassMat.dispose();
      matteCeramicLightMat.dispose();
      matteCeramicDarkMat.dispose();
      matteCeramicClayMat.dispose();
      castIronMat.dispose();
      crystalGlassMat.dispose();
      pendantLedMat.dispose();
      vitrineLedMat.dispose();
      nicheLedMat.dispose();
      plinthLedMat.dispose();
      subframeLedMat.dispose();
      ovenAccentLedMat.dispose();
    };
  }, [
    facadeMat,
    facadeGrooveMat,
    stoneMat,
    metalMat,
    oakInteriorMat,
    floorMat,
    wallMat,
    ceilingMat,
    obsidianCarcassMat,
    subframeMetalMat,
    ceramicGlassMat,
    smokedGlassMat,
    shelfGlassMat,
    matteCeramicLightMat,
    matteCeramicDarkMat,
    matteCeramicClayMat,
    castIronMat,
    crystalGlassMat,
    pendantLedMat,
    vitrineLedMat,
    nicheLedMat,
    plinthLedMat,
    subframeLedMat,
    ovenAccentLedMat,
  ]);

  // Sculptural swan-neck arc faucet tube geometry
  const faucetSpoutGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.018, 0),
      new THREE.Vector3(0, 0.24, 0),
      new THREE.Vector3(0, 0.345, 0.04),
      new THREE.Vector3(0, 0.365, 0.125),
      new THREE.Vector3(0, 0.32, 0.195),
      new THREE.Vector3(0, 0.255, 0.21),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.0115, 12, false);
  }, []);

  // Seamless single-piece 60mm monolithic island stone top slab with real 3D sink cutout
  const islandTopSlabGeo = useMemo(() => {
    const b = 0.004;
    const hw = 1.52 - b;
    const hd = 0.54 - b;
    const shape = new THREE.Shape();
    shape.moveTo(-hw, -hd);
    shape.lineTo(hw, -hd);
    shape.lineTo(hw, hd);
    shape.lineTo(-hw, hd);
    shape.closePath();

    // Sink opening: world x in [+0.30..+0.86], world z in [-0.16..+0.24] => shape y in [-0.24..+0.16]
    const hole = new THREE.Path();
    const sx0 = 0.30 + b;
    const sx1 = 0.86 - b;
    const sy0 = -0.24 + b;
    const sy1 = 0.16 - b;
    hole.moveTo(sx0, sy0);
    hole.lineTo(sx0, sy1);
    hole.lineTo(sx1, sy1);
    hole.lineTo(sx1, sy0);
    hole.closePath();
    shape.holes.push(hole);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.06 - b * 2,
      bevelEnabled: true,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 2,
      curveSegments: 8,
    });

    // Normalize planar UVs so stone veining flows naturally across the unbroken 3.04m monolith
    const uvAttr = geo.attributes.uv;
    for (let i = 0; i < uvAttr.count; i++) {
      uvAttr.setXY(i, uvAttr.getX(i) / 1.55 + 0.5, uvAttr.getY(i) / 1.15 + 0.5);
    }
    uvAttr.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      faucetSpoutGeo.dispose();
      islandTopSlabGeo.dispose();
    };
  }, [faucetSpoutGeo, islandTopSlabGeo]);

  // Sculptural ceramic vessel profiles (LatheGeometry coordinates [radius, height])
  const tallVaseProfile = useMemo<Array<[number, number]>>(
    () => [
      [0.0, 0.0],
      [0.055, 0.0],
      [0.072, 0.07],
      [0.076, 0.16],
      [0.054, 0.24],
      [0.036, 0.30],
      [0.042, 0.33],
      [0.036, 0.33],
    ],
    []
  );

  const amphoraProfile = useMemo<Array<[number, number]>>(
    () => [
      [0.0, 0.0],
      [0.048, 0.0],
      [0.092, 0.09],
      [0.095, 0.15],
      [0.064, 0.21],
      [0.052, 0.24],
      [0.046, 0.24],
    ],
    []
  );

  const lowBowlProfile = useMemo<Array<[number, number]>>(
    () => [
      [0.0, 0.0],
      [0.08, 0.0],
      [0.135, 0.035],
      [0.155, 0.072],
      [0.145, 0.075],
      [0.085, 0.018],
      [0.0, 0.014],
    ],
    []
  );

  const wineGlassProfile = useMemo<Array<[number, number]>>(
    () => [
      [0.0, 0.0],
      [0.036, 0.0],
      [0.036, 0.004],
      [0.004, 0.008],
      [0.0035, 0.105],
      [0.038, 0.135],
      [0.041, 0.185],
      [0.034, 0.225],
      [0.032, 0.225],
    ],
    []
  );

  const dutchOvenProfile = useMemo<Array<[number, number]>>(
    () => [
      [0.0, 0.0],
      [0.118, 0.0],
      [0.128, 0.02],
      [0.132, 0.105],
      [0.136, 0.112],
      [0.124, 0.118],
      [0.0, 0.124],
    ],
    []
  );

  // Refs for smooth 60fps kinematic animation (drawers + exploded anatomy + evening emissives)
  const topSlabGroupRef = useRef<THREE.Group>(null);
  const leftCheekRef = useRef<THREE.Group>(null);
  const rightCheekRef = useRef<THREE.Group>(null);
  const frontGolaRef = useRef<THREE.Mesh>(null);
  const drawer0Ref = useRef<THREE.Group>(null);
  const drawer1Ref = useRef<THREE.Group>(null);
  const drawer2Ref = useRef<THREE.Group>(null);
  const explodeVal = useRef(0);
  const drawerVal = useRef(0);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const k = 1 - Math.exp(-5.2 * dt);

    const targetExplode = config.exploded ? 1 : 0;
    const targetDrawer = config.drawersOpen ? 1 : 0;

    explodeVal.current += (targetExplode - explodeVal.current) * k;
    drawerVal.current += (targetDrawer - drawerVal.current) * k;

    const ex = explodeVal.current;
    const dr = drawerVal.current;

    if (topSlabGroupRef.current) {
      topSlabGroupRef.current.position.y = ex * 0.34;
    }
    if (leftCheekRef.current) {
      leftCheekRef.current.position.x = -1.49 - ex * 0.16;
    }
    if (rightCheekRef.current) {
      rightCheekRef.current.position.x = 1.49 + ex * 0.16;
    }
    if (frontGolaRef.current) {
      frontGolaRef.current.position.y = 0.826 + ex * 0.155;
      frontGolaRef.current.position.z = 0.505 + ex * 0.115;
    }

    // Precision drawer slides (staggered slightly for authentic architectural showcase feel)
    const d0 = Math.max(dr * 0.30, ex * 0.16);
    const d1 = Math.max(dr * 0.37, ex * 0.21);
    const d2 = Math.max(dr * 0.25, ex * 0.15);

    if (drawer0Ref.current) drawer0Ref.current.position.z = 0.505 + d0;
    if (drawer1Ref.current) drawer1Ref.current.position.z = 0.505 + d1;
    if (drawer2Ref.current) drawer2Ref.current.position.z = 0.505 + d2;

    // Smoothly modulate architectural emissives based on eveningFactor (0..1)
    const ev = eveningRef.current;
    pendantLedMat.emissiveIntensity = 0.55 + ev * 2.15;
    vitrineLedMat.emissiveIntensity = 0.72 + ev * 1.95;
    nicheLedMat.emissiveIntensity = 0.65 + ev * 1.75;
    plinthLedMat.emissiveIntensity = 0.14 + ev * 1.55;
    subframeLedMat.emissiveIntensity = 0.15 + ev * 0.85 + ex * 1.65;
  });

  // Helper to render one precision island drawer with solid oak box, dividers & rails
  const renderDrawer = (
    xPos: number,
    ref: React.RefObject<THREE.Group>,
    hasAccessories: boolean
  ) => (
    <group ref={ref} position={[xPos, 0.45, 0.505]}>
      {/* Front architectural facade panel */}
      <CabinetPanel
        width={0.942}
        height={0.695}
        depth={0.024}
        position={[0, 0, 0]}
        fluted={isFluted}
        material={facadeMat}
        grooveMaterial={facadeGrooveMat}
      />
      {/* Solid European oak interior drawer box */}
      <group position={[0, -0.02, -0.24]}>
        {/* Bottom board */}
        <mesh position={[0, -0.25, 0]} material={oakInteriorMat} receiveShadow>
          <boxGeometry args={[0.88, 0.018, 0.44]} />
        </mesh>
        {/* Left & right solid oak sides */}
        <mesh position={[-0.432, -0.14, 0]} material={oakInteriorMat} receiveShadow>
          <boxGeometry args={[0.018, 0.22, 0.44]} />
        </mesh>
        <mesh position={[0.432, -0.14, 0]} material={oakInteriorMat} receiveShadow>
          <boxGeometry args={[0.018, 0.22, 0.44]} />
        </mesh>
        {/* Back oak panel */}
        <mesh position={[0, -0.14, -0.21]} material={oakInteriorMat} receiveShadow>
          <boxGeometry args={[0.86, 0.22, 0.018]} />
        </mesh>
        {/* Internal architectural oak dividers */}
        <mesh position={[-0.14, -0.18, 0]} material={oakInteriorMat}>
          <boxGeometry args={[0.012, 0.12, 0.41]} />
        </mesh>
        <mesh position={[0.16, -0.18, 0]} material={oakInteriorMat}>
          <boxGeometry args={[0.012, 0.12, 0.41]} />
        </mesh>
        <mesh position={[0.01, -0.18, 0.04]} material={oakInteriorMat}>
          <boxGeometry args={[0.29, 0.12, 0.012]} />
        </mesh>
        {/* Anodized concealed slide rails */}
        <mesh position={[-0.446, -0.22, -0.02]} material={subframeMetalMat}>
          <boxGeometry args={[0.012, 0.036, 0.46]} />
        </mesh>
        <mesh position={[0.446, -0.22, -0.02]} material={subframeMetalMat}>
          <boxGeometry args={[0.012, 0.036, 0.46]} />
        </mesh>
        {/* Subtle stacked stoneware inside center drawer */}
        {hasAccessories && (
          <group position={[-0.28, -0.235, 0.04]}>
            <mesh material={matteCeramicLightMat}>
              <cylinderGeometry args={[0.088, 0.072, 0.022, 16]} />
            </mesh>
            <mesh position={[0, 0.024, 0]} material={matteCeramicLightMat}>
              <cylinderGeometry args={[0.086, 0.072, 0.022, 16]} />
            </mesh>
            <mesh position={[0.58, 0.01, -0.04]} material={matteCeramicDarkMat}>
              <cylinderGeometry args={[0.072, 0.058, 0.048, 16]} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );

  return (
    <group name="olha-architectural-kitchen">
      {/* ===================================================================== */}
      {/* 1. EXPANSIVE ARCHITECTURAL GALLERY SHELL (zero floating cutaways!)    */}
      {/* ===================================================================== */}
      <group name="gallery-shell">
        {/* Wide-plank smoked architectural oak floor */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, 2.2]}
          material={floorMat}
          receiveShadow
        >
          <planeGeometry args={[18, 16]} />
        </mesh>

        {/* Main back Venetian microcement architectural wall */}
        <mesh position={[0, 2.1, -2.30]} material={wallMat} receiveShadow>
          <boxGeometry args={[18, 4.2, 0.12]} />
        </mesh>

        {/* Architectural left & right surround piers framing the tall wall run */}
        <mesh position={[-4.55, 1.85, -1.90]} material={wallMat} receiveShadow castShadow>
          <boxGeometry args={[4.38, 3.7, 0.72]} />
        </mesh>
        <mesh position={[4.55, 1.85, -1.90]} material={wallMat} receiveShadow castShadow>
          <boxGeometry args={[4.38, 3.7, 0.72]} />
        </mesh>

        {/* Recessed perimeter shadow-gap soffit bulkhead directly above cabinetry */}
        <mesh position={[0, 3.30, -1.90]} material={wallMat} receiveShadow castShadow>
          <boxGeometry args={[4.76, 0.90, 0.72]} />
        </mesh>
        {/* Crisp dark 25mm architectural reveal lining the cabinetry alcove */}
        <mesh position={[0, 2.835, -1.90]} material={obsidianCarcassMat}>
          <boxGeometry args={[4.74, 0.032, 0.70]} />
        </mesh>

        {/* Far left & right gallery return walls so orbiting never hits void */}
        <mesh position={[-6.4, 2.1, 2.2]} material={wallMat} receiveShadow>
          <boxGeometry args={[0.16, 4.2, 11.0]} />
        </mesh>
        <mesh position={[6.4, 2.1, 2.2]} material={wallMat} receiveShadow>
          <boxGeometry args={[0.16, 4.2, 11.0]} />
        </mesh>

        {/* Architectural ceiling slab */}
        <mesh position={[0, 3.72, 2.2]} material={ceilingMat} receiveShadow>
          <boxGeometry args={[18, 0.12, 14]} />
        </mesh>

        {/* Subtle recessed dark architectural skirting shadow-line */}
        <mesh position={[-4.55, 0.015, -1.53]} material={obsidianCarcassMat}>
          <boxGeometry args={[4.38, 0.03, 0.02]} />
        </mesh>
        <mesh position={[4.55, 0.015, -1.53]} material={obsidianCarcassMat}>
          <boxGeometry args={[4.38, 0.03, 0.02]} />
        </mesh>
      </group>

      {/* ===================================================================== */}
      {/* 2. FLOOR-TO-CEILING ARCHITECTURAL WALL SYSTEM (z = -1.90, w = 4.68m)  */}
      {/* ===================================================================== */}
      <group name="tall-wall-system" position={[0, 0, -1.90]}>
        {/* Segmented dark obsidian carcasses ONLY behind closed bays (keeps stone niche & vitrine completely open!) */}
        {/* Bay 1 + Bay 2 tall closed carcass (pantry + oven column: x = -2.33 .. -0.98) */}
        <mesh position={[-1.655, 1.44, -0.02]} material={obsidianCarcassMat} castShadow receiveShadow>
          <boxGeometry args={[1.35, 2.72, 0.62]} />
        </mesh>
        {/* Bay 3 lower base carcass below stone niche countertop (x = -0.96 .. +1.16) */}
        <mesh position={[0.10, 0.47, -0.01]} material={obsidianCarcassMat} castShadow receiveShadow>
          <boxGeometry args={[2.12, 0.78, 0.60]} />
        </mesh>
        {/* Bay 3 upper wall carcass above stone niche ceiling (x = -0.96 .. +1.16) */}
        <mesh position={[0.10, 2.41, -0.01]} material={obsidianCarcassMat} castShadow receiveShadow>
          <boxGeometry args={[2.12, 0.78, 0.60]} />
        </mesh>
        {/* Thin full-width rear shadow backing strictly behind stone backsplash (z=-0.275) & vitrine back (z=-0.26) */}
        <mesh position={[0, 1.44, -0.31]} material={obsidianCarcassMat} receiveShadow>
          <boxGeometry args={[4.66, 2.72, 0.024]} />
        </mesh>
        {/* Crisp vertical bay divider stiles (zero light leaks between bays) */}
        <mesh position={[-0.97, 1.44, -0.01]} material={obsidianCarcassMat} castShadow>
          <boxGeometry args={[0.022, 2.72, 0.60]} />
        </mesh>
        <mesh position={[1.17, 1.44, -0.01]} material={obsidianCarcassMat} castShadow>
          <boxGeometry args={[0.022, 2.72, 0.60]} />
        </mesh>
        {/* Recessed dark shadow plinth at floor */}
        <mesh position={[0, 0.04, -0.04]} material={obsidianCarcassMat} receiveShadow>
          <boxGeometry args={[4.62, 0.08, 0.56]} />
        </mesh>

        {/* --- BAY 1: Far-Left Tall Pantry Column (x = -2.00, w = 0.66m) --- */}
        <CabinetPanel
          width={0.655}
          height={2.71}
          depth={0.024}
          position={[-2.00, 1.445, 0.312]}
          fluted={isFluted}
          material={facadeMat}
          grooveMaterial={facadeGrooveMat}
        />
        {/* Full-height vertical recessed metallic Gola finger-pull channel */}
        <mesh position={[-1.655, 1.445, 0.296]} material={metalMat} castShadow>
          <boxGeometry args={[0.024, 2.71, 0.034]} />
        </mesh>

        {/* --- BAY 2: Left-Center Appliance & Built-in Oven Column (x = -1.31, w = 0.65m) --- */}
        {/* Lower cabinet door */}
        <CabinetPanel
          width={0.648}
          height={0.775}
          depth={0.024}
          position={[-1.31, 0.478, 0.312]}
          fluted={isFluted}
          material={facadeMat}
          grooveMaterial={facadeGrooveMat}
        />
        {/* Upper cabinet door */}
        <CabinetPanel
          width={0.648}
          height={0.915}
          depth={0.024}
          position={[-1.31, 2.342, 0.312]}
          fluted={isFluted}
          material={facadeMat}
          grooveMaterial={facadeGrooveMat}
        />

        {/* Built-in Architectural Smoked-Glass Oven + Steam Combi Stack */}
        <group position={[-1.31, 1.375, 0.308]}>
          {/* Dark anodized surround frame */}
          <mesh material={obsidianCarcassMat}>
            <boxGeometry args={[0.64, 0.99, 0.024]} />
          </mesh>
          {/* Main lower oven glass face */}
          <RoundedBox
            args={[0.60, 0.56, 0.018]}
            radius={0.003}
            position={[0, -0.19, 0.012]}
            material={ceramicGlassMat}
            castShadow
          />
          {/* Upper compact steam-combi glass face */}
          <RoundedBox
            args={[0.60, 0.38, 0.018]}
            radius={0.003}
            position={[0, 0.295, 0.012]}
            material={ceramicGlassMat}
            castShadow
          />
          {/* Sleek metallic horizontal oven blade handles */}
          <mesh position={[0, 0.045, 0.042]} material={metalMat} castShadow>
            <boxGeometry args={[0.54, 0.012, 0.018]} />
          </mesh>
          <mesh position={[-0.23, 0.045, 0.028]} material={metalMat}>
            <boxGeometry args={[0.012, 0.012, 0.026]} />
          </mesh>
          <mesh position={[0.23, 0.045, 0.028]} material={metalMat}>
            <boxGeometry args={[0.012, 0.012, 0.026]} />
          </mesh>
          <mesh position={[0, 0.445, 0.042]} material={metalMat} castShadow>
            <boxGeometry args={[0.54, 0.011, 0.017]} />
          </mesh>
          <mesh position={[-0.23, 0.445, 0.028]} material={metalMat}>
            <boxGeometry args={[0.012, 0.011, 0.025]} />
          </mesh>
          <mesh position={[0.23, 0.445, 0.028]} material={metalMat}>
            <boxGeometry args={[0.012, 0.011, 0.025]} />
          </mesh>
          {/* Subtle hairline warm digital clock bar */}
          <mesh position={[0, 0.478, 0.023]} material={ovenAccentLedMat}>
            <boxGeometry args={[0.085, 0.005, 0.002]} />
          </mesh>
          <mesh position={[0, 0.078, 0.023]} material={ovenAccentLedMat}>
            <boxGeometry args={[0.065, 0.004, 0.002]} />
          </mesh>
        </group>

        {/* --- BAY 3: Center Recessed Monolithic Stone Niche (x = -0.96 to +1.16, w = 2.12m) --- */}
        <group position={[0.10, 0, 0]}>
          {/* 3 Base cabinet fronts below stone niche */}
          {[-0.70, 0, 0.70].map((bx, i) => (
            <CabinetPanel
              key={`niche-base-${i}`}
              width={0.688}
              height={0.74}
              depth={0.024}
              position={[bx, 0.46, 0.312]}
              fluted={isFluted}
              material={facadeMat}
              grooveMaterial={facadeGrooveMat}
            />
          ))}
          {/* Horizontal recessed metallic Gola channel under niche worktop */}
          <mesh position={[0, 0.85, 0.294]} material={metalMat} castShadow>
            <boxGeometry args={[2.10, 0.036, 0.032]} />
          </mesh>

          {/* Monolithic stone niche countertop */}
          <RoundedBox
            args={[2.11, 0.042, 0.64]}
            radius={0.004}
            smoothness={3}
            position={[0, 0.892, 0.01]}
            material={stoneMat}
            castShadow
            receiveShadow
          />

          {/* Full-height bookmatched stone backsplash slab inside recessed niche */}
          <mesh position={[0, 1.465, -0.275]} material={stoneMat} receiveShadow>
            <boxGeometry args={[2.11, 1.11, 0.032]} />
          </mesh>
          {/* Matching stone left & right niche return cheeks */}
          <mesh position={[-1.04, 1.465, 0.01]} material={stoneMat} receiveShadow>
            <boxGeometry args={[0.028, 1.11, 0.60]} />
          </mesh>
          <mesh position={[1.04, 1.465, 0.01]} material={stoneMat} receiveShadow>
            <boxGeometry args={[0.028, 1.11, 0.60]} />
          </mesh>
          {/* Recessed architectural stone niche ceiling panel */}
          <mesh position={[0, 2.01, 0.01]} material={obsidianCarcassMat}>
            <boxGeometry args={[2.10, 0.018, 0.60]} />
          </mesh>

          {/* Concealed warm linear wash LED recessed along top back of stone niche */}
          <mesh position={[0, 1.998, -0.24]} material={nicheLedMat}>
            <boxGeometry args={[2.04, 0.012, 0.018]} />
          </mesh>

          {/* Minimalist curated objects on niche stone counter */}
          <group position={[0, 0.913, -0.06]}>
            {/* Sculptural matte-black espresso carafe monolith */}
            <RoundedBox
              args={[0.20, 0.28, 0.22]}
              radius={0.008}
              position={[-0.68, 0.14, 0]}
              material={castIronMat}
              castShadow
              receiveShadow
            />
            <mesh position={[-0.68, 0.285, 0.04]} material={metalMat}>
              <boxGeometry args={[0.16, 0.01, 0.018]} />
            </mesh>
            {/* Paired minimalist stoneware vessels */}
            <SculpturalVessel
              position={[0.56, 0, -0.03]}
              profile={tallVaseProfile}
              material={matteCeramicLightMat}
              scale={0.86}
            />
            <SculpturalVessel
              position={[0.73, 0, 0.04]}
              profile={amphoraProfile}
              material={matteCeramicClayMat}
              scale={0.72}
            />
          </group>

          {/* 3 Upper flush handleless wall doors above niche */}
          {[-0.70, 0, 0.70].map((ux, i) => (
            <CabinetPanel
              key={`niche-upper-${i}`}
              width={0.688}
              height={0.78}
              depth={0.024}
              position={[ux, 2.41, 0.312]}
              fluted={isFluted}
              material={facadeMat}
              grooveMaterial={facadeGrooveMat}
            />
          ))}
        </group>

        {/* --- BAY 4: Illuminated Smoked-Glass Architectural Vitrine (x = +1.76, w = 1.16m) --- */}
        <group position={[1.76, 0, 0]}>
          {/* Deep dark architectural vitrine interior backing */}
          <mesh position={[0, 1.445, -0.26]} material={obsidianCarcassMat} receiveShadow>
            <boxGeometry args={[1.12, 2.68, 0.024]} />
          </mesh>
          {/* Left & right interior walls */}
          <mesh position={[-0.565, 1.445, 0.01]} material={obsidianCarcassMat} receiveShadow>
            <boxGeometry args={[0.024, 2.68, 0.56]} />
          </mesh>
          <mesh position={[0.565, 1.445, 0.01]} material={obsidianCarcassMat} receiveShadow>
            <boxGeometry args={[0.024, 2.68, 0.56]} />
          </mesh>
          {/* Top & bottom vitrine interior decks */}
          <mesh position={[0, 0.11, 0.01]} material={obsidianCarcassMat} receiveShadow>
            <boxGeometry args={[1.12, 0.024, 0.56]} />
          </mesh>
          <mesh position={[0, 2.78, 0.01]} material={obsidianCarcassMat}>
            <boxGeometry args={[1.12, 0.024, 0.56]} />
          </mesh>

          {/* 2 Full-height vertical 2700K LED light strips embedded in inner stiles */}
          <mesh position={[-0.542, 1.445, -0.21]} material={vitrineLedMat}>
            <boxGeometry args={[0.014, 2.60, 0.014]} />
          </mesh>
          <mesh position={[0.542, 1.445, -0.21]} material={vitrineLedMat}>
            <boxGeometry args={[0.014, 2.60, 0.014]} />
          </mesh>
          {/* Top subtle linear LED wash inside vitrine */}
          <mesh position={[0, 2.76, -0.18]} material={vitrineLedMat}>
            <boxGeometry args={[1.08, 0.012, 0.016]} />
          </mesh>

          {/* 4 Floating smoked-bronze glass shelves with thin metallic front edge trim */}
          {[0.64, 1.16, 1.68, 2.20].map((sy, idx) => (
            <group key={`shelf-${idx}`} position={[0, sy, 0.0]}>
              <mesh material={shelfGlassMat} receiveShadow>
                <boxGeometry args={[1.10, 0.012, 0.50]} />
              </mesh>
              <mesh position={[0, 0, 0.254]} material={metalMat}>
                <boxGeometry args={[1.10, 0.014, 0.008]} />
              </mesh>
            </group>
          ))}

          {/* Curated gallery ceramics & smoked stemware inside the vitrine */}
          {/* Shelf 4 (top, y = 2.206) */}
          <SculpturalVessel
            position={[-0.24, 2.206, -0.02]}
            profile={tallVaseProfile}
            material={matteCeramicLightMat}
            scale={1.08}
          />
          <SculpturalVessel
            position={[0.22, 2.206, 0.01]}
            profile={lowBowlProfile}
            material={matteCeramicClayMat}
            scale={1.05}
          />
          {/* Shelf 3 (y = 1.686) */}
          <SculpturalVessel
            position={[-0.30, 1.686, 0.02]}
            profile={amphoraProfile}
            material={matteCeramicDarkMat}
            scale={1.02}
          />
          <SculpturalVessel
            position={[0.14, 1.686, -0.02]}
            profile={wineGlassProfile}
            material={crystalGlassMat}
            scale={1.05}
          />
          <SculpturalVessel
            position={[0.28, 1.686, 0.03]}
            profile={wineGlassProfile}
            material={crystalGlassMat}
            scale={1.05}
          />
          <SculpturalVessel
            position={[0.41, 1.686, -0.01]}
            profile={wineGlassProfile}
            material={crystalGlassMat}
            scale={1.05}
          />
          {/* Shelf 2 (y = 1.166) */}
          <SculpturalVessel
            position={[-0.18, 1.166, 0.0]}
            profile={lowBowlProfile}
            material={matteCeramicLightMat}
            scale={1.15}
          />
          <SculpturalVessel
            position={[0.26, 1.166, -0.03]}
            profile={tallVaseProfile}
            material={matteCeramicClayMat}
            scale={0.95}
          />
          {/* Shelf 1 (y = 0.646) */}
          <SculpturalVessel
            position={[-0.22, 0.646, -0.01]}
            profile={amphoraProfile}
            material={matteCeramicLightMat}
            scale={1.12}
          />
          <SculpturalVessel
            position={[0.20, 0.646, 0.02]}
            profile={amphoraProfile}
            material={matteCeramicDarkMat}
            scale={0.86}
          />

          {/* Thin anodized metallic double-door vitrine frames (selectable metal finish) */}
          {[-0.288, 0.288].map((dx, doorIdx) => (
            <group key={`vitrine-door-${doorIdx}`} position={[dx, 1.445, 0.306]}>
              {/* Outer slim vertical stiles */}
              <mesh position={[-0.278, 0, 0]} material={metalMat}>
                <boxGeometry args={[0.018, 2.71, 0.024]} />
              </mesh>
              <mesh position={[0.278, 0, 0]} material={metalMat}>
                <boxGeometry args={[0.018, 2.71, 0.024]} />
              </mesh>
              {/* Top & bottom slim rails */}
              <mesh position={[0, 1.346, 0]} material={metalMat}>
                <boxGeometry args={[0.574, 0.018, 0.024]} />
              </mesh>
              <mesh position={[0, -1.346, 0]} material={metalMat}>
                <boxGeometry args={[0.574, 0.018, 0.024]} />
              </mesh>
              {/* Minimalist vertical pull fin near center meeting stile */}
              <mesh
                position={[doorIdx === 0 ? 0.268 : -0.268, -0.08, 0.024]}
                material={metalMat}
              >
                <boxGeometry args={[0.008, 0.36, 0.024]} />
              </mesh>
              {/* Semi-transparent smoked architectural glass pane */}
              <mesh position={[0, 0, 0.002]} material={smokedGlassMat}>
                <planeGeometry args={[0.538, 2.674]} />
              </mesh>
            </group>
          ))}
        </group>
      </group>

      {/* ===================================================================== */}
      {/* 3. MONOLITHIC WATERFALL ISLAND (Hero Centerpiece, 3.04m × 1.08m)      */}
      {/* ===================================================================== */}
      <group name="monolithic-waterfall-island" position={[-0.08, 0, 0.42]}>
        {/* Recessed obsidian shadow plinth at floor */}
        <mesh position={[0, 0.045, 0]} material={obsidianCarcassMat} castShadow receiveShadow>
          <boxGeometry args={[2.80, 0.09, 0.86]} />
        </mesh>

        {/* Concealed floor-wash warm perimeter LED strip under island shadow plinth */}
        <mesh position={[0, 0.012, 0.435]} material={plinthLedMat}>
          <boxGeometry args={[2.76, 0.012, 0.012]} />
        </mesh>
        <mesh position={[0, 0.012, -0.435]} material={plinthLedMat}>
          <boxGeometry args={[2.76, 0.012, 0.012]} />
        </mesh>

        {/* Internal dark carcass core (visible behind open drawers & exploded view) */}
        <mesh position={[0, 0.455, -0.04]} material={obsidianCarcassMat} castShadow receiveShadow>
          <boxGeometry args={[2.88, 0.72, 0.90]} />
        </mesh>

        {/* Architectural Anodized Aluminum Structural Subframe (revealed in Exploded Mode!) */}
        <group name="island-structural-subframe" position={[0, 0.825, 0]}>
          {/* Perimeter structural aluminum beams */}
          <mesh position={[0, 0, 0.47]} material={subframeMetalMat} castShadow>
            <boxGeometry args={[2.88, 0.042, 0.044]} />
          </mesh>
          <mesh position={[0, 0, -0.47]} material={subframeMetalMat} castShadow>
            <boxGeometry args={[2.88, 0.042, 0.044]} />
          </mesh>
          {/* Cross structural ribs */}
          {[-1.41, -0.48, 0.48, 1.41].map((rx, idx) => (
            <mesh key={`sub-rib-${idx}`} position={[rx, 0, 0]} material={subframeMetalMat}>
              <boxGeometry args={[0.04, 0.038, 0.96]} />
            </mesh>
          ))}
          {/* Glowing warm under-slab shadow-line LED strip */}
          <mesh position={[0, 0.022, 0.488]} material={subframeLedMat}>
            <boxGeometry args={[2.84, 0.01, 0.012]} />
          </mesh>
          <mesh position={[0, 0.022, -0.488]} material={subframeLedMat}>
            <boxGeometry args={[2.84, 0.01, 0.012]} />
          </mesh>
        </group>

        {/* Continuous horizontal recessed metallic Gola channel (front +z, floats in exploded mode) */}
        <mesh
          ref={frontGolaRef}
          position={[0, 0.826, 0.505]}
          material={metalMat}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[2.91, 0.042, 0.028]} />
        </mesh>
        {/* Rear horizontal metallic Gola channel (-z galley side) */}
        <mesh position={[0, 0.826, -0.505]} material={metalMat} castShadow>
          <boxGeometry args={[2.91, 0.042, 0.028]} />
        </mesh>

        {/* 3 Precision Front Drawers (+z face) with oak interiors & kinematics */}
        {renderDrawer(-0.96, drawer0Ref, false)}
        {renderDrawer(0.0, drawer1Ref, true)}
        {renderDrawer(0.96, drawer2Ref, false)}

        {/* Rear flush architectural facade panels (-z face so orbiting sees finished cabinetry) */}
        {[-0.96, 0.0, 0.96].map((bx, i) => (
          <CabinetPanel
            key={`island-back-${i}`}
            width={0.942}
            height={0.695}
            depth={0.024}
            position={[bx, 0.45, -0.505]}
            fluted={isFluted}
            material={facadeMat}
            grooveMaterial={facadeGrooveMat}
          />
        ))}

        {/* Left 60mm Mitered Stone Waterfall Side Cheek (sits cleanly beneath unbroken top monolith, slides out in Exploded Mode) */}
        <group ref={leftCheekRef} position={[-1.49, 0.425, 0]}>
          <RoundedBox
            args={[0.06, 0.85, 1.08]}
            radius={0.004}
            smoothness={3}
            material={stoneMat}
            castShadow
            receiveShadow
          />
        </group>

        {/* Right 60mm Mitered Stone Waterfall Side Cheek (slides out in Exploded Mode) */}
        <group ref={rightCheekRef} position={[1.49, 0.425, 0]}>
          <RoundedBox
            args={[0.06, 0.85, 1.08]}
            radius={0.004}
            smoothness={3}
            material={stoneMat}
            castShadow
            receiveShadow
          />
        </group>

        {/* --- MONOLITHIC 60mm STONE TOP SLAB ASSEMBLY (lifts +0.34m in Exploded Mode) --- */}
        <group ref={topSlabGroupRef} name="island-stone-top-assembly">
          {/* Single unbroken 3.04m × 1.08m monolithic stone slab with real 3D sink cutout and ZERO top seams */}
          <mesh
            position={[0, 0.854, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            geometry={islandTopSlabGeo}
            material={stoneMat}
            castShadow
            receiveShadow
          />

          {/* Integrated Recessed Monolithic Stone Sink Basin (x = +0.58, z = +0.04) */}
          <group position={[0.58, 0.77, 0.04]}>
            {/* Recessed basin floor */}
            <mesh position={[0, -0.075, 0]} material={stoneMat} receiveShadow>
              <boxGeometry args={[0.58, 0.022, 0.42]} />
            </mesh>
            {/* 4 inner stone basin walls */}
            <mesh position={[-0.285, 0.01, 0]} material={stoneMat} receiveShadow>
              <boxGeometry args={[0.022, 0.17, 0.42]} />
            </mesh>
            <mesh position={[0.285, 0.01, 0]} material={stoneMat} receiveShadow>
              <boxGeometry args={[0.022, 0.17, 0.42]} />
            </mesh>
            <mesh position={[0, 0.01, -0.205]} material={stoneMat} receiveShadow>
              <boxGeometry args={[0.58, 0.17, 0.022]} />
            </mesh>
            <mesh position={[0, 0.01, 0.205]} material={stoneMat} receiveShadow>
              <boxGeometry args={[0.58, 0.17, 0.022]} />
            </mesh>
            {/* Metallic architectural linear drain cover plate */}
            <mesh position={[0, -0.062, 0]} material={metalMat}>
              <boxGeometry args={[0.38, 0.005, 0.055]} />
            </mesh>
            {/* Subtle dark drainage shadow reveal around cover */}
            <mesh position={[0, -0.063, 0]} material={obsidianCarcassMat}>
              <boxGeometry args={[0.395, 0.004, 0.072]} />
            </mesh>
          </group>

          {/* Sculptural Curved Arc Architectural Faucet (selectable metal finish) */}
          <group position={[0.58, 0.91, -0.255]}>
            {/* Machined mounting flange collar */}
            <mesh position={[0, 0.012, 0]} material={metalMat}>
              <cylinderGeometry args={[0.024, 0.027, 0.024, 16]} />
            </mesh>
            {/* Silky swan-neck curved spout */}
            <mesh geometry={faucetSpoutGeo} material={metalMat} castShadow receiveShadow />
            {/* Dark recessed aerator nozzle tip */}
            <mesh position={[0, 0.252, 0.21]} material={obsidianCarcassMat}>
              <cylinderGeometry args={[0.009, 0.009, 0.008, 12]} />
            </mesh>
            {/* Minimalist side architectural mixer lever */}
            <group position={[0.028, 0.088, 0]} rotation={[0, 0, -Math.PI / 2]}>
              <mesh material={metalMat}>
                <cylinderGeometry args={[0.013, 0.013, 0.026, 12]} />
              </mesh>
              <mesh position={[0, 0.022, 0.032]} rotation={[Math.PI / 2, 0, 0]} material={metalMat}>
                <cylinderGeometry args={[0.0055, 0.0055, 0.075, 10]} />
              </mesh>
            </group>
          </group>

          {/* Matching minimalist built-in metallic soap dispenser */}
          <group position={[0.78, 0.91, -0.255]}>
            <mesh position={[0, 0.038, 0]} material={metalMat}>
              <cylinderGeometry args={[0.014, 0.016, 0.076, 12]} />
            </mesh>
            <mesh position={[0, 0.068, 0.035]} rotation={[Math.PI / 2, 0, 0]} material={metalMat}>
              <cylinderGeometry args={[0.0045, 0.0055, 0.065, 10]} />
            </mesh>
          </group>

          {/* Flush Frameless Dark Ceramic Glass Induction Hob (left side of island) */}
          <group position={[-0.74, 0.9115, 0.01]}>
            {/* Hairline metallic flush bezel */}
            <mesh position={[0, -0.001, 0]} material={subframeMetalMat}>
              <boxGeometry args={[0.848, 0.004, 0.508]} />
            </mesh>
            {/* Glossy black frameless ceramic glass */}
            <mesh material={ceramicGlassMat} receiveShadow>
              <boxGeometry args={[0.84, 0.005, 0.50]} />
            </mesh>
            {/* Subtle architectural induction zone markings */}
            {[
              [-0.22, -0.10, 0.105],
              [-0.22, 0.11, 0.085],
              [0.08, -0.09, 0.092],
              [0.26, 0.08, 0.102],
            ].map(([zx, zz, r], idx) => (
              <mesh
                key={`hob-zone-${idx}`}
                position={[zx, 0.0032, zz]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <ringGeometry args={[r - 0.0035, r, 36]} />
                <meshBasicMaterial color="#4A453F" transparent opacity={0.48} />
              </mesh>
            ))}
            {/* Minimalist touch slider warm hairline indicator */}
            <mesh position={[0.02, 0.0035, 0.21]} material={ovenAccentLedMat}>
              <boxGeometry args={[0.16, 0.001, 0.004]} />
            </mesh>

            {/* Restrained sculptural matte-black cast-iron low vessel on rear-left zone */}
            <group position={[-0.22, 0.003, -0.10]}>
              <SculpturalVessel
                position={[0, 0, 0]}
                profile={dutchOvenProfile}
                material={castIronMat}
              />
              {/* Brushed metal architectural lid knob */}
              <mesh position={[0, 0.132, 0]} material={metalMat}>
                <cylinderGeometry args={[0.016, 0.012, 0.016, 12]} />
              </mesh>
              {/* Side cast-iron handles */}
              <mesh position={[-0.142, 0.096, 0]} material={castIronMat}>
                <boxGeometry args={[0.024, 0.012, 0.048]} />
              </mesh>
              <mesh position={[0.142, 0.096, 0]} material={castIronMat}>
                <boxGeometry args={[0.024, 0.012, 0.048]} />
              </mesh>
            </group>
          </group>

          {/* Single understated sculptural stoneware bowl on right stone corner */}
          <SculpturalVessel
            position={[1.18, 0.91, 0.16]}
            profile={lowBowlProfile}
            material={matteCeramicLightMat}
            scale={1.08}
          />
        </group>

        {/* --- EXPLODED ARCHITECTURAL ANATOMY CALLOUT PINS (ONLY when exploded === true) --- */}
        {config.exploded && (
          <group name="exploded-callouts">
            <ExplodedCallout
              position={[-0.35, 1.40, 0.15]}
              label="Монолит 60 мм"
              spec="Запил 45° · натуральный камень"
            />
            <ExplodedCallout
              position={[-1.08, 1.00, 0.68]}
              label="Профиль Gola"
              spec="Скрытый захват без ручек"
            />
            <ExplodedCallout
              position={[0.88, 0.90, 0.58]}
              label="Скрытая LED-линия"
              spec="Теневой контур 2700K"
            />
            <ExplodedCallout
              position={[0.04, 0.42, 0.96]}
              label="Каркас из массива дуба"
              spec="Ящики полного выдвижения"
            />
          </group>
        )}
      </group>

      {/* ===================================================================== */}
      {/* 4. LINEAR ARCHITECTURAL PENDANT LUMINAIRE (suspended over island)     */}
      {/* ===================================================================== */}
      <group name="linear-pendant" position={[-0.08, 2.12, 0.42]}>
        {/* Ultra-slim horizontal brushed metallic housing */}
        <RoundedBox
          args={[2.32, 0.046, 0.036]}
          radius={0.004}
          smoothness={2}
          material={metalMat}
          castShadow
        />
        {/* Recessed downward warm 2700K opal diffuser strip */}
        <mesh position={[0, -0.024, 0]} material={pendantLedMat}>
          <boxGeometry args={[2.24, 0.008, 0.024]} />
        </mesh>
        {/* Two hair-thin stainless tension cables to ceiling */}
        <mesh position={[-0.86, 0.80, 0]} material={subframeMetalMat}>
          <cylinderGeometry args={[0.0022, 0.0022, 1.56, 6]} />
        </mesh>
        <mesh position={[0.86, 0.80, 0]} material={subframeMetalMat}>
          <cylinderGeometry args={[0.0022, 0.0022, 1.56, 6]} />
        </mesh>
        {/* Slim ceiling canopy bar */}
        <mesh position={[0, 1.55, 0]} material={obsidianCarcassMat}>
          <boxGeometry args={[1.82, 0.022, 0.042]} />
        </mesh>
      </group>
    </group>
  );
});

KitchenModel.displayName = 'KitchenModel';
