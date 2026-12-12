import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { SceneId } from './story';

const asset = (name: string) => `${import.meta.env.BASE_URL}demo/${name}.webp`;
export const originalPhoto = asset('pothole');
export const completionPhoto = asset('completed');

// Add approved local video paths here. Keep the poster so slow or unsupported clients still see the story.
const footage: Partial<Record<SceneId, string>> = {};

const posters: Record<SceneId, string> = {
  problem: `${import.meta.env.BASE_URL}images/bengaluru-street.webp`,
  capture: asset('capture'),
  submit: originalPhoto,
  analyse: originalPhoto,
  coordinate: originalPhoto,
  accept: asset('worker'),
  repair: asset('worker'),
  result: completionPhoto,
  vision: asset('garden'),
};

export function DemoMedia({ scene, phase, playing, progress }: { scene: SceneId; phase: number; playing: boolean; progress: number }) {
  const [failedSource, setFailedSource] = useState<string>();
  const [lastPoster, setLastPoster] = useState<string>();
  const video = useRef<HTMLVideoElement>(null);
  const source = footage[scene];
  const videoFailed = !!source && failedSource === source;
  const poster = scene === 'problem' && phase >= 3 ? originalPhoto : posters[scene];

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    if (playing) void element.play().catch(() => {});
    else element.pause();
  }, [playing, source, videoFailed]);

  if (scene === 'vision' && (!source || videoFailed)) {
    return (
      <div className="demo-montage" aria-hidden="true">
        {['footpath', 'green-street', 'community', 'garden'].map((name) => (
          <img key={name} src={asset(name)} width="724" height="543" loading="lazy" decoding="async" alt="" />
        ))}
      </div>
    );
  }

  return (
    <div className="demo-media" aria-hidden="true"
      style={lastPoster && lastPoster !== poster ? { backgroundImage: `url("${lastPoster}")` } : undefined}>
      {source && !videoFailed ? (
        <video key={source} ref={video} src={source} poster={poster} preload="none" playsInline muted onError={() => setFailedSource(source)} />
      ) : (
        <img
          key={poster}
          src={poster}
          onLoad={event => {
            if (matchMedia('(prefers-reduced-motion: reduce)').matches) setLastPoster(poster);
            else event.currentTarget.classList.add('demo-photo-ready');
          }}
          onAnimationEnd={() => setLastPoster(poster)}
          width="1200"
          height="900"
          loading={scene === 'problem' ? 'eager' : 'lazy'}
          decoding="async"
          alt=""
          style={{ '--demo-image-scale': 1.015 + progress * 0.045 } as CSSProperties}
        />
      )}
    </div>
  );
}
