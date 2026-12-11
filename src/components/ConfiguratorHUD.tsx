import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Layers,
  Moon,
  PanelBottomOpen,
  RotateCcw,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import {
  CAMERA_PRESETS,
  DEFAULT_KITCHEN_CONFIG,
  FACADES,
  METALS,
  STONES,
  type CameraPresetId,
  type FacadeId,
  type KitchenConfigState,
  type LightingMode,
  type MetalId,
  type StoneId,
} from '../data/kitchenConfig';

interface ConfiguratorHUDProps {
  config: KitchenConfigState;
  onChange: (patch: Partial<KitchenConfigState>) => void;
  onSelectCameraPreset: (preset: CameraPresetId) => void;
  onReset?: () => void;
}

export function ConfiguratorHUD({
  config,
  onChange,
  onSelectCameraPreset,
  onReset,
}: ConfiguratorHUDProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeFacade =
    FACADES.find((item) => item.id === config.facade) ?? FACADES[0];
  const activeStone =
    STONES.find((item) => item.id === config.stone) ?? STONES[0];
  const activeMetal =
    METALS.find((item) => item.id === config.metal) ?? METALS[0];

  const isDefault =
    config.facade === DEFAULT_KITCHEN_CONFIG.facade &&
    config.stone === DEFAULT_KITCHEN_CONFIG.stone &&
    config.metal === DEFAULT_KITCHEN_CONFIG.metal &&
    config.lighting === DEFAULT_KITCHEN_CONFIG.lighting &&
    config.drawersOpen === DEFAULT_KITCHEN_CONFIG.drawersOpen &&
    config.exploded === DEFAULT_KITCHEN_CONFIG.exploded &&
    config.cameraPreset === DEFAULT_KITCHEN_CONFIG.cameraPreset;

  const setLighting = (mode: LightingMode) => onChange({ lighting: mode });
  const setFacade = (facade: FacadeId) => onChange({ facade });
  const setStone = (stone: StoneId) => onChange({ stone });
  const setMetal = (metal: MetalId) => onChange({ metal });

  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12 pointer-events-auto">
      {/* Mobile / compact header bar (collapsible so 3D viewport stays open) */}
      <div className="lg:hidden bg-[#0E0D0B]/95 border border-[rgba(234,227,215,0.16)]">
        <div className="flex items-center justify-between gap-2 px-3 py-2">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            className="flex-1 min-w-0 min-h-[44px] flex items-center gap-3 text-left pr-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A26E]"
          >
            <SlidersHorizontal
              size={16}
              strokeWidth={1.5}
              className="text-[#C5A26E] shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <span className="block font-['IBM_Plex_Mono',monospace] text-[10px] text-[#9D9589]">
                Конфигурация 3D
              </span>
              <span className="block text-[13px] text-[#EAE3D7] truncate">
                {activeFacade.shortName} · {activeStone.shortName}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() =>
              setLighting(config.lighting === 'morning' ? 'evening' : 'morning')
            }
            aria-label={
              config.lighting === 'morning'
                ? 'Включить вечерний свет'
                : 'Включить утренний свет'
            }
            className="w-11 h-11 shrink-0 inline-flex items-center justify-center border border-[rgba(234,227,215,0.16)] text-[#EAE3D7] hover:border-[#C5A26E] transition-colors duration-200"
          >
            {config.lighting === 'morning' ? (
              <Sun size={16} strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Moon size={16} strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            className="shrink-0 min-h-[44px] px-3 inline-flex items-center gap-1.5 border border-[#C5A26E]/70 text-[#EAE3D7] text-[12px] font-medium hover:bg-[#C5A26E] hover:text-[#0E0D0B] transition-[background-color,color] duration-200"
          >
            <span>{mobileOpen ? 'Свернуть' : 'Настроить'}</span>
            {mobileOpen ? (
              <ChevronDown size={15} strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <ChevronUp size={15} strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
        </div>

        {mobileOpen && (
          <div
            data-lenis-prevent
            className="max-h-[54vh] overflow-y-auto border-t border-[rgba(234,227,215,0.12)] px-4 py-4 space-y-5"
          >
            {/* Mobile Facade */}
            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-['IBM_Plex_Mono',monospace] text-[11px] text-[#9D9589]">
                  Фасад
                </span>
                <span className="text-[12px] text-[#EAE3D7]">
                  {activeFacade.name}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {FACADES.map((item) => {
                  const selected = config.facade === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFacade(item.id)}
                      aria-label={`Фасад: ${item.name}`}
                      aria-pressed={selected}
                      className={`w-11 h-11 p-1.5 border transition-colors duration-200 ${
                        selected
                          ? 'border-[#C5A26E] bg-[#1E1B17]'
                          : 'border-[rgba(234,227,215,0.16)] bg-[#161411]'
                      }`}
                    >
                      <span
                        className="block w-full h-full border border-white/15"
                        style={{ backgroundColor: item.swatch }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mobile Stone */}
            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-['IBM_Plex_Mono',monospace] text-[11px] text-[#9D9589]">
                  Камень
                </span>
                <span className="text-[12px] text-[#EAE3D7]">
                  {activeStone.name}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {STONES.map((item) => {
                  const selected = config.stone === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setStone(item.id)}
                      aria-label={`Камень: ${item.name}`}
                      aria-pressed={selected}
                      className={`w-11 h-11 p-1.5 border transition-colors duration-200 ${
                        selected
                          ? 'border-[#C5A26E] bg-[#1E1B17]'
                          : 'border-[rgba(234,227,215,0.16)] bg-[#161411]'
                      }`}
                    >
                      <span
                        className="block w-full h-full border border-white/15"
                        style={{ backgroundColor: item.swatch }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mobile Metal */}
            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-['IBM_Plex_Mono',monospace] text-[11px] text-[#9D9589]">
                  Фурнитура
                </span>
                <span className="text-[12px] text-[#EAE3D7]">
                  {activeMetal.name}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {METALS.map((item) => {
                  const selected = config.metal === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setMetal(item.id)}
                      aria-label={`Фурнитура: ${item.name}`}
                      aria-pressed={selected}
                      className={`min-h-[44px] px-3 inline-flex items-center gap-2 border text-[12px] transition-colors duration-200 ${
                        selected
                          ? 'border-[#C5A26E] bg-[#1E1B17] text-[#EAE3D7]'
                          : 'border-[rgba(234,227,215,0.16)] bg-[#161411] text-[#9D9589]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 shrink-0 border border-white/20"
                        style={{ backgroundColor: item.swatch }}
                        aria-hidden="true"
                      />
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mobile Scene Modes */}
            <div className="space-y-2">
              <span className="block font-['IBM_Plex_Mono',monospace] text-[11px] text-[#9D9589]">
                Режимы сцены
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setLighting('morning')}
                  aria-pressed={config.lighting === 'morning'}
                  className={`min-h-[44px] px-3 inline-flex items-center justify-center gap-2 border text-[12px] transition-colors duration-200 ${
                    config.lighting === 'morning'
                      ? 'border-[#C5A26E] bg-[#C5A26E] text-[#0E0D0B] font-medium'
                      : 'border-[rgba(234,227,215,0.16)] bg-[#161411] text-[#EAE3D7]'
                  }`}
                >
                  <Sun size={15} strokeWidth={1.5} aria-hidden="true" />
                  <span>Утро</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLighting('evening')}
                  aria-pressed={config.lighting === 'evening'}
                  className={`min-h-[44px] px-3 inline-flex items-center justify-center gap-2 border text-[12px] transition-colors duration-200 ${
                    config.lighting === 'evening'
                      ? 'border-[#C5A26E] bg-[#C5A26E] text-[#0E0D0B] font-medium'
                      : 'border-[rgba(234,227,215,0.16)] bg-[#161411] text-[#EAE3D7]'
                  }`}
                >
                  <Moon size={15} strokeWidth={1.5} aria-hidden="true" />
                  <span>Вечер</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChange({ drawersOpen: !config.drawersOpen })
                  }
                  aria-pressed={config.drawersOpen}
                  className={`min-h-[44px] px-3 inline-flex items-center justify-center gap-2 border text-[12px] transition-colors duration-200 ${
                    config.drawersOpen
                      ? 'border-[#C5A26E] bg-[#1E1B17] text-[#C5A26E]'
                      : 'border-[rgba(234,227,215,0.16)] bg-[#161411] text-[#EAE3D7]'
                  }`}
                >
                  <PanelBottomOpen
                    size={15}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span>Ящики</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ exploded: !config.exploded })}
                  aria-pressed={config.exploded}
                  className={`min-h-[44px] px-3 inline-flex items-center justify-center gap-2 border text-[12px] transition-colors duration-200 ${
                    config.exploded
                      ? 'border-[#C5A26E] bg-[#1E1B17] text-[#C5A26E]'
                      : 'border-[rgba(234,227,215,0.16)] bg-[#161411] text-[#EAE3D7]'
                  }`}
                >
                  <Layers size={15} strokeWidth={1.5} aria-hidden="true" />
                  <span>Разбор</span>
                </button>
              </div>
            </div>

            {/* Mobile Camera Presets */}
            <div className="space-y-2">
              <span className="block font-['IBM_Plex_Mono',monospace] text-[11px] text-[#9D9589]">
                Ракурсы камеры
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {CAMERA_PRESETS.map((preset) => {
                  const active = config.cameraPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onSelectCameraPreset(preset.id)}
                      aria-pressed={active}
                      className={`min-h-[44px] px-2 text-[12px] border transition-colors duration-200 ${
                        active
                          ? 'border-[#C5A26E] bg-[#1E1B17] text-[#EAE3D7]'
                          : 'border-[rgba(234,227,215,0.14)] bg-[#161411] text-[#9D9589]'
                      }`}
                    >
                      {preset.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Desktop architectural bottom dock */}
      <div className="hidden lg:block bg-[#0E0D0B]/95 border border-[rgba(234,227,215,0.14)]">
        {/* Top strip: camera tabs + lighting & interactive mechanisms */}
        <div className="flex items-center justify-between gap-4 px-5 py-2.5 border-b border-[rgba(234,227,215,0.11)]">
          {/* Camera presets */}
          <div
            className="flex items-center gap-1"
            role="group"
            aria-label="Ракурсы камеры"
          >
            <span className="font-['IBM_Plex_Mono',monospace] text-[11px] text-[#9D9589] mr-3">
              Ракурс
            </span>
            {CAMERA_PRESETS.map((preset) => {
              const active = config.cameraPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectCameraPreset(preset.id)}
                  aria-pressed={active}
                  title={preset.description}
                  className={`min-h-[44px] px-3.5 text-[12px] border-b-2 transition-[color,border-color,background-color] duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A26E] ${
                    active
                      ? 'border-[#C5A26E] text-[#EAE3D7] bg-[#161411]/80'
                      : 'border-transparent text-[#9D9589] hover:text-[#EAE3D7]'
                  }`}
                >
                  {preset.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Scene controls: Lighting + Drawers + Exploded + Reset */}
          <div className="flex items-center gap-2">
            <div
              className="inline-flex border border-[rgba(234,227,215,0.14)]"
              role="group"
              aria-label="Освещение сцены"
            >
              <button
                type="button"
                onClick={() => setLighting('morning')}
                aria-pressed={config.lighting === 'morning'}
                className={`min-h-[44px] px-3.5 inline-flex items-center gap-1.5 text-[12px] transition-[background-color,color] duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A26E] ${
                  config.lighting === 'morning'
                    ? 'bg-[#C5A26E] text-[#0E0D0B] font-medium'
                    : 'bg-transparent text-[#EAE3D7]/80 hover:text-[#EAE3D7]'
                }`}
              >
                <Sun size={15} strokeWidth={1.5} aria-hidden="true" />
                <span>Утро</span>
              </button>
              <button
                type="button"
                onClick={() => setLighting('evening')}
                aria-pressed={config.lighting === 'evening'}
                className={`min-h-[44px] px-3.5 inline-flex items-center gap-1.5 text-[12px] border-l border-[rgba(234,227,215,0.14)] transition-[background-color,color] duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A26E] ${
                  config.lighting === 'evening'
                    ? 'bg-[#C5A26E] text-[#0E0D0B] font-medium'
                    : 'bg-transparent text-[#EAE3D7]/80 hover:text-[#EAE3D7]'
                }`}
              >
                <Moon size={15} strokeWidth={1.5} aria-hidden="true" />
                <span>Вечер</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onChange({ drawersOpen: !config.drawersOpen })}
              aria-pressed={config.drawersOpen}
              className={`min-h-[44px] px-3.5 inline-flex items-center gap-2 border text-[12px] transition-[background-color,border-color,color] duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A26E] ${
                config.drawersOpen
                  ? 'border-[#C5A26E] bg-[#1E1B17] text-[#C5A26E]'
                  : 'border-[rgba(234,227,215,0.14)] text-[#EAE3D7]/85 hover:border-[rgba(234,227,215,0.34)]'
              }`}
            >
              <PanelBottomOpen
                size={15}
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span>Ящики</span>
            </button>

            <button
              type="button"
              onClick={() => onChange({ exploded: !config.exploded })}
              aria-pressed={config.exploded}
              className={`min-h-[44px] px-3.5 inline-flex items-center gap-2 border text-[12px] transition-[background-color,border-color,color] duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A26E] ${
                config.exploded
                  ? 'border-[#C5A26E] bg-[#1E1B17] text-[#C5A26E]'
                  : 'border-[rgba(234,227,215,0.14)] text-[#EAE3D7]/85 hover:border-[rgba(234,227,215,0.34)]'
              }`}
            >
              <Layers size={15} strokeWidth={1.5} aria-hidden="true" />
              <span>Разбор</span>
            </button>

            {onReset && !isDefault && (
              <button
                type="button"
                onClick={onReset}
                aria-label="Сбросить конфигурацию"
                title="Сбросить к базовой конфигурации"
                className="w-11 h-11 inline-flex items-center justify-center border border-[rgba(234,227,215,0.14)] text-[#9D9589] hover:text-[#EAE3D7] hover:border-[rgba(234,227,215,0.34)] transition-[color,border-color] duration-200"
              >
                <RotateCcw size={15} strokeWidth={1.5} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Bottom strip: Material swatches (Facade / Stone / Metal) */}
        <div className="grid grid-cols-12 divide-x divide-[rgba(234,227,215,0.11)]">
          {/* Facade group */}
          <div className="col-span-5 px-5 py-3.5 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <span className="block font-['IBM_Plex_Mono',monospace] text-[10px] text-[#9D9589]">
                Фасад
              </span>
              <span className="block text-[13px] text-[#EAE3D7] truncate mt-0.5">
                {activeFacade.name}
              </span>
            </div>
            <div
              className="flex items-center gap-1.5 shrink-0"
              role="group"
              aria-label="Выбор фасада"
            >
              {FACADES.map((item) => {
                const selected = config.facade === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFacade(item.id)}
                    aria-label={item.name}
                    aria-pressed={selected}
                    title={item.name}
                    className={`w-10 h-10 p-1.5 border transition-[border-color,background-color] duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A26E] ${
                      selected
                        ? 'border-[#C5A26E] bg-[#1E1B17]'
                        : 'border-[rgba(234,227,215,0.14)] hover:border-[rgba(234,227,215,0.36)]'
                    }`}
                  >
                    <span
                      className="block w-full h-full border border-white/15"
                      style={{ backgroundColor: item.swatch }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stone group */}
          <div className="col-span-4 px-5 py-3.5 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <span className="block font-['IBM_Plex_Mono',monospace] text-[10px] text-[#9D9589]">
                Камень
              </span>
              <span className="block text-[13px] text-[#EAE3D7] truncate mt-0.5">
                {activeStone.name}
              </span>
            </div>
            <div
              className="flex items-center gap-1.5 shrink-0"
              role="group"
              aria-label="Выбор камня"
            >
              {STONES.map((item) => {
                const selected = config.stone === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setStone(item.id)}
                    aria-label={item.name}
                    aria-pressed={selected}
                    title={item.name}
                    className={`w-10 h-10 p-1.5 border transition-[border-color,background-color] duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A26E] ${
                      selected
                        ? 'border-[#C5A26E] bg-[#1E1B17]'
                        : 'border-[rgba(234,227,215,0.14)] hover:border-[rgba(234,227,215,0.36)]'
                    }`}
                  >
                    <span
                      className="block w-full h-full border border-white/15"
                      style={{ backgroundColor: item.swatch }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Metal group */}
          <div className="col-span-3 px-5 py-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="block font-['IBM_Plex_Mono',monospace] text-[10px] text-[#9D9589]">
                Фурнитура
              </span>
              <span className="block text-[13px] text-[#EAE3D7] truncate mt-0.5">
                {activeMetal.name}
              </span>
            </div>
            <div
              className="flex items-center gap-1.5 shrink-0"
              role="group"
              aria-label="Выбор металла"
            >
              {METALS.map((item) => {
                const selected = config.metal === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMetal(item.id)}
                    aria-label={item.name}
                    aria-pressed={selected}
                    title={item.name}
                    className={`w-10 h-10 p-1.5 border transition-[border-color,background-color] duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C5A26E] ${
                      selected
                        ? 'border-[#C5A26E] bg-[#1E1B17]'
                        : 'border-[rgba(234,227,215,0.14)] hover:border-[rgba(234,227,215,0.36)]'
                    }`}
                  >
                    <span
                      className="block w-full h-full border border-white/20"
                      style={{ backgroundColor: item.swatch }}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
