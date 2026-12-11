import { ArrowUpRight } from 'lucide-react';
import {
  FACADES,
  METALS,
  PROJECTS,
  STONES,
  assetUrl,
  type ProjectItem,
} from '../data/kitchenConfig';

interface ProjectsSectionProps {
  onApplyProject: (project: ProjectItem) => void;
}

function getPresetMaterialsLine(project: ProjectItem): string {
  const facade = FACADES.find((f) => f.id === project.preset.facade)?.shortName;
  const stone = STONES.find((s) => s.id === project.preset.stone)?.shortName;
  const metal = METALS.find((m) => m.id === project.preset.metal)?.name;
  return [facade, stone, metal].filter(Boolean).join(' · ');
}

export function ProjectsSection({ onApplyProject }: ProjectsSectionProps) {
  const [leadProject, secondProject, thirdProject] = PROJECTS;

  return (
    <section
      id="projects"
      className="bg-[#0E0D0B] text-[#EAE3D7] py-24 sm:py-32 lg:py-36 border-b border-[rgba(234,227,215,0.11)]"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 sm:pb-16 border-b border-[rgba(234,227,215,0.11)]">
          <div className="space-y-4">
            <p className="font-['IBM_Plex_Mono',monospace] text-[11px] text-[#C5A26E] tabular-nums">
              02 / Проекты
            </p>
            <h2 className="font-['Cormorant_Garamond',Georgia,serif] font-light text-[38px] sm:text-[50px] lg:text-[58px] leading-[1.02] tracking-[-0.02em] text-[#EAE3D7]">
              Реализованные резиденции в Алматы
            </h2>
          </div>
          <p className="text-[15px] leading-[1.6] text-[#9D9589] max-w-[40ch]">
            Любой реализованный интерьер можно загрузить в 3D-ателье — все
            отделки и сценарий освещения переключатся автоматически.
          </p>
        </div>

        {/* Lead full-width architectural plate */}
        {leadProject && (
          <article className="group py-12 sm:py-16 border-b border-[rgba(234,227,215,0.11)] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-8 overflow-hidden bg-[#161411] border border-[rgba(234,227,215,0.11)]">
              <img
                src={assetUrl(leadProject.image)}
                alt={`Кухня ${leadProject.title}, ${leadProject.district}`}
                loading="lazy"
                className="w-full aspect-[4/3] sm:aspect-[16/10] object-cover block transition-transform duration-700 ease-out group-hover:scale-[1.02]"
              />
            </div>

            <div className="lg:col-span-4 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3 font-['IBM_Plex_Mono',monospace] text-[11px] text-[#9D9589] tabular-nums">
                  <span className="text-[#C5A26E]">01</span>
                  <span>{leadProject.district}</span>
                  <span>·</span>
                  <span>{leadProject.area}</span>
                  <span>·</span>
                  <span>{leadProject.year}</span>
                </div>

                <h3 className="font-['Cormorant_Garamond',Georgia,serif] font-light text-[36px] sm:text-[44px] leading-[1.05] text-[#EAE3D7]">
                  {leadProject.title}
                </h3>

                <p className="text-[15px] leading-[1.65] text-[#9D9589]">
                  {leadProject.summary}
                </p>

                <p className="pt-3 border-t border-[rgba(234,227,215,0.11)] font-['IBM_Plex_Mono',monospace] text-[12px] text-[#EAE3D7]/80">
                  {getPresetMaterialsLine(leadProject)}
                </p>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => onApplyProject(leadProject)}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 border border-[#C5A26E]/70 text-[#EAE3D7] text-[13px] font-medium transition-[background-color,color,border-color] duration-200 hover:bg-[#C5A26E] hover:text-[#0E0D0B] hover:border-[#C5A26E] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A26E]"
                >
                  <span>Открыть в 3D-ателье</span>
                  <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>
            </div>
          </article>
        )}

        {/* Asymmetric 7/5 secondary pair */}
        <div className="pt-12 sm:pt-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-start">
          {secondProject && (
            <article className="group lg:col-span-7 space-y-6">
              <div className="overflow-hidden bg-[#161411] border border-[rgba(234,227,215,0.11)]">
                <img
                  src={assetUrl(secondProject.image)}
                  alt={`Кухня ${secondProject.title}, ${secondProject.district}`}
                  loading="lazy"
                  className="w-full aspect-[4/3] sm:aspect-[16/10] object-cover block transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                <div className="space-y-3 max-w-[44ch]">
                  <div className="flex flex-wrap items-center gap-2.5 font-['IBM_Plex_Mono',monospace] text-[11px] text-[#9D9589] tabular-nums">
                    <span className="text-[#C5A26E]">02</span>
                    <span>{secondProject.district}</span>
                    <span>·</span>
                    <span>{secondProject.area}</span>
                    <span>·</span>
                    <span>{secondProject.year}</span>
                  </div>

                  <h3 className="font-['Cormorant_Garamond',Georgia,serif] font-light text-[32px] sm:text-[38px] leading-[1.08] text-[#EAE3D7]">
                    {secondProject.title}
                  </h3>

                  <p className="text-[14px] leading-[1.6] text-[#9D9589]">
                    {secondProject.summary}
                  </p>

                  <p className="font-['IBM_Plex_Mono',monospace] text-[11px] text-[#EAE3D7]/75">
                    {getPresetMaterialsLine(secondProject)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onApplyProject(secondProject)}
                  className="shrink-0 inline-flex items-center justify-center gap-2 min-h-[44px] px-5 border border-[rgba(234,227,215,0.22)] text-[#EAE3D7] text-[13px] font-medium transition-[background-color,color,border-color] duration-200 hover:border-[#C5A26E] hover:text-[#C5A26E] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A26E]"
                >
                  <span>Открыть в 3D-ателье</span>
                  <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>
            </article>
          )}

          {thirdProject && (
            <article className="group lg:col-span-5 lg:pt-12 space-y-6">
              <div className="overflow-hidden bg-[#161411] border border-[rgba(234,227,215,0.11)]">
                <img
                  src={assetUrl(thirdProject.image)}
                  alt={`Кухня ${thirdProject.title}, ${thirdProject.district}`}
                  loading="lazy"
                  className="w-full aspect-[4/3] object-cover block transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                />
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2.5 font-['IBM_Plex_Mono',monospace] text-[11px] text-[#9D9589] tabular-nums">
                  <span className="text-[#C5A26E]">03</span>
                  <span>{thirdProject.district}</span>
                  <span>·</span>
                  <span>{thirdProject.area}</span>
                  <span>·</span>
                  <span>{thirdProject.year}</span>
                </div>

                <h3 className="font-['Cormorant_Garamond',Georgia,serif] font-light text-[32px] sm:text-[38px] leading-[1.08] text-[#EAE3D7]">
                  {thirdProject.title}
                </h3>

                <p className="text-[14px] leading-[1.6] text-[#9D9589]">
                  {thirdProject.summary}
                </p>

                <p className="font-['IBM_Plex_Mono',monospace] text-[11px] text-[#EAE3D7]/75">
                  {getPresetMaterialsLine(thirdProject)}
                </p>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => onApplyProject(thirdProject)}
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 border border-[rgba(234,227,215,0.22)] text-[#EAE3D7] text-[13px] font-medium transition-[background-color,color,border-color] duration-200 hover:border-[#C5A26E] hover:text-[#C5A26E] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A26E]"
                  >
                    <span>Открыть в 3D-ателье</span>
                    <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
