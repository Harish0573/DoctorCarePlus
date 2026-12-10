import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building2, AlertCircle, ArrowRight } from "lucide-react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db, OperationType, handleFirestoreError } from "../firebase";
import { useUser } from "../context/UserContext";

export default function AddClinic() {
  const navigate = useNavigate();
  const { user, signInWithGoogle, refreshDirectory, showToast } = useUser();

  const [form, setForm] = useState({
    name: "",
    city: "",
    address: "",
    specialtyFocus: "Multi-Specialty & Diagnostics",
    phone: "",
    hours: "Mon–Sat · 9:00 AM – 7:00 PM",
    acceptsVideo: true,
    emergencyCare: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    let activeUser = user;
    if (!activeUser) {
      activeUser = await signInWithGoogle("doctor");
      if (!activeUser) {
        setError("Please sign in to register your clinic.");
        return;
      }
    }

    setSubmitting(true);
    const payload = {
      ownerUid: activeUser.uid,
      name: form.name.trim().slice(0, 120),
      city: form.city.trim().slice(0, 80),
      address: form.address.trim().slice(0, 240),
      specialtyFocus: form.specialtyFocus.trim().slice(0, 80),
      phone: form.phone.trim().slice(0, 30),
      hours: form.hours.trim().slice(0, 80),
      acceptsVideo: Boolean(form.acceptsVideo),
      emergencyCare: Boolean(form.emergencyCare),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await addDoc(collection(db, "clinics"), payload);
      await refreshDirectory();
      showToast(`${payload.name} added to DoctorCare+ partner clinics`, "success");
      navigate("/");
    } catch (err) {
      setError("Could not save clinic details right now.");
      handleFirestoreError(err, OperationType.CREATE, "clinics");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-2xl mx-auto px-4 sm:px-6 py-8 pb-24">
      <div className="mb-8">
        <p className="text-xs font-semibold text-[#1a56db] mb-1.5">Partner Facilities</p>
        <h1 className="font-display text-3xl font-bold text-slate-900">Register a Clinic</h1>
        <p className="mt-2 text-sm text-slate-600">
          List your clinic or diagnostic center so patients can call the front desk and schedule
          in-person or video visits.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Clinic Name *
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Solstice Heart & Wellness Clinic"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1a56db]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">City *</label>
            <input
              type="text"
              required
              maxLength={80}
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="Pune"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1a56db]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Street Address *
          </label>
          <input
            type="text"
            required
            maxLength={240}
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="204 Baner Road, Suite 4B"
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1a56db]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Specialty Focus *
            </label>
            <input
              type="text"
              required
              maxLength={80}
              value={form.specialtyFocus}
              onChange={(e) => setForm({ ...form, specialtyFocus: e.target.value })}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1a56db]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Front Desk Phone *
            </label>
            <input
              type="tel"
              required
              minLength={6}
              maxLength={30}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 20 2615 4410"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1a56db]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Operating Hours *
          </label>
          <input
            type="text"
            required
            maxLength={80}
            value={form.hours}
            onChange={(e) => setForm({ ...form, hours: e.target.value })}
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#1a56db]"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-4 pt-1">
          <label className="flex items-center gap-2.5 text-xs font-medium text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={form.acceptsVideo}
              onChange={(e) => setForm({ ...form, acceptsVideo: e.target.checked })}
              className="w-4 h-4 accent-[#1a56db]"
            />
            <span>Supports HD Video Telehealth</span>
          </label>

          <label className="flex items-center gap-2.5 text-xs font-medium text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={form.emergencyCare}
              onChange={(e) => setForm({ ...form, emergencyCare: e.target.checked })}
              className="w-4 h-4 accent-[#1a56db]"
            />
            <span>Offers Urgent / Same-Day Walk-Ins</span>
          </label>
        </div>

        {error && (
          <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#1a56db] hover:bg-[#0e3fa5] disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
        >
          <Building2 className="w-4 h-4" />
          <span>{submitting ? "Saving Clinic..." : "Publish Clinic Facility"}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>
    </main>
  );
}
