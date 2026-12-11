export type FacadeId = 'smoked-oak' | 'natural-oak' | 'walnut' | 'sage' | 'clay';
export type StoneId = 'travertine' | 'calacatta' | 'nero-marquina' | 'slate';
export type MetalId = 'brass' | 'gunmetal' | 'bronze';
export type LightingMode = 'morning' | 'evening';
export type CameraPresetId = 'overview' | 'island' | 'vitrine' | 'detail';

export interface KitchenConfigState {
  facade: FacadeId;
  stone: StoneId;
  metal: MetalId;
  lighting: LightingMode;
  drawersOpen: boolean;
  exploded: boolean;
  cameraPreset: CameraPresetId;
}

export interface FacadeOption {
  id: FacadeId;
  name: string;
  shortName: string;
  subtitle: string;
  description: string;
  swatch: string;
  fluted: boolean;
  origin: string;
}

export interface StoneOption {
  id: StoneId;
  name: string;
  shortName: string;
  subtitle: string;
  description: string;
  swatch: string;
  origin: string;
}

export interface MetalOption {
  id: MetalId;
  name: string;
  swatch: string;
  hex: string;
  roughness: number;
  metalness: number;
}

export interface CameraPresetOption {
  id: CameraPresetId;
  label: string;
  shortLabel: string;
  description: string;
}

export interface ScrollChapter {
  id: string;
  index: string;
  label: string;
  title: string;
  body: string;
  metricLabel: string;
  metricValue: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  district: string;
  area: string;
  year: string;
  summary: string;
  image: string;
  preset: Pick<KitchenConfigState, 'facade' | 'stone' | 'metal' | 'lighting'>;
}

export interface ProcessStep {
  index: string;
  title: string;
  duration: string;
  body: string;
}

export const DEFAULT_KITCHEN_CONFIG: KitchenConfigState = {
  facade: 'smoked-oak',
  stone: 'travertine',
  metal: 'brass',
  lighting: 'morning',
  drawersOpen: false,
  exploded: false,
  cameraPreset: 'overview',
};

export const FACADES: FacadeOption[] = [
  {
    id: 'smoked-oak',
    name: 'Копчёный дуб (флютинг)',
    shortName: 'Копчёный дуб',
    subtitle: 'Термообработанный шпон, вертикальный рельеф 14 мм',
    description:
      'Европейский дуб после глубокого копчения с открытой порой под матовым маслом. Вертикальная фрезеровка собирает боковой свет и скрывает вертикальные стыки высоких колонн.',
    swatch: '#382C24',
    fluted: true,
    origin: 'Хорватия · массив и шпон 1,5 мм',
  },
  {
    id: 'natural-oak',
    name: 'Натуральный дуб (флютинг)',
    shortName: 'Натуральный дуб',
    subtitle: 'Светлый радиальный распил, вертикальный рельеф 14 мм',
    description:
      'Спокойный светлый тон без желтизны под двумя слоями твёрдого воска. Мягко отражает утреннее солнце и работает в паре с известняком и тёплым травертином.',
    swatch: '#A88A66',
    fluted: true,
    origin: 'Словения · радиальный отбор',
  },
  {
    id: 'walnut',
    name: 'Американский орех',
    shortName: 'Орех',
    subtitle: 'Гладкий шпон непрерывного подбора рисунка',
    description:
      'Тёмный шоколадный орех с выверенной вертикальной раскладкой шпона от цоколя до потолка. Сатиновое покрытие сохраняет тактильную теплоту древесины.',
    swatch: '#4A3327',
    fluted: false,
    origin: 'США · шпон класса A+',
  },
  {
    id: 'sage',
    name: 'Минеральный шалфей',
    shortName: 'Шалфей',
    subtitle: 'Глубокоматовая акриловая эмаль, антиотпечаток',
    description:
      'Приглушённый серо-зелёный пигмент, меняющий оттенок от холодного серого утром до тёплого оливкового при вечернем освещении 2700 K.',
    swatch: '#5F695E',
    fluted: false,
    origin: 'Италия · шестислойная покраска',
  },
  {
    id: 'clay',
    name: 'Тёплая глина',
    shortName: 'Глина',
    subtitle: 'Минеральная матовая эмаль с бархатистым зерном',
    description:
      'Приглушённый землистый оттенок обожжённой глины. Уравновешивает тёмный камень и воронёный металл без лишнего контраста.',
    swatch: '#8E6856',
    fluted: false,
    origin: 'Италия · шестислойная покраска',
  },
];

