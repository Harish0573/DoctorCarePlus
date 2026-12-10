import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  Calendar,
  Stethoscope,
  Building2,
  Users,
  Star,
  CheckCircle2,
  XCircle,
  Trash2,
  MessageSquare,
  FileText,
  X,
  Plus,
  RefreshCw,
} from "lucide-react";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db, OperationType, handleFirestoreError } from "../firebase";
import { useUser } from "../context/UserContext";

const ADMIN_EMAIL = "harishbchavhan@gmail.com";

export default function AdminDashboard() {
  const {
    user,
    authReady,
    signInWithGoogle,
    signInWithEmailPass,
    resendVerificationEmail,
    logout,
    sendNotification,
    refreshDirectory,
    showToast,
  } = useUser();

  const isAdmin = Boolean(
    user?.emailVerified && user?.email?.toLowerCase() === ADMIN_EMAIL
  );
  const isUnverifiedAdminEmail = Boolean(
    user && !user.emailVerified && user?.email?.toLowerCase() === ADMIN_EMAIL
  );

  const [tab, setTab] = useState("appointments");
  const [appointments, setAppointments] = useState([]);
  const [firestoreDoctors, setFirestoreDoctors] = useState([]);
  const [firestoreClinics, setFirestoreClinics] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [reviewsList, setReviewsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [adminEmailInput, setAdminEmailInput] = useState(ADMIN_EMAIL);
  const [adminPassInput, setAdminPassInput] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  // Quick Reply & Prescription modals
  const [replyTarget, setReplyTarget] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [rxTarget, setRxTarget] = useState(null);
  const [rxText, setRxText] = useState("");

  const loadSecondaryCollections = async () => {
    try {
      const [docSnap, clinicSnap, userSnap, reviewSnap] = await Promise.all([
        getDocs(query(collection(db, "doctors"), limit(50))),
        getDocs(query(collection(db, "clinics"), limit(50))),
        getDocs(query(collection(db, "users"), limit(50))),
        getDocs(query(collection(db, "reviews"), limit(50))),
      ]);
      setFirestoreDoctors(docSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setFirestoreClinics(clinicSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setUsersList(userSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setReviewsList(
        reviewSnap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, "admin_collections");
    }
  };

  useEffect(() => {
    if (!authReady) return;
    if (!isAdmin) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubAppts = onSnapshot(
      query(collection(db, "appointments"), limit(50)),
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

    loadSecondaryCollections();
    return unsubAppts;
  }, [authReady, isAdmin]);

  const metrics = useMemo(() => {
    const confirmedRev = appointments
      .filter((a) => a.status === "confirmed" || a.status === "completed")
      .reduce((sum, a) => sum + (Number(a.fee) || 0), 0);
    return {
      appointments: appointments.length,
      pending: appointments.filter((a) => a.status === "pending").length,
      doctors: firestoreDoctors.length,
      clinics: firestoreClinics.length,
      users: usersList.length,
      reviews: reviewsList.length,
      revenue: confirmedRev,
    };
  }, [appointments, firestoreDoctors, firestoreClinics, usersList, reviewsList]);

  const updateApptStatus = async (appt, status) => {
    setBusyId(appt.id);
    try {
      await updateDoc(doc(db, "appointments", appt.id), {
        status,
        updatedAt: serverTimestamp(),
      });
      if (appt.patientUid) {
        await sendNotification({
          recipientUid: appt.patientUid,
          appointmentId: appt.id,
          type: status === "confirmed" ? "doctor_approved" : "booking_cancelled",
          title:
            status === "confirmed"
              ? `Confirmed: ${appt.doctorName}`
              : `Update: ${appt.doctorName}`,
          message:
            status === "confirmed"
              ? `Your visit on ${appt.date} at ${appt.time} (${appt.confirmationCode}) is confirmed.`
              : `Your visit on ${appt.date} at ${appt.time} has been cancelled by clinic administration.`,
        });
      }
      showToast(`Appointment marked ${status}`, "success");
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `appointments/${appt.id}`);
    } finally {
      setBusyId("");
    }
  };

  const deleteAppointment = async (apptId) => {
    setBusyId(apptId);
    try {
      await deleteDoc(doc(db, "appointments", apptId));
      showToast("Appointment removed", "info");
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `appointments/${apptId}`);
    } finally {
      setBusyId("");
    }
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyTarget || !replyText.trim()) return;
    setBusyId(replyTarget.id);
    const msg = replyText.trim().slice(0, 500);
    try {
      await updateDoc(doc(db, "appointments", replyTarget.id), {
        doctorReply: msg,
        status: replyTarget.status === "pending" ? "confirmed" : replyTarget.status,
        updatedAt: serverTimestamp(),
      });
      if (replyTarget.patientUid) {
        await sendNotification({
          recipientUid: replyTarget.patientUid,
          appointmentId: replyTarget.id,
          type: "doctor_response",
          title: `Response from ${replyTarget.doctorName}`,
          message: msg.slice(0, 380),
        });
      }
      setReplyTarget(null);
      setReplyText("");
      showToast("Response sent & patient alerted", "success");
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `appointments/${replyTarget.id}`);
    } finally {
      setBusyId("");
    }
  };

  const handleSaveRx = async (e) => {
    e.preventDefault();
    if (!rxTarget || !rxText.trim()) return;
    setBusyId(rxTarget.id);
    try {
      await updateDoc(doc(db, "appointments", rxTarget.id), {
        prescription: rxText.trim().slice(0, 1000),
        status: "completed",
        updatedAt: serverTimestamp(),
      });
      if (rxTarget.patientUid) {
        await sendNotification({
          recipientUid: rxTarget.patientUid,
          appointmentId: rxTarget.id,
          type: "prescription_ready",
          title: `Prescription Ready · ${rxTarget.doctorName}`,
          message: `Your prescription for ${rxTarget.date} is now live in My Appointments.`,
        });
      }
      setRxTarget(null);
      setRxText("");
      showToast("Prescription published & patient alerted", "success");
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `appointments/${rxTarget.id}`);
    } finally {
      setBusyId("");
    }
  };

  const toggleDoctorAvailability = async (docItem) => {
    setBusyId(docItem.id);
    const nextAvail = docItem.isAvailableToday === false;
    try {
      await updateDoc(doc(db, "doctors", docItem.id), {
        isAvailableToday: nextAvail,
        updatedAt: serverTimestamp(),
      });
      setFirestoreDoctors((prev) =>
        prev.map((d) => (d.id === docItem.id ? { ...d, isAvailableToday: nextAvail } : d))
      );
      showToast(`${docItem.name} marked ${nextAvail ? "Available Today" : "Unavailable Today"}`, "success");
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `doctors/${docItem.id}`);
    } finally {
      setBusyId("");
    }
  };

  const deleteDoctor = async (doctorId) => {
    setBusyId(doctorId);
    try {
      await deleteDoc(doc(db, "doctors", doctorId));
      setFirestoreDoctors((prev) => prev.filter((d) => d.id !== doctorId));
      showToast("Doctor listing deleted", "info");
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `doctors/${doctorId}`);
    } finally {
      setBusyId("");
    }
  };

  const deleteClinic = async (clinicId) => {
    setBusyId(clinicId);
    try {
      await deleteDoc(doc(db, "clinics", clinicId));
      setFirestoreClinics((prev) => prev.filter((c) => c.id !== clinicId));
      await refreshDirectory();
      showToast("Clinic listing removed", "info");
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `clinics/${clinicId}`);
    } finally {
      setBusyId("");
    }
  };

  const toggleUserRole = async (u) => {
    setBusyId(u.id);
    const nextRole = u.profileType === "doctor" ? "patient" : "doctor";
    try {
      await updateDoc(doc(db, "users", u.id), {
        profileType: nextRole,
        updatedAt: serverTimestamp(),
      });
      setUsersList((prev) =>
        prev.map((item) => (item.id === u.id ? { ...item, profileType: nextRole } : item))
      );
      showToast(`${u.displayName} role updated to ${nextRole}`, "success");
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${u.id}`);
    } finally {
      setBusyId("");
    }
  };

  const deleteReview = async (reviewId) => {
    setBusyId(reviewId);
    try {
      await deleteDoc(doc(db, "reviews", reviewId));
      setReviewsList((prev) => prev.filter((r) => r.id !== reviewId));
      showToast("Review removed", "info");
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `reviews/${reviewId}`);
    } finally {
      setBusyId("");
    }
  };

  if (!authReady) {
    return (
      <main className="max-w-6xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
        Verifying administrator credentials...
      </main>
    );
  }

  if (!user || !isAdmin) {
    const handleEmailAdminLogin = async (e) => {
      e.preventDefault();
      if (!adminEmailInput.trim() || !adminPassInput) return;
      setSigningIn(true);
      try {
        await signInWithEmailPass(adminEmailInput.trim(), adminPassInput);
      } finally {
        setSigningIn(false);
      }
    };

    return (
      <main className="max-w-xl mx-auto px-4 py-14 pb-24">
        <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#2563eb] mx-auto flex items-center justify-center mb-4">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Admin Control Center Login
          </h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Sign in with your verified administrator account (
            <span className="font-mono font-semibold text-slate-900">{ADMIN_EMAIL}</span>) to
            manage all appointments, doctors, clinics, registered users, and reviews.
          </p>

          {isUnverifiedAdminEmail && (
            <div className="mt-4 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
              <p>
                Signed in as <strong>{user.email}</strong>, but your email is not verified yet.
                Verify your inbox link or sign in with Google below.
              </p>
              <button
                type="button"
                onClick={resendVerificationEmail}
                className="inline-flex items-center px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold"
              >
                Resend Verification Email
              </button>
            </div>
          )}

          {user && !isAdmin && !isUnverifiedAdminEmail && (
            <div className="mt-4 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              Currently signed in as <strong>{user.email || user.phoneNumber}</strong>. Switch to{" "}
              <strong>{ADMIN_EMAIL}</strong> to unlock admin controls.
            </div>
          )}

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {user && !isAdmin && (
              <button
                type="button"
                onClick={logout}
                className="min-h-[46px] px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold"
              >
                Sign Out Current Account
              </button>
            )}
            <button
              type="button"
              onClick={() => signInWithGoogle("doctor")}
              className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold transition-colors"
            >
              Sign In as Admin with Google
            </button>
          </div>

          <div className="mt-6 pt-6 border-t border-slate-200 text-left">
            <p className="text-xs font-semibold text-slate-500 mb-3 text-center">
              Or sign in with admin email &amp; password
            </p>
            <form onSubmit={handleEmailAdminLogin} className="space-y-3">
              <input
                type="email"
                required
                value={adminEmailInput}
                onChange={(e) => setAdminEmailInput(e.target.value)}
                placeholder="Admin email"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563eb]"
              />
              <input
                type="password"
                required
                value={adminPassInput}
                onChange={(e) => setAdminPassInput(e.target.value)}
                placeholder="Password"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563eb]"
              />
              <button
                type="submit"
                disabled={signingIn}
                className="w-full min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors disabled:opacity-60"
              >
                {signingIn ? "Signing in..." : "Sign In with Email"}
              </button>
            </form>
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
          <p className="text-xs font-semibold text-[#2563eb] flex items-center gap-1.5 mb-1">
            <ShieldCheck className="w-4 h-4" />
            Verified Administrator · {user.email}
          </p>
          <h1 className="font-display text-3xl font-bold text-slate-900">
            DoctorCare+ Admin Control Center
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={loadSecondaryCollections}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Data</span>
          </button>
          <Link
            to="/register-doctor"
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Doctor</span>
          </Link>
          <Link
            to="/add-clinic"
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#10b981] hover:bg-[#0da271] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Clinic</span>
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {[
          { label: "Total Bookings", value: metrics.appointments },
          { label: "Pending", value: metrics.pending },
          { label: "Live Doctors", value: metrics.doctors },
          { label: "Partner Clinics", value: metrics.clinics },
          { label: "Users", value: metrics.users },
          { label: "Active Revenue", value: `₹${metrics.revenue.toLocaleString("en-IN")}` },
        ].map((stat) => (
          <div key={stat.label} className="bg-white border border-slate-200 rounded-2xl p-4">
            <p className="text-xs text-slate-500">{stat.label}</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#2563eb] tabular-nums">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Management Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-6 border-b border-slate-200">
        {[
          { id: "appointments", label: `Appointments (${appointments.length})`, icon: Calendar },
          { id: "doctors", label: `Doctors (${firestoreDoctors.length})`, icon: Stethoscope },
          { id: "clinics", label: `Clinics (${firestoreClinics.length})`, icon: Building2 },
          { id: "users", label: `Users (${usersList.length})`, icon: Users },
          { id: "reviews", label: `Reviews (${reviewsList.length})`, icon: Star },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors ${
                tab === t.id
                  ? "bg-[#2563eb] text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: All Appointments */}
      {tab === "appointments" && (
        <div className="space-y-3">
          {loading ? (
            <p className="text-sm text-slate-500">Loading all appointments...</p>
          ) : appointments.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
              No appointments booked in Firestore yet.
            </div>
          ) : (
            appointments.map((appt) => (
              <div
                key={appt.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono text-slate-500">{appt.confirmationCode}</span>
                    <span>·</span>
                    <span className="font-semibold capitalize text-[#2563eb]">{appt.status}</span>
                    <span>·</span>
                    <span className="text-slate-500">
                      {appt.visitType === "video" ? "HD Video" : "In-Person"}
                    </span>
                  </div>
                  <p className="font-display text-base font-bold text-slate-900">
                    {appt.patientName} → {appt.doctorName} ({appt.doctorSpecialty})
                  </p>
                  <p className="text-xs text-slate-600 font-mono">
                    {appt.date} · {appt.time} · ₹{Number(appt.fee || 0).toLocaleString("en-IN")}
                  </p>
                  {appt.symptoms && (
                    <p className="text-xs text-slate-600">
                      <strong>Reason:</strong> {appt.symptoms}
                    </p>
                  )}
                  {appt.doctorReply && (
                    <p className="text-xs text-[#2563eb]">
                      <strong>Reply:</strong> {appt.doctorReply}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {appt.status === "pending" && (
                    <button
                      type="button"
                      disabled={busyId === appt.id}
                      onClick={() => updateApptStatus(appt, "confirmed")}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#10b981] hover:bg-[#0da271] text-white text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setReplyTarget(appt);
                      setReplyText(appt.doctorReply || "");
                    }}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-blue-50 text-[#2563eb] hover:bg-blue-100 text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Respond</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRxTarget(appt);
                      setRxText(appt.prescription || "");
                    }}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Rx</span>
                  </button>
                  {appt.status !== "cancelled" && (
                    <button
                      type="button"
                      disabled={busyId === appt.id}
                      onClick={() => updateApptStatus(appt, "cancelled")}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Cancel</span>
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busyId === appt.id}
                    onClick={() => deleteAppointment(appt.id)}
                    aria-label="Delete appointment"
                    className="min-h-[38px] px-2.5 py-1.5 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-semibold inline-flex items-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 2: Manage Doctors */}
      {tab === "doctors" && (
        <div className="space-y-3">
          {firestoreDoctors.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
              <p className="text-sm text-slate-600">
                No custom Firestore doctors registered yet (10 built-in specialists are currently
                serving the directory).
              </p>
              <Link
                to="/register-doctor"
                className="mt-4 inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl bg-[#2563eb] text-white text-xs font-semibold"
              >
                <Plus className="w-4 h-4" />
                <span>Register First Live Doctor</span>
              </Link>
            </div>
          ) : (
            firestoreDoctors.map((d) => (
              <div
                key={d.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <p className="font-display text-base font-bold text-slate-900">{d.name}</p>
                  <p className="text-xs text-slate-600">
                    {d.specialization} · {d.clinicName}, {d.city} · Lic. {d.licenseNumber} · ₹
                    {Number(d.consultationFee || 700).toLocaleString("en-IN")}
                  </p>
                  <p className="text-xs mt-1 font-medium text-emerald-700">
                    {d.isAvailableToday !== false ? "Available Today" : "Unavailable Today"} ·{" "}
                    {(d.availableSlots || []).join(", ")}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busyId === d.id}
                    onClick={() => toggleDoctorAvailability(d)}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-slate-200 hover:border-[#2563eb] text-xs font-semibold text-slate-800"
                  >
                    Toggle Today Status
                  </button>
                  <button
                    type="button"
                    disabled={busyId === d.id}
                    onClick={() => deleteDoctor(d.id)}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 3: Manage Clinics */}
      {tab === "clinics" && (
        <div className="space-y-3">
          {firestoreClinics.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
              No custom clinics added to Firestore yet.
            </div>
          ) : (
            firestoreClinics.map((c) => (
              <div
                key={c.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <p className="font-display text-base font-bold text-slate-900">{c.name}</p>
                  <p className="text-xs text-slate-600">
                    {c.specialtyFocus} · {c.address} ({c.city}) · {c.phone}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyId === c.id}
                  onClick={() => deleteClinic(c.id)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-semibold inline-flex items-center gap-1 shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Clinic</span>
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 4: Manage Users */}
      {tab === "users" && (
        <div className="space-y-3">
          {usersList.map((u) => (
            <div
              key={u.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <p className="font-display text-base font-bold text-slate-900">{u.displayName}</p>
                <p className="text-xs text-slate-600">
                  {u.email || u.phone || u.uid} · Role:{" "}
                  <strong className="capitalize text-[#2563eb]">{u.profileType}</strong>
                </p>
              </div>
              <button
                type="button"
                disabled={busyId === u.id}
                onClick={() => toggleUserRole(u)}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-slate-200 hover:border-[#2563eb] text-xs font-semibold text-slate-800 shrink-0"
              >
                Switch to {u.profileType === "doctor" ? "Patient" : "Doctor"}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Tab 5: Moderate Reviews */}
      {tab === "reviews" && (
        <div className="space-y-3">
          {reviewsList.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
              No patient reviews submitted yet.
            </div>
          ) : (
            reviewsList.map((r) => (
              <div
                key={r.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {r.authorName} · {r.rating}.0 ★{" "}
                    <span className="font-mono text-xs font-normal text-slate-500">
                      ({r.doctorId})
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-slate-600">{r.comment}</p>
                </div>
                <button
                  type="button"
                  disabled={busyId === r.id}
                  onClick={() => deleteReview(r.id)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-semibold inline-flex items-center gap-1 shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Reply Modal */}
      {replyTarget && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setReplyTarget(null)}
          />
          <form
            onSubmit={handleSendReply}
            className="relative z-10 w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Respond to {replyTarget.patientName}
              </h3>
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
              placeholder="Write response to patient..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563eb]"
            />
            <button
              type="submit"
              disabled={busyId === replyTarget.id}
              className="w-full min-h-[46px] rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold"
            >
              Send Response & Notify Patient
            </button>
          </form>
        </div>
      )}

      {/* Rx Modal */}
      {rxTarget && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setRxTarget(null)}
          />
          <form
            onSubmit={handleSaveRx}
            className="relative z-10 w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Issue Digital Prescription — {rxTarget.patientName}
              </h3>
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
              placeholder="Enter medications, dosage, and follow-up plan..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563eb]"
            />
            <button
              type="submit"
              disabled={busyId === rxTarget.id}
              className="w-full min-h-[46px] rounded-xl bg-[#10b981] hover:bg-[#0da271] text-white text-sm font-semibold"
            >
              Publish Rx & Complete Visit
            </button>
          </form>
        </div>
      )}
    </main>
  );
}
