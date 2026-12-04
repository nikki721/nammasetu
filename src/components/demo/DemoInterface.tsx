import { Bell, Camera, Check, ChevronRight, ClipboardList, HardHat, MapPin, ScanLine, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';
import { Badge, StatusBadge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';
import { agents, issueId, labels, priority, type SceneId } from './story';
import { completionPhoto, originalPhoto } from './DemoMedia';

type Text = (copy: readonly [string, string]) => string;
interface DemoInterfaceProps {
  scene: SceneId;
  phase: number;
  text: Text;
  advance: (phase: number) => void;
}

function Panel({ title, icon, children, wide }: { title: string; icon: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? 'demo-panel demo-panel-wide' : 'demo-panel demo-phone'}>
      <div className="demo-panel-header">
        {icon}
        <span>{title}</span>
      </div>
      <div className="demo-panel-body">{children}</div>
    </div>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function Photo({ src, alt }: { src: string; alt: string }) {
  return <img className="demo-proof" src={src} alt={alt} width="724" height="543" decoding="async" loading="lazy" />;
}

export function DemoInterface({ scene, phase, text, advance }: DemoInterfaceProps) {
  const place = (
    <p className="demo-place">
      <MapPin size={17} aria-hidden="true" />
      {text(labels.bengaluru)}
    </p>
  );
  if (scene === 'capture') {
    return (
      <Panel title="NammaSetu" icon={<Camera size={19} aria-hidden="true" />}>
        {phase < 2 ? (
          <>
            <h2>{text(labels.open)}</h2>
            <Button fullWidth onClick={() => advance(2)} icon={<Camera size={18} aria-hidden="true" />}>
              {text(labels.report)}
            </Button>
          </>
        ) : phase < 4 ? (
          <>
            <h2>{text(labels.report)}</h2>
            <Photo src={originalPhoto} alt={text(labels.pothole)} />
            <Button fullWidth onClick={() => advance(4)}>
              {text(labels.capture)}
            </Button>
          </>
        ) : (
          <>
            <Badge tone="done">{text(labels.preview)}</Badge>
            <Photo src={originalPhoto} alt={text(labels.pothole)} />
            {place}
          </>
        )}
      </Panel>
    );
  }

  if (scene === 'submit') {
    return (
      <Panel title={text(labels.report)} icon={<ClipboardList size={19} aria-hidden="true" />}>
        <dl className="demo-fields">
          <Detail label={text(labels.category)}>{text(labels.pothole)}</Detail>
          <Detail label={text(labels.location)}>{text(labels.bengaluru)}</Detail>
          <Detail label={text(labels.description)}>{text(labels.detail)}</Detail>
        </dl>
        {phase < 4 ? (
          <Button fullWidth onClick={() => advance(4)}>
            {text(labels.submit)}
          </Button>
        ) : phase < 5 ? (
          <p role="status">{text(labels.submitting)}</p>
        ) : (
          <div className="demo-receipt">
            <Check size={19} aria-hidden="true" />
            <span>
              {text(labels.submitted)}
              <strong>{issueId}</strong>
            </span>
          </div>
        )}
      </Panel>
    );
  }

  if (scene === 'analyse') {
    return (
      <Panel wide title={text(labels.analysis)} icon={<Sparkles size={19} aria-hidden="true" />}>
        <p className="demo-muted">{text(labels.simulation)}</p>
        <ol className="demo-agents">
          {agents.map((agent, index) => (
            <li
              key={agent[0]}
              data-status={phase > index ? 'done' : phase === index ? 'active' : undefined}
              aria-current={phase === index ? 'step' : undefined}
            >
              {phase > index ? <Check size={16} aria-hidden="true" /> : <ScanLine size={16} aria-hidden="true" />}
              {text(agent)}
            </li>
          ))}
        </ol>
        {phase < 6 && (
          <Button variant="secondary" fullWidth onClick={() => advance(6)}>
            {text(labels.showResult)}
          </Button>
        )}
        {phase >= 6 && (
          <dl className="demo-fields demo-fields-grid">
            <Detail label={text(labels.detected)}>{text(labels.pothole)}</Detail>
            <Detail label={text(labels.severity)}>{text(labels.high)}</Detail>
            <Detail label={text(labels.priority)}>
              {priority}
              <ProgressBar value={88} label={text(labels.priority)} />
            </Detail>
            <Detail label={text(labels.token)}>NS-P2-0001</Detail>
            <Detail label={text(labels.department)}>{text(labels.roads)}</Detail>
          </dl>
        )}
      </Panel>
    );
  }

  if (scene === 'coordinate') {
    return (
      <Panel wide title={text(labels.operations)} icon={<ClipboardList size={19} aria-hidden="true" />}>
        <div className="demo-register">
          <div>
            <h2>{text(labels.register)}</h2>
            <span>{issueId}</span>
          </div>
          <Badge tone="pending">{priority}</Badge>
        </div>
        <Photo src={originalPhoto} alt={text(labels.pothole)} />
        {place}
        <dl className="demo-fields demo-fields-grid">
          <Detail label={text(labels.severity)}>{text(labels.high)}</Detail>
          <Detail label={text(labels.department)}>{text(labels.roads)}</Detail>
        </dl>
        {phase < 3 ? (
          <Button fullWidth onClick={() => advance(3)}>
            {text(labels.review)}
          </Button>
        ) : phase < 5 ? (
          <>
            <Badge tone="done">{text(labels.reviewed)}</Badge>
            <Button fullWidth onClick={() => advance(5)}>
              {text(labels.assign)}
            </Button>
          </>
        ) : (
          <Badge tone="done">{text(labels.assigned)}</Badge>
        )}
      </Panel>
    );
  }

  if (scene === 'accept') {
    return (
      <Panel title={text(labels.myTasks)} icon={<HardHat size={19} aria-hidden="true" />}>
        <Badge tone="pending">
          {text(labels.priority)} · {priority}
        </Badge>
        <h2>{text(labels.task)}</h2>
        {place}
        <p>{text(labels.instructions)}</p>
        {phase < 4 ? (
          <Button fullWidth onClick={() => advance(4)}>
            {text(labels.accept)}
          </Button>
        ) : (
          <StatusBadge status="in_progress" />
        )}
      </Panel>
    );
  }

  if (scene === 'repair') {
    return (
      <Panel title={phase >= 4 ? text(labels.operations) : text(labels.myTasks)} icon={<HardHat size={19} aria-hidden="true" />}>
        <h2>{text(labels.task)}</h2>
        <Photo src={phase < 2 ? originalPhoto : completionPhoto} alt={text(phase < 2 ? labels.before : labels.after)} />
        {phase < 4 ? (
          <Button fullWidth onClick={() => advance(4)}>
            {text(labels.upload)}
          </Button>
        ) : phase < 6 ? (
          <>
            <Badge tone="pending">{text(labels.verification)}</Badge>
            <Button fullWidth onClick={() => advance(6)}>
              {text(labels.approve)}
            </Button>
          </>
        ) : (
          <StatusBadge status="resolved" />
        )}
      </Panel>
    );
  }

  if (scene === 'result') {
    return (
      <Panel wide title={text(labels.notifications)} icon={<Bell size={19} aria-hidden="true" />}>
        <div className="demo-receipt">
          <Check size={20} aria-hidden="true" />
          <span>
            {text(labels.notification)}
            <strong>{issueId}</strong>
          </span>
        </div>
        <div className="demo-comparison">
          {(
            [
              [originalPhoto, labels.before],
              [completionPhoto, labels.after],
            ] as const
          ).map(([src, caption]) => (
            <figure key={src}>
              <Photo src={src} alt={text(caption)} />
              <figcaption>{text(caption)}</figcaption>
            </figure>
          ))}
        </div>
        <p className="demo-impact">
          {text(labels.impact)} <ChevronRight size={18} aria-hidden="true" />
        </p>
      </Panel>
    );
  }

  return null;
}
