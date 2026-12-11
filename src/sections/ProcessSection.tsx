import { PROCESS_STEPS, assetUrl } from '../data/kitchenConfig';

export function ProcessSection() {
  return (
    <section
      id="process"
      className="bg-[#0E0D0B] text-[#EAE3D7] py-24 sm:py-32 lg:py-36"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Sticky left architectural editorial & workshop plate */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-8">
            <div className="space-y-4">
              <p className="font-['IBM_Plex_Mono',monospace] text-[11px] text-[#C5A26E] tabular-nums">
                03 / Процесс
              </p>
              <h2 className="font-['Cormorant_Garamond',Georgia,serif] font-light text-[38px] sm:text-[48px] lg:text-[54px] leading-[1.04] tracking-[-0.02em] text-[#EAE3D7]">
                От обмера стен до сборки в квартире
              </h2>
              <p className="text-[15px] leading-[1.65] text-[#9D9589] max-w-[40ch]">
                Каждый проект ведёт один технолог: от проверки геометрии и
                освещения на объекте до подгонки каменных стыков и регулировки
                фасадов.
              </p>
            </div>

            <div className="relative overflow-hidden bg-[#161411] border border-[rgba(234,227,215,0.11)]">
              <img
                src={assetUrl('images/atelier-workshop.webp')}
                alt="Столярный цех ОЛЬХА: подгонка латунного профиля на фасаде из флютинг-дуба"
                loading="lazy"
                className="w-full aspect-[4/5] object-cover block"
              />
            </div>
          </div>

          {/* Right numbered architectural phases */}
          <div className="lg:col-span-7 border-t border-[rgba(234,227,215,0.11)]">
            {PROCESS_STEPS.map((step) => (
              <article
                key={step.index}
                className="py-8 sm:py-10 border-b border-[rgba(234,227,215,0.11)] grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 items-start"
              >
                <div className="sm:col-span-3 flex sm:flex-col items-baseline sm:items-start justify-between gap-2">
                  <span className="font-['IBM_Plex_Mono',monospace] text-[13px] text-[#C5A26E] tabular-nums">
                    {step.index}
                  </span>
                  <span className="font-['IBM_Plex_Mono',monospace] text-[12px] text-[#9D9589] tabular-nums">
                    {step.duration}
                  </span>
                </div>

                <div className="sm:col-span-9 space-y-3">
                  <h3 className="font-['Cormorant_Garamond',Georgia,serif] font-normal text-[28px] sm:text-[32px] leading-[1.12] text-[#EAE3D7]">
                    {step.title}
                  </h3>
                  <p className="text-[15px] leading-[1.65] text-[#9D9589] max-w-[52ch]">
                    {step.body}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
