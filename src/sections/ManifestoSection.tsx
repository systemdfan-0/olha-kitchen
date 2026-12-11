import { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const STATEMENT =
  'Кухня должна пережить не ремонт, а десятилетия жизни: утренний свет на камне, тихие завтраки и поздние разговоры у острова.';

const LIT_COLOR = '#EAE3D7';
const MUTED_COLOR = 'rgba(234, 227, 215, 0.44)';

export function ManifestoSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const lastLitCountRef = useRef(-1);
  const words = useMemo(() => STATEMENT.split(' '), []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const total = words.length;

    const paintLitCount = (litCount: number) => {
      if (litCount === lastLitCountRef.current) return;
      lastLitCountRef.current = litCount;
      for (let i = 0; i < total; i += 1) {
        const node = wordRefs.current[i];
        if (node) {
          node.style.color = i < litCount ? LIT_COLOR : MUTED_COLOR;
        }
      }
    };

    if (media.matches || !sectionRef.current) {
      paintLitCount(total);
      return;
    }

    const trigger = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: 'top 78%',
      end: 'bottom 45%',
      scrub: true,
      onUpdate: (self) => {
        const litCount = Math.max(
          0,
          Math.min(total, Math.ceil(self.progress * total))
        );
        paintLitCount(litCount);
      },
    });

    const initialLit = Math.max(
      Math.ceil(0.35 * total),
      Math.ceil(trigger.progress * total)
    );
    paintLitCount(initialLit);

    const onMediaChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        paintLitCount(total);
      }
    };
    media.addEventListener('change', onMediaChange);

    return () => {
      trigger.kill();
      media.removeEventListener('change', onMediaChange);
    };
  }, [words]);

  return (
    <section
      ref={sectionRef}
      aria-label="Принцип мастерской"
      className="bg-[#12100D] text-[#EAE3D7] border-y border-[rgba(234,227,215,0.11)] py-24 sm:py-32 lg:py-40"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-3 space-y-2">
            <p className="font-['IBM_Plex_Mono',monospace] text-[11px] text-[#C5A26E] tabular-nums">
              04 / Позиция
            </p>
            <p className="text-[13px] text-[#9D9589] max-w-[24ch] leading-[1.6]">
              Проектируем кухни без сезонного декора — только геометрия, свет и
              честные материалы.
            </p>
          </div>

          <div className="lg:col-span-9">
            <blockquote className="font-['Cormorant_Garamond',Georgia,serif] font-light text-[32px] sm:text-[44px] lg:text-[58px] leading-[1.12] tracking-[-0.015em]">
              {words.map((word, index) => (
                <span
                  key={`${word}-${index}`}
                  ref={(node) => {
                    wordRefs.current[index] = node;
                  }}
                  style={{ color: MUTED_COLOR }}
                  className="inline-block mr-[0.26em] transition-colors duration-300"
                >
                  {word}
                </span>
              ))}
            </blockquote>

            <div className="mt-12 pt-8 border-t border-[rgba(234,227,215,0.11)] grid grid-cols-2 sm:grid-cols-3 gap-8">
              <div>
                <p className="font-['IBM_Plex_Mono',monospace] text-[24px] sm:text-[28px] text-[#EAE3D7] tabular-nums">
                  15 лет
                </p>
                <p className="mt-1 text-[13px] text-[#9D9589]">
                  Гарантия на корпус и фурнитуру
                </p>
              </div>
              <div>
                <p className="font-['IBM_Plex_Mono',monospace] text-[24px] sm:text-[28px] text-[#EAE3D7] tabular-nums">
                  ±0,5 мм
                </p>
                <p className="mt-1 text-[13px] text-[#9D9589]">
                  Допуск стыковки камня и шпона
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="font-['IBM_Plex_Mono',monospace] text-[24px] sm:text-[28px] text-[#EAE3D7] tabular-nums">
                  Алматы
                </p>
                <p className="mt-1 text-[13px] text-[#9D9589]">
                  Собственный столярный цех и монтаж
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
