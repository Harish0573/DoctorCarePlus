import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Calendar,
  Video,
  FileText,
  Heart,
  User,
  CalendarPlus,
  X,
  Check,
  Mic,
  Camera,
  PhoneOff,
  MessageSquare,
  Bell,
  MailCheck,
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
import { downloadAppointmentIcs, getNextSevenDays } from "../utils/calendar";
import DoctorImage from "../components/DoctorImage";

export default function PatientDashboard() {
  const navigate = useNavigate();
  const {
    user,
    profile,
    authReady,
    doctors,
    favoriteIds,
    toggleFavoriteDoctor,
    signInWithGoogle,
    resendVerificationEmail,
    updateUserProfile,
    openFridayWithPrompt,
    unreadCount,
    setNotifOpen,
    showToast,
  } = useUser();

  const [tab, setTab] = useState("appointments");
  const [statusFilter, setStatusFilter] = useState("upcoming");
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Reschedule modal state
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");
  const [savingAction, setSavingAction] = useState(false);

  // Telehealth room preview modal
  const [videoRoomAppt, setVideoRoomAppt] = useState(null);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);

  // Health profile form state
  const [healthForm, setHealthForm] = useState({
    displayName: "",
    phone: "",
    age: "",
    gender: "",
    bloodGroup: "",
    allergies: "",
  });

  const days = useMemo(() => getNextSevenDays(), []);
  const needsEmailVerification = Boolean(user && !user.emailVerified && !user.phoneNumber);

  useEffect(() => {
    if (profile) {
      setHealthForm({
        displayName: profile.displayName || "",
        phone: profile.phone || "",
        age: profile.age ? String(profile.age) : "",
        gender: profile.gender || "",
        bloodGroup: profile.bloodGroup || "",
        allergies: profile.allergies || "",
      });
    }
  }, [profile]);

  useEffect(() => {
    if (!authReady) return;
    if (!user?.uid) {
      setAppointments([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const q = query(
      collection(db, "appointments"),
      where("patientUid", "==", user.uid),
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
  }, [authReady, user?.uid]);

  const filteredAppointments = useMemo(() => {
    return appointments.filter((a) => {
      if (statusFilter === "upcoming") return a.status === "pending" || a.status === "confirmed";
      if (statusFilter === "completed") return a.status === "completed";
      if (statusFilter === "cancelled") return a.status === "cancelled";
      return true;
    });
  }, [appointments, statusFilter]);

  const savedDoctors = useMemo(
    () => doctors.filter((d) => favoriteIds.includes(d.id)),
    [doctors, favoriteIds]
  );

  const handleCancel = async (appt) => {
    setSavingAction(true);
    try {
      await updateDoc(doc(db, "appointments", appt.id), {
        status: "cancelled",
        updatedAt: serverTimestamp(),
      });
      showToast("Appointment cancelled", "info");
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `appointments/${appt.id}`);
    } finally {
      setSavingAction(false);
    }
  };

  const handleRescheduleSave = async (e) => {
    e.preventDefault();
    if (!rescheduleTarget || !newDate || !newTime) return;
    setSavingAction(true);
    try {
      await updateDoc(doc(db, "appointments", rescheduleTarget.id), {
        date: newDate,
        time: newTime,
        status: "pending",
        updatedAt: serverTimestamp(),
      });
      setRescheduleTarget(null);
      showToast("Appointment rescheduled", "success");
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `appointments/${rescheduleTarget.id}`);
    } finally {
      setSavingAction(false);
    }
  };

  const handleSaveHealthProfile = async (e) => {
    e.preventDefault();
    setSavingAction(true);
    try {
      await updateUserProfile({
        displayName: healthForm.displayName || user?.displayName || "Member",
        phone: healthForm.phone,
        age: healthForm.age ? Math.min(120, Math.max(0, parseInt(healthForm.age, 10) || 0)) : 0,
        gender: healthForm.gender,
        bloodGroup: healthForm.bloodGroup,
        allergies: healthForm.allergies,
      });
      showToast("Health profile updated", "success");
    } finally {
      setSavingAction(false);
    }
  };

  if (!authReady) {
    return (
      <main className="max-w-5xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
        Loading your appointments...
      </main>
    );
  }

  if (!user) {
    return (
      <main className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-slate-200 rounded-2xl p-8">
          <h1 className="font-display text-2xl font-bold text-slate-900">My Appointments</h1>
          <p className="mt-2 text-sm text-slate-600">
            Sign in with Google, Email/Password, Email OTP, or SMS OTP to view live appointments,
            doctor responses, HD video rooms, and prescriptions.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => signInWithGoogle("patient")}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-[#1a56db] hover:bg-[#0e3fa5] text-white text-sm font-semibold transition-colors"
            >
              Sign In with Google
            </button>
            <Link
              to="/login"
              className="min-h-[48px] px-5 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold inline-flex items-center"
            >
              Email / Phone OTP Login
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
      {/* Email Verification Reminder Banner */}
      {needsEmailVerification && (
        <div className="mb-6 p-4 rounded-2xl bg-[#eff6ff] border border-[#bfdbfe] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs text-[#0e3fa5]">
            <MailCheck className="w-4 h-4 text-[#1a56db] shrink-0 mt-0.5" />
            <span>
              Please verify your email address from your inbox to unlock bookings and live doctor
              responses. After clicking the link, refresh this page.
            </span>
          </div>
          <button
            type="button"
            onClick={resendVerificationEmail}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#1a56db] hover:bg-[#0e3fa5] text-white text-xs font-semibold shrink-0"
          >
            Resend Verification Email
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold text-[#1a56db] mb-1">My Appointments</p>
          <h1 className="font-display text-3xl font-bold text-slate-900">
            Welcome, {(profile?.displayName || user.displayName || user.phoneNumber || "Member").split(" ")[0]}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setNotifOpen(true)}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-[#eff6ff] text-xs font-semibold text-slate-700 hover:text-[#1a56db] inline-flex items-center gap-1.5"
          >
            <Bell className="w-4 h-4 text-[#1a56db]" />
            <span>Alerts{unreadCount > 0 ? ` (${unreadCount})` : ""}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              openFridayWithPrompt(
                "Help me understand my appointments or ask about mild symptom home care."
              )
            }
            className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
          >
            <MessageSquare className="w-4 h-4 text-[#1a56db]" />
            <span>Care Guide</span>
          </button>
          <Link
            to="/book"
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#1a56db] hover:bg-[#0e3fa5] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <CalendarPlus className="w-4 h-4" />
            <span>New Visit</span>
          </Link>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-6 border-b border-slate-200">
        {[
          { id: "appointments", label: `Appointments (${appointments.length})`, icon: Calendar },
          { id: "saved", label: `Saved Doctors (${savedDoctors.length})`, icon: Heart },
          { id: "profile", label: "Health Profile", icon: User },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                tab === item.id
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Appointments */}
      {tab === "appointments" && (
        <div>
          <div className="flex items-center gap-2 mb-5">
            {["upcoming", "completed", "cancelled", "all"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors ${
                  statusFilter === st
                    ? "bg-[#1a56db] text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:text-slate-900"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {loading ? (
            <p className="text-sm text-slate-500">Syncing appointments...</p>
          ) : filteredAppointments.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
              <p className="font-display text-base font-bold text-slate-900">
                No {statusFilter === "all" ? "" : statusFilter} appointments
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Book an in-person or HD video consultation with a verified specialist.
              </p>
              <Link
                to="/book"
                className="mt-5 inline-flex items-center min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1a56db] text-white text-sm font-semibold"
              >
                Book Appointment
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredAppointments.map((appt) => {
                const isMutable = appt.status === "pending" || appt.status === "confirmed";
                return (
                  <article
                    key={appt.id}
                    className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-mono text-xs text-slate-500 tabular-nums">
                            {appt.confirmationCode}
                          </p>
                          <h2 className="mt-0.5 font-display text-lg font-bold text-slate-900">
                            {appt.doctorName}
                          </h2>
                          <p className="text-xs text-slate-500">
                            {appt.doctorSpecialty} · {appt.clinicName}
                          </p>
                        </div>
                        <span
                          className={`text-xs font-semibold capitalize ${
                            appt.status === "confirmed"
                              ? "text-[#1a56db]"
                              : appt.status === "completed"
                                ? "text-emerald-700"
                                : appt.status === "cancelled"
                                  ? "text-rose-600"
                                  : "text-amber-700"
                          }`}
                        >
                          {appt.status}
                        </span>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-700">
                        <span className="font-mono font-medium tabular-nums">
                          {appt.date} · {appt.time}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{appt.visitType === "video" ? "HD Video" : "In-Person"}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">₹{Number(appt.fee || 0).toLocaleString("en-IN")}</span>
                      </div>

                      {appt.symptoms && (
                        <p className="mt-3 text-xs text-slate-600">
                          <strong className="text-slate-800">Notes:</strong> {appt.symptoms}
                        </p>
                      )}

                      {appt.doctorReply && (
                        <div className="mt-3 p-3 rounded-xl bg-[#eff6ff] border border-[#bfdbfe] text-xs text-slate-800">
                          <p className="font-semibold text-[#1a56db] flex items-center gap-1.5 mb-1">
                            <MessageSquare className="w-3.5 h-3.5" />
                            Doctor&apos;s Response
                          </p>
                          <p className="whitespace-pre-line">{appt.doctorReply}</p>
                        </div>
                      )}

                      {appt.prescription && (
                        <div className="mt-3 p-3 rounded-xl bg-[#f0f9ff] border border-[#bae6fd] text-xs text-slate-900">
                          <p className="font-semibold text-[#0369a1] flex items-center gap-1.5 mb-1">
                            <FileText className="w-3.5 h-3.5" />
                            Digital Prescription & Care Plan
                          </p>
                          <p className="whitespace-pre-line">{appt.prescription}</p>
                        </div>
                      )}
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
                      {isMutable && appt.visitType === "video" && (
                        <button
                          type="button"
                          onClick={() => setVideoRoomAppt(appt)}
                          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#1a56db] hover:bg-[#0e3fa5] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>Join Video Room</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          downloadAppointmentIcs(appt);
                          showToast("Calendar file (.ics) downloaded", "success");
                        }}
                        className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                      >
                        .ics Calendar
                      </button>

                      {isMutable && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setRescheduleTarget(appt);
                              setNewDate(appt.date);
                              setNewTime(appt.time);
                            }}
                            className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                          >
                            Reschedule
                          </button>
                          <button
                            type="button"
                            disabled={savingAction}
                            onClick={() => handleCancel(appt)}
                            className="min-h-[40px] px-3 py-2 rounded-xl text-rose-700 hover:bg-rose-50 text-xs font-semibold"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Saved Doctors */}
      {tab === "saved" && (
        <div>
          {savedDoctors.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
              <p className="font-display text-base font-bold text-slate-900">
                No saved doctors yet
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Tap the heart icon on any physician card to bookmark them for quick rebooking.
              </p>
              <Link
                to="/"
                className="mt-5 inline-flex items-center min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold"
              >
                Browse Specialists
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {savedDoctors.map((docItem) => (
                <div
                  key={docItem.id}
                  className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-16 h-20 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                      <DoctorImage
                        src={docItem.photoUrl}
                        name={docItem.name}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display text-sm font-bold text-slate-900 truncate">
                        {docItem.name}
                      </h3>
                      <p className="text-xs text-slate-500">{docItem.specialization}</p>
                      <p className="mt-1 font-mono text-xs font-semibold text-[#2563eb] tabular-nums">
                        ₹{Number(docItem.consultationFee || 700).toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => navigate("/book", { state: { doctorId: docItem.id } })}
                      className="flex-1 min-h-[40px] rounded-xl bg-[#1a56db] hover:bg-[#0e3fa5] text-white text-xs font-semibold"
                    >
                      Book Again
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavoriteDoctor(docItem.id)}
                      className="min-h-[40px] px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:text-rose-700"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Personal Health Profile */}
      {tab === "profile" && (
        <form
          onSubmit={handleSaveHealthProfile}
          className="max-w-2xl bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-5"
        >
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Personal Health Profile
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Stored privately in your owner-scoped Firestore profile to speed up future bookings.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                maxLength={120}
                value={healthForm.displayName}
                onChange={(e) => setHealthForm({ ...healthForm, displayName: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1a56db]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Phone Number
              </label>
              <input
                type="tel"
                maxLength={30}
                value={healthForm.phone}
                onChange={(e) => setHealthForm({ ...healthForm, phone: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1a56db]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Age</label>
              <input
                type="number"
                min={0}
                max={120}
                value={healthForm.age}
                onChange={(e) => setHealthForm({ ...healthForm, age: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1a56db]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Blood Group
              </label>
              <select
                value={healthForm.bloodGroup}
                onChange={(e) => setHealthForm({ ...healthForm, bloodGroup: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#1a56db]"
              >
                <option value="">Select</option>
                {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Known Allergies or Chronic Conditions
            </label>
            <textarea
              rows={3}
              maxLength={300}
              value={healthForm.allergies}
              onChange={(e) => setHealthForm({ ...healthForm, allergies: e.target.value })}
              placeholder="e.g., Penicillin allergy, mild asthma"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1a56db]"
            />
          </div>

          <button
            type="submit"
            disabled={savingAction}
            className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#1a56db] hover:bg-[#0e3fa5] disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center gap-2"
          >
            <Check className="w-4 h-4" />
            <span>{savingAction ? "Saving..." : "Save Profile"}</span>
          </button>
        </form>
      )}

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setRescheduleTarget(null)}
          />
          <form
            onSubmit={handleRescheduleSave}
            className="relative z-10 w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 space-y-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900">Reschedule Visit</h3>
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                New Date
              </label>
              <input
                type="date"
                min={days[0].iso}
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                required
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1a56db]"
              />
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-700 mb-2">New Time Slot</p>
              <div className="grid grid-cols-2 gap-2">
                {TIME_SLOTS.map((slot) => (
                  <button
                    key={slot.label}
                    type="button"
                    onClick={() => setNewTime(slot.label)}
                    className={`min-h-[40px] rounded-xl border text-xs font-mono font-medium ${
                      newTime === slot.label
                        ? "bg-[#1a56db] border-[#1a56db] text-white"
                        : "border-slate-200 text-slate-700 hover:border-[#1a56db]"
                    }`}
                  >
                    {slot.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={savingAction}
              className="w-full min-h-[46px] rounded-xl bg-[#1a56db] hover:bg-[#0e3fa5] text-white text-sm font-semibold"
            >
              {savingAction ? "Updating..." : "Save New Time"}
            </button>
          </form>
        </div>
      )}

      {/* HD Telehealth Waiting Room Modal */}
      {videoRoomAppt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/75"
            onClick={() => setVideoRoomAppt(null)}
          />
          <div className="relative z-10 w-full max-w-lg bg-[#0b1f4d] text-white rounded-3xl overflow-hidden border border-white/15">
            <div className="p-5 flex items-center justify-between border-b border-white/10">
              <div>
                <p className="text-xs text-[#22d3ee] font-medium">HD Telehealth Waiting Room</p>
                <h3 className="font-display text-base font-bold">
                  {videoRoomAppt.doctorName} · {videoRoomAppt.time}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setVideoRoomAppt(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-8 text-center bg-slate-950">
              <div className="w-20 h-20 rounded-full bg-[#1a56db]/25 mx-auto flex items-center justify-center mb-4">
                <Video className="w-8 h-8 text-[#22d3ee]" />
              </div>
              <p className="font-display text-lg font-semibold">
                {camOn ? "Camera & Audio Ready" : "Camera Paused"}
              </p>
              <p className="mt-1.5 text-xs text-slate-400 max-w-xs mx-auto">
                Your physician will admit you at {videoRoomAppt.time} ({videoRoomAppt.date}).
                Confirmation code:{" "}
                <span className="font-mono text-white">{videoRoomAppt.confirmationCode}</span>
              </p>

              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setMicOn((m) => !m)}
                  className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 ${
                    micOn ? "bg-slate-800 text-white" : "bg-rose-600 text-white"
                  }`}
                >
                  <Mic className="w-4 h-4" />
                  <span>{micOn ? "Mic On" : "Muted"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCamOn((c) => !c)}
                  className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-2 ${
                    camOn ? "bg-slate-800 text-white" : "bg-rose-600 text-white"
                  }`}
                >
                  <Camera className="w-4 h-4" />
                  <span>{camOn ? "Cam On" : "Cam Off"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVideoRoomAppt(null)}
                  className="min-h-[44px] px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center gap-2"
                >
                  <PhoneOff className="w-4 h-4" />
                  <span>Leave</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}