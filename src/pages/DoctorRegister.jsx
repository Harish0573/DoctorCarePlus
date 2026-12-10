import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, Stethoscope, Video, ArrowRight, AlertCircle, Clock } from "lucide-react";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { db, OperationType, handleFirestoreError } from "../firebase";
import { useUser } from "../context/UserContext";
import { DOCTOR_PORTRAIT_PRESETS, SPECIALTY_LIST, TIME_SLOTS, CITY_LIST } from "../data/featuredDoctors";
import { getNextSevenDays } from "../utils/calendar";
import DoctorImage from "../components/DoctorImage";

const SPECIALTIES = SPECIALTY_LIST.filter((s) => s !== "All");

export default function DoctorRegister() {
  const navigate = useNavigate();
  const { user, signInWithGoogle, refreshDirectory, updateUserProfile, showToast } = useUser();
  const todayIso = useMemo(() => getNextSevenDays()[0].iso, []);

  const [form, setForm] = useState({
    name: "",
    specialization: "General Medicine",
    qualification: "",
    experience: "8",
    licenseNumber: "",
    clinicName: "",
    city: "Nagpur (Kalmeshwar)",
    consultationFee: "700",
    videoAvailable: true,
    isAvailableToday: true,
    availableSlots: ["10:30 AM", "02:00 PM", "04:00 PM", "05:30 PM"],
    availabilityNote: "Same-day clinic & HD video consultations available",
    languages: "English, Hindi",
    bio: "",
    photoUrl: DOCTOR_PORTRAIT_PRESETS[5]?.url || DOCTOR_PORTRAIT_PRESETS[0].url,
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const toggleSlot = (label) => {
    setForm((prev) => ({
      ...prev,
      availableSlots: prev.availableSlots.includes(label)
        ? prev.availableSlots.filter((s) => s !== label)
        : [...prev.availableSlots, label].slice(0, 12),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.name.trim().length < 2 || form.licenseNumber.trim().length < 3) {
      setError("Please fill in your full name and valid medical license number.");
      return;
    }

    let activeUser = user;
    if (!activeUser) {
      activeUser = await signInWithGoogle("doctor");
      if (!activeUser) {
        setError("Please sign in to publish your physician profile.");
        return;
      }
    }

    setSubmitting(true);
    const slugBase = form.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40);
    const doctorId = `dr-${slugBase || "physician"}-${Date.now().toString(36)}`;

    const languagesArr = form.languages
      .split(",")
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 10);

    const payload = {
      id: doctorId,
      ownerUid: activeUser.uid,
      name: (form.name.trim().startsWith("Dr.") ? form.name.trim() : `Dr. ${form.name.trim()}`).slice(0, 120),
      specialization: form.specialization.slice(0, 80),
      qualification: form.qualification.trim().slice(0, 120),
      experience: Math.min(80, Math.max(0, parseInt(form.experience, 10) || 0)),
      licenseNumber: form.licenseNumber.trim().slice(0, 60),
      clinicName: form.clinicName.trim().slice(0, 120),
      city: form.city.trim().slice(0, 80),
      consultationFee: Math.min(50000, Math.max(0, parseInt(form.consultationFee, 10) || 0)),
      videoAvailable: Boolean(form.videoAvailable),
      isAvailableToday: Boolean(form.isAvailableToday),
      availableSlots:
        form.availableSlots.length > 0 ? form.availableSlots.slice(0, 12) : ["10:30 AM", "02:00 PM"],
      availabilityDate: todayIso,
      availabilityNote: form.availabilityNote.trim().slice(0, 160),
      bio: form.bio.trim().slice(0, 600),
      languages: languagesArr.length ? languagesArr : ["English"],
      photoUrl: form.photoUrl.slice(0, 300),
      rating: 0,
      reviewCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, "doctors", doctorId), payload);
      await updateUserProfile({ profileType: "doctor" });
      await refreshDirectory();
      showToast(`${payload.name} is now live — manage daily slots in Doctor Portal`, "success");
      navigate("/doctor-dashboard");
    } catch (err) {
      setError(
        "Unable to publish profile right now. If you signed in with Email/Password, verify your email first or sign in with Google."
      );
      handleFirestoreError(err, OperationType.CREATE, `doctors/${doctorId}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[#1a56db] mb-1.5">Doctor Self-Registration</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
            Add Yourself to DoctorCare+
          </h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Publish your verified profile directly to the live directory, set today&apos;s open
            consultation slots, and receive instant alerts whenever a patient books you.
          </p>
        </div>
        <Link
          to="/doctor-login"
          className="text-xs font-semibold text-[#1a56db] hover:underline whitespace-nowrap"
        >
          Already listed? Doctor Login →
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                maxLength={110}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Dr. Arjun Deshmukh"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1a56db]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Primary Specialty *
              </label>
              <select
                value={form.specialization}
                onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#1a56db]"
              >
                {SPECIALTIES.map((spec) => (
                  <option key={spec} value={spec}>
                    {spec}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Qualifications *
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={form.qualification}
                onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                placeholder="MBBS, MD Internal Medicine"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1a56db]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Medical License Number *
              </label>
              <input
                type="text"
                required
                maxLength={60}
                value={form.licenseNumber}
                onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })}
                placeholder="MED-2026-99102"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:border-[#1a56db]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Years of Experience *
              </label>
              <input
                type="number"
                required
                min={0}
                max={80}
                value={form.experience}
                onChange={(e) => setForm({ ...form, experience: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1a56db]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Consultation Fee (₹ INR) *
              </label>
              <input
                type="number"
                required
                min={0}
                max={50000}
                value={form.consultationFee}
                onChange={(e) => setForm({ ...form, consultationFee: e.target.value })}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:border-[#1a56db]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Clinic or Hospital Name *
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={form.clinicName}
                onChange={(e) => setForm({ ...form, clinicName: e.target.value })}
                placeholder="Apex Heart & Care Pavilion"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1a56db]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">City *</label>
              <input
                type="text"
                list="indian-cities-list"
                required
                maxLength={80}
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="Nagpur (Kalmeshwar)"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563eb]"
              />
              <datalist id="indian-cities-list">
                {CITY_LIST.filter((c) => c !== "All Cities").map((city) => (
                  <option key={city} value={city} />
                ))}
              </datalist>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Languages Spoken (comma-separated)
            </label>
            <input
              type="text"
              value={form.languages}
              onChange={(e) => setForm({ ...form, languages: e.target.value })}
              placeholder="English, Hindi, Marathi"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1a56db]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Clinical Bio & Approach
            </label>
            <textarea
              rows={3}
              maxLength={600}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Share your clinical focus, fellowship highlights, and patient care philosophy..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1a56db]"
            />
          </div>

          {/* Initial Daily Slots Selection */}
          <div className="p-4 rounded-2xl bg-[#F8FAFF] border border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#1a56db]" />
                Today&apos;s Open Consultation Slots
              </p>
              <label className="flex items-center gap-2 text-xs font-semibold text-emerald-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isAvailableToday}
                  onChange={(e) => setForm({ ...form, isAvailableToday: e.target.checked })}
                  className="w-4 h-4 accent-[#1a56db]"
                />
                <span>Available Today</span>
              </label>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {TIME_SLOTS.map((slot) => {
                const active = form.availableSlots.includes(slot.label);
                return (
                  <button
                    key={slot.label}
                    type="button"
                    onClick={() => toggleSlot(slot.label)}
                    className={`min-h-[38px] px-2.5 py-1.5 rounded-xl border font-mono text-xs font-semibold transition-colors ${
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
            <input
              type="text"
              maxLength={160}
              value={form.availabilityNote}
              onChange={(e) => setForm({ ...form, availabilityNote: e.target.value })}
              placeholder="Daily note for patients..."
              className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs focus:outline-none focus:border-[#1a56db]"
            />
          </div>

          {/* Studio Portrait Selector (All 10 Specialists) */}
          <div>
            <p className="text-xs font-semibold text-slate-700 mb-2">
              Select Studio Portrait Preset ({DOCTOR_PORTRAIT_PRESETS.length} styles)
            </p>
            <div className="grid grid-cols-5 gap-2">
              {DOCTOR_PORTRAIT_PRESETS.map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => setForm({ ...form, photoUrl: preset.url })}
                  title={preset.label}
                  className={`relative aspect-[3/4] rounded-xl overflow-hidden border-2 transition-colors ${
                    form.photoUrl === preset.url ? "border-[#1a56db]" : "border-transparent"
                  }`}
                >
                  <img
                    src={preset.url}
                    alt={preset.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                  {form.photoUrl === preset.url && (
                    <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#1a56db] text-white flex items-center justify-center">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Video Consult Toggle */}
          <label className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F8FAFF] border border-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={form.videoAvailable}
              onChange={(e) => setForm({ ...form, videoAvailable: e.target.checked })}
              className="w-4 h-4 accent-[#1a56db]"
            />
            <Video className="w-4 h-4 text-[#1a56db] shrink-0" />
            <span className="text-xs font-medium text-slate-800">
              Enable HD Video Consultations on my profile
            </span>
          </label>

          {error && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-[#1a56db] hover:bg-[#0e3fa5] disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Stethoscope className="w-4 h-4" />
            <span>
              {submitting
                ? "Publishing Profile..."
                : user
                  ? "Publish Live Doctor Profile"
                  : "Sign In with Google & Publish Profile"}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Live Card Preview */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-3xl overflow-hidden lg:sticky lg:top-24">
          <div className="px-5 py-3.5 border-b border-slate-100 text-xs font-semibold text-slate-500">
            Live Directory Card Preview
          </div>
          <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
            <DoctorImage
              src={form.photoUrl}
              name={form.name || "Dr. Your Name"}
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="p-5">
            <h2 className="font-display text-lg font-bold text-slate-900">
              {form.name
                ? form.name.startsWith("Dr.")
                  ? form.name
                  : `Dr. ${form.name}`
                : "Dr. Your Name"}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {form.specialization} · {form.experience || 0} yrs exp · {form.city || "City"}
            </p>
            <p className="mt-3 text-xs text-slate-600">
              {form.qualification || "MD / MS"} — {form.clinicName || "Your Clinic Name"}
            </p>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className={form.isAvailableToday ? "text-emerald-700 font-semibold" : "text-slate-500"}>
                {form.isAvailableToday ? "Available Today" : "Unavailable Today"}
              </span>
              <span className="font-mono font-bold text-[#2563eb] tabular-nums">
                ₹{Number(form.consultationFee || 0).toLocaleString("en-IN")}
              </span>
            </div>
            {form.availableSlots.length > 0 && (
              <div className="mt-3 grid grid-cols-3 gap-1.5">
                {form.availableSlots.slice(0, 3).map((s) => (
                  <span
                    key={s}
                    className="py-1 rounded-lg bg-[#eff6ff] border border-[#bfdbfe] text-[#1a56db] font-mono text-[10px] font-semibold text-center"
                  >
                    {s}
                  </span>
                ))}
              </div>
            )}
          </div>
        </aside>
      </form>
    </main>
  );
}