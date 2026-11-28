import { useState } from 'react';
import { X, GraduationCap, Mail, Lock } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { MintButton, Field, TextInput } from './ui';

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function AuthModal({ open, onClose }: Props) {
  const { signUp, signIn } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [justSignedUp, setJustSignedUp] = useState(false);

  if (!open) return null;

  const submit = async () => {
    setError('');
    setBusy(true);
    const fn = mode === 'signup' ? signUp : signIn;
    const { error: err } = await fn(email.trim(), password);
    setBusy(false);
    if (err) {
      setError(err);
      return;
    }
    if (mode === 'signup') {
      setJustSignedUp(true);
      return;
    }
    onClose();
  };

  const switchMode = (m: 'signin' | 'signup') => {
    setMode(m);
    setError('');
    setJustSignedUp(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-emerald-950/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md animate-fade-up rounded-3xl bg-white p-7 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <GraduationCap className="h-5 w-5" />
          </span>
          <h2 className="font-display text-xl font-bold text-emerald-950">
            {mode === 'signin' ? 'Welcome back' : 'Create your account'}
          </h2>
        </div>
        <p className="mt-2 text-sm text-slate-500">
          {mode === 'signin'
            ? 'Sign in to reach your saved assignments and personal settings.'
            : 'Your saved work and personalization live behind a sign-in, so only you see them.'}
        </p>

        {justSignedUp ? (
          <div className="mt-6 rounded-xl bg-emerald-50 p-4 text-sm leading-relaxed text-emerald-900">
            Account created. No email confirmation is needed — you can sign in right away.
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <Field label="Email">
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <div className="pl-9">
                  <TextInput
                    value={email}
                    onChange={setEmail}
                    placeholder="you@school.edu"
                    type="email"
                  />
                </div>
              </div>
            </Field>
            <Field label="Password">
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <div className="pl-9">
                  <TextInput
                    value={password}
                    onChange={setPassword}
                    placeholder="At least 6 characters"
                    type="password"
                  />
                </div>
              </div>
            </Field>

            {error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
            )}

            <MintButton
              onClick={submit}
              loading={busy}
              disabled={!email.trim() || !password}
              className="w-full"
            >
              {mode === 'signin' ? 'Sign in' : 'Create account'}
            </MintButton>
          </div>
        )}

        <p className="mt-5 text-center text-sm text-slate-500">
          {mode === 'signin' ? "Don't have an account? " : 'Already have one? '}
          <button
            onClick={() => switchMode(mode === 'signin' ? 'signup' : 'signin')}
            className="font-semibold text-emerald-700 transition hover:text-emerald-600"
          >
            {mode === 'signin' ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  );
}
