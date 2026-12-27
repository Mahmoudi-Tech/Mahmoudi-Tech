import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  X,
} from 'lucide-react';
import type { PortfolioProject } from '../data/projects';
import { extractDisplayHost } from '../utils/portfolio';
import { ProjectArtwork } from './ProjectArtwork';

interface ProjectModalProps {
  project: PortfolioProject | null;
  totalCount: number;
  onClose: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
}

export function ProjectModal({
  project,
  totalCount,
  onClose,
  onNavigate,
}: ProjectModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) {
      return;
    }

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowLeft') {
        onNavigate('next');
      } else if (event.key === 'ArrowRight') {
        onNavigate('prev');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose, onNavigate]);

  if (!project) {
    return null;
  }

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(project.url);
      setCopied(true);
    } catch {
      const temp = document.createElement('textarea');
      temp.value = project.url;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
      setCopied(true);
    }
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm dark:bg-[#09090B]/88 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="animate-rise relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#E4E4DF] bg-white dark:border-[#27272A] dark:bg-[#111114]">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 border-b border-[#E4E4DF] px-5 py-4 dark:border-[#27272A] sm:px-6">
          <div className="flex items-center gap-2 text-xs text-[#52525B] dark:text-[#A1A1AA]">
            <span className="font-mono tabular-nums text-[#B87D14] dark:text-[#D9A441]">
              {project.index} / 0{totalCount}
            </span>
            <span aria-hidden="true">·</span>
            <span>{project.categoryLabel}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة تفاصيل المشروع"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E4E4DF] text-[#18181B] transition-colors hover:border-[#B87D14] hover:text-[#B87D14] dark:border-[#27272A] dark:text-[#F4F4F5] dark:hover:border-[#D9A441] dark:hover:text-[#D9A441] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto">
          <div className="aspect-[16/9] max-h-[380px] w-full overflow-hidden border-b border-[#E4E4DF] bg-[#141418] dark:border-[#27272A] dark:bg-[#09090B]">
            <ProjectArtwork project={project} priority className="h-full w-full" />
          </div>

          <div className="p-5 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#B87D14] dark:text-[#D9A441]">
                  {project.typeLabel} · {project.subtitle}
                </p>
                <h2
                  id="project-modal-title"
                  className="mt-2 font-display text-2xl font-bold text-[#18181B] dark:text-[#F4F4F5] sm:text-3xl"
                >
                  {project.title}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#E4E4DF] bg-[#F7F7F5] px-4 py-2.5 text-xs font-medium text-[#18181B] transition-colors hover:border-[#B87D14] dark:border-[#27272A] dark:bg-[#17171B] dark:text-[#F4F4F5] dark:hover:border-[#D9A441] cursor-pointer whitespace-nowrap"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#B87D14] dark:text-[#D9A441]" />
                      <span>تم نسخ الرابط</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>نسخ الرابط</span>
                    </>
                  )}
                </button>

                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#B87D14] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#9E6A10] dark:bg-[#D9A441] dark:text-[#09090B] dark:hover:bg-[#E5B65B] whitespace-nowrap"
                >
                  <span>فتح الموقع المباشر</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <p className="mt-5 max-w-[68ch] text-base leading-relaxed text-[#3F3F46] dark:text-[#D4D4D8]">
              {project.summary}
            </p>

            <div className="mt-6 border-t border-[#E4E4DF] pt-6 dark:border-[#27272A]">
              <h3 className="font-display text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                أبرز ما يميز المشروع
              </h3>
              <ul className="mt-3 space-y-2.5">
                {project.highlights.map((item, idx) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]"
                  >
                    <span className="mt-0.5 font-mono text-xs tabular-nums text-[#B87D14] dark:text-[#D9A441]">
                      0{idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E4DF] pt-5 text-xs text-[#71717A] dark:border-[#27272A]">
              <span>رابط الاستضافة المباشر:</span>
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                className="font-mono text-[#52525B] transition-colors hover:text-[#B87D14] dark:text-[#A1A1AA] dark:hover:text-[#D9A441]"
              >
                {extractDisplayHost(project.url)}
              </a>
            </div>
          </div>
        </div>

        {/* Bottom navigation bar */}
        <div className="flex items-center justify-between gap-4 border-t border-[#E4E4DF] bg-[#F7F7F5] px-5 py-3.5 dark:border-[#27272A] dark:bg-[#0D0D10] sm:px-6">
          <button
            type="button"
            onClick={() => onNavigate('prev')}
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#18181B] transition-colors hover:bg-[#EFEFEB] hover:text-[#B87D14] dark:text-[#F4F4F5] dark:hover:bg-[#17171B] dark:hover:text-[#D9A441] cursor-pointer"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            <span>المشروع السابق</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('next')}
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#18181B] transition-colors hover:bg-[#EFEFEB] hover:text-[#B87D14] dark:text-[#F4F4F5] dark:hover:bg-[#17171B] dark:hover:text-[#D9A441] cursor-pointer"
          >
            <span>المشروع التالي</span>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
