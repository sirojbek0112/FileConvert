import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/50">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <div className="text-sm text-slate-600 dark:text-slate-400">
          <span className="font-display font-semibold text-slate-900 dark:text-white">
            FileConvert
          </span>
          <span className="mx-2" aria-hidden="true">
            ·
          </span>
          <span>Brauzer ichida ishlaydigan rasm konvertori</span>
        </div>

        <div className="flex items-center gap-6 text-xs text-slate-500 dark:text-slate-400">
          <a href="#formatlar" className="transition-colors hover:text-slate-900 dark:hover:text-white">
            Formatlar
          </a>
          <a href="#tahrirlash" className="transition-colors hover:text-slate-900 dark:hover:text-white">
            Tahrirlash
          </a>
          <a href="#xavfsizlik" className="transition-colors hover:text-slate-900 dark:hover:text-white">
            Xavfsizlik
          </a>
        </div>
      </div>
    </footer>
  );
};
