import React, { Component, Suspense, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { assetUrl, type KitchenConfigState } from '../data/kitchenConfig';
import { KitchenModel } from './KitchenModel';
import { LightingAndRig } from './LightingAndRig';

export interface KitchenCanvasProps {
  config: KitchenConfigState;
  /** Optional 0..1 normalized progress across the 4 scroll chapters */
  scrollProgress?: number;
  /** Preferred ref-driven 0..1 scroll progress (zero React re-renders during scroll) */
  scrollProgressRef?: React.MutableRefObject<number>;
  /** true when user is in Stage 5 interactive configurator mode (enables OrbitControls + presets) */
  interactive: boolean;
  /** When false, pauses WebGL rendering (`frameloop="demand"`) so offscreen sections use 0% GPU */
  visible?: boolean;
  onFirstFrame?: () => void;
}

interface FallbackProps {
  reason?: string;
}

const WebGLArchitecturalFallback: React.FC<FallbackProps> = ({ reason }) => (
  <div
    className="relative h-full w-full overflow-hidden bg-[#0E0D0B]"
    role="img"
    aria-label="Архитектурная кухня ОЛЬХА"
  >
    <img
      src={assetUrl('images/project-esentai.webp')}
      alt="Архитектурная кухня ОЛЬХА"
      className="h-full w-full object-cover opacity-80"
    />
    <div
      className="pointer-events-none absolute inset-0"
      style={{
        background:
          'linear-gradient(180deg, rgba(14,13,11,0.55) 0%, rgba(14,13,11,0.25) 45%, rgba(14,13,11,0.85) 100%)',
      }}
    />
    {reason && (
      <div className="absolute bottom-6 left-6 border border-[#EAE3D7]/15 bg-[#0E0D0B]/85 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#9D9589]">
        {reason}
      </div>
    )}
  </div>
);

interface BoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<
  { children: React.ReactNode; onFallback?: () => void },
  BoundaryState
> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onFallback?.();
  }

  render() {
    if (this.state.hasError) {
      return <WebGLArchitecturalFallback reason="3D-режим недоступен в текущем браузере" />;
    }
    return this.props.children;
  }
}

function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false });
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function KitchenCanvas({
  config,
  scrollProgress = 0,
  scrollProgressRef,
  interactive,
  visible = true,
  onFirstFrame,
}: KitchenCanvasProps): JSX.Element {
  const [webglAvailable, setWebglAvailable] = useState<boolean>(() => detectWebGLSupport());
  const [contextLost, setContextLost] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const eveningRef = useRef<number>(config.lighting === 'evening' ? 1 : 0);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    if (!webglAvailable || contextLost) {
      onFirstFrame?.();
    }
  }, [webglAvailable, contextLost, onFirstFrame]);

  if (!webglAvailable || contextLost) {
    return (
      <WebGLArchitecturalFallback
        reason={
          contextLost
            ? 'Контекст WebGL был приостановлен браузером'
            : 'Статический режим просмотра'
        }
      />
    );
  }

  return (
    <SceneErrorBoundary onFallback={onFirstFrame}>
      <div
        className={`relative h-full w-full bg-[#0E0D0B] ${
          interactive ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
        }`}
        style={{ touchAction: interactive ? 'pan-y' : 'auto' }}
      >
        <Canvas
          shadows
          frameloop={visible ? 'always' : 'demand'}
          dpr={[1, 1.5]}
          camera={{
            fov: 36,
            near: 0.1,
            far: 45,
            position: [2.62, 1.80, 4.46],
          }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.06,
          }}
          onCreated={({ gl }) => {
            gl.shadowMap.enabled = true;
            gl.shadowMap.type = THREE.PCFSoftShadowMap;
            const dom = gl.domElement;
            const handleLost = (e: Event) => {
              e.preventDefault();
              setContextLost(true);
            };
            const handleRestored = () => {
              setContextLost(false);
              setWebglAvailable(true);
            };
            dom.addEventListener('webglcontextlost', handleLost, false);
            dom.addEventListener('webglcontextrestored', handleRestored, false);
          }}
        >
          <Suspense fallback={null}>
            <KitchenModel config={config} eveningRef={eveningRef} />
            <LightingAndRig
              config={config}
              scrollProgress={scrollProgress}
              scrollProgressRef={scrollProgressRef}
              interactive={interactive}
              eveningRef={eveningRef}
              reducedMotion={reducedMotion}
              onFirstFrame={onFirstFrame}
            />
          </Suspense>
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
