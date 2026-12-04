import { useLanguage } from '../../../hooks/useLanguage';
import { AlertCircle, Camera, Check, CheckCircle2, ImagePlus, Lightbulb, RefreshCw, Trash2, X } from 'lucide-react';
import { useRef, useState, type DragEvent, type ReactNode } from 'react';
import { photoTips } from '../../../data/reportCategories';
import { useObjectUrl } from '../../../hooks/useObjectUrl';
import type { IssueCategory } from '../../../types';
import { categoryLabel, cn } from '../../../utils';
import { ACCEPT_ATTR, formatBytes, ImageError, MAX_FILE_MB, processImage, validateImageFile, type ReportPhoto } from '../../../utils/image';
import { Button } from '../../ui/Button';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { ProgressBar } from '../../ui/ProgressBar';

interface PhotoPickerProps {
  value: ReportPhoto | null;
  category: IssueCategory | '';
  onChange: (photo: ReportPhoto | null) => void;
  /** Validation error from the form (for example "add a photo" when moving on without one). */
  error?: string;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** The simulated upload never finishes faster than this, so the progress is visible even for tiny files. */
const MIN_UPLOAD_MS = 1100;

/** Camera-style frame with corner brackets, so it is obvious this is where the photo of the problem goes. */
function Viewfinder({ children, active, className }: { children: ReactNode; active?: boolean; className?: string }) {
  const corner = cn('pointer-events-none absolute h-9 w-9 border-forest-600', active && 'border-forest-800');
  return (
    <div className={cn('relative aspect-[4/3] w-full overflow-hidden rounded-card bg-surface', className)}>
      {children}
      <span aria-hidden="true" className={cn(corner, 'left-3 top-3 rounded-tl-lg border-l-4 border-t-4')} />
      <span aria-hidden="true" className={cn(corner, 'right-3 top-3 rounded-tr-lg border-r-4 border-t-4')} />
      <span aria-hidden="true" className={cn(corner, 'bottom-3 left-3 rounded-bl-lg border-b-4 border-l-4')} />
      <span aria-hidden="true" className={cn(corner, 'bottom-3 right-3 rounded-br-lg border-b-4 border-r-4')} />
    </div>
  );
}

/**
 * Step 2 of the report form: large camera-style photo area with upload from the device or the camera,
 * drag and drop, simulated upload progress, preview, replace, remove and clear error messages.
 * The photo is processed (validated and scaled) here; it is only saved when the report is submitted.
 */
export function PhotoPicker({ value, category, onChange, error }: PhotoPickerProps) {
  const { translate, language } = useLanguage();
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const attempt = useRef(0); // lets Cancel ignore a result that arrives later
  const [uploading, setUploading] = useState<{ name: string; progress: number } | null>(null);
  const [problem, setProblem] = useState('');
  const [justAdded, setJustAdded] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const previewUrl = useObjectUrl(value?.blob);

  const what = category ? translate(categoryLabel[category]).toLowerCase() : translate('problem');
  const tip = (category && photoTips[category]) || photoTips.other;

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setProblem('');
    setJustAdded(false);
    const early = validateImageFile(file, language); // type and size problems are shown at once, no progress needed
    if (early) return setProblem(early);

    const mine = ++attempt.current;
    setUploading({ name: file.name || 'photo', progress: 0 });
    // Simulated progress: eases towards 90% while the photo is really being prepared, then completes.
    const timer = setInterval(() => setUploading((u) => (u ? { ...u, progress: Math.min(90, u.progress + (90 - u.progress) * 0.14 + 1.5) } : u)), 90);
    const [result] = await Promise.allSettled([processImage(file, language), wait(MIN_UPLOAD_MS)]);
    clearInterval(timer);
    if (mine !== attempt.current) return; // cancelled

    if (result.status === 'rejected') {
      setUploading(null);
      const reason = result.reason as unknown;
      return setProblem(
        reason instanceof ImageError ? reason.message : translate('Something went wrong while preparing that photo. Please try again.'),
      );
    }
    setUploading((u) => (u ? { ...u, progress: 100 } : u));
    await wait(300);
    if (mine !== attempt.current) return;
    setUploading(null);
    onChange(result.value);
    setJustAdded(true);
  }

  function cancelUpload() {
    attempt.current++;
    setUploading(null);
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    if (uploading) return;
    const files = e.dataTransfer.files;
    if (files.length > 1) {
      setProblem('Please add one photo at a time.');
      return;
    }
    void handleFile(files[0]);
  }

  const shownError = problem || error;
  const openCamera = () => cameraRef.current?.click();
  const openGallery = () => galleryRef.current?.click();
  const fileInput = (ref: typeof cameraRef, capture?: 'environment') => (
    <input
      ref={ref}
      type="file"
      accept={ACCEPT_ATTR}
      capture={capture}
      className="sr-only"
      tabIndex={-1}
      aria-hidden="true"
      onChange={(e) => {
        void handleFile(e.target.files?.[0]);
        e.target.value = ''; // allows choosing the same file again
      }}
    />
  );

