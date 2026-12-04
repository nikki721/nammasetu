import { ArrowRight, Captions, ChevronLeft, ChevronRight, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { DemoInterface } from '../components/demo/DemoInterface';
import { DemoMedia } from '../components/demo/DemoMedia';
import { labels, line, scenes } from '../components/demo/story';
import { useNarration } from '../components/demo/useNarration';
import { LanguageSwitcher } from '../components/layout/LanguageSwitcher';
import { Logo } from '../components/layout/Logo';
import { Button, ButtonLink } from '../components/ui/Button';
import { useLanguage } from '../hooks/useLanguage';
import './product-demo.css';

const last = scenes.length - 1;
const phaseCount = 7;
const chapterNumber = (index: number) => String(index + 1).padStart(2, '0');

export function ProductDemo() {
  const { language } = useLanguage();
  const text = (copy: readonly [string, string]) => line(copy, language);
  const [cursor, setCursor] = useState({ index: 0, elapsed: 0 });
  const [playing, setPlaying] = useState(false);
  const [captions, setCaptions] = useState(true);
  const [muted, setMuted] = useState(true);
  const [take, setTake] = useState(0);
  const scene = scenes[cursor.index];
  const progress = Math.min(1, cursor.elapsed / (scene.duration * 1000));
  const phase = Math.min(phaseCount - 1, Math.floor(progress * phaseCount));
  const finished = cursor.index === last && progress === 1;
  const active = playing && !finished;
  const narration = text(scene.narration);
  const voice = useNarration(language, narration, muted, active, take);

  useEffect(() => {
    if (!active) return;
    let previous = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const delta = now - previous;
      previous = now;
      setCursor(({ index, elapsed }) => {
        const duration = scenes[index].duration * 1000;
        const next = elapsed + delta;
        if (next < duration || index === last) return { index, elapsed: Math.min(next, duration) };
        return { index: index + 1, elapsed: 0 };
      });
    }, 80);
    return () => window.clearInterval(timer);
  }, [active]);

  function select(index: number) {
    setCursor({ index, elapsed: 0 });
    setTake((value) => value + 1);
    if (finished) setPlaying(false);
  }

  function togglePlayback() {
    if (finished) {
      select(0);
      setPlaying(true);
    } else {
      setPlaying(!playing);
    }
  }

  function advance(nextPhase: number) {
    setCursor((current) => ({
      ...current,
      elapsed: Math.max(current.elapsed, Math.ceil((scenes[current.index].duration * 1000 * nextPhase) / phaseCount)),
    }));
  }

  return (
    <div className="demo-page">
      <header className="demo-top">
        <div className="demo-identity">
          <Logo />
          <span>{text(labels.demo)}</span>
        </div>
        <LanguageSwitcher compact />
      </header>

      <main className="demo-main">
        <div className="demo-stage" data-scene={scene.id}>
          <DemoMedia key={`${scene.id}-${take}`} scene={scene.id} phase={phase} playing={active} progress={progress} />
          <div className="demo-shade" aria-hidden="true" />
          <div className="demo-scene" key={scene.id}>
            <div className="demo-editorial">
              <span className="demo-kicker">
                <span aria-hidden="true" />
                {chapterNumber(cursor.index)} / {String(scenes.length).padStart(2, '0')} &nbsp; {text(scene.short)}
              </span>
              {scene.id === 'vision' && <div className="demo-brand">NammaSetu</div>}
              <h1>{text(scene.title)}</h1>
              {scene.id === 'problem' && (
                <p className="demo-lead">
                  {text(['What if reporting them could actually change something?', 'ಅವುಗಳನ್ನು ವರದಿ ಮಾಡಿದರೆ ನಿಜವಾಗಿಯೂ ಏನಾದರೂ ಬದಲಾಗಬಹುದೇ?'])}
                </p>
              )}
              {scene.id === 'problem' && (
                <div className="demo-brand">
                  <Logo />
                </div>
              )}
              {scene.id === 'problem' && (
                <Button
                  size="lg"
                  onClick={togglePlayback}
                  icon={active ? <Pause size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}
                >
                  {text(active ? labels.pause : labels.play)}
                </Button>
              )}
              {scene.id === 'vision' && (
                <>
                  <p className="demo-lead">{text(labels.tagline)}</p>
                  <ButtonLink to="/get-started" size="lg" icon={<ArrowRight size={20} aria-hidden="true" />}>
                    {text(labels.explore)}
                  </ButtonLink>
                </>
              )}
            </div>
            <DemoInterface scene={scene.id} phase={phase} text={text} advance={advance} />
          </div>
          <div className="demo-caption-area">
            {captions && (
              <p className="demo-caption" lang={language}>
                {narration}
              </p>
            )}
          </div>
        </div>

        <div className="demo-console">
          <div className="demo-control-row" role="group" aria-label={text(labels.playback)}>
            <div className="demo-transport">
              <Button variant="ghost" onClick={() => select(0)} aria-label={text(labels.restart)} title={text(labels.restart)} className="demo-icon">
                <RotateCcw size={19} aria-hidden="true" />
              </Button>
              <Button
                variant="ghost"
                disabled={cursor.index === 0}
                onClick={() => select(cursor.index - 1)}
                aria-label={text(labels.previous)}
                title={text(labels.previous)}
                className="demo-icon"
              >
                <ChevronLeft size={23} aria-hidden="true" />
              </Button>
              <Button onClick={togglePlayback} icon={active ? <Pause size={19} aria-hidden="true" /> : <Play size={19} aria-hidden="true" />}>
                {text(active ? labels.pause : labels.play)}
              </Button>
              <Button
                variant="ghost"
                disabled={cursor.index === last}
                onClick={() => select(cursor.index + 1)}
                aria-label={text(labels.next)}
                title={text(labels.next)}
                className="demo-icon"
              >
                <ChevronRight size={23} aria-hidden="true" />
              </Button>
            </div>
            <div className="demo-preferences">
              <Button
                variant="ghost"
                className="demo-toggle"
                aria-pressed={captions}
                onClick={() => setCaptions(!captions)}
                icon={<Captions size={19} aria-hidden="true" />}
              >
                {text(labels.captions)}
              </Button>
              <Button
                variant="ghost"
                className="demo-toggle"
                aria-pressed={!muted}
                onClick={() => {
                  if (muted && !voice.available) setCaptions(true);
                  setMuted(!muted);
                }}
                icon={muted ? <VolumeX size={19} aria-hidden="true" /> : <Volume2 size={19} aria-hidden="true" />}
              >
                {text(labels.narration)}
              </Button>
            </div>
          </div>
          <div
            className="demo-meter"
            role="progressbar"
            aria-label={text(labels.progress)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.floor(progress * 100)}
          >
            <span style={{ width: `${progress * 100}%` }} />
          </div>
          {!muted && (!voice.available || voice.failed) && (
            <p className="demo-voice" role="status">
              {text(voice.failed ? labels.speechFailed : labels.voiceUnavailable)}
            </p>
          )}
          <nav aria-label={text(labels.timeline)}>
            <ol className="demo-timeline">
              {scenes.map((chapter, index) => (
                <li key={chapter.id}>
                  <button
                    type="button"
                    onClick={() => select(index)}
                    aria-current={cursor.index === index ? 'step' : undefined}
                    data-visited={cursor.index > index}
                  >
                    <span>{chapterNumber(index)}</span>
                    <span>{text(chapter.short)}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </div>
        <p className="demo-disclosure">{text(labels.filmed)}</p>
      </main>
    </div>
  );
}
