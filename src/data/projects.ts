export type ProjectCategory =
  | 'all'
  | 'ecommerce'
  | 'islamic'
  | 'fitness'
  | 'games'
  | 'food'
  | 'services';

export interface PortfolioProject {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: string;
  typeLabel: string;
  url: string;
  image?: string;
  customVisual?: 'indomie-poster';
  featured?: boolean;
  bentoSpan?: 'hero' | 'full' | 'standard';
  summary: string;
  highlights: string[];
  accentNote: string;
}

export interface CategoryOption {
  id: ProjectCategory;
  label: string;
}

export const CATEGORY_OPTIONS: CategoryOption[] = [
  { id: 'all', label: 'الكل' },
  { id: 'ecommerce', label: 'تجارة إلكترونية' },
  { id: 'islamic', label: 'تطبيقات إسلامية' },
  { id: 'fitness', label: 'لياقة ورياضة' },
  { id: 'games', label: 'ألعاب' },
  { id: 'food', label: 'مطاعم وأغذية' },
  { id: 'services', label: 'عروض وخدمات' },
];

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'witcher-store',
    index: '01',
    title: 'تطبيق ويتشر ستور',
    subtitle: 'Witcher Store',
    category: 'ecommerce',
    categoryLabel: 'تجارة إلكترونية',
    typeLabel: 'متجر إلكتروني متكامل',
    url: 'https://witcherstore.wasmer.app/',
    image: '/src/assets/images/project_witcher_store_1798387910139.jpg',
    featured: true,
    bentoSpan: 'hero',
    summary:
      'متجر رقمي عصري مصمم لعرض المنتجات التقنية والإكسسوارات بأسلوب بصري داكن وأنيق مع تصفح سريع وتجربة شراء مبسطة عبر الهاتف والحاسوب.',
    highlights: [
      'واجهة عرض منتجات سريعة وواضحة تركز على الصورة والتفاصيل',
      'تصميم متجاوب بالكامل لجميع مقاسات الشاشات',
      'هيكل تصفح منظم يسهل الوصول إلى الأقسام والعروض',
    ],
    accentNote: 'متجر ويب حي',
  },
  {
    id: 'dar-alarqam',
    index: '02',
    title: 'دار الأرقام',
    subtitle: 'تطبيق إسلامي',
    category: 'islamic',
    categoryLabel: 'تطبيقات إسلامية',
    typeLabel: 'منصة معرفية وروحانية',
    url: 'https://dar-alarqam.wasmer.app/',
    image: '/src/assets/images/project_dar_alarqam_1798387911771.jpg',
    featured: true,
    bentoSpan: 'standard',
    summary:
      'تطبيق إسلامي متكامل يجمع بين الوقار البصري وسهولة الاستخدام اليومي، صُمم بروح هادئة وتخطيط مريح للعين يلائم القراءة والمتابعة المستمرة.',
    highlights: [
      'هوية بصرية مستوحاة من العمارة الإسلامية الهادئة',
      'تجربة قراءة مريحة مع تباين مدروس وخطوط عربية واضحة',
      'تنظيم منطقي للأقسام اليومية والمحتوى المعرفي',
    ],
    accentNote: 'تطبيق إسلامي حي',
  },
  {
    id: 'konooz-eltahina',
    index: '03',
    title: 'كنوز الطحينة',
    subtitle: 'Konooz El-Tahina',
    category: 'food',
    categoryLabel: 'مطاعم وأغذية',
    typeLabel: 'موقع علامة غذائية',
    url: 'https://konooz-eltahina.wasmer.app/',
    image: '/src/assets/images/project_konooz_tahina_1798387911540.jpg',
    featured: true,
    bentoSpan: 'standard',
    summary:
      'واجهة رقمية فاخرة لعلامة متخصصة في الطحينة والمنتجات الطبيعية، تبرز جودة المكونات وأصالة الصناعة من خلال تقديم بصري شهي ومباشر.',
    highlights: [
      'إبراز المنتجات الطبيعية بتفاصيل واضحة وجذابة',
      'رحلة مستخدم قصيرة للوصول إلى الأصناف والطلبات',
      'ألوان دافئة متناغمة مع طبيعة المنتج الغذائي',
    ],
    accentNote: 'علامة غذائية حية',
  },
  {
    id: 'therock-gym',
    index: '04',
    title: 'The Rock Gym',
    subtitle: 'نادي لياقة بدنية',
    category: 'fitness',
    categoryLabel: 'لياقة ورياضة',
    typeLabel: 'تطبيق نادي رياضي',
    url: 'https://therock-gym.wasmer.app/',
    image: '/src/assets/images/project_therock_gym_1798387911666.jpg',
    bentoSpan: 'standard',
    summary:
      'تطبيق وموقع لنادي The Rock Gym يعكس القوة والانضباط الرياضي، مصمم لاستعراض الباقات والأقسام التدريبية والتواصل المباشر مع الأعضاء.',
    highlights: [
      'أسلوب بصري جريء يعبر عن هوية صالة الحديد الحديثة',
      'استعراض واضح للعضويات والمرافق والتجهيزات',
      'أداء سريع وسهولة استخدام من الهاتف أثناء التنقل',
    ],
    accentNote: 'موقع رياضي حي',
  },
  {
    id: 'natata-game',
    index: '05',
    title: 'لعبة النطاطة',
    subtitle: 'Natata Arcade',
    category: 'games',
    categoryLabel: 'ألعاب',
    typeLabel: 'لعبة ويب تفاعلية',
    url: 'https://natata.wasmer.app/',
    image: '/src/assets/images/project_natata_game_1798387912614.jpg',
    bentoSpan: 'standard',
    summary:
      'لعبة قفز ممتعة وخفيفة تعمل مباشرة داخل المتصفح، تتميز بسرعة الاستجابة وتصميم مبهج يناسب الجلسات السريعة على مختلف الأجهزة.',
    highlights: [
      'تحكم سلس وسريع الاستجابة داخل المتصفح مباشرة',
      'أسلوب فني مبهج وواضح يميز تجربة اللعب',
      'تشغيل فوري دون الحاجة إلى تثبيت إضافي',
    ],
    accentNote: 'لعبة ويب حية',
  },
  {
    id: 'indomie-shop',
    index: '06',
    title: 'تطبيق محل إندومي',
    subtitle: 'Indomie Shop',
    category: 'food',
    categoryLabel: 'مطاعم وأغذية',
    typeLabel: 'تطبيق طلبات وجبات سريعة',
    url: 'https://witcherstore.wasmer.app/',
    customVisual: 'indomie-poster',
    bentoSpan: 'standard',
    summary:
      'تجربة طلب سريعة وممتعة لمحل إندومي ووجبات النودلز، تتيح استعراض النكهات والإضافات بوضوح مع واجهة خفيفة مخصصة للطلب اليومي السريع.',
    highlights: [
      'تصنيف مباشر للنكهات والإضافات لتسريع قرار الطلب',
      'تصميم حيوي خفيف الوزن وسهل التصفح بيد واحدة',
      'جاهزية كاملة للعمل بسلاسة على الهواتف الذكية',
    ],
    accentNote: 'تطبيق مطعم حي',
  },
  {
    id: 'wafora-app',
    index: '07',
    title: 'تطبيق WAFORA',
    subtitle: 'منصة التوفير الذكي',
    category: 'services',
    categoryLabel: 'عروض وخدمات',
    typeLabel: 'منصة عروض وتوفير',
    url: 'https://wafora.wasmer.app/',
    image: '/src/assets/images/project_wafora_app_1798387912558.jpg',
    featured: true,
    bentoSpan: 'full',
    summary:
      'تطبيق WAFORA يجمع بين البساطة والذكاء في عرض العروض وفرص التوفير اليومية، بهوية عصرية هادئة تضع الفائدة المباشرة للمستخدم في الواجهة.',
    highlights: [
      'بناء واضح للعروض والفئات لتوفير الوقت والجهد',
      'هوية بصرية راقية تمنح الثقة والاحترافية',
      'واجهة مرنة قابلة للتوسع مع خدمات وعروض جديدة',
    ],
    accentNote: 'منصة ويب حية',
  },
];

