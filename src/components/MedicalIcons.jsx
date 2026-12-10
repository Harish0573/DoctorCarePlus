// Custom duotone medical, consultation, watch, and navigation SVG icons for DoctorCare+

export function BrandMedicalCrossIcon({ className = "w-9 h-9" }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="dcBrandGrad" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#1e40af" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#dcBrandGrad)" />
      <rect
        x="3"
        y="3"
        width="58"
        height="58"
        rx="15"
        stroke="#FFFFFF"
        strokeOpacity="0.18"
        strokeWidth="2"
      />
      <path
        d="M27 15.5C27 14.12 28.12 13 29.5 13H34.5C35.88 13 37 14.12 37 15.5V27H48.5C49.88 27 51 28.12 51 29.5V34.5C51 35.88 49.88 37 48.5 37H37V48.5C37 49.88 35.88 51 34.5 51H29.5C28.12 51 27 49.88 27 48.5V37H15.5C14.12 37 13 35.88 13 34.5V29.5C13 28.12 14.12 27 15.5 27H27V15.5Z"
        fill="#FFFFFF"
      />
      <path
        d="M17.5 32H25.2L28.2 26.2L32.4 38.2L36 29.5L38.2 32H46.5"
        stroke="#10b981"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="49" cy="15" r="5" fill="#10b981" stroke="#FFFFFF" strokeWidth="2.2" />
    </svg>
  );
}

export function FridayRealIcon({ className = "w-8 h-8", animated = false }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      className={`${className} ${animated ? "dc-friday-float" : ""}`}
      aria-hidden="true"
    >
      {/* Clean clinical cobalt care emblem */}
      <circle cx="20" cy="20" r="17" fill="#2563eb" />
      {/* Subtle inner care speech contour with gentle breath motion */}
      <g className={animated ? "dc-friday-bubble" : ""}>
        <path
          d="M11.5 14.5C11.5 12.57 13.07 11 15 11H25C26.93 11 28.5 12.57 28.5 14.5V22.5C28.5 24.43 26.93 26 25 26H19.4L14.6 29.3C14.04 29.68 13.28 29.28 13.28 28.6V26H15C13.07 26 11.5 24.43 11.5 22.5V14.5Z"
          fill="#FFFFFF"
        />
        {/* Clean medical cross inside care bubble with subtle heartbeat beat */}
        <path
          className={animated ? "dc-friday-cross" : ""}
          d="M18.7 14.2C18.7 13.76 19.06 13.4 19.5 13.4H20.5C20.94 13.4 21.3 13.76 21.3 14.2V17.2H24.3C24.74 17.2 25.1 17.56 25.1 18V19C25.1 19.44 24.74 19.8 24.3 19.8H21.3V22.8C21.3 23.24 20.94 23.6 20.5 23.6H19.5C19.06 23.6 18.7 23.24 18.7 22.8V19.8H15.7C15.26 19.8 14.9 19.44 14.9 19V18C14.9 17.56 15.26 17.2 15.7 17.2H18.7V14.2Z"
          fill="#2563eb"
        />
      </g>
      {/* Expanding emerald pulse ring when animated */}
      {animated && (
        <circle
          cx="30.5"
          cy="9.5"
          r="4.5"
          fill="none"
          stroke="#10b981"
          strokeWidth="1.8"
          className="dc-friday-ring"
        />
      )}
      {/* Emerald verified care dot accent */}
      <circle cx="30.5" cy="9.5" r="4.5" fill="#10b981" stroke="#FFFFFF" strokeWidth="1.8" />
    </svg>
  );
}

