import { useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Moon,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import {
  FACADES,
  METALS,
  STONES,
  type KitchenConfigState,
} from '../data/kitchenConfig';

interface ContactSectionProps {
  config: KitchenConfigState;
  onEditIn3D: () => void;
}

interface FormValues {
  name: string;
  contact: string;
  notes: string;
}

interface FormErrors {
  name?: string;
  contact?: string;
}

export function ContactSection({ config, onEditIn3D }: ContactSectionProps) {
  const [values, setValues] = useState<FormValues>({
    name: '',
    contact: '',
    notes: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const nameRef = useRef<HTMLInputElement | null>(null);
  const contactRef = useRef<HTMLInputElement | null>(null);

  const activeFacade =
    FACADES.find((f) => f.id === config.facade) ?? FACADES[0];
  const activeStone = STONES.find((s) => s.id === config.stone) ?? STONES[0];
  const activeMetal = METALS.find((m) => m.id === config.metal) ?? METALS[0];
  const lightingLabel =
    config.lighting === 'morning' ? 'Утренний свет' : 'Вечерний свет 2700 K';

  const specText = useMemo(() => {
    const lines = [
      'Запрос на расчёт кухни ОЛЬХА (Алматы)',
      `Фасад: ${activeFacade.name}`,
      `Камень: ${activeStone.name}`,
      `Фурнитура: ${activeMetal.name}`,
      `Освещение: ${lightingLabel}`,
    ];
    if (values.name.trim()) {
      lines.push(`Имя: ${values.name.trim()}`);
    }
    if (values.contact.trim()) {
      lines.push(`Контакт: ${values.contact.trim()}`);
    }
    if (values.notes.trim()) {
      lines.push(`Комментарий: ${values.notes.trim()}`);
    }
    return lines.join('\n');
  }, [
    activeFacade.name,
    activeStone.name,
    activeMetal.name,
    lightingLabel,
    values.name,
    values.contact,
    values.notes,
  ]);

  const telegramHref = useMemo(
    () => `https://t.me/systemdfan?text=${encodeURIComponent(specText)}`,
    [specText]
  );

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (values.name.trim().length < 2) {
      next.name = 'Укажите ваше имя (минимум 2 символа).';
    }
    if (values.contact.trim().length < 5) {
      next.contact = 'Укажите телефон или логин в Telegram для связи.';
    }
    return next;
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);

    if (nextErrors.name) {
      nameRef.current?.focus();
      return;
    }
    if (nextErrors.contact) {
      contactRef.current?.focus();
      return;
    }

    setSubmitted(true);
  };

  const handleCopySpec = async () => {
    try {
      await navigator.clipboard.writeText(specText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="contact"
      className="bg-[#0E0D0B] text-[#EAE3D7] py-24 sm:py-32 lg:py-36"
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        <div className="max-w-[680px] space-y-4 mb-12 sm:mb-16">
          <p className="font-['IBM_Plex_Mono',monospace] text-[11px] text-[#C5A26E] tabular-nums">
            05 / Консультация
          </p>
          <h2 className="font-['Cormorant_Garamond',Georgia,serif] font-light text-[38px] sm:text-[50px] lg:text-[58px] leading-[1.02] tracking-[-0.02em] text-[#EAE3D7]">
            Обсудить проект и смету
          </h2>
          <p className="text-[15px] sm:text-[16px] leading-[1.65] text-[#9D9589]">
            Выбранные в 3D-ателье материалы уже прикреплены к заявке. Подготовим
            ориентировочный расчёт и договоримся о встрече в шоуруме или на
            объекте в Алматы.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Live 3D specification sheet */}
          <div className="lg:col-span-5 bg-[#161411] border border-[rgba(234,227,215,0.12)] p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between gap-4 pb-5 border-b border-[rgba(234,227,215,0.11)]">
              <div>
                <span className="block font-['IBM_Plex_Mono',monospace] text-[10px] text-[#C5A26E]">
                  Спецификация · 3D-ателье
                </span>
                <h3 className="font-['Cormorant_Garamond',Georgia,serif] font-normal text-[26px] leading-[1.15] text-[#EAE3D7] mt-1">
                  Ваша конфигурация из 3D
                </h3>
              </div>
              <button
                type="button"
                onClick={onEditIn3D}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 border border-[rgba(234,227,215,0.18)] text-[12px] text-[#EAE3D7] hover:border-[#C5A26E] hover:text-[#C5A26E] transition-[border-color,color] duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A26E]"
              >
                <SlidersHorizontal
                  size={14}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>Изменить в 3D</span>
              </button>
            </div>

            <dl className="divide-y divide-[rgba(234,227,215,0.1)]">
              <div className="py-3.5 flex items-center justify-between gap-4">
                <dt className="font-['IBM_Plex_Mono',monospace] text-[11px] text-[#9D9589]">
                  Фасад
                </dt>
                <dd className="flex items-center gap-2.5 text-[14px] text-[#EAE3D7] text-right">
                  <span
                    className="w-4 h-4 shrink-0 border border-white/20"
                    style={{ backgroundColor: activeFacade.swatch }}
                    aria-hidden="true"
                  />
                  <span>{activeFacade.name}</span>
                </dd>
              </div>

              <div className="py-3.5 flex items-center justify-between gap-4">
                <dt className="font-['IBM_Plex_Mono',monospace] text-[11px] text-[#9D9589]">
                  Камень
                </dt>
                <dd className="flex items-center gap-2.5 text-[14px] text-[#EAE3D7] text-right">
                  <span
                    className="w-4 h-4 shrink-0 border border-white/20"
                    style={{ backgroundColor: activeStone.swatch }}
                    aria-hidden="true"
                  />
                  <span>{activeStone.name}</span>
                </dd>
              </div>

              <div className="py-3.5 flex items-center justify-between gap-4">
                <dt className="font-['IBM_Plex_Mono',monospace] text-[11px] text-[#9D9589]">
                  Фурнитура
                </dt>
                <dd className="flex items-center gap-2.5 text-[14px] text-[#EAE3D7] text-right">
                  <span
                    className="w-4 h-4 shrink-0 border border-white/20"
                    style={{ backgroundColor: activeMetal.swatch }}
                    aria-hidden="true"
                  />
                  <span>{activeMetal.name}</span>
                </dd>
              </div>

              <div className="py-3.5 flex items-center justify-between gap-4">
                <dt className="font-['IBM_Plex_Mono',monospace] text-[11px] text-[#9D9589]">
                  Освещение
                </dt>
                <dd className="flex items-center gap-2 text-[14px] text-[#EAE3D7] text-right">
                  {config.lighting === 'morning' ? (
                    <Sun
                      size={15}
                      strokeWidth={1.5}
                      className="text-[#C5A26E]"
                      aria-hidden="true"
                    />
                  ) : (
                    <Moon
                      size={15}
                      strokeWidth={1.5}
                      className="text-[#C5A26E]"
                      aria-hidden="true"
                    />
                  )}
                  <span>{lightingLabel}</span>
                </dd>
              </div>
            </dl>

            <div className="pt-2 space-y-3">
              <a
                href={telegramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[48px] px-5 border border-[#C5A26E]/80 bg-transparent text-[#EAE3D7] text-[13px] font-medium inline-flex items-center justify-center gap-2 transition-[background-color,color,border-color] duration-200 hover:bg-[#C5A26E] hover:text-[#0E0D0B] hover:border-[#C5A26E] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A26E]"
              >
                <span>Отправить конфигурацию в Telegram</span>
                <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
              </a>
              <p className="text-[12px] text-[#9D9589] leading-[1.5]">
                Откроется чат с технологом (t.me/systemdfan) с уже заполненной
                спецификацией материалов.
              </p>
            </div>
          </div>

          {/* Right: Consultation request form or honest confirmation summary */}
          <div className="lg:col-span-7 bg-[#161411] border border-[rgba(234,227,215,0.12)] p-6 sm:p-8 lg:p-10">
            {submitted ? (
              <div className="space-y-6" role="status" aria-live="polite">
                <div className="inline-flex items-center gap-2 font-['IBM_Plex_Mono',monospace] text-[11px] text-[#C5A26E]">
                  <Check size={16} strokeWidth={1.5} aria-hidden="true" />
                  <span>Спецификация и заявка сформированы</span>
                </div>

                <h3 className="font-['Cormorant_Garamond',Georgia,serif] font-light text-[34px] leading-[1.1] text-[#EAE3D7]">
                  Запрос готов к отправке
                </h3>

                <p className="text-[14px] leading-[1.6] text-[#9D9589] max-w-[54ch]">
                  Это демонстрационная версия сайта: данные не отправляются на
                  внешний сервер. Вы можете переслать собранную спецификацию
                  напрямую в Telegram или скопировать её одним нажатием.
                </p>

                <pre className="bg-[#0E0D0B] border border-[rgba(234,227,215,0.11)] p-4 sm:p-5 text-[12px] font-['IBM_Plex_Mono',monospace] text-[#EAE3D7]/90 whitespace-pre-wrap leading-[1.7] overflow-x-auto">
                  {specText}
                </pre>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={telegramHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 bg-[#C5A26E] text-[#0E0D0B] text-[13px] font-medium transition-colors duration-200 hover:bg-[#D4B483]"
                  >
                    <span>Открыть в Telegram</span>
                    <ArrowUpRight
                      size={16}
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </a>

                  <button
                    type="button"
                    onClick={handleCopySpec}
                    className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 border border-[rgba(234,227,215,0.22)] text-[#EAE3D7] text-[13px] transition-[border-color,color] duration-200 hover:border-[#C5A26E] hover:text-[#C5A26E]"
                  >
                    {copied ? (
                      <Check size={15} strokeWidth={1.5} aria-hidden="true" />
                    ) : (
                      <Copy size={15} strokeWidth={1.5} aria-hidden="true" />
                    )}
                    <span>{copied ? 'Скопировано' : 'Копировать текст'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="min-h-[48px] px-4 text-[13px] text-[#9D9589] hover:text-[#EAE3D7] transition-colors duration-200"
                  >
                    Редактировать заявку
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="space-y-6"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label
                      htmlFor="contact-name"
                      className="block font-['IBM_Plex_Mono',monospace] text-[11px] text-[#EAE3D7]/80"
                    >
                      Имя
                    </label>
                    <input
                      ref={nameRef}
                      id="contact-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder="Алия"
                      value={values.name}
                      onChange={(e) => {
                        setValues((prev) => ({ ...prev, name: e.target.value }));
                        if (errors.name) {
                          setErrors((prev) => ({ ...prev, name: undefined }));
                        }
                      }}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={
                        errors.name ? 'contact-name-error' : undefined
                      }
                      className={`w-full min-h-[48px] px-4 bg-[#0E0D0B] border text-[15px] text-[#EAE3D7] placeholder:text-[#9D9589]/60 transition-colors duration-200 focus-visible:outline-none focus-visible:border-[#C5A26E] ${
                        errors.name
                          ? 'border-[#D97757]'
                          : 'border-[rgba(234,227,215,0.16)]'
                      }`}
                    />
                    {errors.name && (
                      <p
                        id="contact-name-error"
                        className="text-[12px] text-[#E69A7E]"
                      >
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="contact-channel"
                      className="block font-['IBM_Plex_Mono',monospace] text-[11px] text-[#EAE3D7]/80"
                    >
                      Телефон или Telegram
                    </label>
                    <input
                      ref={contactRef}
                      id="contact-channel"
                      name="contact"
                      type="text"
                      placeholder="+7 701 000 00 00 или @логин"
                      value={values.contact}
                      onChange={(e) => {
                        setValues((prev) => ({
                          ...prev,
                          contact: e.target.value,
                        }));
                        if (errors.contact) {
                          setErrors((prev) => ({ ...prev, contact: undefined }));
                        }
                      }}
                      aria-invalid={Boolean(errors.contact)}
                      aria-describedby={
                        errors.contact ? 'contact-channel-error' : undefined
                      }
                      className={`w-full min-h-[48px] px-4 bg-[#0E0D0B] border text-[15px] text-[#EAE3D7] placeholder:text-[#9D9589]/60 transition-colors duration-200 focus-visible:outline-none focus-visible:border-[#C5A26E] ${
                        errors.contact
                          ? 'border-[#D97757]'
                          : 'border-[rgba(234,227,215,0.16)]'
                      }`}
                    />
                    {errors.contact && (
                      <p
                        id="contact-channel-error"
                        className="text-[12px] text-[#E69A7E]"
                      >
                        {errors.contact}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="contact-notes"
                    className="block font-['IBM_Plex_Mono',monospace] text-[11px] text-[#EAE3D7]/80"
                  >
                    Комментарий или метраж кухни (необязательно)
                  </label>
                  <textarea
                    id="contact-notes"
                    name="notes"
                    rows={4}
                    placeholder="Например: кухня-гостиная 36 м², планируем остров и колонну с витриной, ремонт на стадии черновой отделки."
                    value={values.notes}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, notes: e.target.value }))
                    }
                    className="w-full p-4 bg-[#0E0D0B] border border-[rgba(234,227,215,0.16)] text-[15px] text-[#EAE3D7] placeholder:text-[#9D9589]/60 leading-[1.6] resize-y transition-colors duration-200 focus-visible:outline-none focus-visible:border-[#C5A26E]"
                  />
                </div>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center min-h-[48px] px-7 bg-[#C5A26E] text-[#0E0D0B] text-[14px] font-medium transition-colors duration-200 hover:bg-[#D4B483] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#EAE3D7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#161411]"
                  >
                    Сформировать заявку
                  </button>
                  <span className="text-[12px] text-[#9D9589]">
                    Отвечаем в течение рабочего дня, без рассылок.
                  </span>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
