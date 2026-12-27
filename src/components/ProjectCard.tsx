import { ArrowUpLeft, ExternalLink } from 'lucide-react';
import type { PortfolioProject } from '../data/projects';
import { extractDisplayHost } from '../utils/portfolio';
import { ProjectArtwork } from './ProjectArtwork';

interface ProjectCardProps {
  project: PortfolioProject;
  isHeroBento?: boolean;
  isFullBento?: boolean;
  onSelect: (project: PortfolioProject) => void;
}

export function ProjectCard({
  project,
  isHeroBento = false,
  isFullBento = false,
  onSelect,
}: ProjectCardProps) {
  const host = extractDisplayHost(project.url);

  if (isFullBento) {
    return (
      <article className="group grid grid-cols-1 overflow-hidden rounded-2xl border border-[#E4E4DF] bg-white transition-colors duration-200 hover:border-[#B87D14]/60 dark:border-[#27272A] dark:bg-[#111114] dark:hover:border-[#D9A441]/50 md:col-span-2 lg:col-span-3 lg:grid-cols-12">
        <button
          type="button"
          onClick={() => onSelect(project)}
          aria-label={`عرض تفاصيل ${project.title}`}
          className="relative block aspect-[16/10] w-full overflow-hidden text-right lg:col-span-7 lg:aspect-auto lg:min-h-[300px] cursor-pointer"
        >
          <ProjectArtwork project={project} className="h-full w-full" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/20 via-transparent to-transparent opacity-60 transition-opacity duration-200 group-hover:opacity-25 dark:from-[#111114]/60" />
        </button>

        <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-5">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#52525B] dark:text-[#A1A1AA]">
              <span className="font-mono tabular-nums text-[#B87D14] dark:text-[#D9A441]">
                {project.index}
              </span>
              <span aria-hidden="true">·</span>
              <span>{project.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{project.typeLabel}</span>
            </div>

            <h3 className="mt-3 font-display text-2xl font-bold text-[#18181B] transition-colors group-hover:text-[#B87D14] dark:text-[#F4F4F5] dark:group-hover:text-[#D9A441] sm:text-3xl">
              <button
                type="button"
                onClick={() => onSelect(project)}
                className="text-right cursor-pointer"
              >
                {project.title}
              </button>
            </h3>

            <p className="mt-3 text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA] sm:text-base">
              {project.summary}
            </p>

            <ul className="mt-5 space-y-2 border-t border-[#E4E4DF] pt-4 dark:border-[#27272A]/80">
              {project.highlights.slice(0, 2).map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-xs text-[#3F3F46] dark:text-[#D4D4D8] sm:text-sm"
                >
                  <span className="text-[#B87D14] dark:text-[#D9A441]" aria-hidden="true">
                    ·
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-[#E4E4DF] pt-4 dark:border-[#27272A]/80">
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#18181B] transition-colors hover:text-[#B87D14] dark:text-[#F4F4F5] dark:hover:text-[#D9A441] whitespace-nowrap"
            >
              <span>زيارة الموقع</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <div className="flex items-center gap-3 min-w-0">
              <span
                dir="ltr"
                className="hidden sm:inline truncate font-mono text-xs text-[#71717A]"
              >
                {host}
              </span>
              <button
                type="button"
                onClick={() => onSelect(project)}
                aria-label={`فتح صفحة تفاصيل ${project.title}`}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E4E4DF] text-[#52525B] transition-colors hover:border-[#B87D14] hover:text-[#B87D14] dark:border-[#27272A] dark:text-[#A1A1AA] dark:hover:border-[#D9A441] dark:hover:text-[#D9A441] cursor-pointer"
              >
                <ArrowUpLeft className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  const gridClass = isHeroBento
    ? 'md:col-span-2 lg:col-span-2 lg:row-span-2'
    : 'col-span-1';

  const mediaHeightClass = isHeroBento
    ? 'aspect-[16/10] lg:aspect-auto lg:flex-1 lg:min-h-[460px]'
    : 'aspect-[4/3]';

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border border-[#E4E4DF] bg-white transition-colors duration-200 hover:border-[#B87D14]/60 dark:border-[#27272A] dark:bg-[#111114] dark:hover:border-[#D9A441]/50 ${gridClass}`}
    >
      <button
        type="button"
        onClick={() => onSelect(project)}
        aria-label={`عرض تفاصيل ${project.title}`}
        className={`relative block w-full overflow-hidden text-right cursor-pointer ${mediaHeightClass}`}
      >
        <ProjectArtwork project={project} className="h-full w-full" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-50 transition-opacity duration-200 group-hover:opacity-20 dark:from-[#111114] dark:opacity-55" />
      </button>

      <div
        className={`flex flex-col justify-between gap-4 p-5 sm:p-6 ${
          isHeroBento ? 'shrink-0' : 'flex-1'
        }`}
      >
        <div>
          <div className="flex items-center gap-2 text-xs text-[#52525B] dark:text-[#A1A1AA]">
            <span className="font-mono tabular-nums text-[#B87D14] dark:text-[#D9A441]">
              {project.index}
            </span>
            <span aria-hidden="true">·</span>
            <span>{project.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{project.typeLabel}</span>
          </div>

          <h3 className="mt-2 font-display text-xl font-bold text-[#18181B] transition-colors group-hover:text-[#B87D14] dark:text-[#F4F4F5] dark:group-hover:text-[#D9A441] sm:text-2xl">
            <button
              type="button"
              onClick={() => onSelect(project)}
              className="text-right cursor-pointer"
            >
              {project.title}
            </button>
          </h3>

          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
            {project.summary}
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-[#E4E4DF] pt-4 dark:border-[#27272A]/80">
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#18181B] transition-colors hover:text-[#B87D14] dark:text-[#F4F4F5] dark:hover:text-[#D9A441] whitespace-nowrap"
          >
            <span>زيارة الموقع</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <div className="flex items-center gap-3 min-w-0">
            <span
              dir="ltr"
              className="hidden sm:inline truncate font-mono text-xs text-[#71717A]"
            >
              {host}
            </span>
            <button
              type="button"
              onClick={() => onSelect(project)}
              aria-label={`فتح صفحة تفاصيل ${project.title}`}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E4E4DF] text-[#52525B] transition-colors hover:border-[#B87D14] hover:text-[#B87D14] dark:border-[#27272A] dark:text-[#A1A1AA] dark:hover:border-[#D9A441] dark:hover:text-[#D9A441] cursor-pointer"
            >
              <ArrowUpLeft className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
