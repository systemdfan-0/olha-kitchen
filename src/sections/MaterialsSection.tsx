import { ArrowUpRight, Check } from 'lucide-react';
import {
  FACADES,
  STONES,
  assetUrl,
  type FacadeId,
  type KitchenConfigState,
  type StoneId,
} from '../data/kitchenConfig';

interface MaterialsSectionProps {
  config: KitchenConfigState;
  onSelectFacade: (facade: FacadeId) => void;
  onSelectStone: (stone: StoneId) => void;
  onOpenAtelier: () => void;
}

const FEATURED_FACADE_IDS: FacadeId[] = ['smoked-oak', 'natural-oak', 'walnut'];
const FEATURED_STONE_IDS: StoneId[] = ['travertine', 'calacatta', 'nero-marquina'];

export function MaterialsSection({
  config,
  onSelectFacade,
  onSelectStone,
  onOpenAtelier,
}: MaterialsSectionProps) {
  const featuredFacades = FEATURED_FACADE_IDS.map((id) =>
    FACADES.find((f) => f.id === id)
  ).filter((item): item is NonNullable<typeof item> => Boolean(item));

  const featuredStones = FEATURED_STONE_IDS.map((id) =>
    STONES.find((s) => s.id === id)
  ).filter((item): item is NonNullable<typeof item> => Boolean(item));

  const activeFacade =
    FACADES.find((f) => f.id === config.facade) ?? FACADES[0];
  const activeStone = STONES.find((s) => s.id === config.stone) ?? STONES[0];

  return (
    <section
      id="materials"
      className="bg-[#F2ECE2] text-[#151310] py-24 sm:py-32 lg:py-36 border-y border-[rgba(21,19,16,0.12)]"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left editorial intro + tactile interactive material rows */}
          <div className="lg:col-span-7 space-y-12">
            <div className="space-y-4">
              <p className="font-['IBM_Plex_Mono',monospace] text-[11px] text-[#7D5D2E] tabular-nums">
                01 / Материалы
              </p>
              <h2 className="font-['Cormorant_Garamond',Georgia,serif] font-light text-[38px] sm:text-[50px] lg:text-[58px] leading-[1.02] tracking-[-0.02em] text-[#151310]">
                Фактура, которая меняется вместе со светом
              </h2>
              <p className="text-[15px] sm:text-[16px] leading-[1.65] text-[#5C554C] max-w-[50ch]">
                Работаем с вертикальным флютингом из массива дуба, шпоном
                американского ореха и цельными слэбами травертина и мрамора.
                Нажмите на любой образец, чтобы сразу применить его в 3D-сцене.
              </p>
            </div>

            {/* Facades group */}
            <div className="space-y-2">
              <div className="flex items-center justify-between pb-3 border-b border-[rgba(21,19,16,0.14)]">
                <span className="font-['IBM_Plex_Mono',monospace] text-[11px] text-[#5C554C]">
                  Фасады и шпон
                </span>
                <span className="font-['IBM_Plex_Mono',monospace] text-[11px] text-[#5C554C] tabular-nums">
                  {featuredFacades.length} из {FACADES.length}
                </span>
              </div>

              <div className="divide-y divide-[rgba(21,19,16,0.12)]">
                {featuredFacades.map((item) => {
                  const isActive = config.facade === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectFacade(item.id)}
                      aria-pressed={isActive}
                      className={`w-full text-left py-4 px-3 -mx-3 flex items-center justify-between gap-4 min-h-[68px] transition-[background-color,border-color] duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#7D5D2E] ${
                        isActive
                          ? 'bg-[#E7DFD2]'
                          : 'hover:bg-[#E7DFD2]/60'
                      }`}
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <span
                          className="w-10 h-10 shrink-0 border border-[rgba(21,19,16,0.2)]"
                          style={{ backgroundColor: item.swatch }}
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                            <span className="font-['Cormorant_Garamond',Georgia,serif] text-[24px] leading-[1.15] text-[#151310]">
                              {item.name}
                            </span>
                            <span className="font-['IBM_Plex_Mono',monospace] text-[11px] text-[#5C554C]">
                              {item.origin}
                            </span>
                          </div>
                          <p className="text-[13px] text-[#5C554C] mt-0.5 line-clamp-1">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 inline-flex items-center gap-1.5 font-['IBM_Plex_Mono',monospace] text-[11px] px-2.5 py-1 border transition-colors duration-200 ${
                          isActive
                            ? 'border-[#151310] bg-[#151310] text-[#F2ECE2]'
                            : 'border-[rgba(21,19,16,0.18)] text-[#5C554C]'
                        }`}
                      >
                        {isActive && (
                          <Check size={14} strokeWidth={1.5} aria-hidden="true" />
                        )}
                        {isActive ? 'В 3D' : 'Применить'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stones group */}
            <div className="space-y-2">
              <div className="flex items-center justify-between pb-3 border-b border-[rgba(21,19,16,0.14)]">
                <span className="font-['IBM_Plex_Mono',monospace] text-[11px] text-[#5C554C]">
                  Камень острова и ниши
                </span>
                <span className="font-['IBM_Plex_Mono',monospace] text-[11px] text-[#5C554C] tabular-nums">
                  {featuredStones.length} из {STONES.length}
                </span>
              </div>

              <div className="divide-y divide-[rgba(21,19,16,0.12)]">
                {featuredStones.map((item) => {
                  const isActive = config.stone === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectStone(item.id)}
                      aria-pressed={isActive}
                      className={`w-full text-left py-4 px-3 -mx-3 flex items-center justify-between gap-4 min-h-[68px] transition-[background-color,border-color] duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#7D5D2E] ${
                        isActive
                          ? 'bg-[#E7DFD2]'
                          : 'hover:bg-[#E7DFD2]/60'
                      }`}
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <span
                          className="w-10 h-10 shrink-0 border border-[rgba(21,19,16,0.2)]"
                          style={{ backgroundColor: item.swatch }}
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                            <span className="font-['Cormorant_Garamond',Georgia,serif] text-[24px] leading-[1.15] text-[#151310]">
                              {item.name}
                            </span>
                            <span className="font-['IBM_Plex_Mono',monospace] text-[11px] text-[#5C554C]">
                              {item.origin}
                            </span>
                          </div>
                          <p className="text-[13px] text-[#5C554C] mt-0.5 line-clamp-1">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 inline-flex items-center gap-1.5 font-['IBM_Plex_Mono',monospace] text-[11px] px-2.5 py-1 border transition-colors duration-200 ${
                          isActive
                            ? 'border-[#151310] bg-[#151310] text-[#F2ECE2]'
                            : 'border-[rgba(21,19,16,0.18)] text-[#5C554C]'
                        }`}
                      >
                        {isActive && (
                          <Check size={14} strokeWidth={1.5} aria-hidden="true" />
                        )}
                        {isActive ? 'В 3D' : 'Применить'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active pairing summary bar + jump to 3D */}
            <div className="pt-4 border-t border-[rgba(21,19,16,0.14)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-[13px] text-[#5C554C]">
                <span className="font-['IBM_Plex_Mono',monospace] text-[11px] block text-[#7D5D2E] mb-0.5">
                  Выбрано в 3D-сцене
                </span>
                <span className="text-[#151310] font-medium">
                  {activeFacade.shortName}
                </span>
                <span className="mx-2 text-[#5C554C]">·</span>
                <span className="text-[#151310] font-medium">
                  {activeStone.shortName}
                </span>
              </div>

              <button
                type="button"
                onClick={onOpenAtelier}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 bg-[#151310] text-[#F2ECE2] text-[13px] font-medium transition-colors duration-200 hover:bg-[#2B2722] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#7D5D2E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F2ECE2]"
              >
                <span>Посмотреть в 3D-ателье</span>
                <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right macro architectural photograph — zero caption */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <div className="overflow-hidden border border-[rgba(21,19,16,0.12)] bg-[#E7DFD2]">
              <img
                src={assetUrl('images/material-oak-travertine.webp')}
                alt="Образцы материалов ОЛЬХА: флютинг из копчёного дуба, травертин Романо и матовая латунь"
                loading="lazy"
                className="w-full aspect-[3/4] object-cover block"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
