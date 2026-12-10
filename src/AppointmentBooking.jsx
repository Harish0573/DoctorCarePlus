import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Video,
  Building2,
  Calendar,
  Clock,
  Check,
  AlertCircle,
  ArrowRight,
  Lock,
  Bell,
} from "lucide-react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db, OperationType, handleFirestoreError } from "./firebase";
import { useUser } from "./context/UserContext";
import { TIME_SLOTS } from "./data/featuredDoctors";
import { generateConfirmationCode, getNextSevenDays } from "./utils/calendar";
import DoctorImage from "./components/DoctorImage";

export default function AppointmentBooking() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, doctors, signInWithGoogle, sendNotification, showToast } = useUser();

  const days = useMemo(() => getNextSevenDays(), []);
  const prefill = location.state || {};

  const [selectedDoctorId, setSelectedDoctorId] = useState(
    prefill.doctorId || doctors[0]?.id || ""
  );
  const [visitType, setVisitType] = useState(prefill.visitType || "in-person");
  const [date, setDate] = useState(prefill.date || days[0].iso);
  const [time, setTime] = useState(prefill.time || TIME_SLOTS[1].label);
  const [patientName, setPatientName] = useState(
    profile?.displayName || user?.displayName || ""
  );
  const [patientPhone, setPatientPhone] = useState(profile?.phone || user?.phoneNumber || "");
  const [symptoms, setSymptoms] = useState(prefill.symptoms || "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!selectedDoctorId && doctors.length > 0) {
      setSelectedDoctorId(doctors[0].id);
    }
  }, [doctors, selectedDoctorId]);

  useEffect(() => {
    if (profile?.displayName && !patientName) {
      setPatientName(profile.displayName);
    }
    if ((profile?.phone || user?.phoneNumber) && !patientPhone) {
      setPatientPhone(profile?.phone || user?.phoneNumber || "");
    }
  }, [profile, user, patientName, patientPhone]);

  const selectedDoctor = useMemo(
    () => doctors.find((d) => d.id === selectedDoctorId) || doctors[0] || null,
    [doctors, selectedDoctorId]
  );

  // Use doctor's live daily slots if booking today (or fall back to all standard slots)
  const displayedSlots = useMemo(() => {
    if (
      selectedDoctor &&
      Array.isArray(selectedDoctor.availableSlots) &&
      selectedDoctor.availableSlots.length > 0
    ) {
      return selectedDoctor.availableSlots.map((label) => {
        const match = TIME_SLOTS.find((s) => s.label === label);
        return { label, period: match?.period || "Open Slot" };
      });
    }
    return TIME_SLOTS;
  }, [selectedDoctor]);

  useEffect(() => {
    if (displayedSlots.length > 0 && !displayedSlots.some((s) => s.label === time)) {
      setTime(displayedSlots[0].label);
    }
  }, [displayedSlots, time]);

  useEffect(() => {
    if (selectedDoctor && !selectedDoctor.videoAvailable && visitType === "video") {
      setVisitType("in-person");
    }
  }, [selectedDoctor, visitType]);

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    setError("");

    if (!selectedDoctor) {
      setError("Please choose a specialist to continue.");
      return;
    }
    if (patientName.trim().length < 2) {
      setError("Please enter the patient's full name.");
      return;
    }
    if (!date || !time) {
      setError("Please choose both a consultation date and time slot.");
      return;
    }

    let activeUser = user;
    if (!activeUser) {
      activeUser = await signInWithGoogle("patient");
      if (!activeUser) {
        setError("Please sign in to save your confirmed appointment and send a doctor alert.");
        return;
      }
    }

    setSubmitting(true);
    const confirmationCode = generateConfirmationCode();
    const doctorOwnerUid = selectedDoctor.ownerUid || "featured_clinic";

    const appointmentPayload = {
      confirmationCode,
      patientUid: activeUser.uid,
      patientName: patientName.trim().slice(0, 120),
      patientPhone: patientPhone.trim().slice(0, 30),
      doctorId: selectedDoctor.id,
      doctorOwnerUid,
      doctorName: selectedDoctor.name.slice(0, 120),
      doctorSpecialty: selectedDoctor.specialization.slice(0, 80),
      clinicName: (selectedDoctor.clinicName || "DoctorCare+ Clinical Center").slice(0, 120),
      date,
      time,
      visitType,
      symptoms: symptoms.trim().slice(0, 500),
      fee: Number(selectedDoctor.consultationFee || 700),
      status: "pending",
      doctorReply: "",
      prescription: "",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      const ref = await addDoc(collection(db, "appointments"), appointmentPayload);

      // Instant live notification alert to the doctor (or clinic confirmation alert for featured directory doctors)
      if (doctorOwnerUid && doctorOwnerUid !== "featured_clinic") {
        await sendNotification({
          recipientUid: doctorOwnerUid,
          appointmentId: ref.id,
          type: "new_booking",
          title: `New Booking: ${patientName.trim()}`,
          message: `${patientName.trim()} requested a ${
            visitType === "video" ? "HD Video" : "Clinic"
          } visit with ${selectedDoctor.name} on ${date} at ${time}. Click to approve or respond.`,
        });
      } else {
        await sendNotification({
          recipientUid: activeUser.uid,
          appointmentId: ref.id,
          type: "new_booking",
          title: `Booking Dispatched to ${selectedDoctor.name}`,
          message: `Your ${visitType === "video" ? "HD Video" : "Clinic"} slot on ${date} at ${time} (${confirmationCode}) is logged. You will be alerted as soon as the doctor responds.`,
        });
      }

      showToast(`Appointment booked — ${selectedDoctor.name} has been alerted!`, "success");
      navigate("/confirmation", {
        state: {
          appointment: {
            id: ref.id,
            ...appointmentPayload,
            doctorPhoto: selectedDoctor.photoUrl,
          },
        },
      });
    } catch (err) {
      setError("Could not complete booking right now. Please verify your email or sign in again.");
      handleFirestoreError(err, OperationType.CREATE, "appointments");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
      <div className="mb-8">
        <p className="text-xs font-semibold text-[#1a56db] mb-1.5">Appointment Scheduling</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
          Book your consultation
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Select your physician, preferred visit mode, and live open time slot. The doctor receives
          an instant notification alert as soon as you book.
        </p>
      </div>

      <form
        onSubmit={handleConfirmBooking}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        <div className="lg:col-span-8 space-y-6">
          {/* Step 1: Select Physician */}
          <section className="bg-white border border-slate-200 rounded-3xl p-6">
            <h2 className="font-display text-base font-bold text-slate-900 mb-4">
              01. Choose a Specialist ({doctors.length} available)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
              {doctors.map((docItem) => {
                const active = selectedDoctor?.id === docItem.id;
                const openToday = docItem.isAvailableToday !== false;
                return (
                  <button
                    key={docItem.id}
                    type="button"
                    onClick={() => setSelectedDoctorId(docItem.id)}
                    className={`flex items-center gap-3.5 p-3 rounded-2xl border text-left transition-colors ${
                      active
                        ? "border-[#1a56db] bg-[#eff6ff]"
                        : "border-slate-200 bg-white hover:border-[#93c5fd]"
                    }`}
                  >
                    <div className="w-14 h-16 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                      <DoctorImage
                        src={docItem.photoUrl}
                        name={docItem.name}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-display text-sm font-bold text-slate-900 truncate">
                        {docItem.name}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {docItem.specialization} · {docItem.city}
                      </p>
                      <div className="mt-1 flex items-center gap-2 text-xs">
                        <span className="font-mono font-semibold text-[#2563eb] tabular-nums">
                          ₹{Number(docItem.consultationFee || 700).toLocaleString("en-IN")}
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className={openToday ? "text-emerald-700 font-medium" : "text-slate-400"}>
                          {openToday ? "Open Today" : "Closed Today"}
                        </span>
                      </div>
                    </div>
                    {active && (
                      <span className="w-6 h-6 rounded-full bg-[#1a56db] text-white flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 2: Visit Mode & Schedule */}
          <section className="bg-white border border-slate-200 rounded-3xl p-6 space-y-6">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 mb-3">
                02. Visit Mode & Live Schedule
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setVisitType("in-person")}
                  className={`min-h-[56px] px-4 py-3 rounded-2xl border flex items-center gap-3 text-left transition-colors ${
                    visitType === "in-person"
                      ? "border-[#1a56db] bg-[#eff6ff] text-[#0e3fa5]"
                      : "border-slate-200 text-slate-700 hover:border-slate-300"
                  }`}
                >
                  <Building2 className="w-5 h-5 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold">In-Person Clinic Visit</p>
                    <p className="text-xs text-slate-500">
                      {selectedDoctor?.clinicName || "DoctorCare+ Pavilion"}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  disabled={selectedDoctor && !selectedDoctor.videoAvailable}
                  onClick={() => setVisitType("video")}
                  className={`min-h-[56px] px-4 py-3 rounded-2xl border flex items-center gap-3 text-left transition-colors disabled:opacity-45 ${
                    visitType === "video"
                      ? "border-[#1a56db] bg-[#eff6ff] text-[#0e3fa5]"
                      : "border-slate-200 text-slate-700 hover:border-slate-300"
                  }`}
                >
                  <Video className="w-5 h-5 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold">HD Video Consultation</p>
                    <p className="text-xs text-slate-500">
                      {selectedDoctor?.videoAvailable
                        ? "Join directly from phone or desktop"
                        : "In-person only for this specialist"}
                    </p>
                  </div>
                </button>
              </div>
            </div>

            {/* Date Selection */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <label htmlFor="booking-date" className="text-xs font-semibold text-slate-700">
                  Preferred Date
                </label>
                <input
                  id="booking-date"
                  type="date"
                  value={date}
                  min={days[0].iso}
                  onChange={(e) => setDate(e.target.value)}
                  className="text-xs font-mono px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 focus:outline-none focus:border-[#1a56db]"
                />
              </div>

              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                {days.map((d) => (
                  <button
                    key={d.iso}
                    type="button"
                    onClick={() => setDate(d.iso)}
                    className={`min-w-[76px] py-3 px-2.5 rounded-xl border text-center transition-colors shrink-0 ${
                      date === d.iso
                        ? "bg-slate-900 border-slate-900 text-white"
                        : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    <span className="block text-[11px] opacity-80">{d.weekday}</span>
                    <span className="block font-mono text-base font-bold tabular-nums">
                      {d.dayNum}
                    </span>
                    <span className="block text-[10px] opacity-70">{d.month}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Live Open Time Slot Selection */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <p className="text-xs font-semibold text-slate-700">
                  Doctor&apos;s Open Time Slots
                </p>
                {selectedDoctor?.availabilityNote && (
                  <span className="text-[11px] text-[#1a56db] font-medium truncate max-w-[260px]">
                    {selectedDoctor.availabilityNote}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {displayedSlots.map((slot) => (
                  <button
                    key={slot.label}
                    type="button"
                    onClick={() => setTime(slot.label)}
                    className={`min-h-[48px] px-3 py-2 rounded-xl border text-center transition-colors ${
                      time === slot.label
                        ? "bg-[#1a56db] border-[#1a56db] text-white"
                        : "bg-white border-slate-200 text-slate-800 hover:border-[#1a56db]"
                    }`}
                  >
                    <span className="block font-mono text-xs font-semibold tabular-nums">
                      {slot.label}
                    </span>
                    <span
                      className={`block text-[10px] mt-0.5 ${
                        time === slot.label ? "text-blue-100" : "text-slate-400"
                      }`}
                    >
                      {slot.period}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Step 3: Patient Details */}
          <section className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-slate-900">
              03. Patient Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Patient Full Name *
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="Enter patient name"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#1a56db]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Mobile Number (for reminders)
                </label>
                <input
                  type="tel"
                  maxLength={30}
                  value={patientPhone}
                  onChange={(e) => setPatientPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#1a56db]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Reason for Visit / Symptoms (Optional)
              </label>
              <textarea
                rows={3}
                maxLength={500}
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="Share symptoms, medications, or questions so your doctor can respond quickly..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#1a56db]"
              />
            </div>
          </section>
        </div>

        {/* Sticky Summary Sidebar */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-3xl p-6 lg:sticky lg:top-24">
          <h2 className="font-display text-base font-bold text-slate-900 pb-4 border-b border-slate-100">
            Consultation Summary
          </h2>

          <dl className="mt-4 space-y-3.5 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">Doctor</dt>
              <dd className="font-semibold text-slate-900 text-right">
                {selectedDoctor?.name || "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">Department</dt>
              <dd className="text-slate-800 text-right">
                {selectedDoctor?.specialization || "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500">Mode</dt>
              <dd className="text-slate-800 text-right">
                {visitType === "video" ? "HD Video Consult" : "In-Person Visit"}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Date
              </dt>
              <dd className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                {date}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-500 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> Time
              </dt>
              <dd className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                {time}
              </dd>
            </div>
            <div className="pt-3 border-t border-slate-100 flex justify-between items-baseline">
              <dt className="font-semibold text-slate-900">Consultation Fee</dt>
              <dd className="font-mono text-xl font-bold text-[#2563eb] tabular-nums">
                ₹{Number(selectedDoctor?.consultationFee || 700).toLocaleString("en-IN")}
              </dd>
            </div>
          </dl>

          <div className="mt-4 p-3 rounded-xl bg-[#eff6ff] border border-[#bfdbfe] text-xs text-[#0e3fa5] flex items-start gap-2">
            <Bell className="w-4 h-4 shrink-0 mt-0.5 text-[#1a56db]" />
            <span>
              Instant alert sent to {selectedDoctor?.name || "your doctor"} upon booking; you&apos;ll
              be notified immediately when they respond.
            </span>
          </div>

          {error && (
            <div className="mt-4 flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#1a56db] hover:bg-[#0e3fa5] disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <span>
              {submitting
                ? "Confirming..."
                : user
                  ? "Confirm & Alert Doctor"
                  : "Sign In with Google & Book"}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {!user && (
            <p className="mt-2.5 text-center text-xs text-slate-500">
              Prefer Email or SMS OTP?{" "}
              <Link to="/login" className="font-semibold text-[#1a56db] hover:underline">
                Sign in or create account
              </Link>
            </p>
          )}

          <p className="mt-3 text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-slate-400" />
            <span>Free rescheduling up to 2 hours before visit</span>
          </p>
        </aside>
      </form>
    </main>
  );
}