import React from 'react';

interface PageLoaderProps {
  label?: string;
}

const PageLoader: React.FC<PageLoaderProps> = ({ label = 'Memuat halaman...' }) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[60vh] w-full flex flex-col items-center justify-center px-4 py-12 bg-soft-white/60 dark:bg-dark-blue/60"
    >
      <div className="relative flex items-center justify-center w-14 h-14">
        <div
          className="absolute inset-0 rounded-full border-4 border-[#036666]/20 dark:border-teal-400/20"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 rounded-full border-4 border-transparent border-t-[#036666] dark:border-t-teal-400 animate-spin"
          aria-hidden="true"
        />
        <div
          className="w-3.5 h-3.5 rounded-full bg-[#036666]/80 dark:bg-teal-400/80 animate-pulse"
          aria-hidden="true"
        />
      </div>

      <p className="mt-4 text-sm font-semibold text-[#036666] dark:text-teal-300 tracking-wide">
        {label}
      </p>

      <div
        className="mt-6 w-full max-w-md space-y-2.5 px-2"
        aria-hidden="true"
      >
        <div className="h-3 w-3/4 mx-auto rounded-full bg-[#036666]/10 dark:bg-teal-400/10 animate-pulse" />
        <div className="h-3 w-1/2 mx-auto rounded-full bg-[#036666]/10 dark:bg-teal-400/10 animate-pulse" />
      </div>
    </div>
  );
};

export default PageLoader;
