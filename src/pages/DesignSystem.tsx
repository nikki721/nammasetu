import { AlertTriangle, ArrowLeft, Bell, Building2, Inbox, Plus, Save, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { LanguageSwitcher } from '../components/layout/LanguageSwitcher';
import { Logo } from '../components/layout/Logo';
import { NavItem } from '../components/layout/NavItem';
import { PageHeading } from '../components/layout/PageHeading';
import { SectionHeading } from '../components/layout/SectionHeading';
import { Badge, PriorityBadge, StatusBadge } from '../components/ui/Badge';
import { Button, ButtonLink } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { CopyButton } from '../components/ui/CopyButton';
import { ProgressBar } from '../components/ui/ProgressBar';
import { IconButton } from '../components/ui/IconButton';
import { InfoCard } from '../components/ui/InfoCard';
import { Input } from '../components/ui/Input';
import { LoadingState } from '../components/ui/LoadingState';
import { NotificationItem } from '../components/ui/NotificationItem';
import { Select } from '../components/ui/Select';
import { StatCard } from '../components/ui/StatCard';
import { Textarea } from '../components/ui/Textarea';
import { seedNotifications } from '../data/seed';
import { useLanguage } from '../hooks/useLanguage';
import type { IssueStatus, Severity } from '../types';

/**
 * Living style guide. Every shared component appears here in all its variants.
 * When you add or change a design-system component, update this page.
 */

const swatches: Array<{ name: string; swatch: string; use: string }> = [
  { name: 'forest-800', swatch: 'bg-forest-800', use: 'Deep brand surface' },
  { name: 'forest-600', swatch: 'bg-forest-600', use: 'Primary' },
  { name: 'forest-50', swatch: 'bg-forest-50', use: 'Primary tint' },
  { name: 'paper', swatch: 'bg-paper border border-line', use: 'Background' },
  { name: 'surface', swatch: 'bg-surface', use: 'Secondary surface' },
  { name: 'line', swatch: 'bg-line', use: 'Borders' },
  { name: 'ink', swatch: 'bg-ink', use: 'Text' },
  { name: 'ink-soft', swatch: 'bg-ink-soft', use: 'Secondary text' },
  { name: 'pending', swatch: 'bg-pending', use: 'Pending' },
  { name: 'critical', swatch: 'bg-critical', use: 'Critical' },
  { name: 'done', swatch: 'bg-done', use: 'Completed' },
];

const typeScale: Array<{ cls: string; name: string; sample: string }> = [
  { cls: 'text-display', name: 'display 40px', sample: 'Connecting Citizens.' },
  { cls: 'text-title', name: 'title 28px', sample: 'Page title' },
  { cls: 'text-headline', name: 'headline 20px', sample: 'Section heading' },
  { cls: 'text-body-lg', name: 'body-lg 18px', sample: 'Large body text for workers' },
  { cls: 'text-body', name: 'body 16px', sample: 'Default body text for everything else' },
  { cls: 'text-caption', name: 'caption 14px', sample: 'Captions, badges and tab labels. Nothing is smaller.' },
];

const statuses: IssueStatus[] = ['reported', 'under_review', 'assigned', 'in_progress', 'awaiting_verification', 'resolved'];
const priorities: Severity[] = ['critical', 'high', 'medium', 'low'];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="mb-4 border-b border-line pb-2 text-headline">{title}</h2>
      {children}
    </section>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap items-center gap-3">{children}</div>;
}