export const STONES: StoneOption[] = [
  {
    id: 'travertine',
    name: 'Травертин Романо',
    shortName: 'Травертин',
    subtitle: 'Шлифованный известняк, продольный срез vein-cut',
    description:
      'Слоистый римский травертин с заполненными порами и матовой поверхностью. Торцы острова сводятся под 45 градусов в цельный монолит толщиной 60 мм.',
    swatch: '#C9B9A1',
    origin: 'Тиволи, Италия · слэб 20 мм',
  },
  {
    id: 'calacatta',
    name: 'Calacatta Viola',
    shortName: 'Calacatta Viola',
    subtitle: 'Брекчиевый мрамор с винными и графитовыми прожилками',
    description:
      'Светлая кальцитовая основа с выразительным рисунком тёмно-винного и графитового кварца. Обрабатывается матовым хонингованием для приглушённого отражения.',
    swatch: '#D8CFC6',
    origin: 'Каррара, Италия · слэб 20 мм',
  },
  {
    id: 'nero-marquina',
    name: 'Nero Marquina',
    shortName: 'Nero Marquina',
    subtitle: 'Плотный чёрный мрамор с тонкой белой жилой',
    description:
      'Глубокий графитово-чёрный камень с контрастной геометрией минеральных прожилок. Полуматовая полировка подчёркивает строгие линии острова.',
    swatch: '#222120',
    origin: 'Страна Басков, Испания · слэб 20 мм',
  },
  {
    id: 'slate',
    name: 'Серый сланец',
    shortName: 'Серый сланец',
    subtitle: 'Хонингованный бельгийский камень с мягкой облачностью',
    description:
      'Сдержанный тёмно-серый сланец с однородной структурой и стойкостью к бытовым нагрузкам. Оставляет в центре внимания фактуру дерева и латуни.',
    swatch: '#4C4E4E',
    origin: 'Бельгия · слэб 20 мм',
  },
];

export const METALS: MetalOption[] = [
  {
    id: 'brass',
    name: 'Матовая латунь',
    swatch: '#C5A26E',
    hex: '#C5A26E',
    roughness: 0.34,
    metalness: 0.88,
  },
  {
    id: 'gunmetal',
    name: 'Воронёная сталь',
    swatch: '#3E4044',
    hex: '#3A3B3E',
    roughness: 0.42,
    metalness: 0.84,
  },
  {
    id: 'bronze',
    name: 'Тёплая бронза',
    swatch: '#7A5C43',
    hex: '#7A5C43',
    roughness: 0.38,
    metalness: 0.86,
  },
];

export const CAMERA_PRESETS: CameraPresetOption[] = [
  {
    id: 'overview',
    label: 'Общий план',
    shortLabel: 'Общий',
    description: 'Вся композиция: остров, стена колонн и витрина',
  },
  {
    id: 'island',
    label: 'Остров',
    shortLabel: 'Остров',
    description: 'Каменный монолит, мойка и смеситель',
  },
  {
    id: 'vitrine',
    label: 'Витрина',
    shortLabel: 'Витрина',
    description: 'Тонированное стекло и вертикальная подсветка',
  },
  {
    id: 'detail',
    label: 'Узел и камень',
    shortLabel: 'Узел',
    description: 'Флютинг фасада, профиль Gola и срез камня',
  },
];

