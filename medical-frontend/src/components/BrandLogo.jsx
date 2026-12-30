import React from 'react';

/**
 * Custom MedBridge India Medical Logo
 * Combines a clinical shield, medical cross, and bridge arc symbolizing international care.
 */
export function BrandLogo({ variant = 'light', size = 'md' }) {
  const isDarkBg = variant === 'dark';
  const textColor = isDarkBg ? 'text-[var(--ink-on-dark)]' : 'text-[var(--ink-primary)]';
  const subColor = isDarkBg ? 'text-[#a8cdd3]' : 'text-[var(--ink-muted)]';
  const iconSize = size === 'sm' ? 32 : 38;

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          width="40"
          height="40"
          rx="10"
          fill={isDarkBg ? '#127c8e' : '#0b5563'}
        />
        {/* Bridge arc representing international & domestic patient travel */}
        <path
          d="M7 27C11.5 21 28.5 21 33 27"
          stroke="#ffffff"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeOpacity="0.85"
        />
        {/* Medical cross */}
        <rect x="17.5" y="9" width="5" height="14" rx="1.5" fill="#ffffff" />
        <rect x="13" y="13.5" width="14" height="5" rx="1.5" fill="#ffffff" />
        {/* Coral care pulse dot */}
        <circle cx="20" cy="29.5" r="2.5" fill="#e06d53" />
      </svg>
      <div className="flex flex-col leading-none">
        <span className={`text-[1.08rem] font-bold tracking-tight ${textColor}`}>
          MedBridge <span className="text-[var(--brand-accent)]">India</span>
        </span>
        <span className={`text-[0.72rem] font-medium mt-0.5 ${subColor}`}>
          Surgical Care &amp; Concierge
        </span>
      </div>
    </div>
  );
}
