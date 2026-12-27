import type { PortfolioProject, ProjectCategory } from '../data/projects';

export function normalizeSearchText(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '') // Strip Arabic diacritics
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ');
}

export function filterProjects(
  projects: PortfolioProject[],
  category: ProjectCategory,
  searchQuery: string
): PortfolioProject[] {
  const normalizedQuery = normalizeSearchText(searchQuery);

  return projects.filter((project) => {
    const matchesCategory = category === 'all' || project.category === category;
    if (!matchesCategory) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const haystack = normalizeSearchText(
      [
        project.title,
        project.subtitle,
        project.categoryLabel,
        project.typeLabel,
        project.summary,
        project.url,
      ].join(' ')
    );

    return haystack.includes(normalizedQuery);
  });
}

export function getAdjacentProject(
  projects: PortfolioProject[],
  currentId: string,
  direction: 'prev' | 'next'
): PortfolioProject | null {
  if (projects.length === 0) {
    return null;
  }

  const index = projects.findIndex((p) => p.id === currentId);
  if (index === -1) {
    return projects[0];
  }

  const step = direction === 'next' ? 1 : -1;
  const targetIndex = (index + step + projects.length) % projects.length;
  return projects[targetIndex];
}

export function extractDisplayHost(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
  }
}

export function validateEmail(email: string): { valid: boolean; error?: string } {
  const trimmed = email.trim();
  if (!trimmed) {
    return { valid: false, error: 'يرجى إدخال بريدك الإلكتروني.' };
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailPattern.test(trimmed)) {
    return { valid: false, error: 'صيغة البريد الإلكتروني غير صحيحة.' };
  }
  return { valid: true };
}

export interface InquiryFormData {
  name: string;
  contact: string;
  projectType: string;
  details: string;
}

export interface ValidationErrors {
  name?: string;
  contact?: string;
  details?: string;
}

export function validateInquiryForm(data: InquiryFormData): ValidationErrors {
  const errors: ValidationErrors = {};

  if (data.name.trim().length < 2) {
    errors.name = 'يرجى إدخال الاسم (حرفان على الأقل).';
  }

  const contact = data.contact.trim();
  if (!contact || contact.length < 5) {
    errors.contact = 'يرجى إدخال بريد إلكتروني أو رقم هاتف للتواصل.';
  }

  if (data.details.trim().length < 10) {
    errors.details = 'يرجى كتابة وصف مختصر لمشروعك (10 أحرف على الأقل).';
  }

  return errors;
}

export function countUniqueCategories(projects: PortfolioProject[]): number {
  return new Set(projects.map((p) => p.category)).size;
}

export function buildWhatsAppUrl(phoneLocal: string, message?: string): string {
  const digits = phoneLocal.replace(/\D/g, '');
  const international = digits.startsWith('0') ? `20${digits.slice(1)}` : digits;
  const base = `https://wa.me/${international}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function buildMailtoUrl(
  email: string,
  subject?: string,
  body?: string
): string {
  const params = new URLSearchParams();
  if (subject) {
    params.set('subject', subject);
  }
  if (body) {
    params.set('body', body);
  }
  const query = params.toString();
  return query ? `mailto:${email}?${query}` : `mailto:${email}`;
}
