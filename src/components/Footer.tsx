import { ArrowUpRight } from 'lucide-react';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
}

const FOOTER_LINKS = [
  { id: 'atelier-3d', label: 'Ателье 3D' },
  { id: 'materials', label: 'Материалы' },
  { id: 'projects', label: 'Проекты' },
  { id: 'process', label: 'Процесс' },
  { id: 'contact', label: 'Консультация' },
] as const;

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#0E0D0B] text-[#EAE3D7] border-t border-[rgba(234,227,215,0.11)]">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-14 border-b border-[rgba(234,227,215,0.11)]">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <svg
                width="20"
                height="20"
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
              <span className="font-['Cormorant_Garamond',Georgia,serif] text-[22px] tracking-[0.06em] font-normal">
                ОЛЬХА · Ателье кухонь
              </span>
            </div>
            <p className="text-[14px] leading-[1.6] text-[#9D9589] max-w-[38ch]">
              Проектирование и столярное производство архитектурных кухонь из
              массива дуба, натурального камня и латуни.
            </p>
          </div>

          <div className="md:col-span-4">
            <p className="font-['IBM_Plex_Mono',monospace] text-[11px] text-[#9D9589] mb-4">
              Разделы
            </p>
            <ul className="grid grid-cols-2 gap-y-1 gap-x-6">
              {FOOTER_LINKS.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.id);
                    }}
                    className="inline-flex items-center min-h-[44px] text-[14px] text-[#EAE3D7]/80 hover:text-[#C5A26E] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A26E]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="font-['IBM_Plex_Mono',monospace] text-[11px] text-[#9D9589]">
              Шоурум и связь
            </p>
            <p className="text-[14px] text-[#EAE3D7]/90">
              Алматы, район Есентай
            </p>
            <p className="text-[13px] text-[#9D9589]">
              Встречи по предварительной записи, Пн–Сб
            </p>
            <a
              href="https://t.me/systemdfan"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 min-h-[44px] text-[14px] text-[#C5A26E] hover:text-[#D4B483] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A26E]"
            >
              <span>Telegram: t.me/systemdfan</span>
              <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[12px] font-['IBM_Plex_Mono',monospace] text-[#9D9589]">
          <span className="tabular-nums">© 2026 ОЛЬХА</span>
          <span>Демо-проект · systemdfan</span>
        </div>
      </div>
    </footer>
  );
}
