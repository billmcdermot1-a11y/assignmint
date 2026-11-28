import { useEffect, useState } from 'react';
import { Settings, Check, X, Sparkles } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { useProfile, type Profile } from '../lib/profile';
import { SUBJECTS, TYPE_LABELS, TONE_LABELS, LENGTH_TARGETS } from '../lib/generator';
import type { AssignmentType, Length, Tone } from '../lib/generator';
import { Field, Select, TextInput, MintButton } from './ui';

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function ProfilePanel({ open, onClose }: Props) {
  const { user } = useAuth();
  const { profile, profileLoaded, saveProfile } = useProfile(user?.id);
  const [draft, setDraft] = useState<Profile | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (open && profileLoaded) setDraft(profile);
  }, [open, profileLoaded, profile]);

  if (!open || !user) return null;

  const set = <K extends keyof Profile>(key: K, value: Profile[K]) => {
    setDraft((d) => (d ? { ...d, [key]: value } : d));
  };

  const save = async () => {
    if (!draft) return;
    setSaving(true);
    const ok = await saveProfile(draft);
    setSaving(false);
    if (ok) {
      setSaved(true);
      setTimeout(() => {
        setSaved(false);
        onClose();
      }, 900);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-emerald-950/40 backdrop-blur-sm" onClick={onClose} />
      <aside className="relative flex h-full w-full max-w-xl flex-col overflow-y-auto bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-emerald-600" />
            <h2 className="font-display text-lg font-bold text-emerald-950">
              Personalization
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!profileLoaded ? (
          <div className="flex-1 space-y-3 p-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-12 animate-pulse rounded-xl bg-emerald-50" />
            ))}
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-5 px-6 py-6">
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
                <Sparkles className="h-4 w-4 flex-none" />
                These settings are applied automatically every time you generate work in the
                Studio.
              </div>

              <Field label="Name on your papers">
                <TextInput
                  value={draft?.display_name ?? ''}
                  onChange={(v) => set('display_name', v)}
                  placeholder="Your name"
                />
              </Field>

              <Field label="Grade level">
                <TextInput
                  value={draft?.grade_level ?? ''}
                  onChange={(v) => set('grade_level', v)}
                  placeholder="e.g. 10th grade"
                />
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Default subject">
                  <Select
                    value={draft?.default_subject ?? 'English'}
                    onChange={(v) => set('default_subject', v)}
                    options={SUBJECTS.map((s) => ({ value: s, label: s }))}
                  />
                </Field>
                <Field label="Default type">
                  <Select
                    value={draft?.default_type ?? 'essay'}
                    onChange={(v) => set('default_type', v)}
                    options={(Object.keys(TYPE_LABELS) as AssignmentType[]).map((k) => ({
                      value: k,
                      label: TYPE_LABELS[k],
                    }))}
                  />
                </Field>
                <Field label="Default tone">
                  <Select
                    value={draft?.default_tone ?? 'balanced'}
                    onChange={(v) => set('default_tone', v)}
                    options={(Object.keys(TONE_LABELS) as Tone[]).map((k) => ({
                      value: k,
                      label: TONE_LABELS[k],
                    }))}
                  />
                </Field>
                <Field label="Default length">
                  <Select
                    value={draft?.default_length ?? 'medium'}
                    onChange={(v) => set('default_length', v)}
                    options={(Object.keys(LENGTH_TARGETS) as Length[]).map((k) => ({
                      value: k,
                      label: LENGTH_TARGETS[k].label,
                    }))}
                  />
                </Field>
              </div>

              <Field
                label="Your voice"
                hint="A sentence in your own words that gets naturally worked into every new assignment."
              >
                <textarea
                  value={draft?.personal_voice ?? ''}
                  onChange={(e) => set('personal_voice', e.target.value)}
                  rows={3}
                  placeholder="e.g. I usually like connecting ideas to things I've seen myself"
                  className="w-full resize-none rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition"
                />
              </Field>
            </div>

            <div className="sticky bottom-0 border-t border-slate-100 bg-white px-6 py-4">
              <MintButton onClick={save} loading={saving} className="w-full">
                {saved ? (
                  <>
                    <Check className="h-4 w-4" />
                    Saved
                  </>
                ) : (
                  'Save personalization'
                )}
              </MintButton>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
