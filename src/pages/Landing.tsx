import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  FileText,
  HandHeart,
  HardHat,
  Play,
  Sprout,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { enterDepth } from '../utils/depth';
import { LanguageSwitcher } from '../components/layout/LanguageSwitcher';
import { Logo } from '../components/layout/Logo';
import { PriorityBadge, StatusBadge } from '../components/ui/Badge';
import { ButtonLink } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { StatCard } from '../components/ui/StatCard';
import { useLanguage } from '../hooks/useLanguage';
import { Link } from 'react-router-dom';

const steps: Array<{ icon: LucideIcon; title: string; text: string }> = [
  {
    icon: Camera,
    title: 'Report a problem',
    text: 'Take a photo of a pothole, broken streetlight or blocked drain, add the location and send it in under a minute.',
  },
  {
    icon: ClipboardCheck,
    title: 'We coordinate the response',
    text: 'Each report is assessed for urgency, sent to the right department and assigned to a field worker.',
  },
  {
    icon: Sprout,
    title: 'Your community gets better',
    text: 'The worker fixes the issue and shares a completion photo. You are notified as soon as it is resolved.',
  },
];

const stats: Array<{ label: string; value: string; icon: LucideIcon; tone?: 'done' | 'pending' }> = [
  { label: 'Issues reported', value: '1,248', icon: FileText },
  { label: 'Issues resolved', value: '956', icon: CheckCircle2, tone: 'done' },
  { label: 'Avg. days to resolve', value: '3.2', icon: Clock, tone: 'pending' },
  { label: 'Active citizens', value: '4,310', icon: Users },
];

const impacts: Array<{ icon: LucideIcon; title: string; text: string }> = [
  { icon: Eye, title: 'Transparency', text: 'Everyone can see what was reported, who is working on it and when it was fixed.' },
  { icon: HardHat, title: 'Dignified, simple work', text: 'Field workers get clear tasks on a simple screen, with recognition for completed work.' },
  { icon: HandHeart, title: 'Shared ownership', text: 'Neighbours back each other’s reports, so safer streets become a community effort.' },
];

function SectionHeading({ id, title, lead }: { id: string; title: string; lead?: string }) {
  return (
    <div className="mb-8 max-w-2xl">
      <h2 id={id} className="text-title">
        {title}
      </h2>
      {lead && <p className="mt-2 text-body-lg text-ink-soft">{lead}</p>}
    </div>
  );
}