export const SCROLL_CHAPTERS: ScrollChapter[] = [
  {
    id: 'chapter-architecture',
    index: '01',
    label: 'Архитектура объёма',
    title: 'Кухня как архитектура дома',
    body: 'Массив дуба, цельный камень и латунь. Проектируем и собираем в Алматы.',
    metricLabel: 'Композиция',
    metricValue: '3 000 × 1 080 мм',
  },
  {
    id: 'chapter-island',
    index: '02',
    label: 'Каменный монолит',
    title: 'Остров без видимых швов',
    body: 'Столешница и боковые опоры сводятся из одного слэба под 45 градусов. Интегрированная чаша, индукционная плоскость и теневой зазор по периметру.',
    metricLabel: 'Толщина плиты',
    metricValue: '60 мм · запил 45°',
  },
  {
    id: 'chapter-joinery',
    index: '03',
    label: 'Столярный ритм',
    title: 'Рельеф дерева и тонированное стекло',
    body: 'Вертикальный флютинг с шагом 14 мм, скрытый профиль Gola без накладных ручек и высокая витрина в тонкой металлической раме.',
    metricLabel: 'Шаг рельефа',
    metricValue: '14 мм · зазор 3 мм',
  },
  {
    id: 'chapter-light',
    index: '04',
    label: 'Вечерний сценарий',
    title: 'Свет 2700 K вместо верхних софитов',
    body: 'Линейный подвес над островом, скрытая засветка каменной ниши и вертикальные линии в витрине переводят кухню в тихий жилой свет.',
    metricLabel: 'Температура света',
    metricValue: '2 700 K · CRI 95',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'esentai',
    title: 'Резиденция Есентай',
    district: 'Алматы · пр. Аль-Фараби',
    area: '44 м²',
    year: '2025',
    summary:
      'Остров из Nero Marquina в паре с высокими колоннами из американского ореха и тонированной витриной для вечерних ужинов.',
    image: 'images/project-esentai.webp',
    preset: {
      facade: 'walnut',
      stone: 'nero-marquina',
      metal: 'gunmetal',
      lighting: 'evening',
    },
  },
  {
    id: 'koktobe',
    title: 'Дом на Кок-Тобе',
    district: 'Алматы · предгорье',
    area: '38 м²',
    year: '2025',
    summary:
      'Монолитный остров из римского травертина, вертикальный флютинг из светлого дуба и матовая латунь в тёплом южном свете.',
    image: 'images/project-koktobe.webp',
    preset: {
      facade: 'natural-oak',
      stone: 'travertine',
      metal: 'brass',
      lighting: 'morning',
    },
  },
  {
    id: 'samal',
    title: 'Апартаменты в Самале',
    district: 'Алматы · Самал-2',
    area: '29 м²',
    year: '2024',
    summary:
      'Глубокоматовые фасады оттенка минерального шалфея, ниша из Calacatta Viola и латунная фурнитура без лака.',
    image: 'images/project-samal.webp',
    preset: {
      facade: 'sage',
      stone: 'calacatta',
      metal: 'brass',
      lighting: 'morning',
    },
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    index: '01',
    title: 'Замер и свет',
    duration: '3–5 дней',
    body: 'Выезжаем на объект в Алматы с образцами шпона, камня и металла. Снимаем лазерную геометрию стен, выводы инженерии и траекторию дневного света.',
  },
  {
    index: '02',
    title: '3D-макет и смета',
    duration: '7–10 дней',
    body: 'Готовим рабочие чертежи узлов, раскладку слэбов и точную спецификацию по фурнитуре, технике и освещению. Фиксируем стоимость в договоре.',
  },
  {
    index: '03',
    title: 'Столярный цех',
    duration: '5–7 недель',
    body: 'Собираем корпуса, подбираем рубашки шпона по порядку, фрезеруем рельеф и режем камень под 45 градусов. Проводим контрольную сборку перед покраской.',
  },
  {
    index: '04',
    title: 'Монтаж и сдача',
    duration: '3–4 дня',
    body: 'Устанавливаем кухню силами штатных мастеров, выводим зазоры до миллиметра, подключаем свет и передаём регламент ухода за камнем и деревом.',
  },
];

export function assetUrl(relPath: string): string {
  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedPath = relPath.replace(/^\/+/, '');
  return `${normalizedBase}${normalizedPath}`;
}
