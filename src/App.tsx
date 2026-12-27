import { useEffect, useMemo, useState } from 'react';
import { ArrowUp, Mail, MessageCircle, Search, X } from 'lucide-react';
import {
  CAPABILITIES_LIST,
  CATEGORY_OPTIONS,
  MARQUEE_ITEMS,
  PORTFOLIO_PROJECTS,
  SITE_BRAND,
  type PortfolioProject,
  type ProjectCategory,
} from './data/projects';
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  filterProjects,
  getAdjacentProject,
} from './utils/portfolio';
import {
  applyThemeToDocument,
  getNextTheme,
  resolveInitialTheme,
  THEME_STORAGE_KEY,
  type ThemeMode,
} from './utils/theme';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ProjectCard } from './components/ProjectCard';
import { ProjectModal } from './components/ProjectModal';
import { UpcomingSection } from './components/UpcomingSection';
import { ContactModal } from './components/ContactModal';

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return resolveInitialTheme(window.localStorage.getItem(THEME_STORAGE_KEY));
    } catch {
      return 'dark';
    }
  });
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(null);
  const [inquiryOpen, setInquiryOpen] = useState(false);

  useEffect(() => {
    applyThemeToDocument(theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => getNextTheme(prev));
  };

  const filteredProjects = useMemo(
    () => filterProjects(PORTFOLIO_PROJECTS, selectedCategory, searchQuery),
    [selectedCategory, searchQuery]
  );

  const isDefaultBentoView =
    selectedCategory === 'all' && searchQuery.trim() === '';

  const handleModalNavigate = (direction: 'prev' | 'next') => {
    if (!activeProject) {
      return;
    }
    const pool = filteredProjects.length > 0 ? filteredProjects : PORTFOLIO_PROJECTS;
    const next = getAdjacentProject(pool, activeProject.id, direction);
    if (next) {
      setActiveProject(next);
    }
  };

  const resetFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#18181B] transition-colors duration-200 dark:bg-[#09090B] dark:text-[#F4F4F5]">
      <Navbar
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenInquiry={() => setInquiryOpen(true)}
      />

      <main>
        <HeroSection
          projects={PORTFOLIO_PROJECTS}
          onSelectProject={setActiveProject}
        />

        {/* Animated Marquee Editorial Divider */}
        <div
          className="marquee-wrapper overflow-hidden border-y border-[#E4E4DF] bg-[#F0F0EC] py-4 dark:border-[#27272A]/80 dark:bg-[#0D0D10]"
          aria-hidden="true"
        >
          <div className="marquee-track flex items-center gap-10">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
              <div
                key={`${item}-${idx}`}
                className="flex items-center gap-10 whitespace-nowrap"
              >
                <span className="font-display text-sm font-medium tracking-wide text-[#52525B] dark:text-[#A1A1AA]">
                  {item}
                </span>
                <span className="text-[#B87D14]/70 dark:text-[#D9A441]/60">·</span>
              </div>
            ))}
          </div>
        </div>

        {/* Portfolio Projects Section */}
        <section
          id="projects"
          className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-medium text-[#B87D14] dark:text-[#D9A441]">
                معرض الأعمال المختارة
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.6rem)] font-bold text-[#18181B] dark:text-[#F4F4F5]">
                جميع التطبيقات والمواقع المنشورة
              </h2>
            </div>

            <div className="relative w-full lg:w-72">
              <Search
                className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]"
                aria-hidden="true"
              />
              <label htmlFor="project-search" className="sr-only">
                ابحث في المشاريع
              </label>
              <input
                id="project-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث باسم المشروع أو المجال..."
                className="w-full rounded-lg border border-[#D4D4CE] bg-white py-2.5 pr-10 pl-9 text-sm text-[#18181B] placeholder:text-[#71717A] transition-colors focus:border-[#B87D14] focus:outline-none dark:border-[#27272A] dark:bg-[#111114] dark:text-[#F4F4F5] dark:focus:border-[#D9A441]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="مسح البحث"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#71717A] transition-colors hover:text-[#18181B] dark:hover:text-[#F4F4F5] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Interactive Filter Controls */}
          <div className="mt-8 flex flex-col gap-4 border-b border-[#E4E4DF] pb-6 dark:border-[#27272A] sm:flex-row sm:items-center sm:justify-between">
            <div
              role="tablist"
              aria-label="تصفية المشاريع حسب المجال"
              className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:pb-0"
            >
              {CATEGORY_OPTIONS.map((option) => {
                const active = selectedCategory === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(option.id)}
                    className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#B87D14] text-white dark:bg-[#D9A441] dark:text-[#09090B]'
                        : 'bg-[#ECECE7] text-[#3F3F46] hover:bg-[#E2E2DC] hover:text-[#18181B] dark:bg-[#111114] dark:text-[#A1A1AA] dark:hover:bg-[#17171B] dark:hover:text-[#F4F4F5]'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <p
              aria-live="polite"
              className="text-xs text-[#52525B] tabular-nums dark:text-[#A1A1AA] whitespace-nowrap shrink-0"
            >
              عرض {filteredProjects.length} من {PORTFOLIO_PROJECTS.length} أعمال
            </p>
          </div>

          {/* Dynamic Bento Grid or Empty State */}
          {filteredProjects.length === 0 ? (
            <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-[#E4E4DF] bg-white px-6 py-16 text-center dark:border-[#27272A] dark:bg-[#111114]">
              <p className="font-display text-lg font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                لم يتم العثور على مشاريع مطابقة لبحثك
              </p>
              <p className="mt-2 max-w-md text-sm text-[#52525B] dark:text-[#A1A1AA]">
                جرّب تغيير كلمة البحث أو اختيار تصنيف آخر لاستعراض كامل الأعمال
                المتاحة.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 rounded-lg bg-[#B87D14] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#9E6A10] dark:bg-[#D9A441] dark:text-[#09090B] dark:hover:bg-[#E5B65B] cursor-pointer"
              >
                إعادة ضبط الفلاتر
              </button>
            </div>
          ) : (
            <div
              data-testid="projects-grid"
              className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {filteredProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  isHeroBento={isDefaultBentoView && project.bentoSpan === 'hero'}
                  isFullBento={isDefaultBentoView && project.bentoSpan === 'full'}
                  onSelect={setActiveProject}
                />
              ))}
            </div>
          )}
        </section>

        {/* Capabilities / Specialties Section */}
        <section
          id="capabilities"
          className="border-t border-[#E4E4DF] bg-[#F0F0EC] dark:border-[#27272A] dark:bg-[#0D0D10]"
        >
          <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#B87D14] dark:text-[#D9A441]">
                خبرات وتخصصات عملية
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-bold text-[#18181B] dark:text-[#F4F4F5]">
                حلول رقمية متنوعة مصممة لأهداف حقيقية
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-x-10 gap-y-10 border-t border-[#DCDCD5] pt-10 dark:border-[#27272A] md:grid-cols-2">
              {CAPABILITIES_LIST.map((item) => (
                <div key={item.index} className="flex items-start gap-5">
                  <span className="font-mono text-sm font-medium tabular-nums text-[#B87D14] dark:text-[#D9A441]">
                    {item.index}.
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#18181B] dark:text-[#F4F4F5]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <UpcomingSection />
      </main>

      {/* Clean Editorial Footer with Direct Contact Channels */}
      <footer
        id="footer"
        className="border-t border-[#E4E4DF] bg-white dark:border-[#27272A] dark:bg-[#09090B]"
      >
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3.5">
              <img
                src={SITE_BRAND.logoUrl}
                alt={`شعار ${SITE_BRAND.name}`}
                className="h-10 w-10 rounded-full object-contain shrink-0"
              />
              <div>
                <p
                  dir="ltr"
                  className="text-right font-display text-lg font-bold text-[#18181B] dark:text-[#F4F4F5]"
                >
                  {SITE_BRAND.name}
                </p>
                <p className="mt-1 text-sm text-[#52525B] dark:text-[#A1A1AA]">
                  جميع الحقوق محفوظة © {new Date().getFullYear()} · انتظرونا قريبًا مع المزيد
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-sm text-[#52525B] dark:text-[#A1A1AA]">
              <a
                href={buildMailtoUrl(SITE_BRAND.email)}
                className="inline-flex items-center gap-2 transition-colors hover:text-[#B87D14] dark:hover:text-[#D9A441]"
              >
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span dir="ltr" className="font-mono text-xs sm:text-sm">
                  {SITE_BRAND.email}
                </span>
              </a>

              <a
                href={buildWhatsAppUrl(
                  SITE_BRAND.whatsappDisplay,
                  `مرحبًا ${SITE_BRAND.name}، أود التواصل بخصوص مشروع جديد.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 transition-colors hover:text-[#B87D14] dark:hover:text-[#D9A441]"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span dir="ltr" className="font-mono text-xs tabular-nums sm:text-sm">
                  {SITE_BRAND.whatsappDisplay}
                </span>
              </a>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#E4E4DF] pt-6 text-sm text-[#52525B] dark:border-[#27272A] dark:text-[#A1A1AA]">
            <div className="flex flex-wrap items-center gap-6">
              <a href="#projects" className="transition-colors hover:text-[#18181B] dark:hover:text-[#F4F4F5]">
                المشاريع
              </a>
              <a href="#capabilities" className="transition-colors hover:text-[#18181B] dark:hover:text-[#F4F4F5]">
                المجالات
              </a>
              <a href="#upcoming" className="transition-colors hover:text-[#18181B] dark:hover:text-[#F4F4F5]">
                قريبًا
              </a>
              <button
                type="button"
                onClick={() => setInquiryOpen(true)}
                className="transition-colors hover:text-[#B87D14] dark:hover:text-[#D9A441] cursor-pointer"
              >
                اطلب مشروعك
              </button>
            </div>

            <a
              href="#top"
              aria-label="العودة إلى الأعلى"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E4E4DF] text-[#18181B] transition-colors hover:border-[#B87D14] hover:text-[#B87D14] dark:border-[#27272A] dark:text-[#F4F4F5] dark:hover:border-[#D9A441] dark:hover:text-[#D9A441]"
            >
              <ArrowUp className="h-4 w-4" />
            </a>
          </div>
        </div>
      </footer>

      <ProjectModal
        project={activeProject}
        totalCount={
          filteredProjects.length > 0
            ? filteredProjects.length
            : PORTFOLIO_PROJECTS.length
        }
        onClose={() => setActiveProject(null)}
        onNavigate={handleModalNavigate}
      />

      <ContactModal open={inquiryOpen} onClose={() => setInquiryOpen(false)} />
    </div>
  );
}