export function DesignSystem() {
  const { t, translate } = useLanguage();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [dangerOpen, setDangerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');

  const fakeSave = () => {
    setSaving(true);
    window.setTimeout(() => setSaving(false), 1500);
  };

  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-0 z-10 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex h-header max-w-5xl items-center justify-between gap-2 px-4">
          <Logo />
          <div className="flex items-center gap-2">
            <LanguageSwitcher compact />
            <ButtonLink to="/" variant="secondary" size="sm" icon={<ArrowLeft size={18} aria-hidden="true" />}>
              {t('common.back')}
            </ButtonLink>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <PageHeading
          title={translate('Design system')}
          subtitle="Shared tokens and components. Switch the language above to see translated navigation and buttons."
        />

        <Section title="Colour">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {swatches.map((s) => (
              <div key={s.name}>
                <div className={`h-14 rounded-control ${s.swatch}`} />
                <p className="mt-1.5 text-caption font-semibold">{s.name}</p>
                <p className="text-caption text-ink-soft">{s.use}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Typography">
          <Card className="flex flex-col gap-4">
            {typeScale.map((s) => (
              <div key={s.cls} className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-6">
                <span className="w-32 shrink-0 text-caption text-ink-soft">{s.name}</span>
                <span className={s.cls}>{s.sample}</span>
              </div>
            ))}
          </Card>
        </Section>

        <Section title="Radius and shadow">
          <Row>
            {[
              ['rounded-control shadow-card', 'control · card shadow'],
              ['rounded-card shadow-raised', 'card · raised shadow'],
              ['rounded-dialog shadow-dialog', 'dialog · dialog shadow'],
            ].map(([cls, label]) => (
              <div key={label} className={`flex h-20 w-40 items-center justify-center border border-line bg-white text-center text-caption ${cls}`}>
                {label}
              </div>
            ))}
          </Row>
        </Section>

        <Section title="Buttons">
          <div className="flex flex-col gap-4">
            <Row>
              <Button icon={<Plus size={20} aria-hidden="true" />}>Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger" icon={<Trash2 size={20} aria-hidden="true" />}>
                {t('common.delete')}
              </Button>
              <Button disabled>Disabled</Button>
              <Button loading={saving} onClick={fakeSave} icon={<Save size={20} aria-hidden="true" />}>
                {t('common.save')}
              </Button>
            </Row>
            <Row>
              <Button size="sm">Small 40px</Button>
              <Button size="md">Medium 44px</Button>
              <Button size="lg">Large 56px</Button>
            </Row>
            <Button size="lg" fullWidth>
              {t('common.submit')} (full width)
            </Button>
            <Row>
              <span className="text-caption text-ink-soft">Icon buttons</span>
              <IconButton icon={Bell} label="Notifications" size="sm" />
              <IconButton icon={Bell} label="Notifications" />
              <IconButton icon={Bell} label="Notifications" variant="secondary" />
              <IconButton icon={Plus} label="Add" variant="primary" />
              <IconButton icon={Plus} label="Add" variant="primary" size="lg" />
            </Row>
          </div>
        </Section>

        <Section title="Form controls">
          <div className="grid gap-4 md:grid-cols-2">
            <Input
              label="Your name"
              placeholder="Ananya Rao"
              value={name}
              onChange={(e) => setName(e.target.value)}
              hint="Shown on your reports."
              required
            />
            <Input label="Phone number" defaultValue="12345" error="Enter a 10-digit phone number." />
            <Select
              label="Category"
              placeholder="Choose a category"
              hint="Pick the closest match."
              options={[
                { value: 'pothole', label: 'Pothole' },
                { value: 'drainage', label: 'Drainage' },
                { value: 'streetlight', label: 'Streetlight' },
              ]}
            />
            <Select label="Ward" error="Choose a ward." placeholder="Choose a ward" options={[{ value: '80', label: 'Ward 80' }]} />
            <Textarea label="Describe the problem" placeholder="What did you notice?" className="md:col-span-2" />
            <Input label="Large input (worker)" size="lg" placeholder="Large touch target" />
            <Select label="Large select (worker)" size="lg" options={[{ value: 'a', label: 'Option A' }]} />
            <Input label="Disabled" disabled defaultValue="Cannot edit" />
          </div>
        </Section>

        <Section title="Badges">
          <div className="flex flex-col gap-3">
            <Row>
              {statuses.map((s) => (
                <StatusBadge key={s} status={s} />
              ))}
            </Row>
            <Row>
              {priorities.map((p) => (
                <PriorityBadge key={p} priority={p} />
              ))}
              <Badge>Neutral</Badge>
            </Row>
          </div>
        </Section>

        <Section title="Cards">
          <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard label="Total" value={24} icon={Building2} hint="This month" />
            <StatCard label="Pending" value={9} tone="pending" icon={Bell} />
            <StatCard label="Critical" value={2} tone="critical" icon={AlertTriangle} />
            <StatCard label="Resolved" value={13} tone="done" />
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <InfoCard
              icon={Building2}
              title="Roads & Potholes"
              description="Road surfaces, potholes and footpaths."
              action={
                <Button size="sm" variant="secondary">
                  View department
                </Button>
              }
            />
            <InfoCard icon={AlertTriangle} tone="critical" title="Needs attention" description="Two critical issues have no worker assigned." />
          </div>
        </Section>

        <Section title="Navigation items">
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="!p-3">
              <p className="mb-2 px-1 text-caption text-ink-soft">Sidebar (active, link, soon)</p>
              <ul className="flex flex-col gap-1">
                <li>
                  <NavItem variant="sidebar" label={t('nav.dashboard')} icon={Building2} to="/design-system" />
                </li>
                <li>
                  <NavItem variant="sidebar" label={t('nav.home')} icon={Inbox} to="/" />
                </li>
                <li>
                  <NavItem variant="sidebar" label={t('nav.analytics')} icon={Bell} soonLabel={t('common.soon')} />
                </li>
              </ul>
            </Card>
            <Card className="!p-3">
              <p className="mb-2 px-1 text-caption text-ink-soft">Tab, md and lg (worker)</p>
              <div className="flex h-nav gap-1">
                <div className="flex-1">
                  <NavItem variant="tab" label={t('nav.home')} icon={Inbox} to="/design-system" />
                </div>
                <div className="flex-1">
                  <NavItem variant="tab" label={t('nav.alerts')} icon={Bell} to="/" />
                </div>
                <div className="flex-1">
                  <NavItem variant="tab" label={t('nav.report')} icon={Plus} soonLabel={t('common.soon')} />
                </div>
              </div>
              <div className="mt-2 flex h-nav-lg gap-1">
                <div className="flex-1">
                  <NavItem variant="tab" size="lg" label={t('nav.tasks')} icon={Inbox} to="/design-system" />
                </div>
                <div className="flex-1">
                  <NavItem variant="tab" size="lg" label={t('nav.completed')} icon={Bell} soonLabel={t('common.soon')} />
                </div>
              </div>
            </Card>
          </div>
        </Section>

        <Section title="Section heading">
          <SectionHeading title="Problems near you" linkTo="/design-system" linkLabel="See all" />
        </Section>

        <Section title="Notifications">
          <div className="flex max-w-xl flex-col gap-3">
            {/* One example per event, so every icon and colour is visible. */}
            {[...new Map(seedNotifications.filter((n) => n.event).map((n) => [n.event, n])).values()].map((n) => (
              <NotificationItem key={n.id} notification={n} />
            ))}
            <NotificationItem
              notification={{ ...seedNotifications[0], id: 'demo', title: 'Tappable item', read: false, createdAt: new Date().toISOString() }}
              onSelect={() => setConfirmOpen(true)}
            />
          </div>
        </Section>

        <Section title="Empty and loading states">
          <div className="grid gap-4 md:grid-cols-2">
            <EmptyState
              icon={Inbox}
              title="No reports yet"
              message="Problems you report will show up here."
              action={<Button icon={<Plus size={20} aria-hidden="true" />}>Report a problem</Button>}
            />
            <Card>
              <LoadingState />
            </Card>
          </div>
        </Section>

        <Section title="Progress bar">
          <div className="flex max-w-sm flex-col gap-3">
            <ProgressBar value={30} label="Example progress, 30 percent" />
            <ProgressBar value={80} label="Example progress, 80 percent" />
          </div>
        </Section>

        <Section title="Copy button">
          <Row>
            <CopyButton value="NS-20261122-K7M2" />
            <CopyButton value="NS-P2-4821" label="Copy token" copiedLabel="Token copied" size="md" />
          </Row>
        </Section>

        <Section title="Confirmation dialog">
          <Row>
            <Button variant="secondary" onClick={() => setConfirmOpen(true)}>
              Open confirmation
            </Button>
            <Button variant="danger" onClick={() => setDangerOpen(true)}>
              Open destructive confirmation
            </Button>
          </Row>
        </Section>
      </main>

      <ConfirmDialog
        open={confirmOpen}
        title="Submit this report?"
        message="Your report will be sent to the municipal team for review."
        confirmLabel={t('common.submit')}
        onConfirm={() => setConfirmOpen(false)}
        onCancel={() => setConfirmOpen(false)}
      />
      <ConfirmDialog
        open={dangerOpen}
        tone="danger"
        title="Delete this report?"
        message="This cannot be undone."
        confirmLabel={t('common.delete')}
        onConfirm={() => setDangerOpen(false)}
        onCancel={() => setDangerOpen(false)}
      />
    </div>
  );
}
