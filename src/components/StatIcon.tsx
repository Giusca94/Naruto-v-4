import React from 'react';
import {
  Crosshair,
  Droplets,
  Eye,
  Feather,
  Flame,
  Footprints,
  Heart,
  Mountain,
  Shield,
  Sparkles,
  Star,
  Sword,
  Wind,
  Zap,
} from 'lucide-react';
import type { ElementName, JutsuSchool } from '../game/types';

export type StatIconKind =
  | 'pa'
  | 'pc'
  | 'pm'
  | 'hp'
  | 'po'
  | 'control'
  | 'mentalRes'
  | 'vit'
  | 'tai'
  | 'buki'
  | 'nin'
  | 'gen'
  | 'agi'
  | 'clan'
  | 'fire'
  | 'water'
  | 'wind'
  | 'lightning'
  | 'earth'
  | 'neutral';

export const STAT_COLORS: Record<StatIconKind, string> = {
  pa: '#FACC15',
  pc: '#3B82F6',
  pm: '#22C55E',
  hp: '#EF4444',
  po: '#06B6D4',
  control: '#A855F7',
  mentalRes: '#A855F7',
  vit: '#EF4444',
  tai: '#F59E0B',
  buki: '#94A3B8',
  nin: '#3B82F6',
  gen: '#A855F7',
  agi: '#10B981',
  clan: '#F43F5E',
  fire: '#EF4444',
  water: '#38BDF8',
  wind: '#22C55E',
  lightning: '#FACC15',
  earth: '#D97706',
  neutral: '#94A3B8',
};

export const ELEMENT_ICON_KIND: Record<ElementName | 'Neutro', StatIconKind> = {
  Fuoco: 'fire',
  Acqua: 'water',
  Vento: 'wind',
  Fulmine: 'lightning',
  Terra: 'earth',
  Neutro: 'neutral',
};

export const SCHOOL_ICON_KIND: Record<JutsuSchool, StatIconKind> = {
  Taijutsu: 'tai',
  Bukijutsu: 'buki',
  Ninjutsu: 'nin',
  Genjutsu: 'gen',
  Clan: 'clan',
};

/**
 * Discipline badges: solid vibrant background + bold white text (no colored border/icon clash).
 * Completely distinct visual language from Element badges.
 */
export const SCHOOL_TAG_BG: Record<JutsuSchool, string> = {
  Taijutsu: '#C2410C',  // Deep copper orange
  Bukijutsu: '#475569', // Slate steel gray
  Ninjutsu: '#4338CA',  // Indigo / blue-violet
  Genjutsu: '#7E22CE',  // Orchid purple
  Clan: '#B45309',      // Dark gold
};

export const SCHOOL_TAG_STYLE: Record<JutsuSchool, string> = {
  Taijutsu: 'bg-[#C2410C] text-white border-[#C2410C] font-bold shadow-sm',
  Bukijutsu: 'bg-[#475569] text-white border-[#475569] font-bold shadow-sm',
  Ninjutsu: 'bg-[#4338CA] text-white border-[#4338CA] font-bold shadow-sm',
  Genjutsu: 'bg-[#7E22CE] text-white border-[#7E22CE] font-bold shadow-sm',
  Clan: 'bg-[#B45309] text-white border-[#B45309] font-bold shadow-sm',
};

/**
 * Element badges: dark translucent background + colored border + colored text + element icon.
 */
export const ELEMENT_TAG_STYLE: Record<ElementName | 'Neutro', string> = {
  Fuoco: 'bg-[#1a1012]/80 text-[#EF4444] border-[#EF4444]/85 font-semibold',
  Fulmine: 'bg-[#1a180d]/80 text-[#FACC15] border-[#FACC15]/85 font-semibold',
  Acqua: 'bg-[#0c1924]/80 text-[#38BDF8] border-[#38BDF8]/85 font-semibold',
  Vento: 'bg-[#0d1c14]/80 text-[#22C55E] border-[#22C55E]/85 font-semibold',
  Terra: 'bg-[#1d150c]/80 text-[#D97706] border-[#D97706]/85 font-semibold',
  Neutro: 'bg-[#151a23]/80 text-[#94A3B8] border-[#94A3B8]/70 font-semibold',
};

export const SCHOOL_LABELS: Record<JutsuSchool, string> = {
  Taijutsu: 'Taijutsu',
  Bukijutsu: 'Bukijutsu',
  Ninjutsu: 'Ninjutsu',
  Genjutsu: 'Genjutsu',
  Clan: 'Clan / Innata',
};

function FistGlyph({ className, color }: { className?: string; color: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M8 10V6.5a1.5 1.5 0 0 1 3 0V10" />
      <path d="M11 9.5V5.5a1.5 1.5 0 0 1 3 0V9.5" />
      <path d="M14 10V6.5a1.5 1.5 0 0 1 3 0V11" />
      <path d="M5 11.5V9a1.5 1.5 0 0 1 3 0v2.5" />
      <path d="M5 11.5c0 4.5 2.5 7.5 6.5 7.5S19 16 19 11.5v-1a1.5 1.5 0 0 0-3 0" />
      <path d="M5.5 13h7a2 2 0 0 1 0 4h-3" />
    </svg>
  );
}

