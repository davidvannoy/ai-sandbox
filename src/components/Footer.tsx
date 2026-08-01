import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full py-6 mt-8 border-t border-slate-200 dark:border-slate-800 text-center bg-transparent select-none">
      <p className="text-xs sm:text-sm font-extrabold uppercase tracking-normal text-slate-900 dark:text-white inline-flex items-center justify-center gap-1.5 flex-wrap">
        <span>POWERED BY</span>
        <span className="inline-flex items-center gap-1">
          <span className="font-black text-xs sm:text-sm" style={{ color: '#FF2800', fontWeight: 900 }}>DVN</span>{" "}
          <span className="text-slate-900 dark:text-white text-xs sm:text-sm font-black">AI</span>
        </span>
        <span className="text-base sm:text-lg font-black text-slate-900 dark:text-white -mt-0.5 ml-0.5">™</span>
      </p>
    </footer>
  );
};