export const CAPABILITIES_LIST = [
  {
    index: '01',
    title: 'المتاجر والمنصات التجارية',
    description:
      'بناء متاجر إلكترونية سريعة ومنظمة تبرز هوية المنتجات وتحوّل الزائر إلى عميل عبر رحلة استخدام واضحة.',
  },
  {
    index: '02',
    title: 'التطبيقات الإسلامية والمعرفية',
    description:
      'تصميم تجارب هادئة ومحترفة تحترم قدسية المحتوى وتركز على وضوح الخط العربي وسهولة التصفح اليومي.',
  },
  {
    index: '03',
    title: 'الألعاب التفاعلية والويب الخفيف',
    description:
      'تطوير ألعاب وتجارب تفاعلية تعمل مباشرة في المتصفح بأداء سلس واستجابة فورية على الحاسوب والهاتف.',
  },
  {
    index: '04',
    title: 'مواقع المطاعم واللياقة والخدمات',
    description:
      'حلول رقمية متكاملة للمشاريع التجارية المحلية من صالات الرياضة والمطاعم إلى منصات العروض والتوفير.',
  },
];

export const MARQUEE_ITEMS = [
  'Mahmoudi Tech',
  'ويتشر ستور',
  'دار الأرقام',
  'كنوز الطحينة',
  'The Rock Gym',
  'لعبة النطاطة',
  'محل إندومي',
  'WAFORA',
  'قريبًا جدًا مع الجديد',
];

export const SITE_BRAND = {
  name: 'Mahmoudi Tech',
  logoUrl: '/assets/aistudio/logo_f9e57c34.png',
  email: 'virusahlawy@gmail.com',
  whatsappDisplay: '01010050851',
} as const;
