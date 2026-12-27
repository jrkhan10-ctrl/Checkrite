'use client';

import { useState } from 'react';
import {
  FileText,
  UploadCloud,
  Eye,
  Download,
  Trash2,
  X,
  Calendar,
  MapPin,
  Loader2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { UploadedCatalogue } from './CatalogueUploadModal';

interface UploadedCataloguesSectionProps {
  catalogues: UploadedCatalogue[];
  loading: boolean;
  error: string | null;
  onOpenUpload: () => void;
  onDelete: (id: number) => Promise<void>;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function UploadedCataloguesSection({
  catalogues,
  loading,
  error,
  onOpenUpload,
  onDelete,
}: UploadedCataloguesSectionProps) {
  const [previewItem, setPreviewItem] = useState<UploadedCatalogue | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [imageZoomed, setImageZoomed] = useState(false);

  const handleDelete = async (id: number) => {
    setDeletingId(id);
    try {
      await onDelete(id);
      if (previewItem?.id === id) setPreviewItem(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
            Uploaded Catalogues
          </h2>
          <p className="text-xs text-white/80 mt-0.5">
            PDF flyers and promo images uploaded by your team
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenUpload}
          className="min-h-[40px] px-4 rounded-full bg-[#B2E84A] hover:bg-[#9FD936] text-[#072654] text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
        >
          <UploadCloud className="w-4 h-4" />
          Upload Catalogue
        </button>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-500/15 border border-red-300/40 text-white text-xs font-semibold px-4 py-3">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl bg-white/10 border border-white/15 p-8 text-center text-white/85 text-xs font-semibold flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-[#B2E84A]" />
          Loading uploaded catalogues...
        </div>
      ) : catalogues.length === 0 ? (
        <div className="rounded-[22px] bg-white border-2 border-dashed border-[#B6EC4B] p-8 text-center space-y-3 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-[#0B3878]/10 text-[#0B3878] flex items-center justify-center mx-auto">
            <UploadCloud className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              No catalogues uploaded yet
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Upload a weekly PDF leaflet or promo image flyer to share specials with shoppers in this app.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenUpload}
            className="min-h-[42px] px-5 rounded-xl bg-[#0B3878] hover:bg-[#072654] text-white text-xs font-extrabold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <UploadCloud className="w-4 h-4 text-[#B2E84A]" />
            Upload First Catalogue
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {catalogues.map((cat) => {
            const isPdf = cat.mimeType === 'application/pdf';
            const fileUrl = `/api/catalogues/${cat.id}/file`;
            const downloadUrl = `/api/catalogues/${cat.id}/file?download=1`;

            return (
              <article
                key={cat.id}
                className="rounded-2xl bg-white border-2 border-[#B6EC4B]/75 overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div>
                  {/* Thumbnail Header */}
                  <div
                    onClick={() => {
                      setImageZoomed(false);
                      setPreviewItem(cat);
                    }}
                    className="relative aspect-[16/9] w-full bg-slate-100 overflow-hidden cursor-pointer group"
                  >
                    {isPdf ? (
                      <div className="w-full h-full bg-gradient-to-br from-[#072654] via-[#0B3878] to-[#134D9E] flex flex-col items-center justify-center text-white p-4 text-center">
                        <div className="w-12 h-12 rounded-2xl bg-[#E31E24] text-white flex items-center justify-center shadow-md mb-2 group-hover:scale-105 transition-transform">
                          <FileText className="w-6 h-6" />
                        </div>
                        <span className="text-xs font-extrabold tracking-wide uppercase text-[#B2E84A]">
                          PDF Catalogue
                        </span>
                        <span className="text-[11px] text-white/80 mt-0.5 truncate max-w-[90%]">
                          {cat.fileName}
                        </span>
                      </div>
                    ) : (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={fileUrl}
                        alt={cat.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    )}
                    <span className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full bg-slate-950/75 text-white text-[10px] font-bold">
                      {formatSize(cat.fileSizeBytes)}
                    </span>
                  </div>

                  {/* Metadata */}
                  <div className="p-4 space-y-1.5">
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug line-clamp-2">
                      {cat.title}
                    </h3>
                    <p className="text-xs text-slate-600 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#0B3878] shrink-0" />
                      <span className="truncate">
                        {cat.storeName} · {cat.region}
                      </span>
                    </p>
                    <p className="text-xs text-slate-600 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#73A92D] shrink-0" />
                      <span>Valid until {cat.validUntil}</span>
                    </p>
                    {cat.notes && (
                      <p className="text-[11.5px] text-slate-500 pt-1 line-clamp-2">
                        {cat.notes}
                      </p>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="px-4 pb-4 pt-2 border-t border-slate-100 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setImageZoomed(false);
                      setPreviewItem(cat);
                    }}
                    className="flex-1 min-h-[38px] px-3 rounded-xl bg-[#0B3878] hover:bg-[#072654] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Preview
                  </button>

                  <a
                    href={downloadUrl}
                    download={cat.fileName}
                    aria-label={`Download ${cat.title}`}
                    className="min-h-[38px] min-w-[38px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 inline-flex items-center justify-center transition-colors"
                  >
                    <Download className="w-4 h-4" />
                  </a>

                  {cat.isOwner && (
                    <button
                      type="button"
                      onClick={() => handleDelete(cat.id)}
                      disabled={deletingId === cat.id}
                      aria-label={`Delete ${cat.title}`}
                      className="min-h-[38px] min-w-[38px] rounded-xl bg-red-50 hover:bg-red-100 text-[#B81419] inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {deletingId === cat.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Preview Modal */}
      <AnimatePresence>
        {previewItem && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={previewItem.title}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPreviewItem(null)}
              className="absolute inset-0 bg-slate-950/75 backdrop-blur-[2px]"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative z-10 w-full max-w-4xl max-h-[92vh] rounded-[24px] bg-white overflow-hidden shadow-2xl border-2 border-[#B6EC4B] flex flex-col"
            >
              <div className="bg-gradient-to-r from-[#072654] via-[#0B3878] to-[#134D9E] text-white px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-extrabold truncate">
                    {previewItem.title}
                  </h3>
                  <p className="text-[11px] text-white/80 truncate">
                    {previewItem.storeName} · {previewItem.region} · Valid until{' '}
                    {previewItem.validUntil}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {previewItem.mimeType !== 'application/pdf' && (
                    <button
                      type="button"
                      onClick={() => setImageZoomed((z) => !z)}
                      className="min-h-[38px] px-3 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {imageZoomed ? (
                        <>
                          <ZoomOut className="w-4 h-4" /> Fit
                        </>
                      ) : (
                        <>
                          <ZoomIn className="w-4 h-4" /> Zoom
                        </>
                      )}
                    </button>
                  )}

                  <a
                    href={`/api/catalogues/${previewItem.id}/file?download=1`}
                    download={previewItem.fileName}
                    className="min-h-[38px] px-3 rounded-xl bg-[#B2E84A] text-[#072654] text-xs font-extrabold inline-flex items-center gap-1.5"
                  >
                    <Download className="w-4 h-4" />
                    <span className="hidden sm:inline">Download</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setPreviewItem(null)}
                    aria-label="Close catalogue preview"
                    className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center hover:bg-white/10 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-auto bg-slate-100 min-h-[360px]">
                {previewItem.mimeType === 'application/pdf' ? (
                  <iframe
                    src={`/api/catalogues/${previewItem.id}/file`}
                    title={previewItem.title}
                    className="w-full h-[72vh] border-0 bg-white"
                  />
                ) : (
                  <div className="p-4 flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/api/catalogues/${previewItem.id}/file`}
                      alt={previewItem.title}
                      className={
                        imageZoomed
                          ? 'max-w-none w-[140%] h-auto rounded-xl shadow-md'
                          : 'max-w-full max-h-[72vh] w-auto h-auto rounded-xl shadow-md'
                      }
                    />
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
