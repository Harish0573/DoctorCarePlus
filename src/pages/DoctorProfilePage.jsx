import { useMemo, useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Star,
  Heart,
  Share2,
  MapPin,
  Video,
  Award,
  Languages,
  Calendar,
  FileText,
  Send,
  Clock,
  ThumbsUp,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db, OperationType, handleFirestoreError } from "../firebase";
import { useUser } from "../context/UserContext";
import { CLINIC_GALLERY_IMAGES, TIME_SLOTS } from "../data/featuredDoctors";
import { getNextSevenDays } from "../utils/calendar";
import DoctorImage from "../components/DoctorImage";

const RATING_LABELS = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Excellent",
};

function formatReviewDate(createdAt) {
  if (!createdAt) return "Just now";
  const seconds = createdAt?.seconds;
  if (!seconds) return "Just now";
  const date = new Date(seconds * 1000);
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getInitials(name = "P") {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

export default function DoctorProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    doctors,
    reviews: allReviews,
    user,
    profile,
    signInWithGoogle,
    favoriteIds,
    toggleFavoriteDoctor,
    openFridayWithPrompt,
    showToast,
  } = useUser();

  const doctor = useMemo(() => doctors.find((d) => d.id === id) || null, [doctors, id]);
  const days = useMemo(() => getNextSevenDays(), []);

  const liveSlotList = useMemo(() => {
    if (doctor && Array.isArray(doctor.availableSlots) && doctor.availableSlots.length > 0) {
      return doctor.availableSlots;
    }
    return TIME_SLOTS.map((s) => s.label);
  }, [doctor]);

  const [selectedDate, setSelectedDate] = useState(days[0].iso);
  const [selectedSlot, setSelectedSlot] = useState(liveSlotList[0] || TIME_SLOTS[1].label);
  const [visitType, setVisitType] = useState("in-person");

  const [newRating, setNewRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [newComment, setNewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const doctorReviews = useMemo(
    () => allReviews.filter((r) => r.doctorId === id),
    [allReviews, id]
  );

  const ratingSummary = useMemo(() => {
    const count = doctorReviews.length;
    const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    if (count === 0) {
      return { count: 0, average: 0, recommendedPct: null, distribution: dist };
    }
    let sum = 0;
    let rec = 0;
    doctorReviews.forEach((r) => {
      const s = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 0)));
      if (!s) return;
      sum += s;
      if (s >= 4) rec += 1;
      dist[s] += 1;
    });
    return {
      count,
      average: Number((sum / count).toFixed(1)),
      recommendedPct: Math.round((rec / count) * 100),
      distribution: dist,
    };
  }, [doctorReviews]);

  useEffect(() => {
    if (liveSlotList.length > 0 && !liveSlotList.includes(selectedSlot)) {
      setSelectedSlot(liveSlotList[0]);
    }
  }, [liveSlotList, selectedSlot]);

  if (!doctor) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">Physician not found</h1>
        <p className="mt-2 text-sm text-slate-600">
          This physician profile may have been updated or removed.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#2563eb] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Directory</span>
        </Link>
      </main>
    );
  }

  const isSaved = favoriteIds.includes(doctor.id);
  const isOpenToday = doctor.isAvailableToday !== false;
  const activeStarValue = hoverRating || newRating;

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${doctor.name} | DoctorCare+`,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        showToast("Doctor profile link copied", "success");
      }
    } catch {
      // cancelled
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    const trimmed = newComment.trim();
    if (trimmed.length < 5) {
      showToast("Please write at least 5 characters for your review.", "error");
      return;
    }

    let currentUser = user;
    if (!currentUser) {
      currentUser = await signInWithGoogle("patient");
      if (!currentUser) return;
    }

    setSubmittingReview(true);
    try {
      const payload = {
        doctorId: doctor.id,
        authorUid: currentUser.uid,
        authorName: (profile?.displayName || currentUser.displayName || "Verified Patient").slice(0, 100),
        rating: Number(newRating),
        comment: trimmed.slice(0, 500),
        createdAt: serverTimestamp(),
      };
      await addDoc(collection(db, "reviews"), payload);
      setNewComment("");
      setNewRating(5);
      showToast("Thank you! Your verified rating is now live on this profile.", "success");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "reviews");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24">
      <div className="mb-6 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 min-h-[40px] text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share</span>
          </button>
          <button
            type="button"
            onClick={() => toggleFavoriteDoctor(doctor.id)}
            className={`min-h-[40px] px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 ${
              isSaved
                ? "border-rose-200 bg-rose-50 text-rose-700"
                : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
            }`}
          >
            <Heart className="w-3.5 h-3.5" fill={isSaved ? "currentColor" : "none"} />
            <span>{isSaved ? "Saved" : "Save"}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Physician Details & Live Ratings */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              <div className="w-32 h-40 sm:w-36 sm:h-44 rounded-2xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200">
                <DoctorImage
                  src={doctor.photoUrl}
                  name={doctor.name}
                  className="w-full h-full object-cover object-top"
                />
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-[#2563eb]">{doctor.specialization}</p>
                <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900 inline-flex items-center gap-2">
                  <span>{doctor.name}</span>
                  <CheckCircle2 className="w-5 h-5 text-[#10b981] shrink-0" />
                </h1>
                <p className="mt-1 text-sm text-slate-600">{doctor.qualification}</p>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600">
                  {ratingSummary.count > 0 ? (
                    <>
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-700 tabular-nums">
                        <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                        {ratingSummary.average.toFixed(1)} ({ratingSummary.count}{" "}
                        {ratingSummary.count === 1 ? "review" : "reviews"})
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                        <ThumbsUp className="w-3.5 h-3.5" />
                        {ratingSummary.recommendedPct}% recommended
                      </span>
                      <span aria-hidden="true">·</span>
                    </>
                  ) : (
                    <>
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-600">
                        <ShieldCheck className="w-4 h-4 text-[#10b981]" />
                        Verified Specialist · No ratings yet
                      </span>
                      <span aria-hidden="true">·</span>
                    </>
                  )}
                  <span>{doctor.experience} years experience</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-slate-500">Lic. {doctor.licenseNumber}</span>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                  <p className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>
                      {doctor.clinicName}, {doctor.city}
                    </span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Languages className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>Languages: {(doctor.languages || ["English"]).join(", ")}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>Verified DoctorCare+ registered physician</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Live Daily Status from Doctor */}
            <div className="mt-6 p-4 rounded-xl bg-blue-50/70 border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#2563eb] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-slate-900">
                    Today&apos;s Availability:{" "}
                    <span className={isOpenToday ? "text-emerald-700" : "text-slate-600"}>
                      {isOpenToday ? "Accepting Bookings Today" : "Closed Today (Book Upcoming Date)"}
                    </span>
                  </p>
                  {doctor.availabilityNote && (
                    <p className="text-xs text-slate-600 mt-0.5">{doctor.availabilityNote}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-100">
              <h2 className="font-display text-base font-bold text-slate-900 mb-2">
                Clinical Biography
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {doctor.bio ||
                  `${doctor.name} provides evidence-based ${doctor.specialization} consultations at ${doctor.clinicName}.`}
              </p>
            </div>

            {/* Clinic Consultation Space Preview */}
            <div className="mt-6 pt-6 border-t border-slate-100">
              <h2 className="font-display text-sm font-bold text-slate-900 mb-3">
                Clinic Environment · {doctor.clinicName}
              </h2>
              <div className="relative h-44 sm:h-52 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <img
                  src={CLINIC_GALLERY_IMAGES.consultationSuite}
                  alt={`${doctor.clinicName} sunlit consultation suite`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/65 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3.5 right-3.5 text-white flex items-center justify-between gap-2">
                  <span className="text-xs font-medium">{doctor.clinicName}, {doctor.city}</span>
                  <span className="text-[11px] text-emerald-200 font-medium">Sanitized Consultation Room</span>
                </div>
              </div>
            </div>
          </div>

          {/* Professional Patient Ratings & Verified Reviews Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-5 border-b border-slate-100">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Patient Ratings &amp; Reviews
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Only real patient feedback submitted on DoctorCare+ is shown here.
                </p>
              </div>
              {ratingSummary.count > 0 && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-lg">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{ratingSummary.recommendedPct}% would recommend</span>
                </span>
              )}
            </div>

            {/* Live Rating Scorecard + 5★ to 1★ Distribution Breakdown */}
            {ratingSummary.count > 0 ? (
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center pb-6 border-b border-slate-100">
                <div className="sm:col-span-4 text-center sm:text-left sm:pr-4 sm:border-r border-slate-100">
                  <p className="font-display text-4xl font-bold text-slate-900 tabular-nums">
                    {ratingSummary.average.toFixed(1)}
                    <span className="text-base font-medium text-slate-400"> / 5</span>
                  </p>
                  <div className="mt-2 flex items-center justify-center sm:justify-start gap-1">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <Star
                        key={num}
                        className={`w-4 h-4 ${
                          num <= Math.round(ratingSummary.average)
                            ? "fill-amber-500 text-amber-500"
                            : "text-slate-200"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-slate-500 tabular-nums">
                    Based on {ratingSummary.count}{" "}
                    {ratingSummary.count === 1 ? "patient rating" : "patient ratings"}
                  </p>
                </div>

                <div className="sm:col-span-8 space-y-2">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const countForStar = ratingSummary.distribution[star] || 0;
                    const pct = Math.round((countForStar / ratingSummary.count) * 100);
                    return (
                      <div key={star} className="flex items-center gap-3 text-xs">
                        <span className="w-10 font-mono font-medium text-slate-700 flex items-center gap-1 shrink-0">
                          {star}
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        </span>
                        <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#2563eb] transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="w-8 text-right font-mono text-slate-500 tabular-nums shrink-0">
                          {countForStar}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="mt-5 p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3 text-xs text-slate-600">
                <Star className="w-5 h-5 text-slate-400 shrink-0" />
                <p>
                  <strong>No patient ratings yet.</strong> Have you consulted {doctor.name}? Share
                  your rating below to help other patients.
                </p>
              </div>
            )}

            {/* Submit Rating & Review Form */}
            <form
              onSubmit={handleReviewSubmit}
              className="mt-5 p-4 sm:p-5 rounded-xl bg-[#f8fafc] border border-slate-200 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold text-slate-800 block">
                    Rate Your Consultation
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {RATING_LABELS[activeStarValue]} ({activeStarValue}.0 / 5)
                  </span>
                </div>
                <div
                  className="flex items-center gap-1"
                  onMouseLeave={() => setHoverRating(0)}
                >
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onMouseEnter={() => setHoverRating(num)}
                      onClick={() => setNewRating(num)}
                      aria-label={`Rate ${num} stars`}
                      className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg hover:bg-amber-50 transition-colors"
                    >
                      <Star
                        className={`w-5 h-5 transition-colors ${
                          num <= activeStarValue
                            ? "fill-amber-500 text-amber-500"
                            : "text-slate-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                rows={3}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                maxLength={500}
                placeholder={`Share your experience with ${doctor.name} (punctuality, explanation, treatment clarity)...`}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/15"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-50 text-white text-xs font-semibold transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {submittingReview
                    ? "Publishing..."
                    : user
                      ? "Submit Rating & Review"
                      : "Sign In & Submit Rating"}
                </span>
              </button>
            </form>

            {/* Individual Verified Patient Reviews List */}
            {doctorReviews.length > 0 && (
              <div className="mt-6 divide-y divide-slate-100">
                {doctorReviews.map((rev) => (
                  <article key={rev.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-blue-50 border border-blue-200 text-[#1d4ed8] font-display text-xs font-bold flex items-center justify-center shrink-0">
                          {getInitials(rev.authorName)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {rev.authorName}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Verified Patient · {formatReviewDate(rev.createdAt)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <Star
                              key={n}
                              className={`w-3.5 h-3.5 ${
                                n <= Number(rev.rating)
                                  ? "fill-amber-500 text-amber-500"
                                  : "text-slate-200"
                              }`}
                            />
                          ))}
                        </div>
                        <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
                          {Number(rev.rating).toFixed(1)}
                        </span>
                      </div>
                    </div>
                    <p className="mt-2.5 pl-12 text-sm text-slate-700 leading-relaxed">
                      {rev.comment}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Quick Slot Selector & Instant Booking Card */}
        <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 lg:sticky lg:top-24">
          <div className="flex items-baseline justify-between pb-4 border-b border-slate-100">
            <div>
              <p className="text-xs text-slate-500">Consultation Fee</p>
              <p className="font-mono text-2xl font-bold text-[#2563eb] tabular-nums">
                ₹{Number(doctor.consultationFee || 700).toLocaleString("en-IN")}
              </p>
            </div>
            <span className="text-xs font-semibold text-[#2563eb]">
              {doctor.videoAvailable ? "Clinic & Video Available" : "Clinic Visit Only"}
            </span>
          </div>

          {/* Visit Mode Switch */}
          <div className="mt-5">
            <p className="text-xs font-semibold text-slate-700 mb-2">Consultation Mode</p>
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => setVisitType("in-person")}
                className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                  visitType === "in-person"
                    ? "bg-white text-[#2563eb] shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                In-Person Clinic
              </button>
              <button
                type="button"
                disabled={!doctor.videoAvailable}
                onClick={() => setVisitType("video")}
                className={`min-h-[40px] rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-40 ${
                  visitType === "video"
                    ? "bg-white text-[#2563eb] shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Video className="w-3.5 h-3.5" />
                <span>HD Video</span>
              </button>
            </div>
          </div>

          {/* Horizontal 7-Day Mobile Scroller */}
          <div className="mt-5">
            <p className="text-xs font-semibold text-slate-700 mb-2">Select Date</p>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {days.map((d) => (
                <button
                  key={d.iso}
                  type="button"
                  onClick={() => setSelectedDate(d.iso)}
                  className={`min-w-[64px] py-2.5 px-2 rounded-xl border text-center transition-colors shrink-0 ${
                    selectedDate === d.iso
                      ? "bg-slate-900 border-slate-900 text-white"
                      : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
                  }`}
                >
                  <span className="block text-[11px] opacity-80">{d.weekday}</span>
                  <span className="block font-mono text-sm font-bold tabular-nums">{d.dayNum}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Live Daily Open Time Slots */}
          <div className="mt-5">
            <p className="text-xs font-semibold text-slate-700 mb-2">
              Doctor&apos;s Open Slots ({liveSlotList.length})
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2">
              {liveSlotList.map((slotLabel) => (
                <button
                  key={slotLabel}
                  type="button"
                  onClick={() => setSelectedSlot(slotLabel)}
                  className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs font-mono font-medium transition-colors tabular-nums ${
                    selectedSlot === slotLabel
                      ? "bg-[#2563eb] border-[#2563eb] text-white"
                      : "bg-white border-slate-200 text-slate-700 hover:border-[#2563eb]"
                  }`}
                >
                  {slotLabel}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              navigate("/book", {
                state: {
                  doctorId: doctor.id,
                  date: selectedDate,
                  time: selectedSlot,
                  visitType,
                },
              })
            }
            className="mt-6 w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Calendar className="w-4 h-4" />
            <span>Continue to Booking</span>
          </button>

          <button
            type="button"
            onClick={() =>
              openFridayWithPrompt(
                `How should I prepare for my ${doctor.specialization} visit with ${doctor.name}?`
              )
            }
            className="mt-3 w-full min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 hover:bg-blue-50 text-slate-700 hover:text-[#2563eb] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <FileText className="w-4 h-4 text-[#2563eb]" />
            <span>View visit preparation checklist</span>
          </button>
        </aside>
      </div>
    </main>
  );
}