export function Landing() {
  const { translate, t } = useLanguage();

  return (
    <div className="min-h-screen bg-paper">
      <header className="mx-auto flex h-header max-w-7xl items-center justify-between gap-3 px-5 sm:px-8">
        <Logo />
        <div className="flex items-center gap-2">
          <LanguageSwitcher compact />
          <ButtonLink to="/get-started" size="sm" className="hidden sm:inline-flex">
            {t('landing.getStarted')}
          </ButtonLink>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="landing-hero mx-auto grid max-w-7xl gap-8 px-5 pb-12 pt-8 md:grid-cols-2 md:items-center md:pb-20 md:pt-14 lg:gap-14 sm:px-8">
          <div>
            <span className="inline-flex items-center gap-2 text-caption font-semibold uppercase tracking-widest text-forest-700">
              <span className="h-2 w-2 rounded-full bg-forest-500" />
              {translate('Bengaluru civic services')}
            </span>
            <h1 className="mt-5 text-display text-forest-800 lg:text-6xl lg:leading-[1.08]">{translate('Better streets start with a report.')}</h1>
            <p className="mt-4 max-w-lg text-body-lg text-ink-soft">
              {translate('Report a pothole, a broken streetlight or a blocked drain. Follow the work from your first photo to the finished repair.')}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink to="/get-started" size="lg" className="sm:min-w-44" icon={<ArrowRight size={19} aria-hidden="true" />}>
                {t('landing.getStarted')}
              </ButtonLink>
              <ButtonLink to="/demo" variant="secondary" size="lg" icon={<Play size={18} aria-hidden="true" />}>
                {t('landing.watchDemo')}
              </ButtonLink>
              <a
                href="#how-it-works"
                className="inline-flex min-h-control-lg items-center justify-center rounded-control px-6 text-body-lg font-semibold text-forest-700 hover:bg-forest-50"
              >
                {t('landing.howItWorks')}
              </a>
            </div>
          </div>

          {/* Sample report: static illustration of the platform's flow */}
          <div onPointerEnter={enterDepth} className="hero-depth relative min-w-0 overflow-hidden rounded-dialog bg-forest-100">
            <img
              src="/images/bengaluru-street.webp"
              alt=""
              width="1200"
              height="900"
              className="aspect-[4/3] w-full object-cover"
              fetchPriority="high"
            />
            <Card className="hero-report relative mx-3 mb-3 -mt-10 sm:mx-5 sm:mb-5 sm:-mt-16 shadow-raised" aria-label={translate('Example of a citizen report')}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-caption text-ink-soft">{translate('Example report')}</p>
                  <h2 className="text-headline">{translate('Pothole on 12th Main Road')}</h2>
                  <p className="mt-0.5 text-caption text-ink-soft">{translate('Indiranagar, Ward 80')}</p>
                </div>
                <PriorityBadge priority="high" />
              </div>
              <ol className="mt-5 flex flex-col gap-3 text-body">
                <li className="flex items-center gap-3">
                  <CheckCircle2 size={20} className="shrink-0 text-done" aria-hidden="true" />
                  {translate('Reported by a citizen')}
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 size={20} className="shrink-0 text-done" aria-hidden="true" />
                  {translate('Sent to Roads & Potholes')}
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 size={20} className="shrink-0 text-done" aria-hidden="true" />
                  {translate('Assigned to a field worker')}
                </li>
                <li className="flex items-center gap-3 text-ink-soft">
                  <Clock size={20} className="shrink-0 text-pending" aria-hidden="true" />
                  {translate('Repair in progress')}
                </li>
              </ol>
              <div className="mt-5 border-t border-line pt-4">
                <StatusBadge status="in_progress" />
              </div>
            </Card>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" aria-labelledby="how-heading" className="scroll-mt-4 border-y border-line bg-white">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 py-14">
            <SectionHeading
              id="how-heading"
              title={translate('How NammaSetu works')}
              lead={translate('Three simple steps from a problem on your street to a fix.')}
            />
            <ol className="grid gap-4 md:grid-cols-3">
              {steps.map((step) => (
                <li key={translate(step.title)}>
                  <Card className="h-full sm:!p-6">
                    <div className="flex items-center gap-3">
                      <span className="flex h-12 w-12 items-center justify-center rounded-control bg-forest-50 text-forest-600">
                        <step.icon size={26} aria-hidden="true" />
                      </span>
                    </div>
                    <h3 className="mt-4 text-headline">{translate(step.title)}</h3>
                    <p className="mt-1.5 text-body text-ink-soft">{translate(step.text)}</p>
                  </Card>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Statistics */}
        <section aria-labelledby="stats-heading" className="mx-auto max-w-7xl px-5 sm:px-8 py-14">
          <SectionHeading id="stats-heading" title={translate('NammaSetu at a glance')} />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {stats.map((s) => (
              <StatCard key={s.label} label={translate(s.label)} value={s.value} icon={s.icon} tone={s.tone} />
            ))}
          </div>
          <p className="mt-3 text-caption text-ink-soft">{translate('Fictional numbers for demonstration only.')}</p>
        </section>

        {/* Community impact */}
        <section aria-labelledby="impact-heading" className="bg-forest-50">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 py-14">
            <SectionHeading
              id="impact-heading"
              title={translate('Better streets, built together')}
              lead={translate('Good infrastructure is more than repairs. It is trust between neighbours and the people who serve them.')}
            />
            <div className="grid gap-4 md:grid-cols-3">
              {impacts.map((item) => (
                <div key={translate(item.title)} className="flex gap-4 md:flex-col">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-control bg-white text-forest-600 shadow-card">
                    <item.icon size={26} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-headline">{translate(item.title)}</h3>
                    <p className="mt-1 text-body text-ink-soft">{translate(item.text)}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-10">
              <ButtonLink to="/get-started" size="lg">
                {t('landing.getStarted')}
              </ButtonLink>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-paper">
        <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-3 text-caption text-ink-soft">{translate('Connecting Citizens. Creating Change.')}</p>
          </div>
          <nav aria-label={translate('Footer')} className="flex flex-col gap-1 text-body">
            <Link to="/get-started" className="inline-flex min-h-control items-center font-medium text-forest-700 hover:underline">
              {t('landing.getStarted')}
            </Link>
            <a href="#how-it-works" className="inline-flex min-h-control items-center text-ink-soft hover:text-ink">
              {t('landing.howItWorks')}
            </a>
            <Link to="/design-system" className="inline-flex min-h-control items-center text-ink-soft hover:text-ink">
              {translate('Design system')}
            </Link>
          </nav>
          <p className="max-w-xs text-caption text-ink-soft">
            {translate('A college prototype. All people, reports and numbers shown are fictional. © 2026 NammaSetu.')}
          </p>
        </div>
      </footer>
    </div>
  );
}
