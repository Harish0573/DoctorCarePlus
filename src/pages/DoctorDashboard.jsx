import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  XCircle,
  FileText,
  Stethoscope,
  Building2,
  X,
  AlertCircle,
  Clock,
  MessageSquare,
  Save,
  Bell,
} from "lucide-react";
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db, OperationType, handleFirestoreError } from "../firebase";
import { useUser } from "../context/UserContext";
import { TIME_SLOTS } from "../data/featuredDoctors";
import { getNextSevenDays } from "../utils/calendar";
import { generateDoctorClinicalBrief } from "../utils/fridayEngine";

const ADMIN_EMAIL = "harishbchavhan@gmail.com";

export default function DoctorDashboard() {
  const {
    user,
    authReady,
    doctors,
    signInWithGoogle,
    sendNotification,
    unreadCount,
    setNotifOpen,
    showToast,
  } = useUser();

  const todayIso = useMemo(() => getNextSevenDays()[0].iso, []);

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState("");

  // Daily Availability Editor state (for doctor's own published profile)
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [availOpenToday, setAvailOpenToday] = useState(true);
  const [availSlots, setAvailSlots] = useState(["10:30 AM", "02:00 PM", "04:00 PM", "05:30 PM"]);
  const [availNote, setAvailNote] = useState("");
  const [savingAvail, setSavingAvail] = useState(false);

  // Doctor Response Modal (sends live notification to patient)
  const [replyTarget, setReplyTarget] = useState(null);
  const [replyText, setReplyText] = useState("");

  // Digital Prescription Modal
  const [rxTarget, setRxTarget] = useState(null);
  const [rxText, setRxText] = useState("");

  // Friday Clinical Prep Brief Modal
  const [briefAppt, setBriefAppt] = useState(null);
  const [briefLoading, setBriefLoading] = useState(false);
  const [briefData, setBriefData] = useState(null);
  const [briefError, setBriefError] = useState("");

  const isAdmin = Boolean(user?.emailVerified && user?.email === ADMIN_EMAIL);

  const myPublishedDoctors = useMemo(
    () => doctors.filter((d) => user && d.ownerUid === user.uid),
    [doctors, user]
  );

  // Sync Daily Availability Editor with selected published doctor profile
  useEffect(() => {
    if (myPublishedDoctors.length === 0) {
      setSelectedDoctorId("");
      return;
    }
    const target =
      myPublishedDoctors.find((d) => d.id === selectedDoctorId) || myPublishedDoctors[0];
    if (target.id !== selectedDoctorId) {
      setSelectedDoctorId(target.id);
    }
    setAvailOpenToday(target.isAvailableToday !== false);
    setAvailSlots(
      Array.isArray(target.availableSlots) && target.availableSlots.length > 0
        ? target.availableSlots
        : ["10:30 AM", "02:00 PM", "04:00 PM"]
    );
    setAvailNote(target.availabilityNote || "");
  }, [myPublishedDoctors, selectedDoctorId]);

  useEffect(() => {
    if (!authReady) return;
    if (!user?.uid) {
      setAppointments([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const q = isAdmin
      ? query(collection(db, "appointments"), limit(50))
      : query(
          collection(db, "appointments"),
          where("doctorOwnerUid", "==", user.uid),
          limit(50)
        );

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const rows = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setAppointments(rows);
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        handleFirestoreError(error, OperationType.LIST, "appointments");
      }
    );

    return unsubscribe;
  }, [authReady, user?.uid, isAdmin]);

  const metrics = useMemo(() => {
    const pending = appointments.filter((a) => a.status === "pending").length;
    const confirmed = appointments.filter((a) => a.status === "confirmed").length;
    const completed = appointments.filter((a) => a.status === "completed").length;
    const revenue = appointments
      .filter((a) => a.status === "confirmed" || a.status === "completed")
      .reduce((sum, a) => sum + (Number(a.fee) || 0), 0);
    return { total: appointments.length, pending, confirmed, completed, revenue };
  }, [appointments]);

  const filtered = useMemo(() => {
    if (statusFilter === "all") return appointments;
    return appointments.filter((a) => a.status === statusFilter);
  }, [appointments, statusFilter]);

  const toggleSlot = (slotLabel) => {
    setAvailSlots((prev) =>
      prev.includes(slotLabel)
        ? prev.filter((s) => s !== slotLabel)
        : [...prev, slotLabel].slice(0, 12)
    );
  };

  const handleSaveDailyAvailability = async (e) => {
    e.preventDefault();
    if (!selectedDoctorId) return;
    setSavingAvail(true);
    try {
      await updateDoc(doc(db, "doctors", selectedDoctorId), {
        isAvailableToday: Boolean(availOpenToday),
        availableSlots: availSlots.slice(0, 12),
        availabilityDate: todayIso,
        availabilityNote: availNote.trim().slice(0, 160),
        updatedAt: serverTimestamp(),
      });
      showToast("Daily availability updated — patients can see your live slots now!", "success");
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `doctors/${selectedDoctorId}`);
    } finally {
      setSavingAvail(false);
    }
  };

  const updateStatus = async (appt, nextStatus) => {
    setUpdatingId(appt.id);
    try {
      await updateDoc(doc(db, "appointments", appt.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });

      if (appt.patientUid) {
        if (nextStatus === "confirmed") {
          await sendNotification({
            recipientUid: appt.patientUid,
            appointmentId: appt.id,
            type: "doctor_approved",
            title: `${appt.doctorName} Confirmed Your Visit`,
            message: `Your ${appt.visitType === "video" ? "HD Video" : "Clinic"} appointment on ${appt.date} at ${appt.time} (${appt.confirmationCode}) has been approved.`,
          });
        } else if (nextStatus === "cancelled") {
          await sendNotification({
            recipientUid: appt.patientUid,
            appointmentId: appt.id,
            type: "booking_cancelled",
            title: `Update from ${appt.doctorName}`,
            message: `Your appointment on ${appt.date} at ${appt.time} could not be accommodated. Please select another open slot in the directory.`,
          });
        }
      }

      showToast(`Appointment marked ${nextStatus} & patient alerted`, "success");
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `appointments/${appt.id}`);
    } finally {
      setUpdatingId("");
    }
  };

  const sendDoctorResponse = async (e) => {
    e.preventDefault();
    if (!replyTarget || !replyText.trim()) return;
    setUpdatingId(replyTarget.id);
    const cleanedReply = replyText.trim().slice(0, 500);
    const nextStatus = replyTarget.status === "pending" ? "confirmed" : replyTarget.status;
    try {
      await updateDoc(doc(db, "appointments", replyTarget.id), {
        doctorReply: cleanedReply,
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });

      if (replyTarget.patientUid) {
        await sendNotification({
          recipientUid: replyTarget.patientUid,
          appointmentId: replyTarget.id,
          type: "doctor_response",
          title: `Message from ${replyTarget.doctorName}`,
          message: cleanedReply.slice(0, 380),
        });
      }

      setReplyTarget(null);
      setReplyText("");
      showToast("Response sent — patient received a live notification alert!", "success");
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `appointments/${replyTarget.id}`);
    } finally {
      setUpdatingId("");
    }
  };

  const savePrescription = async (e) => {
    e.preventDefault();
    if (!rxTarget) return;
    setUpdatingId(rxTarget.id);
    const cleanedRx = rxText.trim().slice(0, 1000);
    try {
      await updateDoc(doc(db, "appointments", rxTarget.id), {
        prescription: cleanedRx,
        status: "completed",
        updatedAt: serverTimestamp(),
      });

      if (rxTarget.patientUid) {
        await sendNotification({
          recipientUid: rxTarget.patientUid,
          appointmentId: rxTarget.id,
          type: "prescription_ready",
          title: `Digital Prescription Ready · ${rxTarget.doctorName}`,
          message: `Your care plan and prescription for ${rxTarget.date} are now available in My Appointments.`,
        });
      }

      setRxTarget(null);
      setRxText("");
      showToast("Digital prescription published & patient notified", "success");
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `appointments/${rxTarget.id}`);
    } finally {
      setUpdatingId("");
    }
  };

  const openClinicalBrief = async (appt) => {
    setBriefAppt(appt);
    setBriefData(null);
    setBriefError("");
    setBriefLoading(true);
    await new Promise((resolve) => window.setTimeout(resolve, 180));
    const brief = generateDoctorClinicalBrief({
      patientName: appt.patientName,
      symptoms: appt.symptoms,
      specialty: appt.doctorSpecialty,
      visitType: appt.visitType,
    });
    setBriefData(brief);
    setBriefLoading(false);
  };

  if (!authReady) {
    return (
      <main className="max-w-6xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
        Loading Doctor Dashboard...
      </main>
    );
  }

  if (!user) {
    return (
      <main className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-slate-200 rounded-3xl p-8">
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Doctor Dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Log in as a doctor to update your daily availability & open slots, receive instant
            patient booking alerts, respond to patients, and issue digital prescriptions.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => signInWithGoogle("doctor")}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-[#1a56db] hover:bg-[#0e3fa5] text-white text-sm font-semibold"
            >
              Sign In with Google
            </button>
            <Link
              to="/doctor-login"
              className="min-h-[48px] px-5 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold inline-flex items-center"
            >
              Doctor Email / OTP Login
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold text-[#1a56db] mb-1">
            Doctor Dashboard {isAdmin ? "· Admin View" : ""}
          </p>
          <h1 className="font-display text-3xl font-bold text-slate-900">
            Daily Availability, Patient Alerts & Queue
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setNotifOpen(true)}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-[#eff6ff] text-slate-800 hover:text-[#1a56db] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Bell className="w-4 h-4 text-[#1a56db]" />
            <span>Booking Alerts{unreadCount > 0 ? ` (${unreadCount})` : ""}</span>
          </button>
          <Link
            to="/register-doctor"
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#1a56db] hover:bg-[#0e3fa5] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Stethoscope className="w-4 h-4" />
            <span>
              {myPublishedDoctors.length ? "Add Another Profile" : "Add Yourself as Doctor"}
            </span>
          </Link>
          <Link
            to="/add-clinic"
            className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Building2 className="w-4 h-4" />
            <span>Add Clinic</span>
          </Link>
        </div>
      </div>

      {/* Daily Availability & Live Time Slots Manager */}
      <section className="mb-8 bg-white border border-slate-200 rounded-3xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#eff6ff] text-[#1a56db] flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Daily Availability Manager ({todayIso})
              </h2>
              <p className="text-xs text-slate-500">
                Update today&apos;s status and open slots—patients see your changes live in the directory.
              </p>
            </div>
          </div>

          {myPublishedDoctors.length > 1 && (
            <select
              value={selectedDoctorId}
              onChange={(e) => setSelectedDoctorId(e.target.value)}
              className="min-h-[40px] px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:border-[#1a56db]"
            >
              {myPublishedDoctors.map((docItem) => (
                <option key={docItem.id} value={docItem.id}>
                  {docItem.name} ({docItem.specialization})
                </option>
              ))}
            </select>
          )}
        </div>

        {myPublishedDoctors.length === 0 ? (
          <div className="pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-slate-600">
              You haven&apos;t added your doctor profile yet. Register yourself once to unlock daily
              availability updates and receive live patient booking alerts.
            </p>
            <Link
              to="/register-doctor"
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1a56db] hover:bg-[#0e3fa5] text-white text-xs font-semibold inline-flex items-center justify-center whitespace-nowrap shrink-0"
            >
              Add Yourself as Doctor
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSaveDailyAvailability} className="pt-5 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[#F8FAFF] border border-slate-200">
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {myPublishedDoctors.find((d) => d.id === selectedDoctorId)?.name}
                </p>
                <p className="text-xs text-slate-500">
                  Toggle whether you are accepting same-day bookings today
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAvailOpenToday(true)}
                  className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold transition-colors ${
                    availOpenToday
                      ? "bg-emerald-600 text-white"
                      : "bg-white border border-slate-200 text-slate-600"
                  }`}
                >
                  Available Today
                </button>
                <button
                  type="button"
                  onClick={() => setAvailOpenToday(false)}
                  className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold transition-colors ${
                    !availOpenToday
                      ? "bg-slate-800 text-white"
                      : "bg-white border border-slate-200 text-slate-600"
                  }`}
                >
                  Unavailable Today
                </button>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700 mb-2">
                Select Today&apos;s Open Consultation Slots ({availSlots.length} selected)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
                {TIME_SLOTS.map((slot) => {
                  const active = availSlots.includes(slot.label);
                  return (
                    <button
                      key={slot.label}
                      type="button"
                      onClick={() => toggleSlot(slot.label)}
                      className={`min-h-[42px] px-2.5 py-2 rounded-xl border font-mono text-xs font-semibold transition-colors tabular-nums ${
                        active
                          ? "bg-[#1a56db] border-[#1a56db] text-white"
                          : "bg-white border-slate-200 text-slate-600 hover:border-[#1a56db]"
                      }`}
                    >
                      {slot.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
              <div className="flex-1">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Daily Note for Patients (Optional)
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={availNote}
                  onChange={(e) => setAvailNote(e.target.value)}
                  placeholder="e.g., Same-day clinic & HD video slots open until 7 PM"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1a56db]"
                />
              </div>
              <button
                type="submit"
                disabled={savingAvail}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1a56db] hover:bg-[#0e3fa5] disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
              >
                <Save className="w-4 h-4" />
                <span>{savingAvail ? "Updating..." : "Save Daily Availability"}</span>
              </button>
            </div>
          </form>
        )}
      </section>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Bookings", value: metrics.total },
          { label: "Awaiting Response", value: metrics.pending },
          { label: "Confirmed & Done", value: metrics.confirmed + metrics.completed },
          { label: "Active Revenue", value: `₹${metrics.revenue.toLocaleString("en-IN")}` },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white border border-slate-200 rounded-2xl p-5 min-w-0">
            <p className="text-xs font-medium text-slate-500 truncate">{kpi.label}</p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-[#2563eb] tabular-nums truncate">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-5">
        {["all", "pending", "confirmed", "completed", "cancelled"].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors shrink-0 ${
              statusFilter === st
                ? "bg-slate-900 text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:text-slate-900"
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Appointments List */}
      {loading ? (
        <p className="text-sm text-slate-500">Syncing practice queue...</p>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center">
          <p className="font-display text-lg font-bold text-slate-900">
            No appointments in this queue yet
          </p>
          <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
            {myPublishedDoctors.length === 0 && !isAdmin
              ? "Add your physician profile first so patients can choose you and send instant booking alerts."
              : "When patients select you and book, their appointment and live alert appear here immediately."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/register-doctor"
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1a56db] text-white text-sm font-semibold inline-flex items-center"
            >
              Add Yourself as Doctor
            </Link>
            <Link
              to="/book"
              className="min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm font-semibold inline-flex items-center"
            >
              Create Test Booking
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((appt) => {
            const locked = appt.status === "completed" || appt.status === "cancelled";
            return (
              <article
                key={appt.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    <span className="font-mono text-slate-500 tabular-nums">
                      {appt.confirmationCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`font-semibold capitalize ${
                        appt.status === "confirmed"
                          ? "text-[#1a56db]"
                          : appt.status === "pending"
                            ? "text-amber-700"
                            : appt.status === "cancelled"
                              ? "text-rose-600"
                              : "text-emerald-700"
                      }`}
                    >
                      {appt.status}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-500">
                      {appt.visitType === "video" ? "HD Video" : "In-Person"}
                    </span>
                  </div>

                  <h2 className="font-display text-lg font-bold text-slate-900">
                    {appt.patientName}
                  </h2>
                  <p className="text-xs text-slate-600">
                    With <strong>{appt.doctorName}</strong> ({appt.doctorSpecialty}) ·{" "}
                    <span className="font-mono tabular-nums">
                      {appt.date} at {appt.time}
                    </span>{" "}
                    · <span className="font-mono tabular-nums">₹{Number(appt.fee || 0).toLocaleString("en-IN")}</span>
                  </p>
                  {appt.symptoms && (
                    <p className="text-xs text-slate-600 pt-1">
                      <strong className="text-slate-800">Reason:</strong> {appt.symptoms}
                    </p>
                  )}
                  {appt.doctorReply && (
                    <p className="text-xs text-[#1a56db] pt-1">
                      <strong>Your Response:</strong> {appt.doctorReply}
                    </p>
                  )}
                  {appt.prescription && (
                    <p className="text-xs text-emerald-800 pt-1">
                      <strong>Rx Issued:</strong> {appt.prescription}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openClinicalBrief(appt)}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 hover:border-[#1a56db] text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#1a56db]" />
                    <span>Pre-Visit Notes</span>
                  </button>

                  {(!locked || isAdmin) && appt.status === "pending" && (
                    <button
                      type="button"
                      disabled={updatingId === appt.id}
                      onClick={() => updateStatus(appt, "confirmed")}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#1a56db] hover:bg-[#0e3fa5] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                  )}

                  {(!locked || isAdmin) && (
                    <button
                      type="button"
                      onClick={() => {
                        setReplyTarget(appt);
                        setReplyText(appt.doctorReply || "");
                      }}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#eff6ff] hover:bg-[#dbeafe] text-[#1a56db] text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Respond</span>
                    </button>
                  )}

                  {(!locked || isAdmin) && (
                    <button
                      type="button"
                      onClick={() => {
                        setRxTarget(appt);
                        setRxText(appt.prescription || "");
                      }}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Issue Rx</span>
                    </button>
                  )}

                  {!locked && (
                    <button
                      type="button"
                      disabled={updatingId === appt.id}
                      onClick={() => updateStatus(appt, "cancelled")}
                      className="min-h-[40px] px-3 py-2 rounded-xl text-rose-700 hover:bg-rose-50 text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Decline</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Respond to Patient Modal */}
      {replyTarget && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setReplyTarget(null)}
          />
          <form
            onSubmit={sendDoctorResponse}
            className="relative z-10 w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Respond & Alert Patient
                </h3>
                <p className="text-xs text-slate-500">
                  Patient: {replyTarget.patientName} ({replyTarget.date} · {replyTarget.time})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReplyTarget(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <textarea
              rows={4}
              required
              maxLength={500}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="e.g., Confirmed! Please keep your recent blood pressure readings handy before we join the HD video room."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1a56db]"
            />

            <button
              type="submit"
              disabled={updatingId === replyTarget.id}
              className="w-full min-h-[46px] rounded-xl bg-[#1a56db] hover:bg-[#0e3fa5] text-white text-sm font-semibold"
            >
              {updatingId === replyTarget.id
                ? "Sending..."
                : "Send Response & Notify Patient"}
            </button>
          </form>
        </div>
      )}

      {/* Digital Prescription Modal */}
      {rxTarget && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setRxTarget(null)}
          />
          <form
            onSubmit={savePrescription}
            className="relative z-10 w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Digital Prescription & Care Plan
                </h3>
                <p className="text-xs text-slate-500">
                  Patient: {rxTarget.patientName} ({rxTarget.confirmationCode})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRxTarget(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <textarea
              rows={5}
              required
              maxLength={1000}
              value={rxText}
              onChange={(e) => setRxText(e.target.value)}
              placeholder="Enter medications, dosage instructions, lab work, and follow-up timeline..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1a56db]"
            />

            <button
              type="submit"
              disabled={updatingId === rxTarget.id}
              className="w-full min-h-[46px] rounded-xl bg-[#1a56db] hover:bg-[#0e3fa5] text-white text-sm font-semibold"
            >
              {updatingId === rxTarget.id
                ? "Publishing..."
                : "Publish Rx, Complete & Alert Patient"}
            </button>
          </form>
        </div>
      )}

      {/* Pre-Visit Clinical Brief Modal */}
      {briefAppt && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setBriefAppt(null)}
          />
          <div className="relative z-10 w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#1a56db] text-white flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Pre-Visit Intake Notes
                  </h3>
                  <p className="text-xs text-slate-500">
                    {briefAppt.patientName} · {briefAppt.doctorSpecialty}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBriefAppt(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {briefLoading && (
              <p className="text-sm text-slate-500 py-6 text-center">
                Preparing intake questions and safety checks...
              </p>
            )}

            {briefError && (
              <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{briefError}</span>
              </div>
            )}

            {briefData && (
              <div className="space-y-4 text-sm">
                <div className="p-4 rounded-2xl bg-[#F8FAFF] border border-[#dbeafe]">
                  <p className="text-xs font-semibold text-[#1a56db] mb-1">Consultation Focus</p>
                  <p className="text-slate-700 leading-relaxed">{briefData.focusSummary}</p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-900 mb-2">
                    Recommended Intake Questions
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                    {(briefData.intakeQuestions || []).map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-xs font-semibold text-rose-800 mb-2">Red-Flag Checks</p>
                  <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                    {(briefData.redFlagChecks || []).map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}