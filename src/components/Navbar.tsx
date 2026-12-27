import { useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { SITE_BRAND } from '../data/projects';
import type { ThemeMode } from '../utils/theme';

interface NavbarProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenInquiry: () => void;
}

const NAV_LINKS = [
  { href: '#projects', label: 'المشاريع' },
  { href: '#capabilities', label: 'المجالات' },
  { href: '#upcoming', label: 'قريبًا' },
  { href: '#footer', label: 'تواصل' },
];

export function Navbar({ theme, onToggleTheme, onOpenInquiry }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isDark = theme === 'dark';

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4E4DF] bg-[#F7F7F5]/92 backdrop-blur-md transition-colors duration-200 dark:border-[#27272A]/80 dark:bg-[#09090B]/90">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="inline-flex items-center gap-2.5 font-display text-base font-bold tracking-tight text-[#18181B] transition-colors hover:text-[#B87D14] dark:text-[#F4F4F5] dark:hover:text-[#D9A441] sm:text-lg whitespace-nowrap shrink-0"
        >
          <img
            src={SITE_BRAND.logoUrl}
            alt={`شعار ${SITE_BRAND.name}`}
            className="h-8 w-8 rounded-full object-contain shrink-0"
          />
          <span dir="ltr">{SITE_BRAND.name}</span>
        </a>

        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#52525B] dark:text-[#A1A1AA]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 transition-colors hover:text-[#18181B] after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-right after:scale-x-0 after:bg-[#B87D14] after:transition-transform after:duration-200 hover:after:scale-x-100 dark:hover:text-[#F4F4F5] dark:after:bg-[#D9A441] whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
            title={isDark ? 'الوضع الفاتح' : 'الوضع الداكن'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E4E4DF] bg-white text-[#18181B] transition-colors hover:border-[#B87D14] hover:text-[#B87D14] dark:border-[#27272A] dark:bg-[#111114] dark:text-[#F4F4F5] dark:hover:border-[#D9A441] dark:hover:text-[#D9A441] cursor-pointer shrink-0"
          >
            {isDark ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenInquiry}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#B87D14] px-4 py-2 text-xs font-semibold text-white transition-colors duration-200 hover:bg-[#9E6A10] dark:bg-[#D9A441] dark:text-[#09090B] dark:hover:bg-[#E5B65B] whitespace-nowrap shrink-0 cursor-pointer"
          >
            اطلب مشروعك
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-lg border border-[#E4E4DF] bg-white text-[#18181B] transition-colors hover:border-[#B87D14] hover:text-[#B87D14] dark:border-[#27272A] dark:bg-[#111114] dark:text-[#F4F4F5] dark:hover:border-[#D9A441]/60 dark:hover:text-[#D9A441] cursor-pointer shrink-0"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E4E4DF] bg-[#F7F7F5] px-4 py-4 dark:border-[#27272A] dark:bg-[#09090B]">
          <nav aria-label="قائمة الجوال" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#18181B] transition-colors hover:bg-[#EFEFEB] dark:text-[#F4F4F5] dark:hover:bg-[#17171B]"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenInquiry();
              }}
              className="mt-2 w-full rounded-lg bg-[#B87D14] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#9E6A10] dark:bg-[#D9A441] dark:text-[#09090B] dark:hover:bg-[#E5B65B] cursor-pointer"
            >
              اطلب مشروعك
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
