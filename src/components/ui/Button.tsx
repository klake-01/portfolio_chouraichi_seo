import React, { useRef } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'darkSecondary' | 'tertiary' | 'ghost' | 'link';
export type ButtonSize = 'lg' | 'md' | 'sm' | 'xs';
export type IconAnimationDirection = 'horizontal' | 'diagonal' | 'none';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  iconAnimation?: IconAnimationDirection;
  iconOnly?: boolean;
  isLoading?: boolean;
  href?: string;
  target?: string;
  rel?: string;
  fullWidth?: boolean;
  withGlow?: boolean;
  withShimmer?: boolean;
  children?: React.ReactNode;
}

/** Joins class lists and drops repeated tokens (keeps the first occurrence, order preserved). */
function uniqueClasses(...parts: string[]): string {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of parts) {
    for (const token of part.split(/\s+/)) {
      if (token && !seen.has(token)) {
        seen.add(token);
        out.push(token);
      }
    }
  }
  return out.join(' ');
}

/**
 * Premium High-Conversion Button Design System
 * 
 * - Precise Geometric Symmetry & Direct Arrow Alignment:
 *   Arrows are vertically centered with font cap-height and animate purely straight
 *   in the intended direction (horizontal 'translate-x-1.5' or diagonal 'translate-x-1 -translate-y-1').
 * - Calibrated explicit gaps (gap-2.5 for lg, gap-2 for md/sm) eliminate cramped or uneven spacing.
 * - Multi-variant architecture: primary (flagship green gradient), secondary (crisp white),
 *   darkSecondary (obsidian glass), tertiary (soft green pill), ghost, and link.
 * - Strict accessibility: WCAG AAA 9.5:1 contrast on primary buttons, visible keyboard focus rings.
 */
