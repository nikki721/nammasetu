import type { Language } from '../types';

/**
 * UI translations. English is the source of truth: its keys define `TranslationKey`,
 * and TypeScript forces every other language to provide the same keys.
 *
 * Stable keys cover navigation and common actions. See interfaceKannada.ts for presentation copy.
 * Kannada strings should be reviewed by a native speaker before any public release.
 */
const en = {
  'explore.open': 'Open',
  'explore.fixed': 'Fixed',
  'explore.saved': 'Saved',
  'explore.save': 'Save',
  'explore.progress': 'Progress',
  // Navigation
  'nav.home': 'Home',
  'nav.report': 'Report',
  'nav.nearby': 'Nearby',
  'nav.explore': 'Explore',
  'nav.myReports': 'My Reports',
  'nav.community': 'Community',
  'nav.profile': 'Profile',
  'nav.alerts': 'Alerts',
  'nav.notifications': 'Notifications',
  'nav.tasks': 'Tasks',
  'nav.completed': 'Done',
  'nav.dashboard': 'Dashboard',
  'nav.issues': 'Issues',
  'nav.departments': 'Departments',
  'nav.workers': 'Workers',
  'nav.assignments': 'Assignments',
  'nav.analytics': 'Analytics',
  'nav.openMenu': 'Open menu',
  'nav.closeMenu': 'Close menu',

  // Citizen dashboard
  'citizen.reportIssue': 'Report an Issue',

  // Common buttons and labels
  'common.save': 'Save',
  'common.cancel': 'Cancel',
  'common.confirm': 'Confirm',
  'common.submit': 'Submit',
  'common.back': 'Back',
  'common.next': 'Next',
  'common.close': 'Close',
  'common.delete': 'Delete',
  'common.retry': 'Try again',
  'common.loading': 'Loading…',
  'common.soon': 'Soon',
  'common.language': 'Language',
  'common.switchRole': 'Switch role',
  'common.unread': 'Unread',

  // Role names
  'role.citizen': 'Citizen',
  'role.worker': 'Worker',
  'role.admin': 'Administrator',

  // Landing and role selection
  'landing.getStarted': 'Get Started',
  'landing.watchDemo': 'Watch Demo',
  'landing.howItWorks': 'See how it works',
  'landing.backHome': 'Back to home',
  'roles.heading': 'Choose how you want to explore',
  'roles.continue.citizen': 'Continue as Citizen',
  'roles.continue.worker': 'Continue as Worker',
  'roles.continue.admin': 'Continue as Admin',
  'roles.title.worker': 'Field Worker',
} as const;

export type TranslationKey = keyof typeof en;

const kn: Record<TranslationKey, string> = {
  'explore.open': 'ಬಾಕಿ',
  'explore.fixed': 'ಪರಿಹಾರ',
  'explore.saved': 'ಉಳಿಸಿದವು',
  'explore.save': 'ಉಳಿಸಿ',
  'explore.progress': 'ಪ್ರಗತಿ',
  'nav.home': 'ಮುಖಪುಟ',
  'nav.report': 'ವರದಿ ಮಾಡಿ',
  'nav.nearby': 'ಹತ್ತಿರ',
  'nav.explore': 'ಅನ್ವೇಷಿಸಿ',
  'nav.myReports': 'ನನ್ನ ವರದಿಗಳು',
  'nav.community': 'ಸಮುದಾಯ',
  'nav.profile': 'ಪ್ರೊಫೈಲ್',
  'nav.alerts': 'ಸೂಚನೆಗಳು',
  'nav.notifications': 'ಅಧಿಸೂಚನೆಗಳು',
  'nav.tasks': 'ಕೆಲಸಗಳು',
  'nav.completed': 'ಮುಗಿದವು',
  'nav.dashboard': 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
  'nav.issues': 'ಸಮಸ್ಯೆಗಳು',
  'nav.departments': 'ಇಲಾಖೆಗಳು',
  'nav.workers': 'ಕೆಲಸಗಾರರು',
  'nav.assignments': 'ನಿಯೋಜನೆಗಳು',
  'nav.analytics': 'ವಿಶ್ಲೇಷಣೆ',
  'nav.openMenu': 'ಮೆನು ತೆರೆಯಿರಿ',
  'nav.closeMenu': 'ಮೆನು ಮುಚ್ಚಿ',

  'citizen.reportIssue': 'ಸಮಸ್ಯೆ ವರದಿ ಮಾಡಿ',

  'common.save': 'ಉಳಿಸಿ',
  'common.cancel': 'ರದ್ದುಮಾಡಿ',
  'common.confirm': 'ದೃಢೀಕರಿಸಿ',
  'common.submit': 'ಸಲ್ಲಿಸಿ',
  'common.back': 'ಹಿಂದೆ',
  'common.next': 'ಮುಂದೆ',
  'common.close': 'ಮುಚ್ಚಿ',
  'common.delete': 'ಅಳಿಸಿ',
  'common.retry': 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
  'common.loading': 'ಲೋಡ್ ಆಗುತ್ತಿದೆ…',
  'common.soon': 'ಶೀಘ್ರದಲ್ಲಿ',
  'common.language': 'ಭಾಷೆ',
  'common.switchRole': 'ಪಾತ್ರ ಬದಲಿಸಿ',
  'common.unread': 'ಓದಿಲ್ಲ',

  'role.citizen': 'ನಾಗರಿಕ',
  'role.worker': 'ಕೆಲಸಗಾರ',
  'role.admin': 'ನಿರ್ವಾಹಕ',

  'landing.getStarted': 'ಪ್ರಾರಂಭಿಸಿ',
  'landing.watchDemo': 'ಪ್ರಾತ್ಯಕ್ಷಿಕೆ ನೋಡಿ',
  'landing.howItWorks': 'ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ',
  'landing.backHome': 'ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ',
  'roles.heading': 'ನೀವು ಹೇಗೆ ಬಳಸಲು ಬಯಸುತ್ತೀರಿ ಎಂದು ಆರಿಸಿ',
  'roles.continue.citizen': 'ನಾಗರಿಕರಾಗಿ ಮುಂದುವರಿಸಿ',
  'roles.continue.worker': 'ಕೆಲಸಗಾರರಾಗಿ ಮುಂದುವರಿಸಿ',
  'roles.continue.admin': 'ನಿರ್ವಾಹಕರಾಗಿ ಮುಂದುವರಿಸಿ',
  'roles.title.worker': 'ಕ್ಷೇತ್ರ ಕೆಲಸಗಾರ',
};

export const translations: Record<Language, Record<TranslationKey, string>> = { en, kn };

/** Label shown on the language switcher for each language (always in its own script). */
export const languageNames: Record<Language, string> = {
  en: 'English',
  kn: 'ಕನ್ನಡ',
};

export const languages = Object.keys(translations) as Language[];
