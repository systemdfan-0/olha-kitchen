import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowUpRight, Move3d } from 'lucide-react';
import { KitchenCanvas } from '../scene/KitchenCanvas';
import { ConfiguratorHUD } from '../components/ConfiguratorHUD';
import {
  FACADES,
  METALS,
  SCROLL_CHAPTERS,
  STONES,
  type CameraPresetId,
  type KitchenConfigState,
} from '../data/kitchenConfig';

gsap.registerPlugin(ScrollTrigger);

interface ScrollShowcaseProps {
  config: KitchenConfigState;
  onChangeConfig: (patch: Partial<KitchenConfigState>) => void;
  onResetConfig: () => void;
  onNavigate: (sectionId: string) => void;
  onScrollToY?: (y: number) => void;
  onActiveStageChange?: (isInteractive: boolean) => void;
}

const INTERACTIVE_THRESHOLD = 0.78;

function getChapterIndex(progress: number): number {
  if (progress < 0.24) return 0;
  if (progress < 0.52) return 1;
  if (progress < 0.78) return 2;
  return 3;
}

function getFloatingChapterIndex(
  progress: number,
  interactive: boolean
): number | null {
  if (interactive) return null;
  if (progress >= 0.25 && progress < 0.51) return 1;
  if (progress >= 0.53 && progress < 0.77) return 2;
  if (progress >= 0.79 && progress <= 1) return 3;
  return null;
}

function computeHeroOpacity(progress: number, interactive: boolean): number {
  if (interactive) return 0;
  if (progress <= 0.14) return 1;
  if (progress >= 0.24) return 0;
  return 1 - (progress - 0.14) / 0.1;
}

