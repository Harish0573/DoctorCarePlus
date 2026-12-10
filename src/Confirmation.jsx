import { Link, useLocation } from "react-router-dom";
import {
  CheckCircle2,
  CalendarPlus,
  Copy,
  Printer,
  Video,
  Building2,
  ArrowRight,
  Bell,
} from "lucide-react";
import { useUser } from "./context/UserContext";
import { downloadAppointmentIcs } from "./utils/calendar";

export default function Confirmation() {
  const location = useLocation();
  const { showToast } = useUser();

  const appointment = location.state?.appointment || null;

  if (!appointment) {
    return (
      <main className="max-w-xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          No recent booking found
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          View your saved visits in My Appointments or schedule a new consultation.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/patient/dashboard"
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1a56db] text-white text-sm font-semibold inline-flex items-center"
          >
            Open My Appointments
          </Link>
          <Link
            to="/book"
            className="min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm font-semibold inline-flex items-center"
          >
            Book Consultation
          </Link>
        </div>
      </main>
    );
  }

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(appointment.confirmationCode);
      showToast(`Copied confirmation code ${appointment.confirmationCode}`, "success");
    } catch {
      showToast("Could not copy code automatically", "error");
    }
  };

  return (
    <main className="max-w-2xl mx-auto px-4 sm:px-6 py-10 pb-24">
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-10">
        <div className="flex items-center gap-3 text-[#1a56db] mb-4">
          <CheckCircle2 className="w-7 h-7" />
          <span className="text-sm font-semibold">Appointment Saved & Doctor Notified</span>
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          Your visit with {appointment.doctorName} is scheduled.
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          An instant notification alert has been sent to {appointment.doctorName}. You&apos;ll
          receive a live alert in My Appointments as soon as they confirm or reply.
        </p>

        {/* Live Alert Banner */}
        <div className="mt-5 p-3.5 rounded-2xl bg-[#eff6ff] border border-[#bfdbfe] flex items-center gap-2.5 text-xs text-[#0e3fa5]">
          <Bell className="w-4 h-4 text-[#1a56db] shrink-0" />
          <span>Watch the notification bell in the header for your doctor&apos;s response and Rx updates.</span>
        </div>

        {/* Confirmation Code Box */}
        <div className="mt-5 p-4 rounded-2xl bg-[#F8FAFF] border border-slate-200 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">Confirmation Reference</p>
            <p className="font-mono text-xl font-bold text-slate-900 tracking-wider tabular-nums">
              {appointment.confirmationCode}
            </p>
          </div>
          <button
            type="button"
            onClick={copyCode}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>Copy Code</span>
          </button>
        </div>

        {/* Details List */}
        <dl className="mt-6 divide-y divide-slate-100 text-sm">
          <div className="py-3 flex justify-between gap-4">
            <dt className="text-slate-500">Patient</dt>
            <dd className="font-semibold text-slate-900">{appointment.patientName}</dd>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <dt className="text-slate-500">Physician</dt>
            <dd className="font-semibold text-slate-900">
              {appointment.doctorName} · {appointment.doctorSpecialty}
            </dd>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <dt className="text-slate-500">Date & Time</dt>
            <dd className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
              {appointment.date} · {appointment.time}
            </dd>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <dt className="text-slate-500">Visit Mode</dt>
            <dd className="inline-flex items-center gap-1.5 font-medium text-slate-800">
              {appointment.visitType === "video" ? (
                <>
                  <Video className="w-4 h-4 text-[#1a56db]" /> HD Video Consultation
                </>
              ) : (
                <>
                  <Building2 className="w-4 h-4 text-[#1a56db]" /> {appointment.clinicName}
                </>
              )}
            </dd>
          </div>
          <div className="py-3 flex justify-between gap-4">
            <dt className="text-slate-500">Consultation Fee</dt>
            <dd className="font-mono font-semibold text-[#2563eb] tabular-nums">
              ₹{Number(appointment.fee || 0).toLocaleString("en-IN")}
            </dd>
          </div>
        </dl>

        {/* Working Mobile & Desktop Actions */}
        <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              downloadAppointmentIcs(appointment);
              showToast("Calendar file (.ics) downloaded", "success");
            }}
            className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#1a56db] hover:bg-[#0e3fa5] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <CalendarPlus className="w-4 h-4" />
            <span>Add to Calendar (.ics)</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Print Visit Pass</span>
          </button>
        </div>

        <div className="mt-6 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
          <Link
            to="/patient/dashboard"
            className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <span>Open My Appointments</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/" className="text-sm font-medium text-slate-600 hover:text-slate-900">
            Return to Home
          </Link>
        </div>
      </div>
    </main>
  );
}