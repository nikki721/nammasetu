/**
 * NammaSetu design tokens. This file is the single source of truth.
 * Document any change here in PROJECT_CONTEXT.md (section 5).
 *
 * Spacing: Tailwind's default 4px scale. Conventions:
 *   page gutter px-4 · card padding p-4 (sm:p-5) · stacked items gap-3 · sections gap-6/8
 */

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        // Noto Sans Kannada supplies Kannada glyphs; the browser falls back per character.
        sans: ['"Inter Variable"', 'Inter', '"Noto Sans Kannada Variable"', 'system-ui', 'sans-serif'],
      },
      /**
       * Type scale. Minimum text size anywhere is `caption` (14px).
       * display: hero headline · title: page title · headline: section title
       * body-lg: worker body / lead text · body: default · caption: meta, badges, tab labels
       */
      fontSize: {
        display: ['2.5rem', { lineHeight: '1.1', letterSpacing: '-0.025em', fontWeight: '700' }],
        title: ['1.75rem', { lineHeight: '1.2', letterSpacing: '-0.02em', fontWeight: '700' }],
        headline: ['1.25rem', { lineHeight: '1.3', fontWeight: '600' }],
        'body-lg': ['1.125rem', { lineHeight: '1.55' }],
        body: ['1rem', { lineHeight: '1.5' }],
        caption: ['0.875rem', { lineHeight: '1.4' }],
      },
      colors: {
        forest: {
          50: '#EEF6F0',
          100: '#D9EBDD',
          200: '#B4D6BC',
          500: '#2E7D4F',
          600: '#245844',
          700: '#194534',
          800: '#12382C',
        },
        paper: '#F7F8F4',
        surface: '#EEF1EB',
        line: '#DDE4DD',
        ink: { DEFAULT: '#1C2420', soft: '#55605A', faint: '#8A938D' },
        pending: { DEFAULT: '#E8832A', bg: '#FDF0E1', text: '#97480A' },
        critical: { DEFAULT: '#C8382F', bg: '#FBE8E6', text: '#9B2820' },
        done: { DEFAULT: '#2E7D4F', bg: '#E3F1E7', text: '#194534' },
      },
      /** scan: the line that sweeps over a photo while a report is being analysed (simulated). */
      keyframes: {
        scan: { '0%': { top: '0%' }, '100%': { top: '100%' } },
      },
      animation: {
        scan: 'scan 1.6s ease-in-out infinite alternate',
      },
      /** control: buttons, inputs, selects · card: cards · dialog: dialogs and drawers */
      borderRadius: {
        control: '10px',
        card: '16px',
        dialog: '16px',
      },
      /** card: resting surfaces · raised: header, dropdowns · dialog: modal layers */
      boxShadow: {
        card: '0 2px 4px rgba(18, 56, 44, 0.045)',
        raised: '0 4px 12px rgba(28, 36, 32, 0.08)',
        dialog: '0 12px 32px rgba(28, 36, 32, 0.18)',
      },
      /**
       * Layout and control sizes (usable with h-, w-, min-h-, pb-, ...).
       * control-sm 40px · control 44px · control-lg 56px (worker-friendly)
       * header: top bar · nav: bottom tab bar · nav-lg: worker bottom tab bar
       */
      spacing: {
        'control-sm': '2.5rem',
        control: '2.75rem',
        'control-lg': '3.5rem',
        header: '4rem',
        nav: '4.5rem',
        'nav-lg': '5.25rem',
      },
    },
  },
  plugins: [],
};
