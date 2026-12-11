import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ScrollShowcase } from './sections/ScrollShowcase';
import { MaterialsSection } from './sections/MaterialsSection';
import { ProjectsSection } from './sections/ProjectsSection';
import { ProcessSection } from './sections/ProcessSection';
import { ManifestoSection } from './sections/ManifestoSection';
import { ContactSection } from './sections/ContactSection';
import {
  DEFAULT_KITCHEN_CONFIG,
  type FacadeId,
  type KitchenConfigState,
  type ProjectItem,
  type StoneId,
} from './data/kitchenConfig';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const [config, setConfig] = useState<KitchenConfigState>(
    DEFAULT_KITCHEN_CONFIG
  );
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const lenisRef = useRef<Lenis | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Initialize Lenis smooth scroll synced with GSAP ScrollTrigger (respects reduced motion)
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      ScrollTrigger.refresh();
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      autoRaf: false,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Track active navigation section for subtle nav highlight
  useEffect(() => {
    const ids = ['materials', 'projects', 'process', 'contact'];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    ids.forEach((id) => {
      const node = document.getElementById(id);
      if (node) observer.observe(node);
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  const scrollToY = useCallback((y: number) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(y, { duration: 1.05 });
    } else {
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    if (sectionId === 'hero') {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { duration: 1.0 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    const target = document.getElementById(sectionId);
    if (!target) return;

    const offset = sectionId === 'atelier-3d' ? 0 : -64;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset, duration: 1.1 });
    } else {
      const top =
        target.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  }, []);

  const handleChangeConfig = useCallback(
    (patch: Partial<KitchenConfigState>) => {
      setConfig((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleResetConfig = useCallback(() => {
    setConfig(DEFAULT_KITCHEN_CONFIG);
    showToast('Возвращена базовая конфигурация');
  }, [showToast]);

  const handleSelectFacade = useCallback((facade: FacadeId) => {
    setConfig((prev) => ({ ...prev, facade }));
  }, []);

  const handleSelectStone = useCallback((stone: StoneId) => {
    setConfig((prev) => ({ ...prev, stone }));
  }, []);

  const handleApplyProject = useCallback(
    (project: ProjectItem) => {
      setConfig((prev) => ({
        ...prev,
        facade: project.preset.facade,
        stone: project.preset.stone,
        metal: project.preset.metal,
        lighting: project.preset.lighting,
        exploded: false,
        cameraPreset: 'overview',
      }));
      scrollToSection('atelier-3d');
      showToast(`Загружена конфигурация: ${project.title}`);
    },
    [scrollToSection, showToast]
  );

  const handleActiveStageChange = useCallback((isInteractive: boolean) => {
    if (isInteractive) {
      setActiveSection('atelier-3d');
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#0E0D0B] text-[#EAE3D7]">
      <Navbar onNavigate={scrollToSection} activeSection={activeSection} />

      <main>
        <ScrollShowcase
          config={config}
          onChangeConfig={handleChangeConfig}
          onResetConfig={handleResetConfig}
          onNavigate={scrollToSection}
          onScrollToY={scrollToY}
          onActiveStageChange={handleActiveStageChange}
        />

        <MaterialsSection
          config={config}
          onSelectFacade={handleSelectFacade}
          onSelectStone={handleSelectStone}
          onOpenAtelier={() => scrollToSection('atelier-3d')}
        />

        <ProjectsSection onApplyProject={handleApplyProject} />

        <ProcessSection />

        <ManifestoSection />

        <ContactSection
          config={config}
          onEditIn3D={() => scrollToSection('atelier-3d')}
        />
      </main>

      <Footer onNavigate={scrollToSection} />

      {/* Quiet architectural toast notification */}
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed top-[88px] right-6 z-50 transition-[opacity,transform] duration-300 ${
          toastMessage
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 -translate-y-2'
        }`}
      >
        {toastMessage && (
          <div className="bg-[#161411]/95 backdrop-blur-md border border-[#C5A26E]/60 px-4 py-3 text-[13px] text-[#EAE3D7]">
            {toastMessage}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