export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'right',
  iconAnimation = 'horizontal',
  iconOnly = false,
  isLoading = false,
  href,
  target,
  rel,
  fullWidth = false,
  withGlow = true,
  withShimmer = true,
  className = '',
  disabled,
  children,
  onMouseMove,
  ...rest
}) => {
  const buttonRef = useRef<HTMLButtonElement | HTMLAnchorElement | null>(null);

  const handlePointerMove = (e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => {
    if (withGlow && buttonRef.current && window.matchMedia('(pointer: fine)').matches) {
      const rect = buttonRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      buttonRef.current.style.setProperty('--glow-x', `${x}px`);
      buttonRef.current.style.setProperty('--glow-y', `${y}px`);
    }
    if (onMouseMove) {
      onMouseMove(e as React.MouseEvent<HTMLButtonElement>);
    }
  };

  // Base classes: physical spring transition, rounded-xl, group for child icon animations
  const baseClasses =
    'group relative inline-flex items-center justify-center select-none overflow-hidden font-medium rounded-xl cursor-pointer whitespace-nowrap transition-all duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] outline-none focus-visible:ring-2 focus-visible:ring-[#92CC64] focus-visible:ring-offset-2 active:scale-[0.98] active:translate-y-0 cursor-glow-container';

  // Variant classes tailored for luxury and high-conversion tactile response
  const variantClasses: Record<ButtonVariant, string> = {
    primary:
      'bg-gradient-to-b from-[#9DE06A] via-[#92CC64] to-[#80BD52] hover:from-[#A5E876] hover:to-[#88C65A] text-[#171916] font-bold border border-[#75B247]/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_2px_8px_rgba(146,204,100,0.3),0_8px_24px_rgba(146,204,100,0.2)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_4px_16px_rgba(146,204,100,0.45),0_12px_32px_rgba(146,204,100,0.28)] hover:-translate-y-[1.5px] active:shadow-[inset_0_2px_4px_rgba(0,0,0,0.18)]',
    secondary:
      'bg-white hover:bg-[#FAFAF8] text-[#171916] font-semibold border border-[#E0E2DD] hover:border-[#92CC64] shadow-[inset_0_1px_0_rgba(255,255,255,1),0_1px_3px_rgba(23,25,22,0.04),0_4px_16px_rgba(23,25,22,0.05)] hover:shadow-[0_6px_20px_rgba(146,204,100,0.12)] hover:-translate-y-[1.5px]',
    darkSecondary:
      'bg-white/[0.08] hover:bg-white/[0.14] text-[#FAFAF8] font-semibold border border-white/20 hover:border-[#92CC64]/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.15),0_2px_12px_rgba(0,0,0,0.25)] hover:shadow-[0_6px_24px_rgba(146,204,100,0.2)] backdrop-blur-md hover:-translate-y-[1.5px]',
    tertiary:
      'bg-[#EBF6E4] hover:bg-[#dfefd6] text-[#171916] font-semibold border border-[#C8E5B4] shadow-xs hover:-translate-y-[1px]',
    ghost:
      'bg-transparent hover:bg-[#F1F2EE] text-[#171916] font-medium border border-transparent hover:-translate-y-[1px]',
    link:
      'bg-transparent text-[#171916] hover:text-[#528726] p-0 h-auto rounded-none font-semibold underline-offset-4 hover:underline active:scale-100 shadow-none border-none overflow-visible',
  };

  // Normalized size classes
  const sizeClasses: Record<ButtonSize, string> = {
    lg: iconOnly ? 'w-14 h-14 p-0' : 'h-[52px] sm:h-14 px-6 sm:px-7 text-[15px]',
    md: iconOnly ? 'w-12 h-12 p-0' : 'h-12 px-5 text-sm',
    sm: iconOnly ? 'w-10 h-10 p-0' : 'h-10 px-4 text-xs',
    xs: iconOnly ? 'w-8 h-8 p-0' : 'h-8 px-3 text-[11px]',
  };

  // Explicit, calibrated inner gaps ensuring symmetry
  const gapClasses: Record<ButtonSize, string> = {
    lg: 'gap-2.5 sm:gap-3',
    md: 'gap-2 sm:gap-2.5',
    sm: 'gap-2',
    xs: 'gap-1.5',
  };

  // Modifiers
  const disabledClasses = disabled || isLoading ? 'opacity-50 pointer-events-none cursor-not-allowed' : '';
  const widthClasses = fullWidth ? 'w-full' : '';

  // De-duplicated (first occurrence wins): base, variant, size and caller classes overlap.
  const combinedClasses = uniqueClasses(
    baseClasses,
    variantClasses[variant],
    variant !== 'link' ? sizeClasses[size] : '',
    disabledClasses,
    widthClasses,
    className
  );

  // Directional icon hover animation
  const getIconAnimationClass = () => {
    if (iconAnimation === 'none') return '';
    if (iconAnimation === 'diagonal') {
      return 'transition-transform duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1 group-hover:-translate-y-1';
    }
    // Default: purely horizontal and direct
    return 'transition-transform duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5 group-hover:translate-y-0';
  };

  // Rotating brand YC loader
  const loadingSpinner = (
    <div className="absolute inset-0 flex items-center justify-center bg-inherit rounded-inherit" aria-hidden="true">
      <div className="relative flex items-center justify-center" style={{ width: size === 'lg' ? 24 : 20, height: size === 'lg' ? 24 : 20 }}>
        <svg
          className="animate-spin absolute inset-0 w-full h-full"
          viewBox="0 0 24 24"
          fill="none"
        >
          <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5" />
          <path
            fill="none"
            stroke="#171916"
            strokeWidth="2.5"
            strokeLinecap="round"
            d="M12 2a10 10 0 0110 10"
          />
        </svg>
        <span className="font-bold text-[9px] tracking-tighter text-[#171916] select-none">
          YC
        </span>
      </div>
    </div>
  );

  const content = (
    <>
      {isLoading && loadingSpinner}

      {/* Optical diagonal laser shimmer sweep on hover for primary and dark buttons */}
      {withShimmer && (variant === 'primary' || variant === 'darkSecondary') && !disabled && !isLoading && (
        <span
          className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none z-0"
          aria-hidden="true"
        />
      )}

      {/* Button Content: Symmetrically Centered with Calibrated Gap */}
      <span
        className={`relative inline-flex items-center justify-center ${gapClasses[size]} z-10 ${isLoading ? 'invisible' : ''}`}
      >
        {icon && iconPosition === 'left' && (
          <span className="inline-flex items-center justify-center shrink-0 transition-transform duration-200 ease-out group-hover:-translate-x-1">
            {icon}
          </span>
        )}

        <span className="inline-flex items-center leading-none tracking-[-0.01em]">
          {children}
        </span>

        {icon && iconPosition === 'right' && (
          <span
            className={`inline-flex items-center justify-center shrink-0 ${iconAnimation === 'none' ? '' : getIconAnimationClass()}`}
          >
            {icon}
          </span>
        )}
      </span>
    </>
  );

  if (href) {
    return (
      <a
        ref={buttonRef as React.RefObject<HTMLAnchorElement>}
        href={href}
        target={target}
        rel={target === '_blank' ? (rel || 'noopener noreferrer') : rel}
        onMouseMove={handlePointerMove}
        onClick={rest.onClick as unknown as React.MouseEventHandler<HTMLAnchorElement>}
        className={combinedClasses}
        aria-disabled={disabled || isLoading}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      ref={buttonRef as React.RefObject<HTMLButtonElement>}
      // Explicit default: a bare <button> inside a <form> would submit it. Callers pass type="submit".
      type="button"
      disabled={disabled || isLoading}
      onMouseMove={handlePointerMove}
      className={combinedClasses}
      {...rest}
    >
      {content}
    </button>
  );
};
