import { CheckCircle2, AlertCircle, Info } from "lucide-react";
import { useUser } from "../context/UserContext";

export default function ToastBanner() {
  const { toast } = useUser();
  if (!toast) return null;

  const Icon =
    toast.tone === "success"
      ? CheckCircle2
      : toast.tone === "error"
        ? AlertCircle
        : Info;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-20 right-4 left-4 md:left-auto md:w-auto md:max-w-sm z-50 pointer-events-none flex justify-center md:justify-end"
    >
      <div className="pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-900 text-white text-sm font-medium shadow-lg">
        <Icon
          className={`w-4 h-4 shrink-0 ${
            toast.tone === "success"
              ? "text-[#22d3ee]"
              : toast.tone === "error"
                ? "text-rose-400"
                : "text-blue-300"
          }`}
        />
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
