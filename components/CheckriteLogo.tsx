'use client';

import { Check } from 'lucide-react';

interface CheckriteLogoProps {
  onClick?: () => void;
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export function CheckriteLogo({
  onClick,
  size = 'md',
  showTagline = true,
}: CheckriteLogoProps) {
  const sizeClass =
    size === 'sm'
      ? 'text-[22px]'
      : size === 'lg'
        ? 'text-[34px]'
        : 'text-[27px] sm:text-[30px]';

  const checkSizeClass =
    size === 'sm'
      ? 'w-3.5 h-3.5 -top-2 left-0'
      : size === 'lg'
        ? 'w-5 h-5 -top-3 left-0.5'
        : 'w-4 h-4 -top-2.5 left-0';

  const content = (
    <span className="inline-flex flex-col items-end leading-none whitespace-nowrap shrink-0">
      <span
        className={`relative inline-flex items-baseline font-extrabold ${sizeClass} tracking-[-0.03em]`}
      >
        <span className="text-white">Checkr</span>
        <span className="relative inline-block text-[#8CC63F]">
          <span>ı</span>
          <Check
            className={`text-[#E31E24] absolute ${checkSizeClass} rotate-[6deg] drop-shadow-xs`}
            strokeWidth={4.5}
            aria-hidden="true"
          />
        </span>
        <span className="text-[#8CC63F]">te</span>
      </span>
      {showTagline && (
        <span className="text-[10.5px] sm:text-[11px] italic font-medium text-white/95 tracking-wide mt-0.5 pr-0.5">
          real value everyday
        </span>
      )}
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="cursor-pointer focus-visible:outline-white rounded-lg px-1 py-0.5 transition-opacity hover:opacity-95"
        aria-label="Checkrite Home"
      >
        {content}
      </button>
    );
  }

  return content;
}
