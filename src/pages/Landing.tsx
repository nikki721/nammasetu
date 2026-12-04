import { Camera, CheckCircle2, ClipboardCheck, Clock, Eye, FileText, HandHeart, HardHat, Sprout, Users, type LucideIcon } from 'lucide-react';
import { LanguageSwitcher } from '../components/layout/LanguageSwitcher';
import { Logo } from '../components/layout/Logo';
import { Badge, PriorityBadge, StatusBadge } from '../components/ui/Badge';
import { ButtonLink } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { StatCard } from '../components/ui/StatCard';
import { useLanguage } from '../hooks/useLanguage';
import { Link } from 'react-router-dom';

const steps: Array<{ icon: LucideIcon; title: string; text: string }> = [
  { icon: Camera, title: 'Report a problem', text: 'Take a photo of a pothole, broken streetlight or blocked drain, add the location and send it in under a minute.' },
  { icon: ClipboardCheck, title: 'We coordinate the response', text: 'Each report is assessed for urgency, sent to the right department and assigned to a field worker.' },
  { icon: Sprout, title: 'Your community gets better', text: 'The worker fixes the issue and shares a completion photo. You are notified as soon as it is resolved.' },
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
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-paper">
      <header className="mx-auto flex h-header max-w-5xl items-center justify-between gap-2 px-4">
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
        <section className="mx-auto grid max-w-5xl gap-10 px-4 pb-14 pt-8 md:grid-cols-2 md:items-center md:pb-20 md:pt-16">
          <div>
            <Badge tone="done">Civic infrastructure platform</Badge>
            <h1 className="mt-4 text-display lg:text-5xl lg:leading-tight">Connecting Citizens. Creating Change.</h1>
            <p className="mt-4 max-w-lg text-body-lg text-ink-soft">
              NammaSetu is a bridge between the people of Bengaluru and the teams who maintain their streets, drains, lights and parks. Report
              a problem, watch it get coordinated, and see your neighbourhood improve.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink to="/get-started" size="lg" className="sm:min-w-52">
                {t('landing.getStarted')}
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
          <Card className="shadow-raised sm:!p-6" aria-label="Example of a citizen report">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-caption text-ink-soft">Example report</p>
                <h2 className="text-headline">Pothole on 12th Main Road</h2>
                <p className="mt-0.5 text-caption text-ink-soft">Indiranagar, Ward 80</p>
              </div>
              <PriorityBadge priority="high" />
            </div>
            <ol className="mt-5 flex flex-col gap-3 text-body">
              <li className="flex items-center gap-3">
                <CheckCircle2 size={20} className="shrink-0 text-done" aria-hidden="true" />
                Reported by a citizen
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 size={20} className="shrink-0 text-done" aria-hidden="true" />
                Sent to Roads &amp; Potholes
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 size={20} className="shrink-0 text-done" aria-hidden="true" />
                Assigned to a field worker
              </li>
              <li className="flex items-center gap-3 text-ink-soft">
                <Clock size={20} className="shrink-0 text-pending" aria-hidden="true" />
                Repair in progress
              </li>
            </ol>
            <div className="mt-5 border-t border-line pt-4">
              <StatusBadge status="in_progress" />
            </div>
          </Card>
        </section>

        {/* How it works */}
        <section id="how-it-works" aria-labelledby="how-heading" className="scroll-mt-4 border-y border-line bg-white">
          <div className="mx-auto max-w-5xl px-4 py-14">
            <SectionHeading id="how-heading" title="How NammaSetu works" lead="Three simple steps from a problem on your street to a fix." />
            <ol className="grid gap-4 md:grid-cols-3">
              {steps.map((step, i) => (
                <li key={step.title}>
                  <Card className="h-full sm:!p-6">
                    <div className="flex items-center gap-3">
                      <span className="flex h-12 w-12 items-center justify-center rounded-control bg-forest-50 text-forest-600">
                        <step.icon size={26} aria-hidden="true" />
                      </span>
                      <span className="text-caption font-semibold text-ink-soft">Step {i + 1}</span>
                    </div>
                    <h3 className="mt-4 text-headline">{step.title}</h3>
                    <p className="mt-1.5 text-body text-ink-soft">{step.text}</p>
                  </Card>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Statistics */}
        <section aria-labelledby="stats-heading" className="mx-auto max-w-5xl px-4 py-14">
          <SectionHeading id="stats-heading" title="NammaSetu at a glance" />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {stats.map((s) => (
              <StatCard key={s.label} label={s.label} value={s.value} icon={s.icon} tone={s.tone} />
            ))}
          </div>
          <p className="mt-3 text-caption text-ink-soft">Fictional numbers for demonstration only.</p>
        </section>

        {/* Community impact */}
        <section aria-labelledby="impact-heading" className="bg-forest-50">
          <div className="mx-auto max-w-5xl px-4 py-14">
            <SectionHeading
              id="impact-heading"
              title="Better streets, built together"
              lead="Good infrastructure is more than repairs. It is trust between neighbours and the people who serve them."
            />
            <div className="grid gap-4 md:grid-cols-3">
              {impacts.map((item) => (
                <div key={item.title} className="flex gap-4 md:flex-col">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-control bg-white text-forest-600 shadow-card">
                    <item.icon size={26} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-headline">{item.title}</h3>
                    <p className="mt-1 text-body text-ink-soft">{item.text}</p>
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
            <p className="mt-3 text-caption text-ink-soft">Connecting Citizens. Creating Change.</p>
          </div>
          <nav aria-label="Footer" className="flex flex-col gap-1 text-body">
            <Link to="/get-started" className="inline-flex min-h-control items-center font-medium text-forest-700 hover:underline">
              {t('landing.getStarted')}
            </Link>
            <a href="#how-it-works" className="inline-flex min-h-control items-center text-ink-soft hover:text-ink">
              {t('landing.howItWorks')}
            </a>
            <Link to="/design-system" className="inline-flex min-h-control items-center text-ink-soft hover:text-ink">
              Design system
            </Link>
          </nav>
          <p className="max-w-xs text-caption text-ink-soft">
            A college prototype. All people, reports and numbers shown are fictional. © 2026 NammaSetu.
          </p>
        </div>
      </footer>
    </div>
  );
}