export function ScrollShowcase({
  config,
  onChangeConfig,
  onResetConfig,
  onNavigate,
  onScrollToY,
  onActiveStageChange,
}: ScrollShowcaseProps) {
  const wrapperRef = useRef<HTMLElement | null>(null);
  const heroOverlayRef = useRef<HTMLDivElement | null>(null);
  const heroVignetteRef = useRef<HTMLDivElement | null>(null);

  // Continuous normalized scroll progress (0..1) kept strictly in a ref — ZERO React re-renders per scroll frame
  const scrollProgressRef = useRef(0);

  // Discrete React state updated ONLY when crossing a chapter/stage boundary
  const [isInteractive, setIsInteractive] = useState(false);
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [floatingChapterIndex, setFloatingChapterIndex] = useState<
    number | null
  >(null);
  const [heroInteractive, setHeroInteractive] = useState(true);
  const [isShowcaseVisible, setIsShowcaseVisible] = useState(true);
  const [firstFrameReady, setFirstFrameReady] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const prevInteractiveRef = useRef(false);
  const prevChapterRef = useRef(0);
  const prevFloatingRef = useRef<number | null>(null);
  const prevHeroInteractiveRef = useRef(true);

  const handleFirstFrame = useCallback(() => {
    setFirstFrameReady(true);
  }, []);

  // Safety timeout so loading veil never lingers if WebGL fallback renders immediately
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setFirstFrameReady(true);
    }, 1600);
    return () => window.clearTimeout(timer);
  }, []);

  // Pause offscreen WebGL rendering when user scrolls past the 3D showcase
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsShowcaseVisible(entry.isIntersecting);
        }
      },
      { rootMargin: '200px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Single GSAP ScrollTrigger driving ref + direct GPU opacity mutations (zero layout thrashing, zero per-frame React state)
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const applyProgress = (rawProgress: number) => {
      const nextInteractive = rawProgress >= INTERACTIVE_THRESHOLD;
      const nextScrollProgress = nextInteractive
        ? 1
        : Math.min(1, Math.max(0, rawProgress / INTERACTIVE_THRESHOLD));

      scrollProgressRef.current = nextScrollProgress;

      // Direct DOM opacity update for hero veil & typography (compositor-only, no React render)
      const heroOpacity = computeHeroOpacity(
        nextScrollProgress,
        nextInteractive
      );
      if (heroVignetteRef.current) {
        heroVignetteRef.current.style.opacity = String(heroOpacity);
      }
      if (heroOverlayRef.current) {
        heroOverlayRef.current.style.opacity = String(heroOpacity);
        heroOverlayRef.current.style.visibility =
          heroOpacity > 0.02 ? 'visible' : 'hidden';
      }

      const nextHeroInteractive = heroOpacity > 0.25;
      if (nextHeroInteractive !== prevHeroInteractiveRef.current) {
        prevHeroInteractiveRef.current = nextHeroInteractive;
        setHeroInteractive(nextHeroInteractive);
      }

      if (nextInteractive !== prevInteractiveRef.current) {
        prevInteractiveRef.current = nextInteractive;
        setIsInteractive(nextInteractive);
      }

      const nextChapter = getChapterIndex(nextScrollProgress);
      if (nextChapter !== prevChapterRef.current) {
        prevChapterRef.current = nextChapter;
        setActiveChapterIndex(nextChapter);
      }

      const nextFloating = getFloatingChapterIndex(
        nextScrollProgress,
        nextInteractive
      );
      if (nextFloating !== prevFloatingRef.current) {
        prevFloatingRef.current = nextFloating;
        setFloatingChapterIndex(nextFloating);
      }
    };

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        applyProgress(self.progress);
      },
    });

    applyProgress(trigger.progress);

    return () => {
      trigger.kill();
    };
  }, []);

  useEffect(() => {
    onActiveStageChange?.(isInteractive);
  }, [isInteractive, onActiveStageChange]);

  const activeFloatingChapter =
    floatingChapterIndex !== null
      ? SCROLL_CHAPTERS[floatingChapterIndex] ?? null
      : null;

  const activeFacade =
    FACADES.find((f) => f.id === config.facade) ?? FACADES[0];
  const activeStone = STONES.find((s) => s.id === config.stone) ?? STONES[0];
  const activeMetal = METALS.find((m) => m.id === config.metal) ?? METALS[0];

  const scrollToChapter = (chapterIndex: number) => {
    const el = wrapperRef.current;
    if (!el) return;
    const totalTravel = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetScrollProgress = [0, 0.36, 0.64, 0.88][chapterIndex] ?? 0;
    const targetRaw = targetScrollProgress * INTERACTIVE_THRESHOLD;
    const targetY = el.offsetTop + targetRaw * totalTravel;
    if (onScrollToY) {
      onScrollToY(targetY);
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  const handleSelectCameraPreset = (preset: CameraPresetId) => {
    setHasInteracted(true);
    onChangeConfig({ cameraPreset: preset });
  };

  return (
    <section
      id="hero"
      ref={wrapperRef}
      aria-label="Архитектурная 3D-экспозиция ОЛЬХА"
      className="relative h-[500vh] bg-[#0E0D0B]"
    >
      {/* Anchor positioned squarely inside Stage 5 interactive zone (rawProgress ~0.85) */}
      <div
        id="atelier-3d"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0"
        style={{ top: '340vh', height: '100vh' }}
      />

      {/* Single sticky fullscreen 3D stage */}
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#0E0D0B]">
        {/* Full-bleed WebGL Kitchen */}
        <div
          onPointerDown={() => {
            if (isInteractive && !hasInteracted) {
              setHasInteracted(true);
            }
          }}
          className={`absolute inset-0 w-full h-full ${
            isInteractive
              ? 'pointer-events-auto cursor-grab active:cursor-grabbing'
              : 'pointer-events-none'
          }`}
        >
          <KitchenCanvas
            config={config}
            scrollProgressRef={scrollProgressRef}
            interactive={isInteractive}
            visible={isShowcaseVisible}
            onFirstFrame={handleFirstFrame}
          />
        </div>

        {/* Subtle calibrated left vignette strictly for Hero legibility */}
        <div
          ref={heroVignetteRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(14,13,11,0.78)_0%,rgba(14,13,11,0.42)_42%,rgba(14,13,11,0.0)_74%)] will-change-[opacity]"
        />

        {/* Subtle bottom gradient veil so bottom controls & scroll cue read cleanly */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#0E0D0B]/75 via-[#0E0D0B]/30 to-transparent"
        />

        {/* Initial loading veil — fades cleanly on first WebGL frame */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-30 bg-[#0E0D0B] flex items-center justify-center transition-opacity duration-700 ${
            firstFrameReady ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <div className="flex flex-col items-center gap-3">
            <span className="font-['Cormorant_Garamond',Georgia,serif] text-[28px] tracking-[0.08em] text-[#EAE3D7]">
              ОЛЬХА
            </span>
            <span className="h-px w-16 bg-[#C5A26E]/60" />
          </div>
        </div>

        {/* STAGE 1: Hero Editorial Overlay */}
        <div
          ref={heroOverlayRef}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between pt-[104px] pb-8 sm:pb-12 will-change-[opacity]"
        >
          <div className="max-w-[1440px] w-full mx-auto px-6 md:px-12 my-auto">
            <div className="max-w-[560px] space-y-6">
              <p className="font-['IBM_Plex_Mono',monospace] text-[12px] text-[#C5A26E]">
                Алматы · Архитектурные кухни на заказ
              </p>

              <h1 className="font-['Cormorant_Garamond',Georgia,serif] font-light text-[44px] sm:text-[62px] lg:text-[78px] leading-[0.98] tracking-[-0.02em] text-[#EAE3D7]">
                Кухня как архитектура дома
              </h1>

              <p className="text-[15px] sm:text-[17px] leading-[1.6] text-[#EAE3D7]/85 max-w-[44ch]">
                Массив дуба, цельный камень и латунь. Проектируем и собираем в
                Алматы.
              </p>

              <div
                className={`pt-2 flex flex-wrap items-center gap-3 ${
                  heroInteractive
                    ? 'pointer-events-auto'
                    : 'pointer-events-none'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onNavigate('atelier-3d')}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 bg-[#C5A26E] text-[#0E0D0B] text-[14px] font-medium transition-colors duration-200 hover:bg-[#D4B483] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#EAE3D7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0E0D0B]"
                >
                  <span>Собрать в 3D</span>
                  <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('projects')}
                  className="inline-flex items-center justify-center min-h-[48px] px-6 border border-[rgba(234,227,215,0.28)] bg-[#0E0D0B]/70 text-[#EAE3D7] text-[14px] font-normal transition-[border-color,color,background-color] duration-200 hover:border-[#C5A26E] hover:text-[#C5A26E] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A26E]"
                >
                  Смотреть проекты
                </button>
              </div>
            </div>
          </div>

          {/* Quiet Hero bottom scroll cue */}
          <div className="max-w-[1440px] w-full mx-auto px-6 md:px-12 flex items-center justify-between gap-4">
            <div className="inline-flex items-center gap-2.5 font-['IBM_Plex_Mono',monospace] text-[11px] text-[#EAE3D7]/70">
              <ArrowDown
                size={15}
                strokeWidth={1.5}
                className="text-[#C5A26E]"
                aria-hidden="true"
              />
              <span>Прокрутите, чтобы осмотреть детали</span>
            </div>
            <span className="hidden sm:inline-block font-['IBM_Plex_Mono',monospace] text-[11px] text-[#9D9589] tabular-nums">
              {SCROLL_CHAPTERS[0].metricValue}
            </span>
          </div>
        </div>

        {/* STAGES 2–4: Floating Architectural Chapter Card (bottom-left, unobstructed center) */}
        {!isInteractive && activeFloatingChapter && (
          <div className="pointer-events-none absolute inset-x-0 bottom-8 sm:bottom-12 z-10">
            <div className="max-w-[1440px] mx-auto px-6 md:px-12">
              <div className="pointer-events-auto max-w-[400px] bg-[#0E0D0B]/95 border border-[rgba(234,227,215,0.14)] p-6 sm:p-7 space-y-4">
                <div className="flex items-center justify-between gap-3 font-['IBM_Plex_Mono',monospace] text-[11px]">
                  <span className="text-[#C5A26E] tabular-nums">
                    {activeFloatingChapter.index} / 04 ·{' '}
                    {activeFloatingChapter.label}
                  </span>
                </div>

                <h2 className="font-['Cormorant_Garamond',Georgia,serif] font-light text-[28px] sm:text-[32px] leading-[1.08] text-[#EAE3D7]">
                  {activeFloatingChapter.title}
                </h2>

                <p className="text-[14px] leading-[1.6] text-[#EAE3D7]/80">
                  {activeFloatingChapter.body}
                </p>

                <div className="pt-3 border-t border-[rgba(234,227,215,0.12)] flex items-center justify-between gap-4">
                  <div>
                    <span className="block font-['IBM_Plex_Mono',monospace] text-[10px] text-[#9D9589]">
                      {activeFloatingChapter.metricLabel}
                    </span>
                    <span className="block font-['IBM_Plex_Mono',monospace] text-[12px] text-[#EAE3D7] tabular-nums mt-0.5">
                      {activeFloatingChapter.metricValue}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate('atelier-3d')}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3 text-[12px] text-[#C5A26E] hover:text-[#D4B483] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A26E]"
                  >
                    <span>В 3D-ателье</span>
                    <ArrowUpRight
                      size={14}
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Right vertical chapter rail during Stages 1–4 */}
        {!isInteractive && (
          <aside
            aria-label="Главы экспозиции"
            className="hidden md:flex absolute right-6 lg:right-10 top-1/2 -translate-y-1/2 z-20 flex-col items-end gap-3"
          >
            <span className="font-['IBM_Plex_Mono',monospace] text-[11px] text-[#EAE3D7]/80 tabular-nums mb-1">
              0{activeChapterIndex + 1} / 04
            </span>
            {SCROLL_CHAPTERS.map((ch, idx) => {
              const active = idx === activeChapterIndex;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => scrollToChapter(idx)}
                  aria-label={`Глава ${ch.index}: ${ch.label}`}
                  className="group py-1.5 pl-4 flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A26E]"
                >
                  <span
                    className={`font-['IBM_Plex_Mono',monospace] text-[10px] transition-opacity duration-200 ${
                      active
                        ? 'opacity-100 text-[#C5A26E]'
                        : 'opacity-0 group-hover:opacity-80 text-[#9D9589]'
                    }`}
                  >
                    {ch.index}
                  </span>
                  <span
                    className={`block h-px transition-[width,background-color] duration-300 ${
                      active
                        ? 'w-7 bg-[#C5A26E]'
                        : 'w-3.5 bg-[rgba(234,227,215,0.3)] group-hover:bg-[rgba(234,227,215,0.65)]'
                    }`}
                  />
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => onNavigate('atelier-3d')}
              aria-label="Перейти к интерактивному 3D-ателье"
              className="mt-2 font-['IBM_Plex_Mono',monospace] text-[10px] text-[#9D9589] hover:text-[#C5A26E] transition-colors duration-200 py-1"
            >
              3D ↓
            </button>
          </aside>
        )}

        {/* STAGE 5: Interactive 3D Atelier HUD & Quiet Header Strip */}
        {isInteractive && (
          <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between pt-[84px] sm:pt-[92px] pb-4 sm:pb-6">
            {/* Top-left quiet spec readout + unobtrusive orbit hint */}
            <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 md:px-12 flex flex-wrap items-start justify-between gap-3">
              <div className="bg-[#0E0D0B]/90 border border-[rgba(234,227,215,0.12)] px-4 py-2.5">
                <div className="flex items-center gap-2.5 font-['IBM_Plex_Mono',monospace] text-[11px] text-[#C5A26E]">
                  <span>3D-ателье</span>
                  <span className="text-[rgba(234,227,215,0.28)]">·</span>
                  <span className="text-[#EAE3D7]/80">
                    {config.lighting === 'morning'
                      ? 'Утренний свет'
                      : 'Вечер 2700 K'}
                  </span>
                  {config.exploded && (
                    <>
                      <span className="text-[rgba(234,227,215,0.28)]">·</span>
                      <span className="text-[#C5A26E]">Разбор узлов</span>
                    </>
                  )}
                </div>
                <p className="text-[12px] text-[#9D9589] mt-0.5 hidden sm:block">
                  {activeFacade.shortName} · {activeStone.shortName} ·{' '}
                  {activeMetal.name}
                </p>
              </div>

              {/* Unobtrusive drag hint — fades out once user interacts */}
              <div
                className={`inline-flex items-center gap-2 bg-[#0E0D0B]/90 border border-[rgba(234,227,215,0.12)] px-3.5 py-2 text-[12px] text-[#EAE3D7]/80 transition-opacity duration-500 ${
                  hasInteracted ? 'opacity-0' : 'opacity-100'
                }`}
              >
                <Move3d
                  size={15}
                  strokeWidth={1.5}
                  className="text-[#C5A26E] shrink-0"
                  aria-hidden="true"
                />
                <span>Потяните сцену, чтобы повернуть</span>
              </div>
            </div>

            {/* Bottom docked ConfiguratorHUD */}
            <ConfiguratorHUD
              config={config}
              onChange={onChangeConfig}
              onSelectCameraPreset={handleSelectCameraPreset}
              onReset={onResetConfig}
            />
          </div>
        )}
      </div>
    </section>
  );
}