function ChakraSpiralGlyph({ className, color }: { className?: string; color: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 12c0-1.1.9-2 2-2s2 .9 2 2c0 2.2-1.8 4-4 4s-4-1.8-4-4c0-3.3 2.7-6 6-6 4.1 0 7.5 3.4 7.5 7.5S17.6 21 13 21C7.5 21 3 16.5 3 11" />
    </svg>
  );
}

interface StatIconProps {
  kind: StatIconKind;
  className?: string;
  filled?: boolean;
}

export const StatIcon: React.FC<StatIconProps> = ({ kind, className = 'w-3.5 h-3.5 shrink-0', filled = false }) => {
  const color = STAT_COLORS[kind];
  const fillStyle = filled ? color : 'none';

  switch (kind) {
    case 'pa':
      return <Star className={className} style={{ color, fill: color }} strokeWidth={2} aria-hidden="true" />;
    case 'pc':
      return (
        <Droplets
          className={className}
          style={{ color, fill: 'rgba(59,130,246,0.35)' }}
          strokeWidth={2}
          aria-hidden="true"
        />
      );
    case 'water':
      return (
        <Droplets
          className={className}
          style={{ color, fill: filled ? 'rgba(56,189,248,0.35)' : fillStyle }}
          strokeWidth={2.1}
          aria-hidden="true"
        />
      );
    case 'pm':
      return <Footprints className={className} style={{ color }} strokeWidth={2.1} aria-hidden="true" />;
    case 'hp':
    case 'vit':
      return (
        <Heart
          className={className}
          style={{ color, fill: filled || kind === 'hp' || kind === 'vit' ? 'rgba(239,68,68,0.38)' : 'none' }}
          strokeWidth={2}
          aria-hidden="true"
        />
      );
    case 'po':
      return <Crosshair className={className} style={{ color }} strokeWidth={2.1} aria-hidden="true" />;
    case 'control':
    case 'mentalRes':
    case 'gen':
      return <Eye className={className} style={{ color }} strokeWidth={2.1} aria-hidden="true" />;
    case 'tai':
      return <FistGlyph className={className} color={color} />;
    case 'buki':
      return <Sword className={className} style={{ color }} strokeWidth={2.1} aria-hidden="true" />;
    case 'nin':
      return <ChakraSpiralGlyph className={className} color={color} />;
    case 'agi':
      return <Feather className={className} style={{ color }} strokeWidth={2.1} aria-hidden="true" />;
    case 'clan':
      return <Sparkles className={className} style={{ color }} strokeWidth={2.1} aria-hidden="true" />;
    case 'fire':
      return (
        <Flame
          className={className}
          style={{ color, fill: filled ? 'rgba(239,68,68,0.35)' : 'none' }}
          strokeWidth={2.1}
          aria-hidden="true"
        />
      );
    case 'wind':
      return <Wind className={className} style={{ color }} strokeWidth={2.1} aria-hidden="true" />;
    case 'lightning':
      return (
        <Zap
          className={className}
          style={{ color, fill: filled ? 'rgba(250,204,21,0.35)' : 'none' }}
          strokeWidth={2.1}
          aria-hidden="true"
        />
      );
    case 'earth':
      return <Mountain className={className} style={{ color }} strokeWidth={2.1} aria-hidden="true" />;
    case 'neutral':
    default:
      return <Shield className={className} style={{ color }} strokeWidth={2.1} aria-hidden="true" />;
  }
};

/**
 * Solid colored pill-less tag for Disciplines (Taijutsu, Bukijutsu, Ninjutsu, Genjutsu, Clan / Innata).
 */
export const SchoolBadge: React.FC<{ school: JutsuSchool; size?: 'xs' | 'sm' }> = ({ school, size = 'xs' }) => {
  const pad = size === 'sm' ? 'px-1.5 py-0.5 text-[9.5px]' : 'px-1.5 py-[2px] text-[8.5px]';
  return (
    <span
      className={`inline-flex items-center rounded border leading-none uppercase tracking-wide whitespace-nowrap ${pad} ${SCHOOL_TAG_STYLE[school]}`}
    >
      {SCHOOL_LABELS[school]}
    </span>
  );
};

/**
 * Dark translucent outlined tag with icon for Elements (Fuoco, Fulmine, Acqua, Vento, Terra, Neutro).
 */
export const ElementBadge: React.FC<{ element: ElementName | 'Neutro'; size?: 'xs' | 'sm' }> = ({
  element,
  size = 'xs',
}) => {
  const pad = size === 'sm' ? 'px-1.5 py-0.5 text-[9.5px] gap-1' : 'px-1.5 py-[2px] text-[8.5px] gap-1';
  const iconCls = size === 'sm' ? 'w-3 h-3 shrink-0' : 'w-2.5 h-2.5 shrink-0';
  return (
    <span
      className={`inline-flex items-center rounded border leading-none whitespace-nowrap ${pad} ${ELEMENT_TAG_STYLE[element]}`}
    >
      <StatIcon kind={ELEMENT_ICON_KIND[element]} className={iconCls} />
      <span>{element}</span>
    </span>
  );
};
