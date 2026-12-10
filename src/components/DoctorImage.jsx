import { useState } from "react";
import { Stethoscope } from "lucide-react";

export default function DoctorImage({ src, name, className = "w-full h-full object-cover" }) {
  const [failed, setFailed] = useState(false);

  const initials = (name || "DR")
    .replace(/^Dr\.?\s*/i, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-blue-50 to-sky-100 text-[#0e3fa5] select-none ${className}`}
        aria-label={name || "Physician portrait"}
      >
        <Stethoscope className="w-6 h-6 text-[#1a56db]/75 mb-1.5" />
        <span className="font-display text-2xl font-bold tracking-tight">{initials || "DR"}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name || "Doctor portrait"}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
