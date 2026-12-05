import {
  BookOpen,
  BrainCircuit,
  Camera,
  Code2,
  Cpu,
  Globe,
  Music,
  Palette,
  Rocket,
  Trophy,
} from 'lucide-react';
import type { CircleCategory, CircleIconName } from '../types';
import { getCategoryAccent } from '../utils/circleTheme';

interface CircleIconProps {
  icon: CircleIconName;
  category?: CircleCategory;
  size?: 'sm' | 'md' | 'lg';
}

export function CircleIcon({ icon, category, size = 'md' }: CircleIconProps) {
  const IconMap: Record<CircleIconName, typeof Cpu> = {
    cpu: Cpu,
    code: Code2,
    brain: BrainCircuit,
    globe: Globe,
    trophy: Trophy,
    palette: Palette,
    camera: Camera,
    book: BookOpen,
    music: Music,
    rocket: Rocket,
  };

  const Icon = IconMap[icon] || Cpu;
  const accent = getCategoryAccent(category);

  const boxClass =
    size === 'lg'
      ? 'h-14 w-14 rounded-2xl'
      : size === 'sm'
        ? 'h-9 w-9 rounded-xl'
        : 'h-11 w-11 rounded-xl';

  const iconClass =
    size === 'lg' ? 'h-7 w-7' : size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center border ${accent.iconBox} ${boxClass}`}
    >
      <Icon className={iconClass} />
    </div>
  );
}
