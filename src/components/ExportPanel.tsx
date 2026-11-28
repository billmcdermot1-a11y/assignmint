import { useRef, useState, useEffect } from 'react';
import {
  FileDown,
  ImagePlus,
  Trash2,
  BookOpen,
  ChevronDown,
  Check,
  X,
  Globe,
} from 'lucide-react';
import {
  exportPdf,
  emptyCitation,
  getPrintInstructionsPdf,
  filesToFigures,
  type Citation,
  type FigureImage,
} from '../lib/pdf';
import { urlToFigure } from '../lib/research';
import { safeFilename } from '../lib/download';
import { MintButton, Field, TextInput } from './ui';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  topic: string;
  subject: string;
  typeLabel: string;
  author: string;
  date: string;
  content: string;
  webImages?: { url: string; caption: string; credit: string }[];
  webCitations?: Citation[];
  onExported?: () => void;
}

export default function ExportPanel({
  open,
  onClose,
  title,
  topic,
  subject,
  typeLabel,
  author,
  date,
  content,
  webImages = [],
  webCitations = [],
  onExported,
}: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [figures, setFigures] = useState<FigureImage[]>([]);
  const [citations, setCitations] = useState<Citation[]>([emptyCitation()]);
  const [showCitations, setShowCitations] = useState(false);
  const [busy, setBusy] = useState(false);
  const [exported, setExported] = useState(false);
  const [showPrint, setShowPrint] = useState(false);
  const [webFigs, setWebFigs] = useState<FigureImage[]>([]);
  const [webLoaded, setWebLoaded] = useState(false);

  // Convert researched web images to embeddable figures once when the panel opens
  useEffect(() => {
    if (!open || webLoaded) return;
    let cancelled = false;
    (async () => {
      const figs: FigureImage[] = [];
      for (const img of webImages.slice(0, 2)) {
        const fig = await urlToFigure(img.url, img.caption, img.credit);
        if (fig && !cancelled) figs.push(fig);
      }
      if (!cancelled) {
        setWebFigs(figs);
        setWebLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, webImages, webLoaded]);

  useEffect(() => {
    if (!open) setWebLoaded(false);
  }, [open]);

  if (!open) return null;

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const added = await filesToFigures(files);
    setFigures((prev) => [...prev, ...added].slice(0, 6));
  };

  const updateFigure = (i: number, patch: Partial<FigureImage>) => {
    setFigures((prev) => prev.map((f, idx) => (idx === i ? { ...f, ...patch } : f)));
  };

  const removeFigure = (i: number) => {
    setFigures((prev) => prev.filter((_, idx) => idx !== i));
  };

  const updateCitation = (i: number, patch: Partial<Citation>) => {
    setCitations((prev) => prev.map((c, idx) => (idx === i ? { ...c, ...patch } : c)));
  };

  const handleExport = () => {
    setBusy(true);
    try {
      const allCitations = [...webCitations, ...citations.filter((c) => c.title || c.source || c.url)];
      exportPdf({
        title,
        topic,
        subject,
        typeLabel,
        author,
        date,
        content,
        figures: [...webFigs, ...figures],
        citations: allCitations,
        filename: safeFilename(title).replace(/\.txt$/, '.pdf'),
      });
      setExported(true);
      setShowPrint(true);
      onExported?.();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-emerald-950/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2">
            <FileDown className="h-5 w-5 text-emerald-600" />
            <h2 className="font-display text-lg font-bold text-emerald-950">
              Export as PDF
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Images */}
          <div>
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold text-emerald-950">
                <ImagePlus className="h-4 w-4 text-emerald-600" />
                Images
              </h3>
              <button
                onClick={() => fileRef.current?.click()}
                className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
              >
                Attach images
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  handleFiles(e.target.files);
                  e.target.value = '';
                }}
              />
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              Attach diagrams or pictures from your assignment sheet. They are placed in the
              PDF with captions. If you attach none, AssignMint draws a clean concept figure
              for your topic automatically.
            </p>

            {webFigs.length > 0 && (
              <div className="mt-3 space-y-2">
                <div className="flex items-center gap-2 rounded-lg bg-sky-50 px-3 py-2 text-xs font-medium text-sky-900">
                  <Globe className="h-3.5 w-3.5 flex-none" />
                  {webFigs.length} image{webFigs.length === 1 ? '' : 's'} found online will be
                  included in the PDF, with courtesy credits.
                </div>
                {webFigs.map((fig, i) => (
                  <div key={i} className="flex items-center gap-3 rounded-lg border border-sky-200 bg-white p-2">
                    <img
                      src={fig.dataUrl}
                      alt={fig.caption}
                      className="h-12 w-12 flex-none rounded border border-slate-200 object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-800">{fig.caption}</p>
                      <p className="truncate text-[11px] text-slate-500">{fig.credit}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {figures.length > 0 && (
              <div className="mt-3 space-y-3">
                {figures.map((fig, i) => (
                  <div
                    key={i}
                    className="flex gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3"
                  >
                    <img
                      src={fig.dataUrl}
                      alt={`Figure ${i + 1}`}
                      className="h-16 w-16 flex-none rounded-lg border border-slate-200 object-cover"
                    />
                    <div className="min-w-0 flex-1 space-y-2">
                      <TextInput
                        value={fig.caption}
                        onChange={(v) => updateFigure(i, { caption: v })}
                        placeholder={`Caption for figure ${i + 1}`}
                      />
                      <TextInput
                        value={fig.credit}
                        onChange={(v) => updateFigure(i, { credit: v })}
                        placeholder="Image courtesy (who to credit)"
                      />
                    </div>
                    <button
                      onClick={() => removeFigure(i)}
                      className="flex-none self-start rounded-lg border border-slate-200 p-2 text-slate-400 transition hover:border-red-300 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Citations */}
          <div className="rounded-xl border border-slate-200">
            <button
              onClick={() => setShowCitations((s) => !s)}
              className="flex w-full items-center justify-between px-4 py-3"
            >
              <span className="flex items-center gap-2 text-sm font-bold text-emerald-950">
                <BookOpen className="h-4 w-4 text-emerald-600" />
                Citations ({citations.filter((c) => c.title || c.source || c.url).length})
              </span>
              <ChevronDown
                className={`h-4 w-4 text-slate-400 transition-transform ${showCitations ? 'rotate-180' : ''}`}
              />
            </button>
            {showCitations && (
              <div className="space-y-4 border-t border-slate-100 px-4 py-4">
                {citations.map((c, i) => (
                  <div key={i} className="space-y-2 rounded-lg bg-slate-50 p-3">
                    <div className="grid grid-cols-2 gap-2">
                      <TextInput
                        value={c.author}
                        onChange={(v) => updateCitation(i, { author: v })}
                        placeholder="Author"
                      />
                      <TextInput
                        value={c.year}
                        onChange={(v) => updateCitation(i, { year: v })}
                        placeholder="Year"
                      />
                    </div>
                    <TextInput
                      value={c.title}
                      onChange={(v) => updateCitation(i, { title: v })}
                      placeholder="Title of the work"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <TextInput
                        value={c.source}
                        onChange={(v) => updateCitation(i, { source: v })}
                        placeholder="Publisher / website"
                      />
                      <TextInput
                        value={c.url}
                        onChange={(v) => updateCitation(i, { url: v })}
                        placeholder="URL (optional)"
                      />
                    </div>
                    {citations.length > 1 && (
                      <button
                        onClick={() => setCitations((prev) => prev.filter((_, idx) => idx !== i))}
                        className="text-xs font-semibold text-red-600 transition hover:text-red-700"
                      >
                        Remove this source
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={() => setCitations((prev) => [...prev, emptyCitation()])}
                  className="text-sm font-semibold text-emerald-700 transition hover:text-emerald-600"
                >
                  + Add another source
                </button>
              </div>
            )}
          </div>

          {showPrint && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
              <h3 className="text-xs font-bold uppercase tracking-wide text-amber-900">
                Print instructions for your PDF
              </h3>
              <ol className="mt-2 space-y-1.5">
                {getPrintInstructionsPdf().map((step, i) => (
                  <li key={i} className="flex gap-2 text-xs leading-relaxed text-amber-900">
                    <span className="font-bold">{i + 1}.</span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        <div className="border-t border-slate-100 px-6 py-4">
          <MintButton onClick={handleExport} loading={busy} className="w-full">
            {exported ? (
              <>
                <Check className="h-4 w-4" />
                PDF downloaded — export again
              </>
            ) : (
              <>
                <FileDown className="h-4 w-4" />
                Download PDF
              </>
            )}
          </MintButton>
          <p className="mt-2 text-center text-xs text-slate-400">
            Formatted like a school paper: Times New Roman 12, one-inch margins, page
            numbers, Works Cited and image credits included.
          </p>
        </div>
      </div>
    </div>
  );
}
