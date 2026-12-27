import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import type { PortfolioProject } from '../data/projects';
import { countUniqueCategories, extractDisplayHost } from '../utils/portfolio';
import { ProjectArtwork } from './ProjectArtwork';

interface HeroSectionProps {
  projects: PortfolioProject[];
  onSelectProject: (project: PortfolioProject) => void;
}

export function HeroSection({ projects, onSelectProject }: HeroSectionProps) {
  const featured = projects.filter((p) => p.featured);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const activeProject = featured[activeIndex] ?? projects[0];
  const uniqueCategories = countUniqueCategories(projects);

  useEffect(() => {
    if (paused || featured.length <= 1) {
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % featured.length);
    }, 5200);

    return () => window.clearInterval(timer);
  }, [paused, featured.length]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + featured.length) % featured.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % featured.length);
  };

  return (
    <section
      id="top"
      className="relative mx-auto max-w-[1280px] px-4 pt-10 pb-12 sm:px-6 lg:px-8 lg:pt-16 lg:pb-16"
    >
      <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Right Column (RTL Start): Editorial Hierarchy */}
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="mb-4 text-sm font-medium text-[#B87D14] dark:text-[#D9A441]">
            مجموعة منتقاة · {projects.length} تطبيقات ومواقع حية
          </p>

          <h1 className="font-display text-[clamp(2.1rem,3.8vw,3.3rem)] font-bold leading-[1.2] tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
            أفكار تتحول إلى تجارب رقمية متكاملة
          </h1>

          <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-[#52525B] dark:text-[#A1A1AA] sm:text-lg">
            معرض أعمال Mahmoudi Tech في التجارة الإلكترونية، التطبيقات الإسلامية،
            الأندية الرياضية، الألعاب التفاعلية، والمنصات الغذائية والخدمية —
            مصممة جميعًا بعناية وسرعة لتجربة استخدام لا تُنسى.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-5">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-lg bg-[#B87D14] px-6 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#9E6A10] dark:bg-[#D9A441] dark:text-[#09090B] dark:hover:bg-[#E5B65B] whitespace-nowrap shrink-0"
            >
              <span>استكشف الأعمال</span>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href="#upcoming"
              className="inline-flex items-center gap-1.5 border-b border-[#D4D4CE] pb-1 text-sm font-medium text-[#18181B] transition-colors duration-200 hover:border-[#B87D14] hover:text-[#B87D14] dark:border-[#27272A] dark:text-[#F4F4F5] dark:hover:border-[#D9A441] dark:hover:text-[#D9A441] whitespace-nowrap shrink-0"
            >
              ترقبوا الجديد قريبًا
            </a>
          </div>
        </div>

        {/* Left Column (RTL End): Interactive Featured Showcase */}
        <div
          className="lg:col-span-6"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="group relative flex h-full min-h-[340px] flex-col overflow-hidden rounded-2xl border border-[#E4E4DF] bg-[#111114] dark:border-[#27272A] lg:min-h-[430px]">
            <div className="relative flex-1 overflow-hidden">
              <ProjectArtwork
                project={activeProject}
                priority
                className="h-full w-full"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B]/95 via-[#09090B]/55 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 p-5 sm:p-6">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-xs text-[#F4F4F5]/90">
                    <span className="font-mono tabular-nums text-[#D9A441]">
                      {activeProject.index}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activeProject.categoryLabel}</span>
                    <span aria-hidden="true" className="hidden sm:inline">
                      ·
                    </span>
                    <span className="hidden sm:inline font-mono text-[#D4D4D8]">
                      {extractDisplayHost(activeProject.url)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="المشروع المميز السابق"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#F4F4F5]/20 bg-[#09090B]/70 text-[#F4F4F5] backdrop-blur-sm transition-colors hover:border-[#D9A441] hover:text-[#D9A441] cursor-pointer"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="المشروع المميز التالي"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#F4F4F5]/20 bg-[#09090B]/70 text-[#F4F4F5] backdrop-blur-sm transition-colors hover:border-[#D9A441] hover:text-[#D9A441] cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-[#F4F4F5] sm:text-[1.75rem]">
                      {activeProject.title}
                    </h2>
                    <p className="mt-1 text-sm text-[#D4D4D8]">
                      {activeProject.typeLabel}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onSelectProject(activeProject)}
                      className="rounded-lg border border-[#F4F4F5]/25 bg-[#09090B]/75 px-3.5 py-2 text-xs font-medium text-[#F4F4F5] backdrop-blur-sm transition-colors hover:border-[#D9A441] hover:text-[#D9A441] whitespace-nowrap cursor-pointer"
                    >
                      التفاصيل
                    </button>
                    <a
                      href={activeProject.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#F4F4F5] px-3.5 py-2 text-xs font-semibold text-[#09090B] transition-colors hover:bg-[#D9A441] whitespace-nowrap"
                    >
                      <span>معاينة حية</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width metrics strip below hero split */}
      <div className="mt-10 grid grid-cols-2 gap-6 border-y border-[#E4E4DF] py-6 dark:border-[#27272A] sm:mt-14 md:grid-cols-4">
        <div>
          <p className="font-display text-2xl font-bold text-[#18181B] tabular-nums dark:text-[#F4F4F5] sm:text-3xl">
            0{projects.length}
          </p>
          <p className="mt-1 text-sm text-[#52525B] dark:text-[#A1A1AA]">
            مشاريع وتطبيقات منشورة
          </p>
        </div>
        <div>
          <p className="font-display text-2xl font-bold text-[#18181B] tabular-nums dark:text-[#F4F4F5] sm:text-3xl">
            0{uniqueCategories}
          </p>
          <p className="mt-1 text-sm text-[#52525B] dark:text-[#A1A1AA]">
            قطاعات ومجالات متنوعة
          </p>
        </div>
        <div>
          <p className="font-display text-2xl font-bold text-[#18181B] tabular-nums dark:text-[#F4F4F5] sm:text-3xl">
            100%
          </p>
          <p className="mt-1 text-sm text-[#52525B] dark:text-[#A1A1AA]">
            واجهات متجاوبة لكل الشاشات
          </p>
        </div>
        <div>
          <p className="font-display text-2xl font-bold text-[#B87D14] dark:text-[#D9A441] sm:text-3xl">
            قريبًا
          </p>
          <p className="mt-1 text-sm text-[#52525B] dark:text-[#A1A1AA]">
            إصدارات ومشاريع جديدة
          </p>
        </div>
      </div>
    </section>
  );
}
