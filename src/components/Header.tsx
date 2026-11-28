import { useEffect, useState } from 'react';
import { GraduationCap, Cpu, History, Settings, LogOut, LogIn } from 'lucide-react';
import { useAuth } from '../lib/auth';
import AuthModal from './AuthModal';
import HistoryPanel from './HistoryPanel';
import ProfilePanel from './ProfilePanel';

interface HeaderProps {
  page: 'studio' | 'hardware';
  onNavigate: (p: 'studio' | 'hardware') => void;
}

export default function Header({ page, onNavigate }: HeaderProps) {
  const { user, signOut } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    const open = () => setAuthOpen(true);
    window.addEventListener('assignmint:signin', open);
    return () => window.removeEventListener('assignmint:signin', open);
  }, []);

  const emailName = user?.email?.split('@')[0] ?? '';

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-emerald-900/10 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <button className="flex items-center gap-2" onClick={() => onNavigate('studio')}>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-md shadow-emerald-600/30">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="font-display text-lg font-bold text-emerald-950">
              Assign<span className="text-emerald-600">Mint</span>
            </span>
          </button>

          <div className="flex items-center gap-3">
            <nav className="flex items-center gap-1 rounded-full bg-slate-100 p-1">
              <button
                onClick={() => onNavigate('studio')}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  page === 'studio'
                    ? 'bg-white text-emerald-800 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Studio
              </button>
              <button
                onClick={() => onNavigate('hardware')}
                className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  page === 'hardware'
                    ? 'bg-white text-emerald-800 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Cpu className="h-3.5 w-3.5" />
                Hardware
              </button>
            </nav>

            {user ? (
              <div className="flex items-center gap-1.5">
                <button
                  title="Saved assignments"
                  onClick={() => setHistoryOpen(true)}
                  className="flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-50"
                >
                  <History className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">History</span>
                </button>
                <button
                  title="Personalization"
                  onClick={() => setProfileOpen(true)}
                  className="flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-50"
                >
                  <Settings className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{emailName}</span>
                </button>
                <button
                  title="Sign out"
                  onClick={() => signOut()}
                  className="rounded-full border border-slate-200 bg-white p-2 text-slate-500 transition hover:border-red-300 hover:text-red-600"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setAuthOpen(true)}
                className="flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-emerald-600/25 transition hover:bg-emerald-700"
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign in
              </button>
            )}
          </div>
        </div>
      </header>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      <HistoryPanel open={historyOpen} onClose={() => setHistoryOpen(false)} />
      <ProfilePanel open={profileOpen} onClose={() => setProfileOpen(false)} />
    </>
  );
}
