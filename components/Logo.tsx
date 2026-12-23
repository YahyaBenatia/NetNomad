import React from 'react';

interface LogoProps {
  className?: string;
}

/**
 * NetNomad mark: a crisp geometric compass needle shaped like an "N".
 */
export function LogoMark({ className = 'w-7 h-7' }: LogoProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="1.5"
        y="1.5"
        width="33"
        height="33"
        rx="9"
        className="fill-[#0D1B2E] dark:fill-[#10233B] stroke-[#1E3552] dark:stroke-[#264264]"
        strokeWidth="1.5"
      />
      {/* Left stem of N */}
      <path
        d="M10.5 26V11.5L13.6 9.5V26H10.5Z"
        className="fill-[#E2ECF7]"
      />
      {/* Right stem of N */}
      <path
        d="M22.4 26.5V10H25.5V24.5L22.4 26.5Z"
        className="fill-[#E2ECF7]"
      />
      {/* Diagonal compass needle forming the center of N */}
      <path
        d="M12.1 10.2L23.9 25.8L18.7 16.3L12.1 10.2Z"
        className="fill-[#34D399]"
      />
      <path
        d="M23.9 25.8L12.1 10.2L17.3 19.7L23.9 25.8Z"
        className="fill-[#F59E0B]"
      />
      {/* Center compass pivot */}
      <circle cx="18" cy="18" r="1.4" className="fill-[#07111F]" />
    </svg>
  );
}
