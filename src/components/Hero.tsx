import { ArrowRight, Sparkles, PenTool, Printer } from 'lucide-react';

export default function Hero({ onCta }: { onCta: () => void }) {
  return (
    <section className="hero-grid noise-glow relative overflow-hidden">
      <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-16 text-center sm:pt-20">
        <span className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-4 py-1.5 text-xs font-semibold text-emerald-800 backdrop-blur">
          <Sparkles className="h-3.5 w-3.5" />
          Writing that reads like a person wrote it
        </span>
        <h1
          className="mx-auto mt-5 max-w-3xl animate-fade-up font-display text-4xl font-bold leading-tight tracking-tight text-emerald-950 sm:text-6xl"
          style={{ animationDelay: '80ms' }}
        >
          Assignments done.
          <span className="block text-emerald-600">Without the robot smell.</span>
        </h1>
        <p
          className="mx-auto mt-5 max-w-xl animate-fade-up text-lg leading-relaxed text-slate-600"
          style={{ animationDelay: '160ms' }}
        >
          AssignMint writes your homework with natural rhythm, real phrasing and none of
          the polished emptiness that gives AI writing away. Then it hands you download
          and print instructions on a plate.
        </p>
        <div
          className="mt-8 flex animate-fade-up flex-wrap items-center justify-center gap-3"
          style={{ animationDelay: '240ms' }}
        >
          <button
            onClick={onCta}
            className="group inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 hover:shadow-xl hover:shadow-emerald-600/30"
          >
            Start with the Studio
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
          <a
            href="#how"
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-white px-6 py-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50"
          >
            <PenTool className="h-4 w-4" />
            How it works
          </a>
        </div>
      </div>

      {/* How it works */}
      <div id="how" className="relative mx-auto max-w-6xl px-4 pb-16">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              icon: Sparkles,
              title: '1. Describe it',
              text: 'Topic, subject, length and how you want it to sound. Thirty seconds, tops.',
            },
            {
              icon: PenTool,
              title: '2. We write it human',
              text: 'Varied sentence lengths, natural connectors, a personal line in your own words.',
            },
            {
              icon: Printer,
              title: '3. Download and print',
              text: 'Get the file, follow simple print instructions, hand it in on paper like always.',
            },
          ].map((s, i) => (
            <div
              key={s.title}
              className="animate-fade-up rounded-2xl border border-emerald-900/10 bg-white/90 p-6 text-left shadow-sm backdrop-blur transition hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-900/10"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <s.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-3 font-display font-semibold text-emerald-950">{s.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
