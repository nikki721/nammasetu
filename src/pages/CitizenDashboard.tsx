import { Camera, ChevronRight, FileText, MapPin } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { InitiativeCard } from '../components/citizen/InitiativeCard';
import { NearbyIssueCard } from '../components/citizen/NearbyIssueCard';
import { ReportStats } from '../components/citizen/ReportStats';
import { SectionHeading } from '../components/layout/SectionHeading';
import { Badge } from '../components/ui/Badge';
import { ButtonLink } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { NotificationItem } from '../components/ui/NotificationItem';
import { useCitizenData } from '../hooks/useCitizenData';
import { useLanguage } from '../hooks/useLanguage';
import { useNotifications } from '../hooks/useNotifications';
import { useSession } from '../hooks/useSession';
import { initials } from '../utils';

/** Citizen home: welcome, profile, big report button, report counts, nearby issues, notifications, community. */
export function CitizenDashboard() {
  const { user } = useSession();
  const { translate, t } = useLanguage();
  const { locality, counts, nearby, initiatives } = useCitizenData();
  const { notifications, unreadCount: unread, markRead } = useNotifications();
  const navigate = useNavigate();
  const firstName = user?.name.split(' ')[0] ?? 'friend';

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-start">
      {/* 1. Welcome, 2. profile, 3. current locality */}
      <section
        aria-labelledby="welcome-heading"
        className="grid gap-5 rounded-dialog bg-forest-800 p-5 text-white sm:p-7 lg:col-span-2 lg:grid-cols-2 lg:items-center"
      >
        <div>
          <h1 id="welcome-heading" className="text-title">
            {translate('Namaste,')} {firstName}
          </h1>
          <p className="mt-2 text-forest-100">{translate("Let's keep {locality} clean and safe.", { locality: locality.name })}</p>
        </div>
        <ButtonLink
          to="/citizen/report"
          size="lg"
          fullWidth
          className="!bg-white !text-forest-800 hover:!bg-forest-100 lg:col-start-1 lg:row-start-2 lg:w-fit"
          icon={<Camera size={24} aria-hidden="true" />}
        >
          {t('citizen.reportIssue')}
        </ButtonLink>
        <Card className="!p-0 text-ink lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <ProfileLink name={user?.name ?? t('role.citizen')} locality={locality.name} ward={locality.ward} city={locality.city} />
        </Card>
      </section>

      <div className="contents lg:flex lg:flex-col lg:gap-6">
        <section className="dashboard-panel">
          <SectionHeading title={translate('My Reports')} />
          <ReportStats {...counts} />
          <ButtonLink
            to="/citizen/my-reports"
            variant="secondary"
            size="lg"
            fullWidth
            className="mt-3"
            icon={<FileText size={22} aria-hidden="true" />}
          >
            {translate('Open My Reports')}
          </ButtonLink>
        </section>

        {/* 10. Notifications */}
        <section className="dashboard-panel">
          <SectionHeading
            title={translate('Recent updates')}
            badge={unread > 0 ? <Badge tone="pending">{translate('{count} new', { count: unread })}</Badge> : undefined}
            linkTo="/citizen/notifications"
          />
          <div className="flex flex-col gap-3">
            {notifications.slice(0, 3).map((n) => (
              <NotificationItem
                key={n.id}
                notification={n}
                onSelect={(item) => {
                  markRead(item.id);
                  navigate(item.issueId ? `/citizen/my-reports/${item.issueId}` : '/citizen/community');
                }}
              />
            ))}
          </div>
        </section>
      </div>
      <div className="contents lg:flex lg:flex-col lg:gap-6">
        {/* 9. Nearby issues */}
        <section className="dashboard-panel">
          <SectionHeading title={translate('Problems near you')} linkTo="/citizen/explore" linkLabel={translate('See all')} />
          {nearby.length === 0 ? (
            <EmptyState
              icon={MapPin}
              title={translate('All clear nearby')}
              message={translate('No open problems have been reported close to you.')}
            />
          ) : (
            <div className="flex flex-col gap-3">
              {nearby.slice(0, 3).map(({ issue, distanceKm }) => (
                <NearbyIssueCard key={issue.id} issue={issue} distanceKm={distanceKm} />
              ))}
            </div>
          )}
        </section>

        {/* 11. Community initiatives */}
        <section className="dashboard-panel">
          <SectionHeading title={translate('Community initiatives')} linkTo="/citizen/community" linkLabel={translate('See all')} />
          <div className="flex flex-col gap-3">
            {initiatives.slice(0, 2).map((initiative) => (
              <InitiativeCard key={initiative.id} initiative={initiative} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function ProfileLink({ name, locality, ward, city }: { name: string; locality: string; ward: string; city: string }) {
  const { translate } = useLanguage();
  return (
    <Link to="/citizen/profile" className="flex items-center gap-3 rounded-card p-4 transition-colors hover:bg-surface sm:p-5">
      <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-forest-600 text-headline text-white">
        {initials(name)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-body-lg font-semibold leading-snug">{name}</span>
        <span className="mt-0.5 flex items-start gap-1 text-caption text-ink-soft">
          <MapPin size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            {translate('You are in')} {locality}, {ward}, {city}
          </span>
        </span>
      </span>
      <ChevronRight size={22} className="shrink-0 text-ink-faint" aria-hidden="true" />
      <span className="sr-only">{translate('Open profile')}</span>
    </Link>
  );
}
