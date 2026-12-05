import type { CircleCategory } from '../types';

export interface CategoryAccent {
  iconBox: string;
  labelText: string;
  bannerGradient: string;
  activeChip: string;
}

const DEFAULT_ACCENT: CategoryAccent = {
  iconBox:
    'border-indigo-200 bg-indigo-50 text-indigo-600 dark:border-indigo-800/70 dark:bg-indigo-950/70 dark:text-indigo-400',
  labelText: 'text-indigo-600 dark:text-indigo-400',
  bannerGradient: 'from-indigo-600 via-blue-600 to-sky-500',
  activeChip: 'border-indigo-600 bg-indigo-600 text-white',
};

const CATEGORY_ACCENTS: Record<Exclude<CircleCategory, 'All'>, CategoryAccent> = {
  Technology: {
    iconBox:
      'border-sky-200 bg-sky-50 text-sky-600 dark:border-sky-800/70 dark:bg-sky-950/70 dark:text-sky-400',
    labelText: 'text-sky-600 dark:text-sky-400',
    bannerGradient: 'from-sky-600 via-blue-600 to-indigo-600',
    activeChip: 'border-sky-600 bg-sky-600 text-white',
  },
  Coding: {
    iconBox:
      'border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-800/70 dark:bg-emerald-950/70 dark:text-emerald-400',
    labelText: 'text-emerald-600 dark:text-emerald-400',
    bannerGradient: 'from-emerald-600 via-teal-600 to-cyan-600',
    activeChip: 'border-emerald-600 bg-emerald-600 text-white',
  },
  'AI & ML': {
    iconBox:
      'border-violet-200 bg-violet-50 text-violet-600 dark:border-violet-800/70 dark:bg-violet-950/70 dark:text-violet-400',
    labelText: 'text-violet-600 dark:text-violet-400',
    bannerGradient: 'from-violet-600 via-indigo-600 to-blue-600',
    activeChip: 'border-violet-600 bg-violet-600 text-white',
  },
  'Web Development': {
    iconBox:
      'border-blue-200 bg-blue-50 text-blue-600 dark:border-blue-800/70 dark:bg-blue-950/70 dark:text-blue-400',
    labelText: 'text-blue-600 dark:text-blue-400',
    bannerGradient: 'from-blue-600 via-indigo-600 to-cyan-500',
    activeChip: 'border-blue-600 bg-blue-600 text-white',
  },
  Sports: {
    iconBox:
      'border-amber-200 bg-amber-50 text-amber-600 dark:border-amber-800/70 dark:bg-amber-950/70 dark:text-amber-400',
    labelText: 'text-amber-600 dark:text-amber-400',
    bannerGradient: 'from-amber-500 via-orange-500 to-rose-500',
    activeChip: 'border-amber-600 bg-amber-600 text-white',
  },
  Arts: {
    iconBox:
      'border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-800/70 dark:bg-rose-950/70 dark:text-rose-400',
    labelText: 'text-rose-600 dark:text-rose-400',
    bannerGradient: 'from-rose-600 via-pink-600 to-orange-500',
    activeChip: 'border-rose-600 bg-rose-600 text-white',
  },
  Photography: {
    iconBox:
      'border-cyan-200 bg-cyan-50 text-cyan-600 dark:border-cyan-800/70 dark:bg-cyan-950/70 dark:text-cyan-400',
    labelText: 'text-cyan-600 dark:text-cyan-400',
    bannerGradient: 'from-cyan-600 via-sky-600 to-blue-600',
    activeChip: 'border-cyan-600 bg-cyan-600 text-white',
  },
  Reading: {
    iconBox:
      'border-teal-200 bg-teal-50 text-teal-600 dark:border-teal-800/70 dark:bg-teal-950/70 dark:text-teal-400',
    labelText: 'text-teal-600 dark:text-teal-400',
    bannerGradient: 'from-teal-600 via-emerald-600 to-sky-600',
    activeChip: 'border-teal-600 bg-teal-600 text-white',
  },
  Music: {
    iconBox:
      'border-fuchsia-200 bg-fuchsia-50 text-fuchsia-600 dark:border-fuchsia-800/70 dark:bg-fuchsia-950/70 dark:text-fuchsia-400',
    labelText: 'text-fuchsia-600 dark:text-fuchsia-400',
    bannerGradient: 'from-fuchsia-600 via-purple-600 to-indigo-600',
    activeChip: 'border-fuchsia-600 bg-fuchsia-600 text-white',
  },
  Entrepreneurship: {
    iconBox:
      'border-orange-200 bg-orange-50 text-orange-600 dark:border-orange-800/70 dark:bg-orange-950/70 dark:text-orange-400',
    labelText: 'text-orange-600 dark:text-orange-400',
    bannerGradient: 'from-orange-500 via-amber-500 to-indigo-600',
    activeChip: 'border-orange-600 bg-orange-600 text-white',
  },
};

export function getCategoryAccent(category?: CircleCategory): CategoryAccent {
  if (!category || category === 'All') {
    return DEFAULT_ACCENT;
  }
  return CATEGORY_ACCENTS[category] || DEFAULT_ACCENT;
}
