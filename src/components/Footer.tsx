import { GraduationCap } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-emerald-900/10 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <GraduationCap className="h-4 w-4" />
          </span>
          <span className="font-display text-sm font-bold text-emerald-950">
            Assign<span className="text-emerald-600">Mint</span>
          </span>
        </div>
        <p className="text-xs text-slate-500">
          Built for students who want their work to sound like them.
        </p>
      </div>
    </footer>
  );
}
