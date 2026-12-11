import { BarChart3, Bell, Building2, CheckCircle2, ClipboardList, Compass, FileText, HardHat, Home, LayoutDashboard, ListChecks, User, Users, type LucideIcon } from 'lucide-react';
import type { Role } from '../types';
import type { TranslationKey } from './translations';

/**
 * Navigation per role. An item WITHOUT `to` has no route yet and renders as a
 * non-interactive "Soon" item. When you build a route, add `to` here (and the route in AppRoutes).
 */
export interface NavConfigItem {
  labelKey: TranslationKey;
  icon: LucideIcon;
  to?: string;
}

export const navigation: Record<Role, NavConfigItem[]> = {
  citizen: [
    { labelKey: 'nav.home', icon: Home, to: '/citizen' },
    { labelKey: 'nav.explore', icon: Compass, to: '/citizen/explore' },
    { labelKey: 'nav.myReports', icon: FileText, to: '/citizen/my-reports' },
    { labelKey: 'nav.community', icon: Users, to: '/citizen/community' },
    { labelKey: 'nav.profile', icon: User, to: '/citizen/profile' },
  ],
  worker: [
    { labelKey: 'nav.tasks', icon: ClipboardList, to: '/worker' },
    { labelKey: 'nav.completed', icon: CheckCircle2, to: '/worker/completed' },
    { labelKey: 'nav.alerts', icon: Bell },
  ],
  admin: [
    { labelKey: 'nav.dashboard', icon: LayoutDashboard, to: '/admin' },
    { labelKey: 'nav.issues', icon: ClipboardList },
    { labelKey: 'nav.departments', icon: Building2 },
    { labelKey: 'nav.workers', icon: HardHat },
    { labelKey: 'nav.assignments', icon: ListChecks },
    { labelKey: 'nav.analytics', icon: BarChart3 },
  ],
};