// --- Real Duotone Navigation Icons ---
export function NavHomeIcon({ active, className = "w-5 h-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M3.5 10.5L12 3.5L20.5 10.5V19.5C20.5 20.33 19.83 21 19 21H5C4.17 21 3.5 20.33 3.5 19.5V10.5Z"
        fill={active ? "#dbeafe" : "#f1f5f9"}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 21V14.5C9.5 13.95 9.95 13.5 10.5 13.5H13.5C14.05 13.5 14.5 13.95 14.5 14.5V21"
        fill={active ? "#2563eb" : "#cbd5e1"}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M12 7.5V10.5M10.5 9H13.5"
        stroke={active ? "#10b981" : "currentColor"}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function NavVideoBookIcon({ active, className = "w-5 h-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect
        x="2.5"
        y="5.5"
        width="13.5"
        height="13"
        rx="3"
        fill={active ? "#dbeafe" : "#f1f5f9"}
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M16 10L21.5 7V17L16 14V10Z"
        fill={active ? "#10b981" : "#e2e8f0"}
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M9.25 9.75V14.25M7 12H11.5"
        stroke={active ? "#2563eb" : "currentColor"}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function NavDoctorsIcon({ active, className = "w-5 h-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M6 3.5V9.5C6 12.81 8.69 15.5 12 15.5C15.31 15.5 18 12.81 18 9.5V3.5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path d="M4.5 3.5H7.5M16.5 3.5H19.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M12 15.5V17.5C12 19.43 13.57 21 15.5 21C17.43 21 19 19.43 19 17.5V15"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle
        cx="19"
        cy="13"
        r="2.4"
        fill={active ? "#10b981" : "#dbeafe"}
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  );
}

export function NavCareHeartIcon({ active, className = "w-5 h-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 20.5C12 20.5 3.5 15.2 3.5 8.8C3.5 6.0 5.7 4 8.3 4C10 4 11.4 4.9 12 6.1C12.6 4.9 14 4 15.7 4C18.3 4 20.5 6.0 20.5 8.8C20.5 15.2 12 20.5 12 20.5Z"
        fill={active ? "#dbeafe" : "#f1f5f9"}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M7 11.5H9.5L11 9L13 14L14.5 11.5H17"
        stroke={active ? "#10b981" : "currentColor"}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function NavMenuLinesIcon({ active, className = "w-5 h-5" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect
        x="3.5"
        y="5.5"
        width="17"
        height="2.4"
        rx="1.2"
        fill={active ? "#2563eb" : "currentColor"}
      />
      <rect
        x="3.5"
        y="10.8"
        width="13.5"
        height="2.4"
        rx="1.2"
        fill={active ? "#10b981" : "currentColor"}
      />
      <rect
        x="3.5"
        y="16.1"
        width="17"
        height="2.4"
        rx="1.2"
        fill={active ? "#2563eb" : "currentColor"}
      />
    </svg>
  );
}

// --- Real Multi-Tone Service Card Icons (Video Call, Watch/Slots, Checkup, Physician) ---
export function VideoCallMedicalIcon({ className = "w-12 h-12" }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <rect width="48" height="48" rx="14" fill="#2563eb" />
      <rect x="9" y="14" width="21" height="20" rx="4.5" fill="#FFFFFF" />
      <path d="M30 20.5L39 15.5V32.5L30 27.5V20.5Z" fill="#93c5fd" />
      <circle cx="19.5" cy="24" r="5.5" fill="#eff6ff" />
      <path d="M19.5 21V27M16.5 24H22.5" stroke="#10b981" strokeWidth="2.3" strokeLinecap="round" />
      <circle cx="37.5" cy="11.5" r="3.5" fill="#10b981" stroke="#2563eb" strokeWidth="1.5" />
    </svg>
  );
}

export function WatchSlotsIcon({ className = "w-12 h-12" }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <rect width="48" height="48" rx="14" fill="#10b981" />
      {/* Watch strap top & bottom */}
      <rect x="19" y="6.5" width="10" height="6" rx="2.5" fill="#d1fae5" />
      <rect x="19" y="35.5" width="10" height="6" rx="2.5" fill="#d1fae5" />
      {/* Watch bezel */}
      <circle cx="24" cy="24" r="12.5" fill="#FFFFFF" stroke="#047857" strokeWidth="1.6" />
      <circle cx="24" cy="24" r="9.5" fill="#ecfdf5" />
      {/* Dial ticks */}
      <path d="M24 16V17.5M24 30.5V32M16 24H17.5M30.5 24H32" stroke="#10b981" strokeWidth="1.5" strokeLinecap="round" />
      {/* Watch hands */}
      <path d="M24 19V24L28 26.5" stroke="#1d4ed8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="24" cy="24" r="1.6" fill="#2563eb" />
      {/* Side crown */}
      <rect x="36.5" y="21.5" width="2.5" height="5" rx="1" fill="#d1fae5" />
    </svg>
  );
}

export function HealthCheckupIcon({ className = "w-12 h-12" }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <rect width="48" height="48" rx="14" fill="#1d4ed8" />
      <rect x="12" y="11" width="24" height="28" rx="4" fill="#FFFFFF" />
      <rect x="18" y="8" width="12" height="5.5" rx="2.5" fill="#60a5fa" />
      {/* ECG Pulse */}
      <path
        d="M15.5 23.5H19L21 19L24 28L26.5 22L28.5 23.5H32.5"
        stroke="#10b981"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="16" y="31.5" width="16" height="2.4" rx="1.2" fill="#bfdbfe" />
    </svg>
  );
}

export function DoctorBadgeIcon({ className = "w-12 h-12" }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <rect width="48" height="48" rx="14" fill="#0f172a" />
      <path
        d="M15 12V22C15 26.97 19.03 31 24 31C28.97 31 33 26.97 33 22V12"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path d="M12.5 12H17.5M30.5 12H35.5" stroke="#60a5fa" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M24 31V34.5C24 36.99 26.01 39 28.5 39C30.99 39 33 36.99 33 34.5V31" stroke="#93c5fd" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="33" cy="28" r="3.6" fill="#10b981" stroke="#FFFFFF" strokeWidth="1.6" />
    </svg>
  );
}

// --- Real Medical Symbols for the 6 Health Concern Tiles ---
export function ConcernFeverIcon({ className = "w-14 h-14" }) {
  return (
    <svg viewBox="0 0 56 56" fill="none" className={className} aria-hidden="true">
      <rect width="56" height="56" rx="16" fill="#eff6ff" />
      {/* Clinical Thermometer */}
      <rect x="23" y="10" width="10" height="24" rx="5" fill="#FFFFFF" stroke="#2563eb" strokeWidth="2" />
      <circle cx="28" cy="37" r="7.5" fill="#FFFFFF" stroke="#2563eb" strokeWidth="2" />
      <rect x="26.2" y="19" width="3.6" height="15" rx="1.8" fill="#ef4444" />
      <circle cx="28" cy="37" r="4.5" fill="#ef4444" />
      <path d="M35 16H38.5M35 20.5H37.5M35 25H38.5" stroke="#2563eb" strokeWidth="1.8" strokeLinecap="round" />
      {/* Medical Cross Accent */}
      <circle cx="15" cy="17" r="4.5" fill="#10b981" />
      <path d="M15 15V19M13 17H17" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function ConcernWomensCareIcon({ className = "w-14 h-14" }) {
  return (
    <svg viewBox="0 0 56 56" fill="none" className={className} aria-hidden="true">
      <rect width="56" height="56" rx="16" fill="#fdf2f8" />
      {/* Maternal Care Heart + Cross */}
      <path
        d="M28 43C28 43 13 33.8 13 22.8C13 17.8 16.9 14 21.6 14C24.4 14 26.8 15.5 28 17.7C29.2 15.5 31.6 14 34.4 14C39.1 14 43 17.8 43 22.8C43 33.8 28 43 28 43Z"
        fill="#fbcfe8"
        stroke="#db2777"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="28" cy="26.5" r="6.5" fill="#FFFFFF" />
      <path d="M28 23V30M24.5 26.5H31.5" stroke="#db2777" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function ConcernSkinCareIcon({ className = "w-14 h-14" }) {
  return (
    <svg viewBox="0 0 56 56" fill="none" className={className} aria-hidden="true">
      <rect width="56" height="56" rx="16" fill="#ecfdf5" />
      {/* Dermatology Shield & Serum Droplet */}
      <path
        d="M28 11C28 11 16 23.5 16 32.5C16 39.13 21.37 44.5 28 44.5C34.63 44.5 40 39.13 40 32.5C40 23.5 28 11 28 11Z"
        fill="#a7f3d0"
        stroke="#059669"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="28" cy="32.5" r="6" fill="#FFFFFF" />
      <path d="M28 29.2V35.8M24.7 32.5H31.3" stroke="#059669" strokeWidth="2" strokeLinecap="round" />
      <circle cx="38" cy="16" r="3" fill="#2563eb" />
    </svg>
  );
}

export function ConcernDentalIcon({ className = "w-14 h-14" }) {
  return (
    <svg viewBox="0 0 56 56" fill="none" className={className} aria-hidden="true">
      <rect width="56" height="56" rx="16" fill="#eff6ff" />
      {/* Anatomical Clinical Tooth */}
      <path
        d="M20.5 13C15.8 13 13 16.8 13 21.8C13 26.5 15.2 29.8 16.5 34.5C17.4 37.9 18.2 43 21.2 43C23.6 43 24.4 37.5 28 37.5C31.6 37.5 32.4 43 34.8 43C37.8 43 38.6 37.9 39.5 34.5C40.8 29.8 43 26.5 43 21.8C43 16.8 40.2 13 35.5 13C32.2 13 30.2 14.8 28 14.8C25.8 14.8 23.8 13 20.5 13Z"
        fill="#FFFFFF"
        stroke="#2563eb"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path d="M28 20V28M24 24H32" stroke="#10b981" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function ConcernMentalIcon({ className = "w-14 h-14" }) {
  return (
    <svg viewBox="0 0 56 56" fill="none" className={className} aria-hidden="true">
      <rect width="56" height="56" rx="16" fill="#eef2ff" />
      {/* Mind & Neurology Balance Emblem */}
      <path
        d="M27.5 13.5C21.8 13.5 17.5 17.5 17.5 22.8C15.5 24 14.5 26.3 14.5 28.8C14.5 32.5 17 35.5 20.5 36.2V41C20.5 42.1 21.4 43 22.5 43H27.5V13.5Z"
        fill="#c7d2fe"
        stroke="#4f46e5"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M28.5 13.5C34.2 13.5 38.5 17.5 38.5 22.8C40.5 24 41.5 26.3 41.5 28.8C41.5 32.5 39 35.5 35.5 36.2V41C35.5 42.1 34.6 43 33.5 43H28.5V13.5Z"
        fill="#dbeafe"
        stroke="#2563eb"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <circle cx="28" cy="26" r="4.5" fill="#10b981" stroke="#FFFFFF" strokeWidth="1.5" />
    </svg>
  );
}

export function ConcernOrthoIcon({ className = "w-14 h-14" }) {
  return (
    <svg viewBox="0 0 56 56" fill="none" className={className} aria-hidden="true">
      <rect width="56" height="56" rx="16" fill="#f0fdf4" />
      {/* Orthopedic Joint & Mobility */}
      <path
        d="M20.5 15.5C18.5 13.5 15 14.8 15 17.8C15 19.6 16.1 21 17.5 21.6C16.2 22.6 16 24.7 17.5 26.2L29.8 38.5C31.3 40 33.4 39.8 34.4 38.5C35 39.9 36.4 41 38.2 41C41.2 41 42.5 37.5 40.5 35.5C39.2 34.2 37.2 34.1 35.8 35.1L23.5 22.8C24.5 21.4 24.4 19.4 23.1 18.1"
        fill="#FFFFFF"
        stroke="#0d9488"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="28" cy="28" r="7" stroke="#2563eb" strokeWidth="1.8" strokeDasharray="3 2.5" />
      <circle cx="38.5" cy="17.5" r="4.5" fill="#2563eb" />
      <path d="M38.5 15.5V19.5M36.5 17.5H40.5" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
