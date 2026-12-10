import { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink,
  RecaptchaVerifier,
  signInWithPhoneNumber,
} from "firebase/auth";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { auth, db, googleProvider, OperationType, handleFirestoreError } from "../firebase";
import { FEATURED_DOCTORS, FEATURED_CLINICS, CITY_COORDINATES } from "../data/featuredDoctors";

const UserContext = createContext(null);

const GUEST_FAVS_KEY = "doctorcare_guest_favorites";
const EMAIL_LINK_STORAGE_KEY = "doctorcare_email_otp_pending";
const ROLE_PENDING_KEY = "doctorcare_pending_role";

function formatAuthError(err) {
  const code = err?.code || "";
  if (code === "auth/operation-not-allowed") {
    return {
      code,
      message:
        "This sign-in method is not yet enabled in your Firebase project. Open Firebase Console → Authentication → Sign-in method to enable Email/Password (and Email Link) or Phone SMS OTP, or continue immediately with Google Sign-In.",
    };
  }
  if (code === "auth/unauthorized-domain") {
    return {
      code,
      message:
        "Add this app domain to Firebase Console → Authentication → Settings → Authorized domains, or continue with Google Sign-In.",
    };
  }
  if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
    return { code, message: "Invalid email or password. Please check your credentials or create a new account." };
  }
  if (code === "auth/email-already-in-use") {
    return { code, message: "An account already exists with this email. Switch to Sign In instead." };
  }
  if (code === "auth/weak-password") {
    return { code, message: "Password should be at least 6 characters long." };
  }
  if (code === "auth/invalid-phone-number") {
    return { code, message: "Enter a valid phone number with country code (e.g. +919876543210)." };
  }
  if (code === "auth/invalid-verification-code") {
    return { code, message: "Incorrect OTP code. Please check the 6-digit SMS code and try again." };
  }
  if (code === "auth/billing-not-enabled") {
    return {
      code,
      message:
        "Live SMS OTP requires a Blaze plan or configured Firebase test phone numbers in Firebase Console → Authentication → Sign-in method → Phone.",
    };
  }
  return {
    code,
    message: err instanceof Error ? err.message : "Authentication failed. Please try again.",
  };
}

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState("");
  const [rawDoctors, setRawDoctors] = useState(FEATURED_DOCTORS);
  const [reviews, setReviews] = useState([]);
  const [clinics, setClinics] = useState(FEATURED_CLINICS);
  const [doctorsLoading, setDoctorsLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [fridayOpen, setFridayOpen] = useState(false);
  const [userLocation, setUserLocationState] = useState("");
  const [locatingUser, setLocatingUser] = useState(false);
  const [fridayPrompt, setFridayPrompt] = useState("");
  const [toast, setToast] = useState(null);
  const seenNotifIdsRef = useRef(new Set());
  const initialNotifLoadRef = useRef(true);

  const [guestFavorites, setGuestFavorites] = useState(() => {
    try {
      const raw = localStorage.getItem(GUEST_FAVS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const showToast = useCallback((message, tone = "info") => {
    setToast({ message, tone, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 3600 ? null : prev));
    }, 3800);
  }, []);

  const refreshClinics = useCallback(async () => {
    try {
      const clinicSnap = await getDocs(query(collection(db, "clinics"), limit(50)));
      const remoteClinics = clinicSnap.docs.map((c) => ({ id: c.id, ...c.data() }));
      const seenClinicNames = new Set(remoteClinics.map((c) => c.name?.toLowerCase()));
      setClinics([
        ...remoteClinics,
        ...FEATURED_CLINICS.filter((c) => !seenClinicNames.has(c.name.toLowerCase())),
      ]);
    } catch (err) {
      console.error("Clinics fetch fallback active:", err);
      setClinics(FEATURED_CLINICS);
    }
  }, []);

  // Real-time doctors directory so daily doctor availability & newly added doctors appear live
  useEffect(() => {
    setDoctorsLoading(true);
    const q = query(collection(db, "doctors"), limit(50));
    const unsubscribe = onSnapshot(
      q,
      (docSnap) => {
        const remoteDoctors = docSnap.docs.map((d) => {
          const data = d.data();
          const slots =
            Array.isArray(data.availableSlots) && data.availableSlots.length > 0
              ? data.availableSlots
              : ["10:30 AM", "02:00 PM", "04:00 PM"];
          return {
            id: d.id,
            ...data,
            isAvailableToday: data.isAvailableToday !== false,
            availableSlots: slots,
            nextSlot:
              data.isAvailableToday === false
                ? "Unavailable Today"
                : `Today, ${slots[0]}`,
          };
        });
        const seenIds = new Set(remoteDoctors.map((d) => d.id));
        setRawDoctors([
          ...remoteDoctors,
          ...FEATURED_DOCTORS.filter((d) => !seenIds.has(d.id)),
        ]);
        setDoctorsLoading(false);
      },
      (err) => {
        console.error("Doctors live sync fallback:", err);
        setRawDoctors(FEATURED_DOCTORS);
        setDoctorsLoading(false);
      }
    );

    refreshClinics();
    return unsubscribe;
  }, [refreshClinics]);

  // Real-time verified patient reviews listener (powers live ratings across profiles & cards)
  useEffect(() => {
    const q = query(collection(db, "reviews"), limit(100));
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const rows = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
        setReviews(rows);
      },
      (err) => {
        console.error("Reviews live sync error:", err);
      }
    );
    return unsubscribe;
  }, []);

  const reviewStatsByDoctor = useMemo(() => {
    const map = {};
    reviews.forEach((rev) => {
      const docId = rev.doctorId;
      if (!docId) return;
      const star = Math.min(5, Math.max(1, Math.round(Number(rev.rating) || 0)));
      if (!star) return;
      if (!map[docId]) {
        map[docId] = {
          count: 0,
          sum: 0,
          recommendedCount: 0,
          distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
        };
      }
      map[docId].count += 1;
      map[docId].sum += star;
      if (star >= 4) map[docId].recommendedCount += 1;
      map[docId].distribution[star] += 1;
    });

    const result = {};
    Object.keys(map).forEach((docId) => {
      const entry = map[docId];
      result[docId] = {
        count: entry.count,
        average: Number((entry.sum / entry.count).toFixed(1)),
        recommendedPct: Math.round((entry.recommendedCount / entry.count) * 100),
        distribution: entry.distribution,
      };
    });
    return result;
  }, [reviews]);

  const doctors = useMemo(
    () =>
      rawDoctors.map((d) => {
        const stats = reviewStatsByDoctor[d.id];
        return {
          ...d,
          rating: stats ? stats.average : 0,
          reviewCount: stats ? stats.count : 0,
          patientRecommendation: stats ? stats.recommendedPct : null,
        };
      }),
    [rawDoctors, reviewStatsByDoctor]
  );

  const refreshDirectory = useCallback(async () => {
    await refreshClinics();
  }, [refreshClinics]);

  const ensureUserProfile = useCallback(
    async (firebaseUser, preferredType = "patient", fallbackName = "") => {
      if (!firebaseUser) return null;
      const ref = doc(db, "users", firebaseUser.uid);
      try {
        const snap = await getDoc(ref);
        if (snap.exists()) {
          const data = snap.data();
          setProfile(data);
          return data;
        }
        const newProfile = {
          uid: firebaseUser.uid,
          displayName: (
            fallbackName ||
            firebaseUser.displayName ||
            firebaseUser.email?.split("@")[0] ||
            firebaseUser.phoneNumber ||
            "DoctorCare+ Member"
          ).slice(0, 120),
          email: (firebaseUser.email || "").slice(0, 160),
          phone: (firebaseUser.phoneNumber || "").slice(0, 30),
          profileType: preferredType === "doctor" ? "doctor" : "patient",
          age: 0,
          gender: "",
          bloodGroup: "",
          allergies: "",
          favoriteDoctorIds: [],
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(ref, newProfile);
        const saved = { ...newProfile, createdAt: new Date(), updatedAt: new Date() };
        setProfile(saved);
        return saved;
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `users/${firebaseUser.uid}`);
      }
    },
    []
  );

  // Complete passwordless Email OTP Link sign-in automatically when returning from inbox
  useEffect(() => {
    if (typeof window !== "undefined" && isSignInWithEmailLink(auth, window.location.href)) {
      const savedEmail = localStorage.getItem(EMAIL_LINK_STORAGE_KEY);
      const savedRole = localStorage.getItem(ROLE_PENDING_KEY) || "patient";
      if (savedEmail) {
        signInWithEmailLink(auth, savedEmail, window.location.href)
          .then(async (res) => {
            localStorage.removeItem(EMAIL_LINK_STORAGE_KEY);
            localStorage.removeItem(ROLE_PENDING_KEY);
            await ensureUserProfile(res.user, savedRole);
            showToast("Email OTP verified! Welcome to DoctorCare+.", "success");
            window.history.replaceState({}, document.title, window.location.pathname);
          })
          .catch((err) => {
            const parsed = formatAuthError(err);
            setAuthError(parsed.message);
          });
      }
    }
  }, [ensureUserProfile, showToast]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          await ensureUserProfile(firebaseUser);
        } catch (err) {
          console.error("Profile sync error:", err);
        }
      } else {
        setProfile(null);
        setNotifications([]);
        seenNotifIdsRef.current = new Set();
        initialNotifLoadRef.current = true;
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [ensureUserProfile]);

  // Real-time doctor & patient notifications listener
  useEffect(() => {
    if (!authReady || !user?.uid) return;
    const q = query(
      collection(db, "notifications"),
      where("recipientUid", "==", user.uid),
      limit(30)
    );
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const rows = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));

        if (!initialNotifLoadRef.current) {
          rows.forEach((n) => {
            if (!seenNotifIdsRef.current.has(n.id) && !n.read) {
              showToast(`${n.title}: ${n.message}`, "success");
            }
          });
        }
        rows.forEach((n) => seenNotifIdsRef.current.add(n.id));
        initialNotifLoadRef.current = false;
        setNotifications(rows);
      },
      (err) => {
        console.error("Notification listener error:", err);
      }
    );
    return unsubscribe;
  }, [authReady, user?.uid, showToast]);

  const sendNotification = useCallback(
    async ({ recipientUid, appointmentId, type, title, message }) => {
      if (!user?.uid || !recipientUid || !appointmentId) return;
      try {
        await addDoc(collection(db, "notifications"), {
          recipientUid,
          senderUid: user.uid,
          senderName: (profile?.displayName || user.displayName || "DoctorCare+ Member").slice(0, 120),
          appointmentId,
          type,
          title: title.slice(0, 140),
          message: message.slice(0, 400),
          read: false,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.error("Notification send failed:", err);
      }
    },
    [user, profile]
  );

  const markNotificationRead = useCallback(async (notifId) => {
    try {
      await updateDoc(doc(db, "notifications", notifId), { read: true });
    } catch (err) {
      console.error("Failed to mark notification read:", err);
    }
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    const unread = notifications.filter((n) => !n.read);
    if (unread.length === 0) return;
    try {
      const batch = writeBatch(db);
      unread.forEach((n) => {
        batch.update(doc(db, "notifications", n.id), { read: true });
      });
      await batch.commit();
    } catch (err) {
      console.error("Failed to mark all notifications read:", err);
    }
  }, [notifications]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const signInWithGoogle = useCallback(
    async (preferredType = "patient") => {
      setAuthError("");
      try {
        const result = await signInWithPopup(auth, googleProvider);
        const prof = await ensureUserProfile(result.user, preferredType);
        if (preferredType === "doctor" && prof && prof.profileType !== "doctor") {
          await updateDoc(doc(db, "users", result.user.uid), {
            profileType: "doctor",
            updatedAt: serverTimestamp(),
          });
          setProfile((prev) => (prev ? { ...prev, profileType: "doctor" } : prev));
        }
        showToast(`Welcome, ${result.user.displayName || "Member"}`, "success");
        return result.user;
      } catch (err) {
        if (!String(err?.code || "").includes("popup-closed-by-user")) {
          const parsed = formatAuthError(err);
          setAuthError(parsed.message);
          showToast(parsed.message, "error");
        }
        return null;
      }
    },
    [ensureUserProfile, showToast]
  );

  const registerWithEmailPass = useCallback(
    async (name, email, password, preferredType = "patient") => {
      setAuthError("");
      try {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        if (name.trim()) {
          await updateProfile(cred.user, { displayName: name.trim() });
        }
        await ensureUserProfile(cred.user, preferredType, name.trim());
        try {
          await sendEmailVerification(cred.user);
          showToast("Account created! Please verify your email from your inbox.", "success");
        } catch {
          showToast("Account created! Welcome to DoctorCare+.", "success");
        }
        return cred.user;
      } catch (err) {
        const parsed = formatAuthError(err);
        setAuthError(parsed.message);
        return null;
      }
    },
    [ensureUserProfile, showToast]
  );

  const signInWithEmailPass = useCallback(
    async (email, password, preferredType = "patient") => {
      setAuthError("");
      try {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        const prof = await ensureUserProfile(cred.user, preferredType);
        if (preferredType === "doctor" && prof && prof.profileType !== "doctor") {
          await updateDoc(doc(db, "users", cred.user.uid), {
            profileType: "doctor",
            updatedAt: serverTimestamp(),
          });
          setProfile((prev) => (prev ? { ...prev, profileType: "doctor" } : prev));
        }
        showToast(`Welcome back, ${cred.user.displayName || "Member"}`, "success");
        return cred.user;
      } catch (err) {
        const parsed = formatAuthError(err);
        setAuthError(parsed.message);
        return null;
      }
    },
    [ensureUserProfile, showToast]
  );

  const sendEmailOtpLink = useCallback(
    async (email, preferredType = "patient") => {
      setAuthError("");
      try {
        const actionCodeSettings = {
          url: `${window.location.origin}/login`,
          handleCodeInApp: true,
        };
        await sendSignInLinkToEmail(auth, email.trim(), actionCodeSettings);
        localStorage.setItem(EMAIL_LINK_STORAGE_KEY, email.trim());
        localStorage.setItem(ROLE_PENDING_KEY, preferredType);
        showToast("One-time verification link sent to your email inbox.", "success");
        return true;
      } catch (err) {
        const parsed = formatAuthError(err);
        setAuthError(parsed.message);
        return false;
      }
    },
    [showToast]
  );

  const sendPhoneOtp = useCallback(async (phoneNumber, recaptchaContainerId) => {
    setAuthError("");
    try {
      if (window._doctorCareRecaptcha) {
        try {
          window._doctorCareRecaptcha.clear();
        } catch {
          // ignore
        }
      }
      const verifier = new RecaptchaVerifier(auth, recaptchaContainerId, {
        size: "invisible",
      });
      window._doctorCareRecaptcha = verifier;
      const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber.trim(), verifier);
      showToast("SMS OTP sent to your mobile number.", "success");
      return confirmationResult;
    } catch (err) {
      const parsed = formatAuthError(err);
      setAuthError(parsed.message);
      return null;
    }
  }, [showToast]);

  const confirmPhoneOtp = useCallback(
    async (confirmationResult, otpCode, displayName = "", preferredType = "patient") => {
      setAuthError("");
      try {
        const cred = await confirmationResult.confirm(otpCode.trim());
        if (displayName.trim()) {
          await updateProfile(cred.user, { displayName: displayName.trim() });
        }
        await ensureUserProfile(cred.user, preferredType, displayName.trim());
        showToast("Mobile OTP verified! Signed in successfully.", "success");
        return cred.user;
      } catch (err) {
        const parsed = formatAuthError(err);
        setAuthError(parsed.message);
        return null;
      }
    },
    [ensureUserProfile, showToast]
  );

  const resendVerificationEmail = useCallback(async () => {
    if (!auth.currentUser) return;
    try {
      await sendEmailVerification(auth.currentUser);
      showToast("Verification email sent. Check your inbox and reload.", "success");
    } catch (err) {
      const parsed = formatAuthError(err);
      showToast(parsed.message, "error");
    }
  }, [showToast]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setUser(null);
    setProfile(null);
    showToast("Signed out safely.", "info");
  }, [showToast]);

  const updateUserProfile = useCallback(
    async (updates) => {
      if (!user) return;
      const allowed = {};
      if (typeof updates.displayName === "string") allowed.displayName = updates.displayName.trim().slice(0, 120);
      if (typeof updates.phone === "string") allowed.phone = updates.phone.trim().slice(0, 30);
      if (updates.profileType === "patient" || updates.profileType === "doctor") allowed.profileType = updates.profileType;
      if (typeof updates.age === "number" && Number.isInteger(updates.age) && updates.age >= 0 && updates.age <= 120) {
        allowed.age = updates.age;
      }
      if (typeof updates.gender === "string") allowed.gender = updates.gender.trim().slice(0, 30);
      if (typeof updates.bloodGroup === "string") allowed.bloodGroup = updates.bloodGroup.trim().slice(0, 10);
      if (typeof updates.allergies === "string") allowed.allergies = updates.allergies.trim().slice(0, 300);
      if (Array.isArray(updates.favoriteDoctorIds)) {
        allowed.favoriteDoctorIds = updates.favoriteDoctorIds.filter((id) => typeof id === "string").slice(0, 20);
      }

      const ref = doc(db, "users", user.uid);
      try {
        await updateDoc(ref, { ...allowed, updatedAt: serverTimestamp() });
        setProfile((prev) => ({ ...(prev || {}), ...allowed }));
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
      }
    },
    [user]
  );

  const favoriteIds = useMemo(() => {
    if (user && Array.isArray(profile?.favoriteDoctorIds)) {
      return profile.favoriteDoctorIds;
    }
    return guestFavorites;
  }, [user, profile, guestFavorites]);

  const toggleFavoriteDoctor = useCallback(
    async (doctorId) => {
      const exists = favoriteIds.includes(doctorId);
      const next = exists
        ? favoriteIds.filter((id) => id !== doctorId)
        : [...favoriteIds, doctorId].slice(0, 20);

      if (user) {
        await updateUserProfile({ favoriteDoctorIds: next });
      } else {
        setGuestFavorites(next);
        try {
          localStorage.setItem(GUEST_FAVS_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
      }
      showToast(exists ? "Removed from saved doctors" : "Saved to your care list", "info");
    },
    [favoriteIds, user, updateUserProfile, showToast]
  );

  const setUserLocation = useCallback(
    (city) => {
      const cleaned = typeof city === "string" && city !== "All Cities" ? city.trim() : "";
      setUserLocationState(cleaned);
      if (user?.uid && typeof window !== "undefined") {
        try {
          if (cleaned) {
            window.localStorage.setItem(`dc_user_location_${user.uid}`, cleaned);
          } else {
            window.localStorage.removeItem(`dc_user_location_${user.uid}`);
          }
        } catch {
          // Ignore storage errors
        }
      }
    },
    [user?.uid]
  );

  const detectUserLocation = useCallback(
    ({ silent = false } = {}) => {
      if (typeof navigator === "undefined" || !navigator.geolocation) {
        if (!silent) {
          showToast("Location detection is not supported in this browser.", "info");
        }
        return;
      }
      setLocatingUser(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          let closest = CITY_COORDINATES[0];
          let minDist = Infinity;
          for (const item of CITY_COORDINATES) {
            const d = Math.hypot(item.lat - latitude, item.lng - longitude);
            if (d < minDist) {
              minDist = d;
              closest = item;
            }
          }
          setUserLocation(closest.city);
          setLocatingUser(false);
          if (!silent) {
            showToast(`Your location set to ${closest.city}`, "success");
          }
        },
        () => {
          setLocatingUser(false);
          if (!silent) {
            showToast("Could not access GPS — pick your city from the search bar.", "info");
          }
        },
        { enableHighAccuracy: false, timeout: 6000 }
      );
    },
    [setUserLocation, showToast]
  );

  // Restore saved patient location after login (or auto-detect silently if geolocation is already granted)
  useEffect(() => {
    if (!user?.uid) {
      setUserLocationState("");
      return;
    }
    let saved = "";
    try {
      saved = window.localStorage.getItem(`dc_user_location_${user.uid}`) || "";
    } catch {
      saved = "";
    }
    if (saved) {
      setUserLocationState(saved);
      return;
    }
    if (typeof navigator !== "undefined" && navigator.permissions?.query) {
      navigator.permissions
        .query({ name: "geolocation" })
        .then((perm) => {
          if (perm.state === "granted") {
            detectUserLocation({ silent: true });
          }
        })
        .catch(() => {});
    }
  }, [user?.uid, detectUserLocation]);

  const openFridayWithPrompt = useCallback((prompt = "") => {
    setFridayPrompt(prompt);
    setFridayOpen(true);
  }, []);

  const value = {
    user,
    profile,
    authReady,
    authError,
    setAuthError,
    doctors,
    clinics,
    reviews,
    reviewStatsByDoctor,
    doctorsLoading,
    refreshDirectory,
    notifications,
    unreadCount,
    notifOpen,
    setNotifOpen,
    sendNotification,
    markNotificationRead,
    markAllNotificationsRead,
    signInWithGoogle,
    registerWithEmailPass,
    signInWithEmailPass,
    sendEmailOtpLink,
    sendPhoneOtp,
    confirmPhoneOtp,
    resendVerificationEmail,
    logout,
    updateUserProfile,
    favoriteIds,
    toggleFavoriteDoctor,
    userLocation,
    setUserLocation,
    locatingUser,
    detectUserLocation,
    fridayOpen,
    setFridayOpen,
    fridayPrompt,
    setFridayPrompt,
    openFridayWithPrompt,
    toast,
    showToast,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useUser = () => useContext(UserContext);
