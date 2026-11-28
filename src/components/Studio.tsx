import { useEffect, useState } from 'react';
import {
  Sparkles,
  Download,
  Printer,
  Copy,
  Check,
  RefreshCw,
  FileText,
  Clock,
  X,
  LogIn,
  Globe,
  BookOpen,
  ImagePlus,
  Loader2,
} from 'lucide-react';
import {
  AssignmentType,
  GenOptions,
  Length,
  SUBJECTS,
  LENGTH_TARGETS,
  TYPE_LABELS,
  TONE_LABELS,
  Tone,
  generateWork,
  deriveTitle,
  getPrintInstructions,
} from '../lib/generator';
import { copyText } from '../lib/download';
import ExportPanel from './ExportPanel';
import { supabase } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { useProfile } from '../lib/profile';
import {
  runResearch,
  researchToCitations,
  buildResearchedContext,
  type ResearchResult,
} from '../lib/research';
import { Field, Select, TextInput, MintButton } from './ui';

export default function Studio({ onSignIn }: { onSignIn: () => void }) {
  const { user } = useAuth();
  const { profile, profileLoaded } = useProfile(user?.id);

  const [topic, setTopic] = useState('');
  const [subject, setSubject] = useState('English');
  const [type, setType] = useState<AssignmentType>('essay');
  const [tone, setTone] = useState<Tone>('balanced');
  const [length, setLength] = useState<Length>('medium');
  const [gradeLevel, setGradeLevel] = useState('');
  const [name, setName] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [personalTouch, setPersonalTouch] = useState('');

  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState('');
  const [resultTitle, setResultTitle] = useState('');
  const [savedId, setSavedId] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showPrint, setShowPrint] = useState(false);
  const [savedError, setSavedError] = useState('');
  const [exportOpen, setExportOpen] = useState(false);
  const [researching, setResearching] = useState(false);
  const [research, setResearch] = useState<ResearchResult | null>(null);
  const [researchError, setResearchError] = useState('');

  const printInstructions = showPrint ? getPrintInstructions(type, tone, length) : [];

  // Apply personalization defaults once the profile loads
  useEffect(() => {
    if (!user || !profileLoaded) return;
    setSubject(profile.default_subject);
    setType(profile.default_type as AssignmentType);
    setTone(profile.default_tone as Tone);
    setLength(profile.default_length as Length);
    if (profile.display_name) setName(profile.display_name);
    if (profile.grade_level) setGradeLevel(profile.grade_level);
    if (profile.personal_voice) setPersonalTouch(profile.personal_voice);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, profileLoaded]);

  const handleGenerate = async () => {
    setGenerating(true);
    setResult('');
    setShowPrint(false);
    setSavedNotice(false);
    setSavedError('');

    // Research the topic online first
    const found = await runResearch(topic, subject, {
      setResearching,
      setResearch,
      setResearchError,
    });

    const opts: GenOptions = {
      topic,
      subject,
      type,
      tone,
      length,
      gradeLevel,
      name,
      dueDate,
      personalTouch,
      researchContext: found ? buildResearchedContext(found, []) : [],
    };
    const text = generateWork(opts);
    setResult(text);
    setResultTitle(deriveTitle(topic, type));
    setSavedId(null);
    setGenerating(false);

    if (user) {
      const { data, error: dbError } = await supabase
        .from('assignments')
        .insert({
          title: deriveTitle(topic, type),
          subject,
          assignment_type: type,
          tone,
          length,
          prompt: personalTouch,
          content: text,
          citations: research ? researchToCitations(research) : [],
        })
        .select('id')
        .maybeSingle();

      if (dbError) {
        setSavedError('Work was generated, but it could not be saved to your library.');
      } else if (data) {
        setSavedId(data.id);
        setSavedNotice(true);
      }
    }
  };

  const handleRegenerate = async () => {
    setGenerating(true);
    await new Promise((r) => setTimeout(r, 900));
    const opts: GenOptions = {
      topic,
      subject,
      type,
      tone,
      length,
      gradeLevel,
      name,
      dueDate,
      personalTouch,
      researchContext: research ? buildResearchedContext(research, []) : [],
    };
    const seedExtra = `re-${Date.now()}`;
    const text = generateWork(opts, seedExtra);
    setResult(text);
    setGenerating(false);

    if (user && savedId) {
      await supabase.from('assignments').update({ content: text }).eq('id', savedId);
    }
  };

  const handleCopy = async () => {
    const ok = await copyText(result);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <ExportPanel
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        title={resultTitle}
        topic={topic}
        subject={subject}
        typeLabel={TYPE_LABELS[type]}
        author={name}
        date={dueDate}
        content={result}
        webImages={research?.images ?? []}
        webCitations={research ? researchToCitations(research) : []}
      />
      <div className="grid gap-8 lg:grid-cols-[380px_1fr]">
        {/* Left: form */}
        <div className="animate-fade-up">
          <div className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-emerald-600" />
              <h2 className="font-display text-lg font-bold text-emerald-950">
                New assignment
              </h2>
            </div>

            <div className="mt-5 space-y-4">
              <Field label="What is it about?">
                <textarea
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. The causes of World War I — or paste the full assignment sheet. Lines starting with # become section headings, lines starting with - become facts to include."
                  rows={5}
                  className="w-full resize-none rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition"
                />
              </Field>

              <Field label="Subject">
                <Select
                  value={subject}
                  onChange={setSubject}
                  options={SUBJECTS.map((s) => ({ value: s, label: s }))}
                />
              </Field>

              <div className="grid grid-cols-2 gap-3">
                <Field label="Type">
                  <Select
                    value={type}
                    onChange={(v) => setType(v as AssignmentType)}
                    options={(Object.keys(TYPE_LABELS) as AssignmentType[]).map((k) => ({
                      value: k,
                      label: TYPE_LABELS[k],
                    }))}
                  />
                </Field>
                <Field label="Length">
                  <Select
                    value={length}
                    onChange={(v) => setLength(v as Length)}
                    options={(Object.keys(LENGTH_TARGETS) as Length[]).map((k) => ({
                      value: k,
                      label: LENGTH_TARGETS[k].label,
                    }))}
                  />
                </Field>
              </div>

              <Field label="How it sounds">
                <div className="grid grid-cols-3 gap-2">
                  {(['casual', 'balanced', 'formal'] as Tone[]).map((t) => (
                    <button
                      key={t}
                      onClick={() => setTone(t)}
                      className={`rounded-lg border px-2 py-2 text-xs font-semibold transition ${
                        tone === t
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500/20'
                          : 'border-slate-300 bg-white text-slate-500 hover:border-emerald-300'
                      }`}
                    >
                      {TONE_LABELS[t]}
                    </button>
                  ))}
                </div>
              </Field>

              <details className="group">
                <summary className="cursor-pointer text-sm font-semibold text-emerald-800 transition hover:text-emerald-600 select-none">
                  Make it sound like you (optional)
                </summary>
                <div className="mt-3 space-y-3">
                  <Field label="Grade level">
                    <TextInput
                      value={gradeLevel}
                      onChange={setGradeLevel}
                      placeholder="e.g. 10th grade"
                    />
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Name on paper">
                      <TextInput value={name} onChange={setName} placeholder="Your name" />
                    </Field>
                    <Field label="Date">
                      <TextInput value={dueDate} onChange={setDueDate} type="date" />
                    </Field>
                  </div>
                  <Field
                    label="A sentence in your own words"
                    hint="We’ll work it in naturally, so the work carries your voice."
                  >
                    <textarea
                      value={personalTouch}
                      onChange={(e) => setPersonalTouch(e.target.value)}
                      placeholder="e.g. I liked learning about how the war started by accident"
                      rows={2}
                      className="w-full resize-none rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition"
                    />
                  </Field>
                </div>
              </details>

              {user ? (
                <MintButton
                  onClick={handleGenerate}
                  loading={generating}
                  disabled={!topic.trim()}
                  className="w-full"
                >
                  {generating ? 'Writing it out…' : 'Do my assignment'}
                </MintButton>
              ) : (
                <div className="space-y-2">
                  <MintButton
                    onClick={handleGenerate}
                    loading={generating}
                    disabled={!topic.trim()}
                    className="w-full"
                  >
                    {generating ? 'Writing it out…' : 'Do my assignment'}
                  </MintButton>
                  <button
                    onClick={onSignIn}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    Sign in to save every assignment to your history
                  </button>
                </div>
              )}

              {savedError && (
                <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                  {savedError}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right: output */}
        <div className="animate-fade-up" style={{ animationDelay: '120ms' }}>
          <div className="min-h-[420px] rounded-3xl border border-emerald-900/10 bg-white shadow-sm">
            {!result && !generating && (
              <div className="flex h-[420px] flex-col items-center justify-center px-8 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100">
                  <FileText className="h-7 w-7 text-emerald-600" />
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold text-emerald-950">
                  Your finished work appears here
                </h3>
                <p className="mt-1 max-w-sm text-sm text-slate-500">
                  Fill in the topic on the left and press the mint button. You’ll get natural,
                  readable writing you can download and print.
                </p>
              </div>
            )}

            {generating && (
              <div className="flex h-[420px] flex-col items-center justify-center px-8">
                <div className="w-full max-w-md space-y-3">
                  {[90, 75, 85, 60, 80].map((w, i) => (
                    <div
                      key={i}
                      className="h-4 animate-pulse rounded bg-emerald-100"
                      style={{ width: `${w}%`, animationDelay: `${i * 120}ms` }}
                    />
                  ))}
                </div>
                <p className="mt-6 flex items-center gap-2 text-sm font-medium text-emerald-800">
                  {researching ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Searching the internet for context and sources…
                    </>
                  ) : (
                    'Writing it out, in your voice…'
                  )}
                </p>
              </div>
            )}

            {result && !generating && (
              <div className="flex h-full flex-col">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
                  <div>
                    <h3 className="font-display font-semibold text-emerald-950">
                      {resultTitle}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {subject} · {TYPE_LABELS[type]} · {TONE_LABELS[tone]}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={handleRegenerate}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-emerald-400 hover:text-emerald-700"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Rewrite
                    </button>
                    <button
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-emerald-400 hover:text-emerald-700"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      onClick={() => setExportOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Export PDF
                    </button>
                    <button
                      onClick={() => setShowPrint(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-950 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-900"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      Print instructions
                    </button>
                  </div>
                </div>

                {savedNotice && savedId && (
                  <div className="mx-6 mt-3 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                    <Check className="h-3.5 w-3.5" />
                    Saved to your history. Find it any time under the clock icon at the top.
                  </div>
                )}

                {research && (
                  <div className="mx-6 mt-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-sky-900">
                      <Globe className="h-3.5 w-3.5" />
                      Researched online before writing
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-sky-900/80">
                      Context gathered from {research.sources.length} sourced
                      {research.sources.length === 1 ? '' : 's'} and {research.images.length} image
                      {research.images.length === 1 ? '' : 's'}. References were added to Works
                      Cited; images are ready in Export PDF.
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {research.sources.slice(0, 3).map((s, i) => (
                        <a
                          key={i}
                          href={s.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex max-w-[220px] items-center gap-1 truncate rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-sky-800 ring-1 ring-sky-200 transition hover:bg-sky-100"
                        >
                          <BookOpen className="h-3 w-3 flex-none" />
                          {s.title}
                        </a>
                      ))}
                      {research.images.length > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-sky-800 ring-1 ring-sky-200">
                          <ImagePlus className="h-3 w-3" />
                          {research.images.length} web image{research.images.length === 1 ? '' : 's'}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {researchError && (
                  <div className="mx-6 mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                    {researchError}
                  </div>
                )}

                <pre className="flex-1 whitespace-pre-wrap px-6 py-5 font-sans text-sm leading-relaxed text-slate-800">
                  {result}
                </pre>
              </div>
            )}
          </div>

          {showPrint && result && (
            <div className="mt-6 overflow-hidden rounded-3xl border border-amber-200 bg-amber-50 shadow-sm">
              <div className="flex items-center justify-between border-b border-amber-200 px-6 py-3">
                <div className="flex items-center gap-2">
                  <Printer className="h-4 w-4 text-amber-700" />
                  <h3 className="font-display text-sm font-bold text-amber-900">
                    Print instructions
                  </h3>
                </div>
                <button
                  onClick={() => setShowPrint(false)}
                  className="rounded-lg p-1 text-amber-600 transition hover:bg-amber-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="space-y-2.5 px-6 py-4">
                {printInstructions.map((step, i) => (
                  <li key={i} className="flex gap-3 text-sm leading-relaxed text-amber-900">
                    <span className="flex h-5 w-5 flex-none items-center justify-center rounded-full bg-amber-200 text-[11px] font-bold text-amber-900">
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
              <div className="flex items-center gap-2 border-t border-amber-200 px-6 py-3 text-xs text-amber-700">
                <Clock className="h-3.5 w-3.5" />
                Whole process takes about two minutes.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
