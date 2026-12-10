import { useCallback, useEffect, useMemo, useState } from "react";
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
  Lock,
  LogOut,
  KeyRound,
  Settings,
  Database,
  Eye,
  EyeOff,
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
    doctors: directoryDoctors,
    clinics: directoryClinics,
    signInWithGoogle,
    sendNotification,
    refreshDirectory,
    showToast,
  } = useUser();

  // Direct server-verified admin session (held strictly in JS memory, never localStorage/sessionStorage)
  const [serverStatus, setServerStatus] = useState({
    loading: true,
    available: true,
    requiresSetup: false,
    envLocked: false,
  });
  const [adminToken, setAdminToken] = useState("");
  const [adminUsername, setAdminUsername] = useState("");
  const [envLocked, setEnvLocked] = useState(false);

  // Login / First-run setup form inputs
  const [usernameInput, setUsernameInput] = useState("admin");
  const [passwordInput, setPasswordInput] = useState("");
  const [confirmPassInput, setConfirmPassInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");
  const [submittingAuth, setSubmittingAuth] = useState(false);

  // Firebase verified admin check (unlocks private Firestore patient bookings/users & DB writes)
  const isFirebaseAdmin = Boolean(
    user?.emailVerified && user?.email?.toLowerCase() === ADMIN_EMAIL
  );
  const isUnlocked = Boolean(adminToken || isFirebaseAdmin);

  const [tab, setTab] = useState("appointments");
  const [appointments, setAppointments] = useState([]);
  const [firestoreDoctors, setFirestoreDoctors] = useState([]);
  const [firestoreClinics, setFirestoreClinics] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [reviewsList, setReviewsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

  // Clinic settings & password rotation (server-authenticated via Bearer token)
  const [settingsForm, setSettingsForm] = useState({
    clinicNotice: "",
    opdHours: "Mon–Sat · 9:00 AM – 8:00 PM",
    deskPhone: "+91 7118-271400",
    videoBookingOpen: true,
  });
  const [savingSettings, setSavingSettings] = useState(false);
  const [newUserInput, setNewUserInput] = useState("");
  const [newPassInput, setNewPassInput] = useState("");
  const [updatingCreds, setUpdatingCreds] = useState(false);

  // Quick Reply & Prescription modals
  const [replyTarget, setReplyTarget] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [rxTarget, setRxTarget] = useState(null);
  const [rxText, setRxText] = useState("");

  // Check whether server direct-password login is available / needs first-time setup
  const checkServerStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/status", {
        headers: { Accept: "application/json" },
      });
      const contentType = res.headers.get("content-type") || "";
      if (!res.ok || !contentType.includes("application/json")) {
        setServerStatus({
          loading: false,
          available: false,
          requiresSetup: false,
          envLocked: false,
        });
        return;
      }
      const data = await res.json();
      setServerStatus({
        loading: false,
        available: true,
        requiresSetup: Boolean(data.requiresSetup),
        envLocked: Boolean(data.envLocked),
      });
      setEnvLocked(Boolean(data.envLocked));
    } catch {
      setServerStatus({
        loading: false,
        available: false,
        requiresSetup: false,
        envLocked: false,
      });
    }
  }, []);

  useEffect(() => {
    checkServerStatus();
  }, [checkServerStatus]);

  // Load server-managed clinic settings once authenticated with Bearer token
  useEffect(() => {
    if (!adminToken) return;
    let cancelled = false;
    fetch("/api/admin/settings", {
      headers: { Authorization: `Bearer ${adminToken}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data?.settings) {
          setSettingsForm({
            clinicNotice: data.settings.clinicNotice || "",
            opdHours: data.settings.opdHours || "Mon–Sat · 9:00 AM – 8:00 PM",
            deskPhone: data.settings.deskPhone || "+91 7118-271400",
            videoBookingOpen: data.settings.videoBookingOpen !== false,
          });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [adminToken]);

  const loadCollections = useCallback(async () => {
    try {
      // Publicly readable directory collections (doctors, clinics, reviews)
      const [docSnap, clinicSnap, reviewSnap] = await Promise.all([
        getDocs(query(collection(db, "doctors"), limit(50))),
        getDocs(query(collection(db, "clinics"), limit(50))),
        getDocs(query(collection(db, "reviews"), limit(50))),
      ]);
      setFirestoreDoctors(docSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setFirestoreClinics(clinicSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setReviewsList(
        reviewSnap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
      );

      // Private users list requires verified Firebase Admin token per firestore.rules
      if (isFirebaseAdmin) {
        const userSnap = await getDocs(query(collection(db, "users"), limit(50)));
        setUsersList(userSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
    } catch (error) {
      if (isFirebaseAdmin) {
        handleFirestoreError(error, OperationType.LIST, "admin_collections");
      }
    }
  }, [isFirebaseAdmin]);

  useEffect(() => {
    if (!isUnlocked) {
      setLoading(false);
      return;
    }

    loadCollections();

    if (!isFirebaseAdmin) {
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

    return unsubAppts;
  }, [isUnlocked, isFirebaseAdmin, loadCollections]);

  const handleFirstRunSetup = async (e) => {
    e.preventDefault();
    setAuthError("");
    const trimmedUser = usernameInput.trim();
    if (trimmedUser.length < 2) {
      setAuthError("Username must be at least 2 characters.");
      return;
    }
    if (passwordInput.length < 4) {
      setAuthError("Password must be at least 4 characters.");
      return;
    }
    if (passwordInput !== confirmPassInput) {
      setAuthError("Passwords do not match.");
      return;
    }

    setSubmittingAuth(true);
    try {
      const res = await fetch("/api/admin/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: trimmedUser, password: passwordInput }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAuthError(data.error || "Could not complete admin setup.");
        if (res.status === 403) {
          checkServerStatus();
        }
        return;
      }
      setAdminToken(data.token);
      setAdminUsername(data.username || trimmedUser);
      setNewUserInput(data.username || trimmedUser);
      setEnvLocked(Boolean(data.envLocked));
      setPasswordInput("");
      setConfirmPassInput("");
      setServerStatus((prev) => ({ ...prev, requiresSetup: false }));
      showToast("Admin password saved & dashboard unlocked", "success");
    } catch {
      setAuthError("Could not reach the server. Please refresh and try again.");
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleDirectLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    if (!usernameInput.trim() || !passwordInput) {
      setAuthError("Enter both admin username and password.");
      return;
    }

    setSubmittingAuth(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: usernameInput.trim(),
          password: passwordInput,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.requiresSetup) {
          setServerStatus((prev) => ({ ...prev, requiresSetup: true }));
        }
        setAuthError(data.error || "Invalid username or password.");
        return;
      }
      setAdminToken(data.token);
      setAdminUsername(data.username || usernameInput.trim());
      setNewUserInput(data.username || usernameInput.trim());
      setEnvLocked(Boolean(data.envLocked));
      setPasswordInput("");
      showToast("Admin dashboard unlocked", "success");
    } catch {
      setAuthError("Could not reach the server. Please try again.");
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleAdminLogout = async () => {
    if (adminToken) {
      try {
        await fetch("/api/admin/logout", {
          method: "POST",
          headers: { Authorization: `Bearer ${adminToken}` },
        });
      } catch {
        // Ignore network errors on sign-out
      }
    }
    setAdminToken("");
    setAdminUsername("");
    setPasswordInput("");
    showToast("Admin session locked", "info");
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    if (!adminToken) {
      showToast("Sign in with your admin password to save server settings.", "info");
      return;
    }
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(settingsForm),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        showToast(data.error || "Failed to save settings", "error");
        return;
      }
      showToast("Clinic operational settings updated", "success");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleChangeCredentials = async (e) => {
    e.preventDefault();
    if (!adminToken || !newPassInput) return;
    if (newPassInput.length < 4) {
      showToast("New password must be at least 4 characters.", "error");
      return;
    }
    setUpdatingCreds(true);
    try {
      const res = await fetch("/api/admin/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          username: newUserInput.trim() || adminUsername,
          newPassword: newPassInput,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || "Could not update admin password", "error");
        return;
      }
      setAdminToken(data.token);
      setAdminUsername(data.username);
      setNewPassInput("");
      showToast("Admin username & password updated", "success");
    } finally {
      setUpdatingCreds(false);
    }
  };

  const requireFirebaseWriteAccess = () => {
    if (isFirebaseAdmin) return true;
    showToast("Click 'Sync Database Writes' above to authorize Firestore updates.", "info");
    return false;
  };

  const allDoctors = useMemo(() => {
    const map = new Map();
    directoryDoctors.forEach((d) => map.set(d.id, { ...d, isLiveFirestore: false }));
    firestoreDoctors.forEach((d) => map.set(d.id, { ...d, isLiveFirestore: true }));
    return Array.from(map.values());
  }, [directoryDoctors, firestoreDoctors]);

  const allClinics = useMemo(() => {
    const map = new Map();
    directoryClinics.forEach((c) => map.set(c.id, { ...c, isLiveFirestore: false }));
    firestoreClinics.forEach((c) => map.set(c.id, { ...c, isLiveFirestore: true }));
    return Array.from(map.values());
  }, [directoryClinics, firestoreClinics]);

  const metrics = useMemo(() => {
    const confirmedRev = appointments
      .filter((a) => a.status === "confirmed" || a.status === "completed")
      .reduce((sum, a) => sum + (Number(a.fee) || 0), 0);
    return {
      appointments: appointments.length,
      pending: appointments.filter((a) => a.status === "pending").length,
      doctors: allDoctors.length,
      clinics: allClinics.length,
      users: usersList.length,
      reviews: reviewsList.length,
      revenue: confirmedRev,
    };
  }, [appointments, allDoctors.length, allClinics.length, usersList.length, reviewsList.length]);

  const updateApptStatus = async (appt, status) => {
    if (!requireFirebaseWriteAccess()) return;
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
    if (!requireFirebaseWriteAccess()) return;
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
    if (!replyTarget || !replyText.trim() || !requireFirebaseWriteAccess()) return;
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
    if (!rxTarget || !rxText.trim() || !requireFirebaseWriteAccess()) return;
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
    if (!requireFirebaseWriteAccess()) return;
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
      showToast(
        `${docItem.name} marked ${nextAvail ? "Available Today" : "Unavailable Today"}`,
        "success"
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `doctors/${docItem.id}`);
    } finally {
      setBusyId("");
    }
  };

  const deleteDoctor = async (doctorId) => {
    if (!requireFirebaseWriteAccess()) return;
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
    if (!requireFirebaseWriteAccess()) return;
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
    if (!requireFirebaseWriteAccess()) return;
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
    if (!requireFirebaseWriteAccess()) return;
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

  if (serverStatus.loading && !authReady) {
    return (
      <main className="max-w-6xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
        Loading admin portal...
      </main>
    );
  }

  // --- Direct Username & Password Gate (First-Time Claim OR Login) ---
  if (!isUnlocked) {
    return (
      <main className="max-w-md mx-auto px-4 py-14 pb-24">
        <div className="bg-white border border-slate-200 rounded-3xl p-7 sm:p-8 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#1d4ed8] mx-auto flex items-center justify-center mb-4">
            {serverStatus.requiresSetup ? (
              <KeyRound className="w-7 h-7" />
            ) : (
              <Lock className="w-7 h-7" />
            )}
          </div>

          {serverStatus.available ? (
            <>
              <h1 className="font-display text-2xl font-bold text-slate-900 text-center">
                {serverStatus.requiresSetup ? "Set Up Admin Login" : "Admin Dashboard Login"}
              </h1>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 text-center leading-relaxed">
                {serverStatus.requiresSetup
                  ? "Choose your admin username and password once to lock and open the DoctorCare+ Control Center."
                  : "Enter your admin username and password to open the DoctorCare+ Control Center."}
              </p>

              {authError && (
                <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                  {authError}
                </div>
              )}

              <form
                onSubmit={serverStatus.requiresSetup ? handleFirstRunSetup : handleDirectLogin}
                className="mt-6 space-y-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Admin Username
                  </label>
                  <input
                    type="text"
                    required
                    autoComplete="username"
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder="admin"
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#1d4ed8]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {serverStatus.requiresSetup ? "Choose Admin Password" : "Admin Password"}
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete={
                        serverStatus.requiresSetup ? "new-password" : "current-password"
                      }
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Enter password"
                      className="w-full min-h-[44px] pl-3.5 pr-11 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#1d4ed8]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-800"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {serverStatus.requiresSetup && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Confirm Password
                    </label>
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="new-password"
                      value={confirmPassInput}
                      onChange={(e) => setConfirmPassInput(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#1d4ed8]"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submittingAuth}
                  className="w-full min-h-[46px] rounded-xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-sm font-semibold transition-colors disabled:opacity-60"
                >
                  {submittingAuth
                    ? "Verifying..."
                    : serverStatus.requiresSetup
                      ? "Save Password & Open Dashboard"
                      : "Open Admin Dashboard"}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center">
              <h1 className="font-display text-2xl font-bold text-slate-900">
                Admin Dashboard Login
              </h1>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                This static host does not run the Node backend for password verification. Sign in
                with your verified administrator account to open the dashboard.
              </p>
              <button
                type="button"
                onClick={() => signInWithGoogle("doctor")}
                className="mt-5 w-full min-h-[46px] px-6 py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-sm font-semibold transition-colors"
              >
                Sign In with Verified Admin Google
              </button>
            </div>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-semibold text-[#1d4ed8] flex items-center gap-1.5 mb-1">
            <ShieldCheck className="w-4 h-4" />
            Admin Session · {adminUsername || user?.email}
          </p>
          <h1 className="font-display text-3xl font-bold text-slate-900">
            DoctorCare+ Admin Control Center
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={loadCollections}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Data</span>
          </button>
          <Link
            to="/register-doctor"
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-xs font-semibold inline-flex items-center gap-1.5"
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
          {adminToken && (
            <button
              type="button"
              onClick={handleAdminLogout}
              className="min-h-[42px] px-4 py-2 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-xs font-semibold text-rose-700 inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Lock Admin</span>
            </button>
          )}
        </div>
      </div>

      {/* Optional one-click Firestore database write sync banner when unlocked via password only */}
      {!isFirebaseAdmin && (
        <div className="mb-6 bg-white border border-blue-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Database className="w-5 h-5 text-[#1d4ed8] shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-slate-700">
              <p className="font-semibold text-slate-900">
                Directory &amp; Clinic Controls Ready — Optional Live Firestore Sync
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Patient bookings and database deletions stay protected by Firebase rules. Connect
                your verified admin session once if you also need to edit private patient records.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => signInWithGoogle("doctor")}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-xs font-semibold whitespace-nowrap shrink-0"
          >
            Sync Database Writes
          </button>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {[
          { label: "Total Bookings", value: metrics.appointments },
          { label: "Pending", value: metrics.pending },
          { label: "Listed Doctors", value: metrics.doctors },
          { label: "Partner Clinics", value: metrics.clinics },
          { label: "Users", value: metrics.users },
          { label: "Active Revenue", value: `₹${metrics.revenue.toLocaleString("en-IN")}` },
        ].map((stat) => (
          <div key={stat.label} className="bg-white border border-slate-200 rounded-2xl p-4">
            <p className="text-xs text-slate-500">{stat.label}</p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#1d4ed8] tabular-nums">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Management Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-6 border-b border-slate-200">
        {[
          { id: "appointments", label: `Appointments (${appointments.length})`, icon: Calendar },
          { id: "doctors", label: `Doctors (${allDoctors.length})`, icon: Stethoscope },
          { id: "clinics", label: `Clinics (${allClinics.length})`, icon: Building2 },
          { id: "users", label: `Users (${usersList.length})`, icon: Users },
          { id: "reviews", label: `Reviews (${reviewsList.length})`, icon: Star },
          { id: "settings", label: "Admin Settings", icon: Settings },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors ${
                tab === t.id
                  ? "bg-[#1d4ed8] text-white"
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
          {!isFirebaseAdmin ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-900">
                Patient appointments are encrypted behind Firebase Admin verification
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Click Sync Database Writes below to stream and approve all patient bookings,
                responses, and digital prescriptions in real time.
              </p>
              <button
                type="button"
                onClick={() => signInWithGoogle("doctor")}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-5 py-2 rounded-xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-xs font-semibold"
              >
                <Database className="w-4 h-4" />
                <span>Sync Live Patient Bookings</span>
              </button>
            </div>
          ) : loading ? (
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
                    <span className="font-semibold capitalize text-[#1d4ed8]">{appt.status}</span>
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
                    <p className="text-xs text-[#1d4ed8]">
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
                    className="min-h-[38px] px-3 py-1.5 rounded-xl bg-blue-50 text-[#1d4ed8] hover:bg-blue-100 text-xs font-semibold inline-flex items-center gap-1"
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
          {allDoctors.map((d) => (
            <div
              key={d.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display text-base font-bold text-slate-900">{d.name}</p>
                  <span className="font-mono text-[11px] text-slate-500">
                    {d.isLiveFirestore ? "Firestore" : "Directory"}
                  </span>
                </div>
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
                <Link
                  to={`/doctor/${d.id}`}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-slate-200 hover:border-[#1d4ed8] text-xs font-semibold text-slate-800 inline-flex items-center"
                >
                  View Profile
                </Link>
                {d.isLiveFirestore && (
                  <>
                    <button
                      type="button"
                      disabled={busyId === d.id}
                      onClick={() => toggleDoctorAvailability(d)}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-slate-200 hover:border-[#1d4ed8] text-xs font-semibold text-slate-800"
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
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Manage Clinics */}
      {tab === "clinics" && (
        <div className="space-y-3">
          {allClinics.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
              No clinics listed yet.
            </div>
          ) : (
            allClinics.map((c) => (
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
                {c.isLiveFirestore && (
                  <button
                    type="button"
                    disabled={busyId === c.id}
                    onClick={() => deleteClinic(c.id)}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-semibold inline-flex items-center gap-1 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Clinic</span>
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab 4: Manage Users */}
      {tab === "users" && (
        <div className="space-y-3">
          {!isFirebaseAdmin ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-900">
                Registered user directory requires live database sync
              </p>
              <button
                type="button"
                onClick={() => signInWithGoogle("doctor")}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-5 py-2 rounded-xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-xs font-semibold"
              >
                <Database className="w-4 h-4" />
                <span>Sync Users Directory</span>
              </button>
            </div>
          ) : usersList.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
              No registered user profiles yet.
            </div>
          ) : (
            usersList.map((u) => (
              <div
                key={u.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <p className="font-display text-base font-bold text-slate-900">{u.displayName}</p>
                  <p className="text-xs text-slate-600">
                    {u.email || u.phone || u.uid} · Role:{" "}
                    <strong className="capitalize text-[#1d4ed8]">{u.profileType}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyId === u.id}
                  onClick={() => toggleUserRole(u)}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-slate-200 hover:border-[#1d4ed8] text-xs font-semibold text-slate-800 shrink-0"
                >
                  Switch to {u.profileType === "doctor" ? "Patient" : "Doctor"}
                </button>
              </div>
            ))
          )}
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

      {/* Tab 6: Clinic Operational Settings & Password Management */}
      {tab === "settings" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={handleSaveSettings}
            className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
          >
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Clinic Front-Desk Controls
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Update Kalmeshwar HQ OPD hours, front-desk helpline, and clinic notice.
              </p>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">OPD Hours</label>
              <input
                type="text"
                value={settingsForm.opdHours}
                onChange={(e) => setSettingsForm((s) => ({ ...s, opdHours: e.target.value }))}
                className="w-full min-h-[42px] px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1d4ed8]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Front Desk Phone
              </label>
              <input
                type="text"
                value={settingsForm.deskPhone}
                onChange={(e) => setSettingsForm((s) => ({ ...s, deskPhone: e.target.value }))}
                className="w-full min-h-[42px] px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1d4ed8]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Internal / Clinic Notice
              </label>
              <textarea
                rows={3}
                maxLength={240}
                value={settingsForm.clinicNotice}
                onChange={(e) => setSettingsForm((s) => ({ ...s, clinicNotice: e.target.value }))}
                placeholder="e.g., Sunday emergency desk open 10 AM – 2 PM"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1d4ed8]"
              />
            </div>
            <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={settingsForm.videoBookingOpen}
                onChange={(e) =>
                  setSettingsForm((s) => ({ ...s, videoBookingOpen: e.target.checked }))
                }
                className="w-4 h-4 rounded accent-[#1d4ed8]"
              />
              <span>Instant HD Video Consultations Open</span>
            </label>
            <button
              type="submit"
              disabled={savingSettings || !adminToken}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-sm font-semibold disabled:opacity-50"
            >
              {savingSettings ? "Saving..." : "Save Clinic Settings"}
            </button>
          </form>

          <form
            onSubmit={handleChangeCredentials}
            className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
          >
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Admin Access Credentials
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {envLocked
                  ? "Credentials are locked via server environment secrets (ADMIN_USERNAME / ADMIN_PASSWORD)."
                  : "Update your direct admin username or password at any time."}
              </p>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Admin Username
              </label>
              <input
                type="text"
                disabled={envLocked || !adminToken}
                value={newUserInput}
                onChange={(e) => setNewUserInput(e.target.value)}
                placeholder={adminUsername || "admin"}
                className="w-full min-h-[42px] px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1d4ed8] disabled:bg-slate-50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                New Password
              </label>
              <input
                type="password"
                disabled={envLocked || !adminToken}
                value={newPassInput}
                onChange={(e) => setNewPassInput(e.target.value)}
                placeholder="Enter new password"
                className="w-full min-h-[42px] px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1d4ed8] disabled:bg-slate-50"
              />
            </div>
            <button
              type="submit"
              disabled={envLocked || updatingCreds || !adminToken || !newPassInput}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold disabled:opacity-50"
            >
              {updatingCreds ? "Updating..." : "Update Admin Password"}
            </button>
          </form>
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
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1d4ed8]"
            />
            <button
              type="submit"
              disabled={busyId === replyTarget.id}
              className="w-full min-h-[46px] rounded-xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-sm font-semibold"
            >
              Send Response &amp; Notify Patient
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
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1d4ed8]"
            />
            <button
              type="submit"
              disabled={busyId === rxTarget.id}
              className="w-full min-h-[46px] rounded-xl bg-[#10b981] hover:bg-[#0da271] text-white text-sm font-semibold"
            >
              Publish Rx &amp; Complete Visit
            </button>
          </form>
        </div>
      )}
    </main>
  );
}
