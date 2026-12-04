import { Construction, CircleDot, Minus, CloudRain, TreeDeciduous, Droplets, Footprints, Lightbulb, Megaphone, ShieldCheck, Sprout, Trash2, TreePine, Waves, CircleHelp, type LucideIcon } from 'lucide-react';
import type { Initiative, IssueCategory } from '../types';

/** One clear icon per issue category. Always shown next to a text label. */
export const categoryIcon: Record<IssueCategory, LucideIcon> = {
  pothole: Construction,
  road_crack: Minus,
  footpath: Footprints,
  manhole: CircleDot,
  waterlogging: CloudRain,
  fallen_tree: TreeDeciduous,
  drainage: Droplets,
  streetlight: Lightbulb,
  garbage: Trash2,
  park: TreePine,
  lake: Waves,
  other: CircleHelp,
};

export const initiativeIcon: Record<Initiative['category'], LucideIcon> = {
  cleanup: Trash2,
  greening: Sprout,
  safety: ShieldCheck,
  lake: Waves,
  awareness: Megaphone,
};

