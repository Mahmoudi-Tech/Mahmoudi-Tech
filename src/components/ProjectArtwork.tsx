import { useState } from 'react';
import { Globe } from 'lucide-react';
import type { PortfolioProject } from '../data/projects';

interface ProjectArtworkProps {
  project: PortfolioProject;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}

export function IndomiePosterVisual({ className = '' }: { className?: string }) {
  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-[#140D0B] ${className}`}
      aria-label="تصميم فني لتطبيق محل إندومي"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 30% 25%, rgba(217, 74, 42, 0.34), transparent 55%), radial-gradient(circle at 80% 80%, rgba(217, 164, 65, 0.22), transparent 50%), linear-gradient(135deg, #160E0B 0%, #0E0B0A 100%)',
        }}
      />

      <svg
        viewBox="0 0 640 480"
        className="relative z-10 h-full w-full max-w-[520px] p-6"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-hidden="true"
      >
        <circle cx="320" cy="240" r="158" stroke="#D9A441" strokeOpacity="0.18" strokeWidth="1" />
        <circle cx="320" cy="240" r="122" stroke="#D94A2A" strokeOpacity="0.28" strokeWidth="1.5" strokeDasharray="6 8" />

        {/* Steam curves */}
        <path
          d="M256 176C244 152 268 134 256 110"
          stroke="#E5B65B"
          strokeWidth="4"
          strokeLinecap="round"
          strokeOpacity="0.72"
        />
        <path
          d="M320 162C306 132 336 112 320 82"
          stroke="#F4F4F5"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeOpacity="0.82"
        />
        <path
          d="M384 176C372 152 396 134 384 110"
          stroke="#D94A2A"
          strokeWidth="4"
          strokeLinecap="round"
          strokeOpacity="0.8"
        />

        {/* Chopsticks */}
        <path
          d="M356 226L488 124"
          stroke="#E5B65B"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M382 238L506 150"
          stroke="#C78A2E"
          strokeWidth="7"
          strokeLinecap="round"
        />

        {/* Stylized Noodles Wave */}
        <path
          d="M214 238C236 210 264 252 288 228C312 204 334 248 360 226C386 204 406 238 426 238"
          stroke="#F2C14E"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M228 256C254 236 284 268 316 246C348 224 380 262 414 250"
          stroke="#D98A2B"
          strokeWidth="9"
          strokeLinecap="round"
        />

        {/* Poached egg & garnish accents */}
        <ellipse cx="268" cy="222" rx="22" ry="11" fill="#F4F4F5" fillOpacity="0.92" />
        <ellipse cx="268" cy="221" rx="9" ry="5.5" fill="#E59824" />
        <circle cx="348" cy="212" r="5" fill="#4ADE80" fillOpacity="0.85" />
        <circle cx="364" cy="220" r="4" fill="#4ADE80" fillOpacity="0.7" />
        <circle cx="304" cy="206" r="3.5" fill="#F87171" fillOpacity="0.9" />

        {/* Matte Obsidian Stoneware Bowl */}
        <path
          d="M174 244H466C466 320 412 372 320 372C228 372 174 320 174 244Z"
          fill="#1B1918"
          stroke="#D9A441"
          strokeOpacity="0.55"
          strokeWidth="2.5"
        />
        <path
          d="M196 274H444"
          stroke="#D94A2A"
          strokeWidth="4"
          strokeOpacity="0.75"
          strokeLinecap="round"
        />
        <path
          d="M226 306C256 320 384 320 414 306"
          stroke="#F4F4F5"
          strokeWidth="1.5"
          strokeOpacity="0.18"
          strokeLinecap="round"
        />
        {/* Bowl base */}
        <rect
          x="266"
          y="368"
          width="108"
          height="16"
          rx="4"
          fill="#111010"
          stroke="#D9A441"
          strokeOpacity="0.4"
          strokeWidth="1.5"
        />
      </svg>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#09090B]/90 via-[#09090B]/30 to-transparent" />
    </div>
  );
}

export function ProjectArtwork({
  project,
  className = '',
  imgClassName = '',
  priority = false,
}: ProjectArtworkProps) {
  const [imageError, setImageError] = useState(false);

  if (project.customVisual === 'indomie-poster') {
    return <IndomiePosterVisual className={className} />;
  }

  if (!project.image || imageError) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#17171B] to-[#0D0D10] p-6 text-center ${className}`}
      >
        <Globe className="h-8 w-8 text-[#D9A441]/80" aria-hidden="true" />
        <span className="font-display text-lg font-semibold text-[#F4F4F5]">
          {project.title}
        </span>
        <span className="text-xs text-[#A1A1AA]">{project.categoryLabel}</span>
      </div>
    );
  }

  return (
    <div className={`relative h-full w-full overflow-hidden bg-[#141418] ${className}`}>
      <img
        src={project.image}
        alt={`واجهة بصرية لمشروع ${project.title}`}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        onError={() => setImageError(true)}
        className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${imgClassName}`}
      />
    </div>
  );
}
