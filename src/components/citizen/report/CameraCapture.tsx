import { useEffect, useId, useRef, useState } from 'react';
import { useLanguage } from '../../../hooks/useLanguage';
import { Button } from '../../ui/Button';
import { Dialog } from '../../ui/Dialog';

export function CameraCapture({ close, capture, fallback }: {
  close: () => void;
  capture: (file: File) => void;
  fallback: () => void;
}) {
  const { translate } = useLanguage();
  const title = useId();
  const video = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let disposed = false;
    let stream: MediaStream | undefined;
    const stop = () => stream?.getTracks().forEach(track => track.stop());
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1600 } }, audio: false })
      .then(media => {
        stream = media;
        if (disposed || !video.current) return stop();
        video.current.srcObject = media;
      }).catch(() => { if (!disposed) setFailed(true); });
    return () => { disposed = true; stop(); };
  }, []);

  function takePhoto() {
    const source = video.current;
    if (!source?.videoWidth || !source.videoHeight) return setFailed(true);
    const canvas = document.createElement('canvas');
    canvas.width = source.videoWidth;
    canvas.height = source.videoHeight;
    const context = canvas.getContext('2d');
    if (!context) return setFailed(true);
    context.drawImage(source, 0, 0);
    setReady(false);
    canvas.toBlob(blob => {
      if (!video.current) return;
      if (!blob) return setFailed(true);
      capture(new File([blob], 'report.jpg', { type: 'image/jpeg' }));
    }, 'image/jpeg', 0.92);
  }

  return (
    <Dialog open onClose={close} labelledBy={title}>
      <div className="grid gap-3 p-4">
        <h2 id={title} className="text-headline">{translate('Take a photo')}</h2>
        {failed ? <>
          <p role="alert">{translate('Camera unavailable. Choose a photo from your device.')}</p>
          <Button type="button" onClick={fallback}>{translate('Upload from device')}</Button>
        </> : <>
          <video autoPlay playsInline muted ref={video} onPlaying={() => setReady(true)} onError={() => setFailed(true)}
            className="max-h-[55vh] w-full rounded-control bg-surface" />
          <Button type="button" disabled={!ready} onClick={takePhoto}>{translate('Capture photo')}</Button>
        </>}
        <Button type="button" variant="secondary" onClick={close}>{translate('Cancel')}</Button>
      </div>
    </Dialog>
  );
}