  return (
    <div className="flex flex-col gap-4">
      {fileInput(cameraRef, 'environment')}
      {fileInput(galleryRef)}

      {uploading ? (
        <>
          <Viewfinder active>
            <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center" role="status">
              <Camera size={44} className="text-forest-600" aria-hidden="true" />
              <div className="w-full max-w-xs">
                <p className="truncate text-body font-semibold">
                  {uploading.progress >= 100 ? translate('Photo ready') : translate('Uploading photo…')}
                </p>
                <p className="mb-3 truncate text-caption text-ink-soft">{uploading.name}</p>
                <ProgressBar value={uploading.progress} label={translate('Photo upload progress')} />
                <p className="mt-2 text-caption font-semibold text-forest-700">{Math.round(uploading.progress)}%</p>
              </div>
            </div>
          </Viewfinder>
          <Button variant="secondary" size="lg" fullWidth icon={<X size={20} aria-hidden="true" />} onClick={cancelUpload}>
            {translate('Cancel')}
          </Button>
        </>
      ) : value ? (
        <>
          <Viewfinder>
            {previewUrl && (
              <img src={previewUrl} alt={translate('Your photo of the {category}', { category: what })} className="h-full w-full object-contain" />
            )}
            <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-forest-600 px-3 py-1.5 text-caption font-semibold text-white shadow-card">
              <Check size={16} aria-hidden="true" /> {translate('Photo added')}
            </span>
          </Viewfinder>
          <p className="break-all text-caption text-ink-soft">
            {value.name} · {value.width} × {value.height} · {formatBytes(value.blob.size)}
          </p>
          {justAdded && (
            <p role="status" className="flex items-center gap-1.5 text-body font-medium text-done-text">
              <CheckCircle2 size={20} aria-hidden="true" /> {translate('Your photo has been added.')}
            </p>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" size="lg" icon={<RefreshCw size={20} aria-hidden="true" />} onClick={openGallery}>
              {translate('Replace')}
            </Button>
            <Button variant="secondary" size="lg" icon={<Trash2 size={20} aria-hidden="true" />} onClick={() => setConfirmRemove(true)}>
              {translate('Remove')}
            </Button>
          </div>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={openCamera}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            aria-label={translate('Take or choose a photo of the {category}', { category: what })}
            className="block w-full rounded-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-600"
          >
            <Viewfinder
              active={dragging}
              className={cn(
                'border-2 border-dashed transition-colors',
                dragging ? 'border-forest-600 bg-forest-50' : 'border-line hover:bg-forest-50',
              )}
            >
              <span className="flex h-full flex-col items-center justify-center gap-3 px-8 text-center">
                <span className="flex h-20 w-20 items-center justify-center rounded-full bg-forest-600 text-white shadow-card">
                  <Camera size={40} aria-hidden="true" />
                </span>
                <span className="text-body-lg font-semibold text-ink">
                  {dragging ? translate('Drop the photo here') : translate('Photograph the {category}', { category: what })}
                </span>
                <span className="text-caption text-ink-soft">{translate('Take a photo of the real problem, or add one from your device')}</span>
              </span>
            </Viewfinder>
          </button>
          <div className="flex flex-col gap-3">
            <Button size="lg" fullWidth icon={<Camera size={22} aria-hidden="true" />} onClick={openCamera}>
              {translate('Take a photo')}
            </Button>
            <Button variant="secondary" size="lg" fullWidth icon={<ImagePlus size={22} aria-hidden="true" />} onClick={openGallery}>
              {translate('Upload from device')}
            </Button>
          </div>
          <p className="text-center text-caption text-ink-soft">{translate('JPG, PNG or WebP, up to {max} MB', { max: MAX_FILE_MB })}</p>
        </>
      )}

      {shownError && (
        <div role="alert" className="flex items-start gap-2 rounded-control bg-critical-bg p-3 text-body font-medium text-critical-text">
          <AlertCircle size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p>{translate(shownError)}</p>
        </div>
      )}

      <div className="rounded-card border border-line bg-white p-4">
        <p className="mb-2 flex items-center gap-2 text-body font-semibold">
          <Lightbulb size={18} className="text-forest-600" aria-hidden="true" /> {translate('Tips for a helpful photo')}
        </p>
        <ul className="flex flex-col gap-1.5 text-caption text-ink-soft">
          {[
            tip && translate(tip),
            translate('Stand 2 to 3 metres back so the whole problem and its surroundings are in view.'),
            translate('Use daylight if you can, and hold the phone steady.'),
            translate('Photograph the problem itself, not a selfie, a screenshot or someone else’s photo.'),
          ]
            .filter(Boolean)
            .map((t) => (
              <li key={t} className="flex gap-2">
                <Check size={16} className="mt-0.5 shrink-0 text-forest-600" aria-hidden="true" />
                <span>{t}</span>
              </li>
            ))}
        </ul>
      </div>

      <ConfirmDialog
        open={confirmRemove}
        title={translate('Remove this photo?')}
        message={translate('You will need to add a photo again before you can submit your report.')}
        confirmLabel={translate('Remove photo')}
        tone="danger"
        onCancel={() => setConfirmRemove(false)}
        onConfirm={() => {
          setConfirmRemove(false);
          setJustAdded(false);
          setProblem('');
          onChange(null);
        }}
      />
    </div>
  );
}
