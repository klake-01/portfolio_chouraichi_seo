import React, { useState } from 'react';

interface BrandLogoProps {
  size?: number;
  showWordmark?: boolean;
  wordmarkClassName?: string;
  className?: string;
  theme?: 'dark' | 'light' | 'hero';
}

/**
 * Official YC Brand Logo Component
 * Incorporates the official brand logo (Yassine_chouraichi_website.webp)
 * with razor-sharp high-DPI sizing (/logo-96.webp, /logo-48.webp) and clean scaling.
 * Works seamlessly across dark obsidian and light surfaces without distortion.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 36,
  showWordmark = true,
  wordmarkClassName = '',
  className = '',
  theme = 'light',
}) => {
  const isDark = theme === 'dark';
  const [imageError, setImageError] = useState(false);

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      {/* Brand Logo Container */}
      <div
        className="relative shrink-0 flex items-center justify-center transition-transform duration-200 group-hover:scale-[1.05]"
        style={{ width: size, height: size }}
      >
        {!imageError ? (
          <img
            src="/logo-96.webp"
            srcSet="/logo-48.webp 1x, /logo-96.webp 2x"
            alt={showWordmark ? '' : 'Y.CHOURAICHI'}
            aria-hidden={showWordmark ? 'true' : undefined}
            width={size}
            height={size}
            loading="eager"
            decoding="async"
            onError={() => setImageError(true)}
            className="w-full h-full object-contain select-none filter drop-shadow-[0_1px_3px_rgba(23,25,22,0.06)]"
          />
        ) : (
          <img
            src="/Yassine_chouraichi_website.webp"
            alt={showWordmark ? '' : 'Y.CHOURAICHI'}
            aria-hidden={showWordmark ? 'true' : undefined}
            width={size}
            height={size}
            className="w-full h-full object-contain select-none"
          />
        )}
      </div>

      {/* Brand Wordmark: Y.CHOURAICHI */}
      {showWordmark && (
        <span
          className={`font-bold tracking-tight text-base sm:text-lg transition-colors whitespace-nowrap ${
            isDark ? 'text-[#FAFAF8]' : 'text-[#171916]'
          } ${wordmarkClassName}`}
        >
          Y.CHOURAICHI
        </span>
      )}
    </div>
  );
};
