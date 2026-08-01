import React, { useEffect, useMemo, useState } from 'react';
import { Cpu, ShieldCheck } from 'lucide-react';
import logoImg from '../assets/logo_v2.svg';

interface SplashScreenProps {
  onComplete: () => void;
  isUpdating: boolean; // True = 5-second update screen, False = 4-second DVN AI resume screen
}

const updateLogs = [
  "> CONNECT_REMOTE: Checking for remote server updates...",
  "> SYNC_PATCH: Fetching latest application patches (v3.5.2)...",
  "> WRITE_CACHE: Installing and caching updated assets...",
  "> DB_OPTIMIZE: Re-indexing local data & workout logs...",
  "> SIG_CHECK: Verifying cryptographic build integrity...",
  "> SYS_LAUNCH: Update complete! Booting MacroTrack..."
];

const fastBootLogs = [
  "> INIT_HOST: Connecting to DVN AI Cluster...",
  "> SERVERS_ONLINE: Synchronizing secure model states...",
  "> GPU_WARMUP: Initializing tensor execution lanes...",
  "> CACHE_CHECK: Loading client telemetry cache...",
  "> SYS_READY: DVN AI Servers Online. Launching MacroTrack..."
];

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete, isUpdating }) => {
  const [progress, setProgress] = useState(0);
  const [logIndex, setLogIndex] = useState(0);
  const [isFadingOut, setIsFadingOut] = useState(false);

  // Select logs based on mode
  const activeLogs = isUpdating ? updateLogs : fastBootLogs;

  const phase = useMemo(() => {
    if (isUpdating) {
      if (progress < 25) return 'CHECKING';
      if (progress < 50) return 'DOWNLOADING';
      if (progress < 75) return 'UPDATING';
      return 'LAUNCHING';
    } else {
      if (progress < 25) return 'CONNECTING';
      if (progress < 50) return 'WARMING';
      if (progress < 75) return 'RESOLVING';
      return 'LAUNCHING';
    }
  }, [progress, isUpdating]);

  useEffect(() => {
    // Force iPadOS theme-color status bar to pitch black
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', '#000000');

    // Mode 1 (Fresh Launch/Update) = 5000ms (5 seconds)
    // Mode 2 (App Switch/Resume DVN AI) = 4000ms (4 seconds)
    const duration = isUpdating ? 5000 : 4000;
    const startTime = Date.now();

    const progressInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, Math.floor((elapsed / duration) * 100));
      setProgress(pct);

      const logIdx = Math.min(activeLogs.length - 1, Math.floor((pct / 100) * activeLogs.length));
      setLogIndex(logIdx);

      if (elapsed >= duration) {
        clearInterval(progressInterval);
        setProgress(100);
        setLogIndex(activeLogs.length - 1);

        setTimeout(() => {
          setIsFadingOut(true);
          setTimeout(() => {
            onComplete();
          }, 500);
        }, 400);
      }
    }, 30);

    return () => clearInterval(progressInterval);
  }, [onComplete, isUpdating, activeLogs]);

  const renderFormattedLog = (text: string) => {
    const raw = text.replace('> ', '');
    if (raw.includes('DVN')) {
      const parts = raw.split('DVN');
      return (
        <span>
          {parts[0]}
          <span className="font-black" style={{ color: '#FF2800' }}>DVN</span>
          {parts[1]}
        </span>
      );
    }
    return raw;
  };

  return (
    <div className={`fixed inset-0 z-[100] overflow-hidden bg-black text-white select-none transition-opacity duration-500 ${isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
      
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-6">
        <div className="flex flex-col items-center text-center">
          <div className="relative mb-8 flex h-28 w-28 items-center justify-center rounded-2xl border border-white/20 bg-black">
            <img
              src={logoImg}
              alt="MacroTrack MT Logo"
              className="relative z-10 h-20 w-20 object-contain"
            />
          </div>

          <div className="mb-6 space-y-2">
            <h1 className="text-3xl font-black uppercase tracking-[0.28em] text-white md:text-4xl">
              MacroTrack
            </h1>
            <p className="mx-auto max-w-sm text-[11px] uppercase tracking-[0.3em] text-slate-400">
              Nutrition and coaching intelligence
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2">
            <Cpu className="h-4 w-4 text-white" />
            <span className="text-[10px] font-black uppercase tracking-[0.35em] text-white">
              {phase}
            </span>
          </div>
        </div>

        <div className="mt-10 w-full max-w-md">
          <div className="h-2 overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-white transition-all duration-75 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
            {isUpdating ? (
              <span className="animate-pulse font-black text-cyan-400 tracking-widest text-[10px] uppercase">UPDATING APPLICATION...</span>
            ) : (
              <span className="animate-pulse font-black text-white tracking-widest text-[10px] uppercase">
                STARTING <span className="font-black" style={{ color: '#FF2800' }}>DVN</span> AI SERVERS...
              </span>
            )}
            <span className="font-bold text-white">{progress}%</span>
          </div>

          <div className="mt-5 flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.3em] text-slate-400">
            <ShieldCheck className="h-4 w-4 text-white" />
            <span>{renderFormattedLog(activeLogs[logIndex])}</span>
          </div>
        </div>

        {/* Splash Screen Trademark Footer */}
        <div className="absolute bottom-8 text-center z-10 w-full px-4 select-none">
          <p className="text-xs sm:text-sm font-extrabold uppercase text-white inline-flex items-center justify-center gap-1.5 flex-wrap">
            <span>POWERED BY</span>
            <span className="inline-flex items-center gap-1">
              <span className="font-black text-xs sm:text-sm" style={{ color: '#FF2800', fontWeight: 900 }}>DVN</span>{" "}
              <span className="text-white text-xs sm:text-sm font-black">AI</span>
            </span>
            <span className="text-base sm:text-lg font-black text-white -mt-0.5 ml-0.5">™</span>
          </p>
        </div>
      </div>
    </div>
  );
};
