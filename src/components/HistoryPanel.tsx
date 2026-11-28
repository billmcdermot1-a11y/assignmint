import { useEffect, useState } from 'react';
import {
  History as HistoryIcon,
  Download,
  Printer,
  Trash2,
  FileText,
  Check,
  X,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { AssignmentRow } from '../lib/supabase';
import { downloadTextFile, safeFilename } from '../lib/download';
import { useAuth } from '../lib/auth';
import { getPrintInstructions } from '../lib/generator';
import { MintButton } from './ui';

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function HistoryPanel({ open, onClose }: Props) {
  const { user } = useAuth();
  const [items, setItems] = useState<AssignmentRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPrintFor, setShowPrintFor] = useState<string | null>(null);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !user) return;
    let cancelled = false;
    setLoading(true);
    setError('');
    (async () => {
      const { data, error: err } = await supabase
        .from('assignments')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);
      if (cancelled) return;
      setLoading(false);
      if (err) {
        setError('Could not load your saved work. Please try again.');
        return;
      }
      setItems(data ?? []);
    })();
    return () => {
      cancelled = true;
    };
  }, [open, user]);

  if (!open) return null;

  const remove = async (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
    await supabase.from('assignments').delete().eq('id', id);
  };

  const typeLabel = (t: string): string => {
    const map: Record<string, string> = {
      essay: 'Essay',
      report: 'Report',
      paragraph: 'Paragraph',
      'short-answers': 'Short Answers',
    };
    return map[t] ?? t;
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-emerald-950/40 backdrop-blur-sm" onClick={onClose} />
      <aside className="relative flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2">
            <HistoryIcon className="h-5 w-5 text-emerald-600" />
            <h2 className="font-display text-lg font-bold text-emerald-950">
              Saved assignments
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {loading && (
            <div className="space-y-3 pt-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-20 animate-pulse rounded-xl bg-emerald-50" />
              ))}
            </div>
          )}

          {error && (
            <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
          )}

          {!loading && !error && items.length === 0 && (
            <div className="flex flex-col items-center justify-center pt-20 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100">
                <FileText className="h-7 w-7 text-emerald-600" />
              </span>
              <h3 className="mt-4 font-display font-semibold text-emerald-950">
                Nothing saved yet
              </h3>
              <p className="mt-1 max-w-xs text-sm text-slate-500">
                Every assignment you generate in the Studio is saved here automatically.
              </p>
            </div>
          )}

          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-900/5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-emerald-950">{item.title}</h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {item.subject} · {typeLabel(item.assignment_type)} ·{' '}
                      {new Date(item.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex flex-none gap-1.5">
                    <button
                      title="Download"
                      onClick={() => {
                        downloadTextFile(safeFilename(item.title), item.content);
                        setDownloadedId(item.id);
                        setTimeout(() => setDownloadedId(null), 2500);
                      }}
                      className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-emerald-400 hover:text-emerald-700"
                    >
                      {downloadedId === item.id ? (
                        <Check className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <Download className="h-4 w-4" />
                      )}
                    </button>
                    <button
                      title="Print instructions"
                      onClick={() =>
                        setShowPrintFor(showPrintFor === item.id ? null : item.id)
                      }
                      className={`rounded-lg border p-2 transition ${
                        showPrintFor === item.id
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                          : 'border-slate-200 text-slate-500 hover:border-emerald-400 hover:text-emerald-700'
                      }`}
                    >
                      <Printer className="h-4 w-4" />
                    </button>
                    <button
                      title="Delete"
                      onClick={() => remove(item.id)}
                      className="rounded-lg border border-slate-200 p-2 text-slate-400 transition hover:border-red-300 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {showPrintFor === item.id && (
                  <div className="mt-3 rounded-xl bg-amber-50 p-4">
                    <h4 className="text-xs font-bold uppercase tracking-wide text-amber-900">
                      Print instructions
                    </h4>
                    <ol className="mt-2 space-y-1.5">
                      {getPrintInstructions(
                        item.assignment_type,
                        item.tone,
                        item.length
                      ).map((step, i) => (
                        <li key={i} className="flex gap-2 text-xs leading-relaxed text-amber-900">
                          <span className="font-bold">{i + 1}.</span>
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-slate-100 px-6 py-3 text-xs text-slate-400">
          Your 50 most recent assignments are shown. Everything stays private to your account.
        </div>
      </aside>
    </div>
  );
}
