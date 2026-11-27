import React, { useEffect, useState } from 'react';

interface PageLoaderProps {
  minDuration?: number;
}

/**
 * Premium Branded Page Loading Screen
 * Displays the official YC Logo (Yassine_chouraichi_website.webp)
 * with a subtle organic green pulse ring and progress beam.
 * Seamlessly fades out once the application mounts and initial resources are ready.
 * 100% GPU-composited CSS — zero runtime dependencies.
 */
export const PageLoader: React.FC<PageLoaderProps> = ({ minDuration = 0 }) => {
  if (minDuration === 0) {
    return null;
  }

  const [isLoading, setIsLoading] = useState(() => {
    if (typeof window !== 'undefined' && document.readyState === 'complete') {
      return false;
    }
    return true;
  });

  useEffect(() => {
    if (!isLoading) return;
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, minDuration);

    return () => clearTimeout(timer);
  }, [minDuration, isLoading]);

  if (!isLoading) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#FAFAF8] select-none pointer-events-none transition-opacity duration-300"
      aria-live="polite"
      aria-busy={isLoading}
    >
      {/* Ambient green radial glow */}
      <div
        className="absolute w-72 h-72 rounded-full bg-[#92CC64]/20 blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative flex flex-col items-center">
        {/* Logo Container with pulsating organic green ring */}
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center mb-6">
          {/* Outer pulsing ring in brand green #92CC64 */}
          <div
            className="absolute inset-0 rounded-3xl bg-[#92CC64]/25 border-2 border-[#92CC64]/40 blur-xs animate-pulse"
            aria-hidden="true"
          />

          {/* Secondary delicate spinning ring */}
          <svg
            className="absolute -inset-2 w-[calc(100%+16px)] h-[calc(100%+16px)] animate-spin"
            style={{ animationDuration: '3s' }}
            viewBox="0 0 120 120"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="60"
              cy="60"
              r="56"
              stroke="#E8EAE5"
              strokeWidth="2"
            />
            <path
              d="M60 4 A 56 56 0 0 1 116 60"
              stroke="#92CC64"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>

          {/* Official Brand Logo */}
          <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden bg-white p-2.5 border border-[#E8EAE5] shadow-[0_10px_28px_rgba(23,25,22,0.08)] flex items-center justify-center">
            <img
              src="/logo-256.webp"
              srcSet="/logo-96.webp 1x, /logo-256.webp 2x"
              alt=""
              aria-hidden="true"
              width={96}
              height={96}
              className="w-full h-full object-contain select-none"
              loading="eager"
              decoding="async"
            />
          </div>
        </div>

        {/* Brand Title */}
        <h2 className="text-sm font-bold tracking-tight text-[#171916] mb-1 font-display">
          Y.CHOURAICHI
        </h2>
        <p className="text-[11px] font-medium text-[#525650] tracking-wide mb-4">
          Consultant SEO & Développeur Web
        </p>

        {/* Subtle animated loading progress bar in #92CC64 */}
        <div className="w-36 h-1 bg-[#E8EAE5] rounded-full overflow-hidden">
          <div className="w-1/2 h-full bg-[#92CC64] rounded-full animate-pulse" />
        </div>
      </div>
    </div>
  );
};
