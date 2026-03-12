export default function Logo({ size = 32, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Calendar body */}
      <rect x="6" y="12" width="52" height="46" rx="6" fill="url(#calGrad)" />
      {/* Calendar top bar */}
      <rect x="6" y="12" width="52" height="14" rx="6" fill="#4338ca" />
      <rect x="6" y="20" width="52" height="6" fill="#4338ca" />
      {/* Calendar rings */}
      <rect x="18" y="6" width="4" height="14" rx="2" fill="#312e81" />
      <rect x="42" y="6" width="4" height="14" rx="2" fill="#312e81" />
      {/* Grid dots - representing poll slots */}
      {/* Row 1 */}
      <rect x="16" y="32" width="8" height="6" rx="1.5" fill="#c7d2fe" />
      <rect x="28" y="32" width="8" height="6" rx="1.5" fill="#818cf8" />
      <rect x="40" y="32" width="8" height="6" rx="1.5" fill="#c7d2fe" />
      {/* Row 2 */}
      <rect x="16" y="42" width="8" height="6" rx="1.5" fill="#818cf8" />
      <rect x="28" y="42" width="8" height="6" rx="1.5" fill="#4f46e5" />
      <rect x="40" y="42" width="8" height="6" rx="1.5" fill="#818cf8" />
      {/* Checkmark overlay on center cell */}
      <path
        d="M30 45.5l2 2 4-4"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient
          id="calGrad"
          x1="32"
          y1="12"
          x2="32"
          y2="58"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#eef2ff" />
          <stop offset="1" stopColor="#e0e7ff" />
        </linearGradient>
      </defs>
    </svg>
  );
}
