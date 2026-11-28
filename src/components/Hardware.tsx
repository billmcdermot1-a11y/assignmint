import { useEffect, useState } from 'react';
import {
  Cpu,
  Check,
  Clock,
  Battery,
  Fingerprint,
  PenTool,
  Usb,
  ShieldCheck,
  Send,
} from 'lucide-react';
import { MintButton } from './ui';

const COMING_FEATURES = [
  { icon: PenTool, name: 'Pressure pen input', detail: 'Write on paper with a real pen. The MintPad captures every stroke.' },
  { icon: Fingerprint, name: 'Your handwriting profile', detail: 'The device learns your letter shapes and slant over time.' },
  { icon: ShieldCheck, name: 'Offline first', detail: 'No cloud dependency. Work stays on the device until you export it.' },
  { icon: Usb, name: 'USB-C transfer', detail: 'Plug in and move finished pages to any computer in seconds.' },
  { icon: Battery, name: '3-week battery', detail: 'An e-ink display sips power. Charge it once and forget it.' },
  { icon: Clock, name: 'Ship date', detail: 'Currently in prototype. Join the waitlist to get first access.' },
];

export default function Hardware() {
  const [waitlistCount, setWaitlistCount] = useState(12847);
  const [joined, setJoined] = useState(false);
  const [email, setEmail] = useState('');

  // Mock device state
  const [deviceOn, setDeviceOn] = useState(false);
  const [deviceText, setDeviceText] = useState('');
  const [isWriting, setIsWriting] = useState(false);
  const [battery, setBattery] = useState(87);

  const fullText =
    'The MintPad writes like you, not like a machine. Every sentence is built from your own habits — the pace, the phrasing, the little quirks only your essays have.';

  useEffect(() => {
    if (!isWriting) return;
    let i = deviceText.length;
    if (i >= fullText.length) {
      setIsWriting(false);
      return;
    }
    const t = setTimeout(() => {
      setDeviceText(fullText.slice(0, i + 1));
    }, 35);
    return () => clearTimeout(t);
  }, [isWriting, deviceText]);

  const toggleDevice = () => {
    if (deviceOn) {
      setDeviceOn(false);
      setDeviceText('');
      setIsWriting(false);
      setBattery(87);
    } else {
      setDeviceOn(true);
    }
  };

  const startWriting = () => {
    if (!deviceOn) return;
    setDeviceText('');
    setIsWriting(true);
  };

  const joinWaitlist = () => {
    if (!email.includes('@')) return;
    setJoined(true);
    setWaitlistCount((c) => c + 1);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      {/* Mock device */}
      <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-800">
            <Cpu className="h-3.5 w-3.5" />
            Try it now — software demo
          </span>
          <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-emerald-950 sm:text-5xl">
            The MintPad
          </h1>
          <p className="mt-4 max-w-lg text-lg leading-relaxed text-slate-600">
            A pocket e-ink companion that writes assignments in your own hand, then sends
            them anywhere. Below is a working mock — the real device ships later.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <MintButton onClick={toggleDevice} variant={deviceOn ? 'outline' : 'solid'}>
              {deviceOn ? 'Hold power button' : 'Press power'}
            </MintButton>
            {deviceOn && (
              <MintButton onClick={startWriting} loading={isWriting} variant="outline">
                {isWriting ? 'Writing…' : deviceText.length ? 'Write again' : 'Start writing'}
              </MintButton>
            )}
          </div>
        </div>

        {/* Device render */}
        <div className="flex justify-center lg:justify-end">
          <div
            className={`relative w-full max-w-sm rounded-[2rem] border-8 p-6 transition-all duration-500 ${
              deviceOn
                ? 'border-slate-800 bg-slate-800 shadow-2xl shadow-slate-800/40'
                : 'border-slate-300 bg-slate-300 shadow-lg'
            }`}
          >
            {/* Screen */}
            <div className="eink-screen relative flex min-h-[280px] flex-col rounded-lg p-5 shadow-inner">
              {!deviceOn ? (
                <div className="flex flex-1 items-center justify-center">
                  <p className="text-sm font-medium text-slate-500">screen off</p>
                </div>
              ) : (
                <>
                  <div className="mb-3 flex items-center justify-between text-[10px] font-semibold uppercase tracking-widest text-slate-600">
                    <span>MintPad · Ready</span>
                    <span className="flex items-center gap-1">
                      <Battery className="h-3 w-3" />
                      {battery}%
                    </span>
                  </div>
                  <div className="flex-1 font-mono text-sm leading-relaxed text-slate-800">
                    {deviceText || 'Press "Start writing" to see it work.'}
                    {isWriting && (
                      <span className="ml-0.5 inline-block h-4 w-[2px] animate-blink bg-slate-800 align-middle" />
                    )}
                  </div>
                  <div className="mt-3 border-t border-slate-400/40 pt-2 text-[10px] uppercase tracking-widest text-slate-500">
                    e-ink · 300 dpi · 6″
                  </div>
                </>
              )}
            </div>

            {/* Controls */}
            <div className="mt-4 flex items-center justify-between px-2">
              <button
                onClick={toggleDevice}
                className={`h-10 w-10 rounded-full border-2 transition ${
                  deviceOn
                    ? 'border-emerald-400 bg-emerald-500/30'
                    : 'border-slate-500 bg-slate-600/30'
                }`}
                aria-label="power"
              />
              <div className="h-1.5 w-16 rounded-full bg-slate-600/50" />
              <button
                onClick={startWriting}
                disabled={!deviceOn}
                className="h-10 w-10 rounded-full border-2 border-slate-500 bg-slate-600/30 transition disabled:opacity-40"
                aria-label="write"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Coming soon features */}
      <div className="mt-16">
        <div className="flex items-center gap-3">
          <h2 className="font-display text-2xl font-bold text-emerald-950">
            What the real device will do
          </h2>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-amber-800">
            Coming soon
          </span>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {COMING_FEATURES.map((f) => (
            <div
              key={f.name}
              className="rounded-2xl border border-emerald-900/10 bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-900/10"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <f.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-3 font-display font-semibold text-emerald-950">{f.name}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{f.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Waitlist */}
      <div className="mt-16 rounded-3xl bg-emerald-950 p-8 text-center sm:p-12">
        <Send className="mx-auto h-8 w-8 text-emerald-400" />
        <h2 className="mt-4 font-display text-2xl font-bold text-white sm:text-3xl">
          Get first access
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-emerald-200/80">
          {waitlistCount.toLocaleString()} people are already in line for the MintPad launch.
        </p>
        {joined ? (
          <div className="mx-auto mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-5 py-2.5 text-sm font-medium text-emerald-300">
            <Check className="h-4 w-4" />
            You’re on the list — we’ll email you at launch
          </div>
        ) : (
          <div className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@school.edu"
              className="flex-1 rounded-xl border border-emerald-700 bg-emerald-900/60 px-4 py-3 text-sm text-white placeholder:text-emerald-300/50 focus:border-emerald-400 focus:outline-none"
            />
            <MintButton onClick={joinWaitlist}>Join waitlist</MintButton>
          </div>
        )}
      </div>
    </div>
  );
}
