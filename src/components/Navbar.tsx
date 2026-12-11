import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onNavigate: (sectionId: string) => void;
  activeSection?: string;
}

const NAV_LINKS = [
  { id: 'atelier-3d', label: 'Ателье 3D' },
  { id: 'materials', label: 'Материалы' },
  { id: 'projects', label: 'Проекты' },
  { id: 'process', label: 'Процесс' },
] as const;

export function Navbar({ onNavigate, activeSection }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const scrolledRef = useRef(false);

  useEffect(() => {
    const handleScroll = () => {
      const next = window.scrollY > 36;
      if (next !== scrolledRef.current) {
        scrolledRef.current = next;
        setScrolled(next);
      }
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const handleLinkClick = (sectionId: string) => {
    setMenuOpen(false);
    onNavigate(sectionId);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color] duration-300 ${
          scrolled
            ? 'bg-[#0E0D0B]/95 border-b border-[rgba(234,227,215,0.11)]'
            : 'bg-gradient-to-b from-[#0E0D0B]/75 via-[#0E0D0B]/30 to-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 h-[72px] flex items-center justify-between gap-6">
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('hero');
            }}
            className="inline-flex items-center gap-3 min-h-[44px] pr-2 text-[#EAE3D7] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A26E] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0E0D0B]"
            aria-label="ОЛЬХА — на главную"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect
                x="2.25"
                y="2.25"
                width="19.5"
                height="19.5"
                stroke="#C5A26E"
                strokeWidth="1.25"
              />
              <line
                x1="12"
                y1="2.25"
                x2="12"
                y2="21.75"
                stroke="#C5A26E"
                strokeWidth="1.25"
              />
              <circle cx="16.5" cy="12" r="1.5" fill="#EAE3D7" />
            </svg>
            <span className="font-['Cormorant_Garamond',Georgia,serif] text-[22px] leading-none font-normal tracking-[0.06em] text-[#EAE3D7]">
              ОЛЬХА
            </span>
            <span className="hidden sm:inline-block h-3.5 w-px bg-[rgba(234,227,215,0.2)] mx-1" />
            <span className="hidden sm:inline-block font-['IBM_Plex_Mono',monospace] text-[11px] text-[#9D9589]">
              Алматы
            </span>
          </a>

          <nav
            aria-label="Основная навигация"
            className="hidden lg:flex items-center gap-8"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(link.id);
                  }}
                  className={`inline-flex items-center min-h-[44px] text-[14px] font-normal transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A26E] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0E0D0B] ${
                    isActive
                      ? 'text-[#EAE3D7]'
                      : 'text-[#EAE3D7]/75 hover:text-[#EAE3D7]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleLinkClick('contact')}
              className="hidden sm:inline-flex items-center justify-center min-h-[44px] px-5 border border-[#C5A26E]/80 bg-transparent text-[#EAE3D7] text-[13px] font-medium transition-[background-color,color,border-color] duration-200 hover:bg-[#C5A26E] hover:text-[#0E0D0B] hover:border-[#C5A26E] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A26E] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0E0D0B]"
            >
              Обсудить проект
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 border border-[rgba(234,227,215,0.18)] text-[#EAE3D7] transition-[border-color,color] duration-200 hover:border-[#C5A26E] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A26E]"
            >
              {menuOpen ? (
                <X size={18} strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Menu size={18} strokeWidth={1.5} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile navigation drawer */}
      <div
        id="mobile-nav-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Навигация по сайту"
        className={`fixed inset-0 z-50 bg-[#0E0D0B] transition-opacity duration-300 lg:hidden ${
          menuOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="h-full flex flex-col justify-between max-w-[1440px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between h-[56px] border-b border-[rgba(234,227,215,0.11)]">
            <span className="font-['Cormorant_Garamond',Georgia,serif] text-[22px] tracking-[0.06em] text-[#EAE3D7]">
              ОЛЬХА
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Закрыть меню"
              className="inline-flex items-center justify-center w-11 h-11 border border-[rgba(234,227,215,0.18)] text-[#EAE3D7] hover:border-[#C5A26E] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A26E]"
            >
              <X size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>

          <nav className="flex flex-col py-8" aria-label="Мобильное меню">
            {NAV_LINKS.map((link, idx) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleLinkClick(link.id)}
                className="flex items-baseline justify-between py-5 border-b border-[rgba(234,227,215,0.11)] text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A26E]"
              >
                <span className="font-['Cormorant_Garamond',Georgia,serif] text-[34px] font-light text-[#EAE3D7]">
                  {link.label}
                </span>
                <span className="font-['IBM_Plex_Mono',monospace] text-[12px] text-[#9D9589] tabular-nums">
                  0{idx + 1}
                </span>
              </button>
            ))}
          </nav>

          <div className="pb-6 space-y-5">
            <button
              type="button"
              onClick={() => handleLinkClick('contact')}
              className="w-full min-h-[52px] bg-[#C5A26E] text-[#0E0D0B] text-[14px] font-medium transition-colors duration-200 hover:bg-[#D4B483] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#EAE3D7]"
            >
              Обсудить проект
            </button>
            <div className="flex items-center justify-between text-[12px] text-[#9D9589] font-['IBM_Plex_Mono',monospace]">
              <span>Алматы, район Есентай</span>
              <a
                href="https://t.me/systemdfan"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#EAE3D7] hover:text-[#C5A26E] transition-colors duration-200 min-h-[44px] inline-flex items-center"
              >
                t.me/systemdfan
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
