'use client';

import {
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type FormEvent,
} from 'react';
import {
  UploadCloud,
  FileText,
  Image as ImageIcon,
  X,
  AlertCircle,
  Loader2,
  LogIn,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { User } from 'firebase/auth';
import {
  CHECKRITE_REGIONS,
  type CheckriteRegion,
  type StoreBranch,
} from '@/lib/checkrite-data';
import { authFetch } from '@/lib/firebase';

const MAX_FILE_BYTES = 8 * 1024 * 1024;
const ACCEPTED_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export interface UploadedCatalogue {
  id: number;
  title: string;
  region: string;
  storeName: string;
  validUntil: string;
  notes: string | null;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  createdAt: string;
  isOwner: boolean;
}

interface CatalogueUploadModalProps {
  open: boolean;
  selectedStore: StoreBranch;
  user: User | null;
  signingIn: boolean;
  onSignIn: () => void;
  onUploaded: (catalogue: UploadedCatalogue) => void;
  onClose: () => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function CatalogueUploadForm({
  selectedStore,
  user,
  signingIn,
  onSignIn,
  onUploaded,
  onClose,
}: Omit<CatalogueUploadModalProps, 'open'>) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const [title, setTitle] = useState('');
  const [region, setRegion] = useState<CheckriteRegion>(selectedStore.region);
  const [storeName, setStoreName] = useState(selectedStore.name);
  const [validUntil, setValidUntil] = useState('31 Dec 2026');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Only revoke object URL on change/unmount — never call setState in this effect
  useEffect(() => {
    if (!previewUrl) return;
    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const clearSelectedFile = () => {
    setFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const selectFile = (candidate: File | null | undefined) => {
    if (!candidate) return;
    setError(null);
    if (!ACCEPTED_TYPES.has(candidate.type.toLowerCase())) {
      setError('Please choose a PDF, JPG, PNG, or WebP catalogue file.');
      return;
    }
    if (candidate.size > MAX_FILE_BYTES) {
      setError('File is larger than 8 MB. Please upload a smaller catalogue.');
      return;
    }
    setFile(candidate);
    if (candidate.type.startsWith('image/')) {
      setPreviewUrl(URL.createObjectURL(candidate));
    } else {
      setPreviewUrl(null);
    }
    if (!title.trim()) {
      const baseName = candidate.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
      setTitle(baseName.slice(0, 80));
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const dropped = e.dataTransfer.files?.[0];
    selectFile(dropped);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      setError('Please sign in first to publish a catalogue.');
      return;
    }
    if (!file) {
      setError('Please select a PDF or image file to upload.');
      return;
    }
    if (title.trim().length < 2) {
      setError('Please enter a catalogue title.');
      return;
    }
    if (!storeName.trim()) {
      setError('Please enter the store or branch name.');
      return;
    }
    if (!validUntil.trim()) {
      setError('Please enter when this catalogue expires.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', title.trim());
      formData.append('region', region);
      formData.append('storeName', storeName.trim());
      formData.append('validUntil', validUntil.trim());
      if (notes.trim()) formData.append('notes', notes.trim());

      const response = await authFetch('/api/catalogues', {
        method: 'POST',
        body: formData,
      });
      const payload = (await response.json()) as {
        catalogue?: UploadedCatalogue;
        error?: string;
      };

      if (!response.ok || !payload.catalogue) {
        setError(payload.error || 'Could not upload catalogue. Please try again.');
        return;
      }

      onUploaded(payload.catalogue);
      clearSelectedFile();
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Upload failed. Please check your connection and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-5 space-y-4">
      {!user && (
        <div className="rounded-xl bg-[#0B3878]/6 border border-[#0B3878]/20 p-3.5 flex items-center justify-between gap-3">
          <div className="text-xs text-slate-700">
            <p className="font-bold text-[#0B3878]">
              Sign in required to publish
            </p>
            <p className="mt-0.5 text-slate-600">
              Sign in with Google so you can upload and manage your catalogues.
            </p>
          </div>
          <button
            type="button"
            onClick={onSignIn}
            disabled={signingIn}
            className="min-h-[38px] px-3.5 rounded-xl bg-[#0B3878] hover:bg-[#072654] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-60"
          >
            <LogIn className="w-3.5 h-3.5" />
            {signingIn ? 'Signing in...' : 'Sign in'}
          </button>
        </div>
      )}

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        className={`rounded-2xl border-2 border-dashed p-5 text-center transition-colors cursor-pointer ${
          dragActive
            ? 'border-[#0B3878] bg-[#B2E84A]/15'
            : file
              ? 'border-[#8CC63F] bg-[#8CC63F]/8'
              : 'border-slate-300 bg-slate-50 hover:border-[#0B3878] hover:bg-slate-100/70'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,image/jpeg,image/png,image/webp"
          onChange={(e) => selectFile(e.target.files?.[0])}
          className="hidden"
        />

        {file ? (
          <div className="flex items-center gap-3 text-left">
            {previewUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={previewUrl}
                alt="Catalogue preview"
                className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-xl bg-[#E31E24]/10 text-[#E31E24] flex items-center justify-center shrink-0">
                <FileText className="w-7 h-7" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-extrabold text-slate-900 truncate">
                {file.name}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {formatFileSize(file.size)} ·{' '}
                {file.type === 'application/pdf' ? 'PDF Document' : 'Image'}
              </p>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                clearSelectedFile();
              }}
              aria-label="Remove selected file"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-[#E31E24] hover:bg-red-50 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-1.5">
            <div className="w-11 h-11 rounded-2xl bg-[#0B3878]/10 text-[#0B3878] flex items-center justify-center mx-auto">
              <UploadCloud className="w-6 h-6" />
            </div>
            <p className="text-sm font-extrabold text-slate-900">
              Drop your catalogue here, or click to browse
            </p>
            <p className="text-xs text-slate-500 inline-flex items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1">
                <FileText className="w-3.5 h-3.5" /> PDF
              </span>
              <span className="inline-flex items-center gap-1">
                <ImageIcon className="w-3.5 h-3.5" /> JPG / PNG / WebP
              </span>
              <span>· Max 8 MB</span>
            </p>
          </div>
        )}
      </div>

      {/* Fields */}
      <div className="space-y-3">
        <div>
          <label
            htmlFor="catalogue-title"
            className="block text-xs font-extrabold text-slate-700 mb-1"
          >
            Catalogue Title
          </label>
          <input
            id="catalogue-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={120}
            placeholder="e.g. Harrismith Real Festive Savings"
            className="w-full min-h-[42px] px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:bg-white focus:border-[#0B3878] focus:outline-none"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="catalogue-region"
              className="block text-xs font-extrabold text-slate-700 mb-1"
            >
              Region
            </label>
            <select
              id="catalogue-region"
              value={region}
              onChange={(e) => setRegion(e.target.value as CheckriteRegion)}
              className="w-full min-h-[42px] px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:bg-white focus:border-[#0B3878] focus:outline-none"
            >
              {CHECKRITE_REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="catalogue-valid-until"
              className="block text-xs font-extrabold text-slate-700 mb-1"
            >
              Valid Until
            </label>
            <input
              id="catalogue-valid-until"
              type="text"
              value={validUntil}
              onChange={(e) => setValidUntil(e.target.value)}
              maxLength={40}
              placeholder="e.g. 22 Dec 2026"
              className="w-full min-h-[42px] px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:bg-white focus:border-[#0B3878] focus:outline-none"
              required
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="catalogue-store"
            className="block text-xs font-extrabold text-slate-700 mb-1"
          >
            Store / Branch Name
          </label>
          <input
            id="catalogue-store"
            type="text"
            value={storeName}
            onChange={(e) => setStoreName(e.target.value)}
            maxLength={100}
            placeholder="e.g. Checkrite Harrismith"
            className="w-full min-h-[42px] px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:bg-white focus:border-[#0B3878] focus:outline-none"
            required
          />
        </div>

        <div>
          <label
            htmlFor="catalogue-notes"
            className="block text-xs font-extrabold text-slate-700 mb-1"
          >
            Notes (Optional)
          </label>
          <textarea
            id="catalogue-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={400}
            rows={2}
            placeholder="Any special promo dates, stock limits, or highlights..."
            className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:bg-white focus:border-[#0B3878] focus:outline-none resize-none"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 flex items-start gap-2 text-xs text-[#B81419] font-semibold">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
        <button
          type="button"
          onClick={onClose}
          className="min-h-[42px] px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting || !user || !file}
          className="min-h-[42px] px-5 rounded-xl bg-[#0B3878] hover:bg-[#072654] disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer transition-colors"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <UploadCloud className="w-4 h-4 text-[#B2E84A]" />
              Publish Catalogue
            </>
          )}
        </button>
      </div>
    </form>
  );
}

export function CatalogueUploadModal({
  open,
  selectedStore,
  user,
  signingIn,
  onSignIn,
  onUploaded,
  onClose,
}: CatalogueUploadModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="upload-catalogue-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/65 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[24px] bg-white shadow-2xl border-2 border-[#B6EC4B]"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#072654] via-[#0B3878] to-[#134D9E] text-white px-5 py-4 flex items-center justify-between gap-3 sticky top-0 z-10">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#B2E84A] text-[#072654] flex items-center justify-center shrink-0">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="upload-catalogue-title"
                    className="text-base sm:text-lg font-extrabold leading-tight"
                  >
                    Upload Catalogue
                  </h2>
                  <p className="text-[11px] text-white/80 truncate">
                    Share a PDF or image leaflet (up to 8 MB)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close upload modal"
                className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-white hover:bg-white/10 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <CatalogueUploadForm
              key={selectedStore.id}
              selectedStore={selectedStore}
              user={user}
              signingIn={signingIn}
              onSignIn={onSignIn}
              onUploaded={onUploaded}
              onClose={onClose}
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
