export default function BrandLogo({ size = 64, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="CampusTickets Logo"
    >
      <defs>
        <linearGradient id="ct-bg" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="55%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#312E81" />
        </linearGradient>
        <linearGradient id="ct-accent" x1="18" y1="18" x2="46" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#818CF8" />
        </linearGradient>
        <linearGradient id="ct-sheen" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.24" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Executive rounded square container */}
      <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#ct-bg)" />
      <rect x="2.75" y="2.75" width="58.5" height="58.5" rx="15.25" stroke="url(#ct-sheen)" strokeWidth="1.5" />

      {/* Subtle corner glow */}
      <circle cx="48" cy="16" r="14" fill="#38BDF8" fillOpacity="0.12" />

      {/* Precision geometric ticket silhouette */}
      <path
        d="M15 22.5C15 20.567 16.567 19 18.5 19H45.5C47.433 19 49 20.567 49 22.5V27.2C46.9 27.5 45.3 29.3 45.3 31.5C45.3 33.7 46.9 35.5 49 35.8V40.5C49 42.433 47.433 44 45.5 44H18.5C16.567 44 15 42.433 15 40.5V35.8C17.1 35.5 18.7 33.7 18.7 31.5C18.7 29.3 17.1 27.5 15 27.2V22.5Z"
        fill="#FFFFFF"
        fillOpacity="0.08"
        stroke="#E2E8F0"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* SLA verification checkmark */}
      <path
        d="M24.5 31.8L29.5 36.8L39.5 26.2"
        stroke="url(#ct-accent)"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
