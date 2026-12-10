import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  Star,
  Heart,
  Video,
  MapPin,
  LocateFixed,
  Phone,
  ArrowRight,
  Share2,
  SlidersHorizontal,
  Check,
  Building2,
  AlertCircle,
  Clock,
  ThumbsUp,
  Stethoscope,
  ShieldCheck,
  HeartHandshake,
  Pill,
  BookOpen,
  X,
  CheckCircle2,
} from "lucide-react";
import { useUser } from "../context/UserContext";
import {
  HERO_CLINIC_IMAGE,
  CLINIC_GALLERY_IMAGES,
  SPECIALTY_LIST,
  CITY_LIST,
  CITY_COORDINATES,
  HEALTH_PACKAGES,
} from "../data/featuredDoctors";
import { getNextSevenDays } from "../utils/calendar";
import DoctorImage from "../components/DoctorImage";
import {
  VideoCallMedicalIcon,
  WatchSlotsIcon,
  HealthCheckupIcon,
  DoctorBadgeIcon,
  ConcernFeverIcon,
  ConcernWomensCareIcon,
  ConcernSkinCareIcon,
  ConcernDentalIcon,
  ConcernMentalIcon,
  ConcernOrthoIcon,
} from "../components/MedicalIcons";
import { generateSymptomGuideReport } from "../utils/fridayEngine";

const POPULAR_SEARCHES = [
  "Cardiology",
  "Dermatology",
  "General Medicine",
  "Pediatrics",
  "Gynecology",
  "Dentistry",
];

const HEALTH_CONCERNS = [
  {
    id: "cold-fever",
    title: "Cold, Cough & Fever",
    subtitle: "Seasonal flu, sore throat & fatigue",
    specialty: "General Medicine",
    icon: ConcernFeverIcon,
    prompt: "I have a mild cold, cough, and fever.",
  },
  {
    id: "womens-care",
    title: "Period & Pregnancy Care",
    subtitle: "PCOS, cycle cramps & prenatal visits",
    specialty: "Gynecology",
    icon: ConcernWomensCareIcon,
    prompt: "I have mild period cramps and cycle questions.",
  },
  {
    id: "skin-care",
    title: "Acne, Rash & Skin",
    subtitle: "Breakouts, dry eczema & scalp itch",
    specialty: "Dermatology",
    icon: ConcernSkinCareIcon,
    prompt: "I have mild acne and itchy skin patches.",
  },
  {
    id: "dental-care",
    title: "Toothache & Dental",
    subtitle: "Sensitivity, gum swelling & checkups",
    specialty: "Dentistry",
    icon: ConcernDentalIcon,
    prompt: "I have tooth sensitivity to cold drinks.",
  },
  {
    id: "mental-wellness",
    title: "Stress, Anxiety & Sleep",
    subtitle: "Burnout, restless sleep & mood support",
    specialty: "Psychiatry",
    icon: ConcernMentalIcon,
    prompt: "I'm feeling stressed and having trouble sleeping.",
  },
  {
    id: "joint-pain",
    title: "Joint, Back & Knee Pain",
    subtitle: "Posture strain, sprains & mobility",
    specialty: "Orthopedics",
    icon: ConcernOrthoIcon,
    prompt: "I have lower back stiffness and mild joint pain.",
  },
];

const HEALTH_ARTICLES = [
  {
    id: "art-fever",
    category: "General Medicine",
    readTime: "4 min read",
    title: "Managing Seasonal Fever & Hydration Safely at Home",
    author: "Dr. Vikram Kulkarni",
    authorRole: "Internal Medicine · 19 yrs exp",
    doctorId: "dr-vikram-kulkarni",
    summary:
      "Learn which mild viral fevers recover with fluids and rest, and the clear warning signs that mean you should book a clinic or video visit right away.",
    points: [
      "Sip oral rehydration solution (ORS), warm soups, and plain water every 45 to 60 minutes to prevent dehydration.",
      "Track temperature twice daily rather than every hour, and sponge with lukewarm water if uncomfortable.",
      "Follow package directions carefully if using standard OTC fever reducers, and avoid combining overlapping multi-symptom cold formulas.",
      "Book a doctor visit promptly if fever exceeds 102°F (38.9°C), lasts beyond 3 days, or comes with breathing difficulty or severe headache.",
    ],
  },
  {
    id: "art-heart",
    category: "Preventive Cardiology",
    readTime: "5 min read",
    title: "5 Everyday Heart Health Habits to Start in Your 30s",
    author: "Dr. Priya Sharma",
    authorRole: "Interventional Cardiologist · 14 yrs exp",
    doctorId: "dr-priya-sharma",
    summary:
      "Small daily routines like 30 minutes of brisk walking, home blood pressure tracking, and annual lipid checks cut long-term cardiovascular risk significantly.",
    points: [
      "Aim for 150 minutes of moderate brisk walking or cycling per week; steady consistency matters more than intensity.",
      "Check fasting lipid profile, HbA1c, and resting blood pressure at least once a year after age 30.",
      "Keep daily sodium below 2,300 mg by choosing freshly cooked meals over packaged sauces and snacks.",
      "Prioritize 7 to 8 hours of regular sleep, as ongoing sleep loss raises morning blood pressure.",
    ],
  },
  {
    id: "art-sleep",
    category: "Neurology & Sleep",
    readTime: "3 min read",
    title: "Screen Eye Strain & Simple Sleep Habits That Work",
    author: "Dr. Samuel Osei",
    authorRole: "Consultant Neurologist · 17 yrs exp",
    doctorId: "dr-samuel-osei",
    summary:
      "Long screen hours and late-night scrolling disrupt sleep quality and trigger tension headaches. Try the 20-20-20 reset and a 45-minute evening wind-down.",
    points: [
      "Follow the 20-20-20 rule: every 20 minutes, look 20 feet away for 20 seconds to relax eye focus muscles.",
      "Dim overhead white LEDs and switch screens off 45 minutes before your target bedtime.",
      "Keep caffeine cut off 8 hours before sleep and keep a steady wake-up time, even on weekends.",
      "If insomnia or frequent headaches continue for more than two weeks, book a quiet video consult for a structured plan.",
    ],
  },
];

const CARE_SPACES = [
  {
    title: "Private Consultation Suites",
    subtitle: "Sound-insulated sunlit rooms for unhurried one-on-one doctor visits.",
    image: CLINIC_GALLERY_IMAGES.consultationSuite,
  },
  {
    title: "Calm Reception & Diagnostics Lounge",
    subtitle: "Zero crowded hallways with online slot check-in and on-site lab draws.",
    image: CLINIC_GALLERY_IMAGES.diagnosticsLounge,
  },
  {
    title: "Family & Multi-Specialty Wing",
    subtitle: "Dedicated pediatric, women's care, and preventive checkup corridors.",
    image: CLINIC_GALLERY_IMAGES.familyPavilion,
  },
];

const SYMPTOM_EXAMPLES = [
  "Mild headache and runny nose since morning",
  "Mild acidity and bloating after spicy meal",
  "Persistent migraine with visual aura",
  "Skin redness and dry itching patches",
  "Knee soreness after morning runs",
];

const PHYSICIAN_CAPABILITIES = [
  {
    num: "01.",
    title: "Daily Availability & Live Slots",
    desc: "Toggle your availability and publish clinic or video time slots every morning so patients see live openings immediately.",
  },
  {
    num: "02.",
    title: "Instant Booking & Response Alerts",
    desc: "Receive an instant notification when a patient chooses you. Approve, reply, or share digital prescriptions to alert patients live.",
  },
  {
    num: "03.",
    title: "Built-In HD Video Consultations",
    desc: "Run clinic appointments and browser-native HD video visits with live camera and mic controls from one dashboard.",
  },
  {
    num: "04.",
    title: "Pre-Visit Patient Intake Notes",
    desc: "Review structured symptom intake questions and red-flag checks prepared from patient notes before every visit.",
  },
];

export default function Home() {
  const navigate = useNavigate();
  const {
    doctors,
    clinics,
    reviews,
    doctorsLoading,
    favoriteIds,
    toggleFavoriteDoctor,
    openFridayWithPrompt,
    showToast,
  } = useUser();

  const todayIso = useMemo(() => getNextSevenDays()[0].iso, []);

  const [heroQuery, setHeroQuery] = useState("");
  const [heroCity, setHeroCity] = useState("All Cities");
  const [search, setSearch] = useState("");
  const [selectedCity, setSelectedCity] = useState("All Cities");
  const [activeSpecialty, setActiveSpecialty] = useState("All");
  const [availableTodayOnly, setAvailableTodayOnly] = useState(false);
  const [videoOnly, setVideoOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [sortBy, setSortBy] = useState("rating");

  // Friday Symptom-to-Specialty & Mild-Problem Care Guide state
  const [symptomInput, setSymptomInput] = useState("");
  const [triageLoading, setTriageLoading] = useState(false);
  const [triageResult, setTriageResult] = useState(null);
  const [triageError, setTriageError] = useState("");

  // Article Reader modal
  const [activeArticle, setActiveArticle] = useState(null);

  // Physician Practice Growth Calculator state
  const [weeklyVisits, setWeeklyVisits] = useState(32);
  const [avgFee, setAvgFee] = useState(750);

  const monthlyRevenue = weeklyVisits * avgFee * 4;
  const hoursSavedWeekly = Math.round(weeklyVisits * 0.18 * 10) / 10;

  const filteredDoctors = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = doctors.filter((d) => {
      if (activeSpecialty !== "All" && d.specialization !== activeSpecialty) return false;
      if (
        selectedCity !== "All Cities" &&
        (d.city || "").toLowerCase() !== selectedCity.toLowerCase()
      ) {
        return false;
      }
      if (availableTodayOnly && d.isAvailableToday === false) return false;
      if (videoOnly && !d.videoAvailable) return false;
      if (savedOnly && !favoriteIds.includes(d.id)) return false;
      if (!q) return true;
      return (
        (d.name || "").toLowerCase().includes(q) ||
        (d.specialization || "").toLowerCase().includes(q) ||
        (d.qualification || "").toLowerCase().includes(q) ||
        (d.city || "").toLowerCase().includes(q) ||
        (d.clinicName || "").toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "experience") return (b.experience || 0) - (a.experience || 0);
      if (sortBy === "fee-low") return (a.consultationFee || 0) - (b.consultationFee || 0);
      return (b.rating || 0) - (a.rating || 0);
    });
  }, [
    doctors,
    search,
    selectedCity,
    activeSpecialty,
    availableTodayOnly,
    videoOnly,
    savedOnly,
    favoriteIds,
    sortBy,
  ]);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    setSearch(heroQuery);
    setSelectedCity(heroCity);
    setActiveSpecialty("All");
    document.getElementById("specialists-directory")?.scrollIntoView({ behavior: "smooth" });
  };

  const jumpToSpecialty = (spec) => {
    if (SPECIALTY_LIST.includes(spec)) {
      setActiveSpecialty(spec);
      setSearch("");
    } else {
      setActiveSpecialty("All");
      setSearch(spec);
    }
    document.getElementById("specialists-directory")?.scrollIntoView({ behavior: "smooth" });
  };

  const runSymptomGuide = async (overrideText) => {
    const queryText = (overrideText ?? symptomInput).trim();
    if (queryText.length < 3) {
      setTriageError("Please describe your symptoms in a few words.");
      return;
    }
    setSymptomInput(queryText);
    setTriageError("");
    setTriageLoading(true);
    await new Promise((resolve) => window.setTimeout(resolve, 200));
    const report = generateSymptomGuideReport({
      symptoms: queryText,
      doctors,
    });
    setTriageResult(report);
    setTriageLoading(false);
  };

  const shareDoctor = async (docItem) => {
    const shareUrl = `${window.location.origin}/doctor/${docItem.id}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${docItem.name} — ${docItem.specialization}`,
          text: `Book an appointment with ${docItem.name} on DoctorCare+`,
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        showToast(`Link copied for ${docItem.name}`, "success");
      }
    } catch {
      // user cancelled native share sheet
    }
  };

  const matchedTriageDoctor = useMemo(() => {
    if (!triageResult?.recommendedSpecialty) return null;
    const specLower = triageResult.recommendedSpecialty.toLowerCase();
    return (
      doctors.find(
        (d) =>
          d.isAvailableToday !== false &&
          (d.specialization || "").toLowerCase().includes(specLower)
      ) ||
      doctors.find((d) => (d.specialization || "").toLowerCase().includes(specLower)) ||
      doctors[0] ||
      null
    );
  }, [triageResult, doctors]);

  const availableTodayCount = useMemo(
    () => doctors.filter((d) => d.isAvailableToday !== false).length,
    [doctors]
  );

  const [locating, setLocating] = useState(false);

  const detectNearestCity = () => {
    if (!navigator.geolocation) {
      setHeroCity("Nagpur (Kalmeshwar)");
      setSelectedCity("Nagpur (Kalmeshwar)");
      showToast("Set to Official HQ: Nagpur (Kalmeshwar)", "info");
      return;
    }
    setLocating(true);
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
        setHeroCity(closest.city);
        setSelectedCity(closest.city);
        setLocating(false);
        showToast(`Location set to ${closest.city}`, "success");
      },
      () => {
        setLocating(false);
        setHeroCity("Nagpur (Kalmeshwar)");
        setSelectedCity("Nagpur (Kalmeshwar)");
        showToast("Location permission skipped — set to Nagpur (Kalmeshwar)", "info");
      },
      { enableHighAccuracy: false, timeout: 6000 }
    );
  };

  return (
    <main className="bg-[#f8f8f6] text-[#18181b]">
      {/* 1. Practo-Style Unified Top City + Live GPS + Search Bar */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          <form
            onSubmit={handleHeroSearch}
            className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5"
          >
            <div className="flex flex-col sm:flex-row flex-1 border border-slate-300 rounded-xl overflow-hidden bg-white focus-within:border-[#2563eb] focus-within:ring-2 focus-within:ring-[#2563eb]/15">
              <div className="flex items-center gap-2 px-3 sm:w-60 sm:border-r border-b sm:border-b-0 border-slate-200 shrink-0">
                <MapPin className="w-4 h-4 text-[#2563eb] shrink-0" />
                <select
                  value={heroCity}
                  onChange={(e) => {
                    setHeroCity(e.target.value);
                    setSelectedCity(e.target.value);
                  }}
                  aria-label="Choose city"
                  className="flex-1 min-w-0 min-h-[44px] bg-transparent text-sm font-medium text-slate-800 focus:outline-none"
                >
                  {CITY_LIST.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={detectNearestCity}
                  disabled={locating}
                  title="Use my current location"
                  aria-label="Detect my city using GPS"
                  className="min-h-[34px] min-w-[34px] rounded-lg bg-blue-50 hover:bg-[#2563eb] text-[#2563eb] hover:text-white flex items-center justify-center transition-colors shrink-0"
                >
                  <LocateFixed className={`w-4 h-4 ${locating ? "animate-spin" : ""}`} />
                </button>
              </div>
              <div className="flex-1 flex items-center gap-2.5 px-3.5">
                <Search className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder="Search doctors, clinics, hospitals, specialties..."
                  className="w-full min-h-[44px] bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              className="min-h-[46px] px-6 rounded-xl bg-[#10b981] hover:bg-[#0da271] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Search Care
            </button>
          </form>

          {/* Popular Searches Strip */}
          <div className="mt-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar text-xs">
            <span className="text-slate-500 font-medium whitespace-nowrap shrink-0">Popular:</span>
            {POPULAR_SEARCHES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => jumpToSpecialty(item)}
                className="px-2.5 py-1 rounded-lg text-slate-600 hover:text-[#2563eb] hover:bg-blue-50 font-medium transition-colors whitespace-nowrap shrink-0"
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Sunlit Editorial Split Hero */}
      <section className="bg-white border-b border-slate-200/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold text-[#1d4ed8] tracking-wide uppercase">
                Kalmeshwar &amp; Nagpur OPD · Online Video Care
              </p>
              <h1 className="mt-3 font-display text-3xl sm:text-[44px] font-bold tracking-tight leading-[1.12] text-balance text-slate-900">
                Book trusted doctors &amp;{" "}
                <span className="text-[#1d4ed8]">same-day video consults</span> without waiting lines.
              </h1>
              <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                Check real clinic fees in ₹, morning OPD timings, and doctor availability across
                Kalmeshwar, Nagpur, Pune, Mumbai, Bengaluru and 20+ Indian cities.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to="/book"
                  className="inline-flex items-center gap-2 min-h-[46px] px-6 py-2.5 rounded-xl bg-[#10b981] hover:bg-[#0da271] text-white text-sm font-semibold shadow-[0_1px_2px_rgba(16,185,129,0.28)] whitespace-nowrap"
                >
                  <span>Book Appointment</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/register-doctor"
                  className="inline-flex items-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-white border border-slate-300 hover:border-[#1d4ed8] hover:text-[#1d4ed8] text-slate-800 text-sm font-semibold whitespace-nowrap"
                >
                  <Stethoscope className="w-4 h-4 text-[#1d4ed8]" />
                  <span>Add Yourself as Doctor</span>
                </Link>
              </div>

              {/* Grounded Clinic Desk & Proof Strip */}
              <div className="mt-8 pt-5 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    {doctors.length}+ Doctors
                  </p>
                  <p className="mt-0.5 text-slate-500">
                    {availableTodayCount} taking slots today
                  </p>
                </div>
                <div>
                  <p className="font-mono text-sm font-semibold text-slate-900">
                    9 AM – 8 PM
                  </p>
                  <p className="mt-0.5 text-slate-500">Mon–Sat OPD &amp; video</p>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <a
                    href="tel:+917118271400"
                    className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-[#1d4ed8] hover:underline"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>+91 7118-271400</span>
                  </a>
                  <p className="mt-0.5 text-slate-500">Kalmeshwar front desk</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200/90 bg-slate-100 shadow-[0_12px_32px_rgba(15,23,42,0.06)]">
                <img
                  src={HERO_CLINIC_IMAGE}
                  alt="Sunlit DoctorCare+ medical pavilion lobby and consultation rooms"
                  referrerPolicy="no-referrer"
                  className="w-full h-72 sm:h-88 lg:h-[390px] object-cover"
                />
                <div className="sm:absolute sm:bottom-4 sm:left-4 sm:right-4 bg-white/95 border-t sm:border border-slate-200/90 sm:rounded-xl px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold text-[#0da271] flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Direct Doctor Slot Confirmations</span>
                    </p>
                    <p className="mt-0.5 text-xs sm:text-sm font-medium text-slate-800 leading-snug">
                      Pick a clinic or HD video slot — get notified the moment your doctor confirms.
                    </p>
                  </div>
                  <span className="font-mono text-[11px] font-medium text-slate-500 whitespace-nowrap shrink-0">
                    Main Rd, Kalmeshwar
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Unified Clinical Service Ledger */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
        <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <button
            type="button"
            onClick={() => {
              setVideoOnly(true);
              setAvailableTodayOnly(true);
              document
                .getElementById("specialists-directory")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
            className="text-left p-5 hover:bg-[#f8fafc] active:scale-[0.99] transition-colors group flex flex-col justify-between gap-4"
          >
            <div className="flex items-center justify-between">
              <VideoCallMedicalIcon className="w-11 h-11 rounded-xl" />
              <span className="font-mono text-[11px] font-medium text-[#1d4ed8]">~15 min wait</span>
            </div>
            <div>
              <h2 className="font-display text-sm sm:text-base font-semibold text-slate-900 group-hover:text-[#1d4ed8] transition-colors">
                Instant Video Consultation
              </h2>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Speak privately with specialists on HD video right from home.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setAvailableTodayOnly(true);
              setVideoOnly(false);
              document
                .getElementById("specialists-directory")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
            className="text-left p-5 hover:bg-[#f8fafc] active:scale-[0.99] transition-colors group flex flex-col justify-between gap-4"
          >
            <div className="flex items-center justify-between">
              <WatchSlotsIcon className="w-11 h-11 rounded-xl" />
              <span className="font-mono text-[11px] font-medium text-[#0da271]">
                {availableTodayCount} open today
              </span>
            </div>
            <div>
              <h2 className="font-display text-sm sm:text-base font-semibold text-slate-900 group-hover:text-[#1d4ed8] transition-colors">
                Clinic Visits Near You
              </h2>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Morning and evening OPD slots updated daily by each clinic.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() =>
              document.getElementById("preventive-packages")?.scrollIntoView({ behavior: "smooth" })
            }
            className="text-left p-5 hover:bg-[#f8fafc] active:scale-[0.99] transition-colors group flex flex-col justify-between gap-4"
          >
            <div className="flex items-center justify-between">
              <HealthCheckupIcon className="w-11 h-11 rounded-xl" />
              <span className="font-mono text-[11px] font-medium text-[#1d4ed8]">4 panels</span>
            </div>
            <div>
              <h2 className="font-display text-sm sm:text-base font-semibold text-slate-900 group-hover:text-[#1d4ed8] transition-colors">
                Preventive Health Checkups
              </h2>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Full-body, cardiac &amp; thyroid tests with doctor review.
              </p>
            </div>
          </button>

          <Link
            to="/register-doctor"
            className="text-left p-5 hover:bg-[#f8fafc] active:scale-[0.99] transition-colors group flex flex-col justify-between gap-4"
          >
            <div className="flex items-center justify-between">
              <DoctorBadgeIcon className="w-11 h-11 rounded-xl" />
              <span className="font-mono text-[11px] font-medium text-slate-500">For Doctors</span>
            </div>
            <div>
              <h2 className="font-display text-sm sm:text-base font-semibold text-slate-900 group-hover:text-[#0da271] transition-colors">
                List Your Clinic Practice
              </h2>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Publish your schedule, manage daily slots &amp; receive bookings.
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* 4. Consult Top Doctors Online for Common Health Concerns */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Consult verified doctors for everyday health concerns
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Choose a department for clinic or video visits, or read quick home-care guidance first.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setActiveSpecialty("All");
              document
                .getElementById("specialists-directory")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
            className="min-h-[42px] px-4 py-2 rounded-xl border border-[#2563eb] text-[#2563eb] hover:bg-[#2563eb] hover:text-white text-xs font-semibold transition-colors whitespace-nowrap self-start sm:self-auto"
          >
            View All Specialties
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {HEALTH_CONCERNS.map((concern) => {
            const Icon = concern.icon;
            return (
              <div
                key={concern.id}
                className="bg-white border border-slate-200 hover:border-[#2563eb] rounded-xl p-4 flex flex-col items-center text-center transition-colors"
              >
                <div className="mb-3">
                  <Icon className="w-14 h-14 mx-auto" />
                </div>
                <h3 className="font-display text-[13.5px] sm:text-sm font-bold text-slate-900 leading-snug tracking-tight">
                  {concern.title}
                </h3>
                <p className="mt-1 text-[11.5px] text-slate-500 leading-relaxed flex-1">
                  {concern.subtitle}
                </p>
                <div className="mt-3.5 w-full space-y-1.5">
                  <button
                    type="button"
                    onClick={() => jumpToSpecialty(concern.specialty)}
                    className="w-full min-h-[38px] px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-[#2563eb] text-[#2563eb] hover:text-white text-xs font-semibold transition-colors"
                  >
                    Consult Now
                  </button>
                  <button
                    type="button"
                    onClick={() => openFridayWithPrompt(concern.prompt)}
                    className="w-full min-h-[34px] px-2 py-1 rounded-lg text-[11.5px] font-semibold text-[#0da271] hover:bg-emerald-50 transition-colors"
                  >
                    Quick Care Tips
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Symptom & Everyday Home-Care Checker (Clean Full-Bleed Surface, No Nested Box Stacks) */}
      <section className="bg-slate-100/75 border-y border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-[#1d4ed8] mb-2">
                Symptom & Home-Care Guide
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 text-balance">
                Not sure which specialist to book? Check your symptoms.
              </h2>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                For common issues like mild headache, seasonal cold, or acidity, view practical
                home-care steps and general OTC notes, or jump straight to the right department.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {SYMPTOM_EXAMPLES.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => runSymptomGuide(example)}
                    disabled={triageLoading}
                    className="px-3 py-2 rounded-lg bg-white border border-slate-200 hover:border-[#2563eb] hover:text-[#2563eb] text-xs font-medium text-slate-700 transition-colors text-left"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runSymptomGuide();
                }}
                className="flex flex-col sm:flex-row gap-3"
              >
                <input
                  type="text"
                  value={symptomInput}
                  onChange={(e) => setSymptomInput(e.target.value)}
                  placeholder="Describe symptoms (e.g., mild fever, sore throat, acidity, knee ache)..."
                  className="flex-1 min-h-[48px] px-4 py-3 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/15"
                />
                <button
                  type="submit"
                  disabled={triageLoading}
                  className="min-h-[48px] px-6 py-3 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-50 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  {triageLoading ? "Checking..." : "Check Symptoms"}
                </button>
              </form>

              {triageError && (
                <div className="mt-4 flex items-center gap-2 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{triageError}</span>
                </div>
              )}

              {triageResult && (
                <div className="mt-5 p-6 rounded-xl bg-white border border-slate-200 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">
                    <div>
                      <p className="text-xs text-slate-500">Recommended Department</p>
                      <p className="font-display text-lg font-bold text-slate-900">
                        {triageResult.recommendedSpecialty}
                      </p>
                    </div>
                    <div className="sm:text-right">
                      <p className="text-xs text-slate-500">Care Level</p>
                      <p className="text-sm font-semibold text-[#1d4ed8]">
                        {triageResult.urgency}
                        {triageResult.severityLevel ? ` · ${triageResult.severityLevel}` : ""}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed">{triageResult.summary}</p>

                  {Array.isArray(triageResult.homeTherapy) &&
                    triageResult.homeTherapy.length > 0 && (
                      <div className="pt-4 border-t border-slate-100">
                        <p className="text-xs font-semibold text-[#0da271] flex items-center gap-1.5 mb-2.5">
                          <HeartHandshake className="w-4 h-4" />
                          Supportive Home Care Steps
                        </p>
                        <ul className="space-y-1.5">
                          {triageResult.homeTherapy.map((tip, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed"
                            >
                              <Check className="w-3.5 h-3.5 text-[#10b981] shrink-0 mt-0.5" />
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                  {Array.isArray(triageResult.otcMedicineInfo) &&
                    triageResult.otcMedicineInfo.length > 0 && (
                      <div className="pt-4 border-t border-slate-100">
                        <p className="text-xs font-semibold text-[#1d4ed8] flex items-center gap-1.5 mb-3">
                          <Pill className="w-4 h-4" />
                          Common OTC Medicine Notes (Educational)
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {triageResult.otcMedicineInfo.map((med, idx) =>
                            typeof med === "string" ? (
                              <p key={idx} className="text-xs text-slate-700">
                                {med}
                              </p>
                            ) : (
                              <div key={idx} className="text-xs">
                                <p className="font-semibold text-slate-900">{med.name}</p>
                                <p className="mt-1 text-slate-600 leading-relaxed">{med.typicalUse}</p>
                                {med.precaution && (
                                  <p className="mt-1 text-[11px] text-slate-500 leading-relaxed">
                                    <strong>Note:</strong> {med.precaution}
                                  </p>
                                )}
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    )}

                  {Array.isArray(triageResult.prepChecklist) &&
                    triageResult.prepChecklist.length > 0 && (
                      <div className="pt-4 border-t border-slate-100">
                        <p className="text-xs font-semibold text-slate-800 mb-2">
                          Before your doctor consultation:
                        </p>
                        <ul className="space-y-1.5">
                          {triageResult.prepChecklist.map((tip, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2 text-xs text-slate-600 leading-relaxed"
                            >
                              <Check className="w-3.5 h-3.5 text-[#2563eb] shrink-0 mt-0.5" />
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                  <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    {matchedTriageDoctor && (
                      <button
                        type="button"
                        onClick={() =>
                          navigate("/book", {
                            state: {
                              doctorId: matchedTriageDoctor.id,
                              symptoms: symptomInput,
                              visitType:
                                triageResult.visitModeSuggestion?.toLowerCase().includes("video") &&
                                matchedTriageDoctor.videoAvailable
                                  ? "video"
                                  : "in-person",
                            },
                          })
                        }
                        className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#10b981] hover:bg-[#0da271] text-white text-sm font-semibold transition-colors"
                      >
                        <span>Book {matchedTriageDoctor.name}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => jumpToSpecialty(triageResult.recommendedSpecialty)}
                      className="text-xs font-semibold text-[#2563eb] hover:underline min-h-[40px] px-2"
                    >
                      Filter directory by {triageResult.recommendedSpecialty}
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-500">{triageResult.disclaimer}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Specialists Directory (Practo-Style Cards with Live Daily Slots) */}
      <section id="specialists-directory" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold text-[#2563eb] mb-1.5">
              Verified Physicians · Live Daily Availability
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Book an appointment for an in-clinic or video consultation
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              aria-label="Filter by city"
              className="min-h-[42px] px-3 rounded-xl bg-white border border-slate-200 text-sm text-slate-700 focus:outline-none focus:border-[#2563eb]"
            >
              {CITY_LIST.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>

            <div className="relative flex-1 sm:flex-initial">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by name or clinic..."
                className="w-full sm:w-52 min-h-[42px] pl-10 pr-3.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#2563eb]"
              />
            </div>

            <div className="relative">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort doctors"
                className="min-h-[42px] pl-8 pr-7 rounded-xl bg-white border border-slate-200 text-sm text-slate-700 focus:outline-none focus:border-[#2563eb]"
              >
                <option value="rating">Top Rated</option>
                <option value="experience">Most Experienced</option>
                <option value="fee-low">Lowest Fee</option>
              </select>
            </div>
          </div>
        </div>

        {/* Interactive Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-7">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {SPECIALTY_LIST.map((spec) => (
              <button
                key={spec}
                type="button"
                onClick={() => setActiveSpecialty(spec)}
                className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeSpecialty === spec
                    ? "bg-[#2563eb] text-white"
                    : "bg-white border border-slate-200 text-slate-700 hover:border-[#2563eb]"
                }`}
              >
                {spec}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setAvailableTodayOnly((v) => !v)}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                availableTodayOnly
                  ? "bg-[#10b981] text-white"
                  : "bg-white border border-slate-200 text-slate-700 hover:border-slate-300"
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Available Today</span>
            </button>
            <button
              type="button"
              onClick={() => setVideoOnly((v) => !v)}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                videoOnly
                  ? "bg-[#2563eb] text-white"
                  : "bg-white border border-slate-200 text-slate-700 hover:border-slate-300"
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              <span>Video Ready</span>
            </button>
            <button
              type="button"
              onClick={() => setSavedOnly((v) => !v)}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                savedOnly
                  ? "bg-[#2563eb] text-white"
                  : "bg-white border border-slate-200 text-slate-700 hover:border-slate-300"
              }`}
            >
              <Heart className="w-3.5 h-3.5" />
              <span>Saved ({favoriteIds.length})</span>
            </button>
          </div>
        </div>

        {/* Doctor Cards Grid */}
        {doctorsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden animate-pulse"
              >
                <div className="h-64 bg-slate-200" />
                <div className="p-5 space-y-3">
                  <div className="h-5 bg-slate-200 rounded w-2/3" />
                  <div className="h-4 bg-slate-100 rounded w-1/2" />
                  <div className="h-10 bg-slate-100 rounded w-full mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredDoctors.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <p className="font-display text-lg font-semibold text-slate-900">
              No doctors match your current filters
            </p>
            <p className="mt-1.5 text-sm text-slate-500">
              Try clearing your search, city, or switching back to all specialties.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setSelectedCity("All Cities");
                setActiveSpecialty("All");
                setAvailableTodayOnly(false);
                setVideoOnly(false);
                setSavedOnly(false);
              }}
              className="mt-5 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#2563eb] text-white text-sm font-semibold hover:bg-[#1d4ed8] transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDoctors.map((docItem) => {
              const isSaved = favoriteIds.includes(docItem.id);
              const isOpenToday = docItem.isAvailableToday !== false;
              const liveSlots = Array.isArray(docItem.availableSlots)
                ? docItem.availableSlots.slice(0, 3)
                : ["10:30 AM", "02:00 PM", "04:00 PM"];

              return (
                <article
                  key={docItem.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:border-[#2563eb]/60 hover:shadow-sm transition-all"
                >
                  <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                    <Link to={`/doctor/${docItem.id}`} className="block w-full h-full">
                      <DoctorImage
                        src={docItem.photoUrl}
                        name={docItem.name}
                        className="w-full h-full object-cover object-top hover:scale-[1.02] transition-transform duration-300"
                      />
                    </Link>

                    <div className="absolute top-3 right-3 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => shareDoctor(docItem)}
                        aria-label={`Share ${docItem.name}`}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white shadow-sm text-slate-700 hover:bg-slate-50 transition-colors"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFavoriteDoctor(docItem.id)}
                        aria-label={isSaved ? "Remove from saved" : "Save doctor"}
                        className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white shadow-sm transition-colors ${
                          isSaved ? "text-rose-600" : "text-slate-700 hover:text-rose-600"
                        }`}
                      >
                        <Heart className="w-4 h-4" fill={isSaved ? "currentColor" : "none"} />
                      </button>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          to={`/doctor/${docItem.id}`}
                          className="font-display text-lg font-bold text-[#1d4ed8] hover:text-[#1e40af] transition-colors inline-flex items-center gap-1.5 max-w-full"
                        >
                          <span className="truncate">{docItem.name}</span>
                          <CheckCircle2 className="w-4 h-4 text-[#10b981] shrink-0" />
                        </Link>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                          {docItem.specialization} · {docItem.experience} yrs exp · {docItem.city}
                        </p>
                      </div>
                      {docItem.reviewCount > 0 ? (
                        <div className="flex items-center gap-1 text-sm font-semibold text-amber-700 shrink-0 tabular-nums">
                          <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                          <span>{Number(docItem.rating).toFixed(1)}</span>
                        </div>
                      ) : (
                        <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md shrink-0">
                          Verified
                        </span>
                      )}
                    </div>

                    <p className="mt-2.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {docItem.qualification} · {docItem.clinicName}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                      {docItem.reviewCount > 0 ? (
                        <>
                          <span className="inline-flex items-center gap-1 font-semibold text-[#0da271]">
                            <ThumbsUp className="w-3.5 h-3.5" />
                            {docItem.patientRecommendation}% recommended
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {docItem.reviewCount}{" "}
                            {docItem.reviewCount === 1 ? "patient review" : "patient reviews"}
                          </span>
                        </>
                      ) : (
                        <span className="text-slate-500">
                          No patient reviews yet · Be the first to rate
                        </span>
                      )}
                    </div>

                    <div className="mt-3.5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span
                        className={`font-semibold ${
                          isOpenToday ? "text-[#0da271]" : "text-slate-500"
                        }`}
                      >
                        {isOpenToday ? "Available Today" : "Unavailable Today"}
                      </span>
                      <span className="font-mono font-bold text-slate-900 text-sm tabular-nums">
                        ₹{Number(docItem.consultationFee || 700).toLocaleString("en-IN")} fee
                      </span>
                    </div>

                    {/* Practo-Style Quick Clickable Daily Slots */}
                    {isOpenToday && liveSlots.length > 0 && (
                      <div className="mt-3">
                        <p className="text-[11px] text-slate-500 mb-1.5">
                          Quick slots today ({docItem.videoAvailable ? "Clinic & Video" : "Clinic"}
                          ):
                        </p>
                        <div className="grid grid-cols-3 gap-1.5">
                          {liveSlots.map((slot) => (
                            <button
                              key={slot}
                              type="button"
                              onClick={() =>
                                navigate("/book", {
                                  state: {
                                    doctorId: docItem.id,
                                    date: todayIso,
                                    time: slot,
                                  },
                                })
                              }
                              className="min-h-[34px] px-1.5 py-1 rounded-lg border border-blue-200 bg-blue-50 hover:bg-[#2563eb] hover:border-[#2563eb] hover:text-white text-[#2563eb] font-mono text-[11px] font-semibold transition-colors tabular-nums"
                            >
                              {slot}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-auto pt-4 flex items-center gap-2.5">
                      <Link
                        to={`/doctor/${docItem.id}`}
                        className="flex-1 min-h-[44px] px-3 py-2.5 rounded-xl border border-slate-200 hover:border-[#2563eb] text-slate-800 hover:text-[#2563eb] text-xs font-semibold flex items-center justify-center transition-colors whitespace-nowrap"
                      >
                        View Profile
                      </Link>
                      <button
                        type="button"
                        onClick={() => navigate("/book", { state: { doctorId: docItem.id } })}
                        className="flex-1 min-h-[44px] px-3 py-2.5 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold flex items-center justify-center transition-colors whitespace-nowrap"
                      >
                        Book Visit
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* 7. Preventive Health Checkup Packages */}
      <section id="preventive-packages" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold text-[#2563eb] mb-1.5">
              Preventive Diagnostics & Specialist Review
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Popular health checkup packages
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Every package includes a live doctor review session
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {HEALTH_PACKAGES.map((pkg) => (
            <div
              key={pkg.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between hover:border-[#2563eb]/60 transition-colors"
            >
              <div>
                <p className="text-xs font-semibold text-[#0da271]">{pkg.specialty}</p>
                <h3 className="mt-1 font-display text-base font-bold text-slate-900 leading-snug">
                  {pkg.title}
                </h3>
                <p className="mt-2 text-xs text-slate-600">{pkg.testsCount}</p>
                <p className="mt-2 text-xs text-slate-500 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#2563eb] shrink-0" />
                  <span>{pkg.turnaround}</span>
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <span className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                  ₹{Number(pkg.price).toLocaleString("en-IN")}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    navigate("/book", {
                      state: {
                        doctorId: pkg.doctorId,
                        symptoms: `Preventive Health Package: ${pkg.title} (${pkg.testsCount})`,
                      },
                    })
                  }
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-50 hover:bg-[#10b981] text-[#0da271] hover:text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  Book Package
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. Doctor-Authored Editorial Reading List */}
      <section className="bg-white border-y border-slate-200/90 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4 lg:sticky lg:top-24">
              <p className="text-xs font-semibold text-[#1d4ed8] uppercase tracking-wide">
                Doctor Notes
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
                Practical health guides written by our clinicians
              </h2>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                Short, plain-language notes from our practicing doctors to help you handle everyday
                fever, blood pressure, and sleep questions calmly at home.
              </p>
              <button
                type="button"
                onClick={() =>
                  openFridayWithPrompt(
                    "Can you share a simple preventive health routine for busy adults?"
                  )
                }
                className="mt-6 inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-sm font-semibold transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                <span>Ask Wellness Care Guide</span>
              </button>
            </div>

            <div className="lg:col-span-8 divide-y divide-slate-200 border-t border-b border-slate-200">
              {HEALTH_ARTICLES.map((art, index) => (
                <article
                  key={art.id}
                  className="py-6 first:pt-5 last:pb-5 flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-6 group"
                >
                  <span className="font-mono text-xs font-semibold text-slate-400 pt-1 shrink-0">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-semibold text-[#0da271]">
                      {art.category} · {art.readTime}
                    </p>
                    <h3 className="mt-1.5 font-display text-lg font-bold text-slate-900 group-hover:text-[#1d4ed8] transition-colors leading-snug">
                      <button
                        type="button"
                        onClick={() => setActiveArticle(art)}
                        className="text-left focus:outline-none"
                      >
                        {art.title}
                      </button>
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                      {art.summary}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Link
                          to={`/doctor/${art.doctorId}`}
                          className="font-semibold text-slate-900 hover:text-[#1d4ed8] hover:underline"
                        >
                          {art.author}
                        </Link>
                        <span aria-hidden="true">·</span>
                        <span>{art.authorRole}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveArticle(art)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1d4ed8] hover:text-[#1e40af]"
                      >
                        <span>Read Note</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 9. Sunlit Architectural Care Spaces & Real Patient Feedback */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-xs font-semibold text-[#1d4ed8] uppercase tracking-wide">
              Inside Our Clinics
            </p>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Quiet, sunlit consultation &amp; diagnostic rooms
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 max-w-sm leading-relaxed">
            Built around natural daylight, sound privacy, and punctual slot check-ins instead of
            crowded hospital corridors.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {CARE_SPACES[0] && (
            <figure className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl overflow-hidden flex flex-col">
              <div className="aspect-[16/11] lg:flex-1 bg-slate-100 overflow-hidden">
                <img
                  src={CARE_SPACES[0].image}
                  alt={CARE_SPACES[0].title}
                  className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-500"
                />
              </div>
              <figcaption className="px-5 py-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    {CARE_SPACES[0].title}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">
                    {CARE_SPACES[0].subtitle}
                  </p>
                </div>
                <span className="font-mono text-[11px] text-slate-400 shrink-0">01 / Suite</span>
              </figcaption>
            </figure>
          )}

          <div className="lg:col-span-5 flex flex-col gap-5">
            {CARE_SPACES.slice(1).map((space, idx) => (
              <figure
                key={space.title}
                className="flex-1 bg-white border border-slate-200/90 rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/9] bg-slate-100 overflow-hidden">
                  <img
                    src={space.image}
                    alt={space.title}
                    className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-500"
                  />
                </div>
                <figcaption className="px-5 py-3.5 border-t border-slate-100">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-sm sm:text-base font-semibold text-slate-900">
                      {space.title}
                    </h3>
                    <span className="font-mono text-[11px] text-slate-400 shrink-0">
                      0{idx + 2}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{space.subtitle}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        {/* Live Verified Patient Reviews (Strictly Real Firestore Ratings Only) */}
        <div className="mt-12 pt-10 border-t border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <p className="text-xs font-semibold text-[#2563eb] mb-1">Verified Patient Ratings</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                Real reviews from DoctorCare+ patients
              </h2>
            </div>
            <span className="text-xs text-slate-500">
              {reviews.length > 0
                ? `${reviews.length} verified ${reviews.length === 1 ? "review" : "reviews"} published`
                : "Ratings appear live as soon as patients review their doctor"}
            </span>
          </div>

          {reviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews.slice(0, 6).map((rev) => {
                const reviewedDoc = doctors.find((d) => d.id === rev.doctorId);
                return (
                  <article
                    key={rev.id}
                    className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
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
                          {Number(rev.rating).toFixed(1)} / 5
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed">“{rev.comment}”</p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{rev.authorName}</p>
                        {reviewedDoc && (
                          <Link
                            to={`/doctor/${reviewedDoc.id}`}
                            className="text-xs text-[#2563eb] hover:underline"
                          >
                            For {reviewedDoc.name}
                          </Link>
                        )}
                      </div>
                      <span className="text-[11px] font-medium text-emerald-700">Verified</span>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  No patient reviews published yet
                </h3>
                <p className="mt-1 text-sm text-slate-600 max-w-xl">
                  We never display placeholder ratings. Open any doctor&apos;s profile after your visit
                  to publish the first verified star rating and review.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById("specialists-directory")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Choose a Doctor to Review
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 10. Partner Facilities & Built for Modern Physicians */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold text-[#2563eb] mb-1.5">Partner Facilities</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Clinics &amp; diagnostic centers
            </h2>
          </div>
          <Link
            to="/add-clinic"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#2563eb] hover:text-[#1d4ed8]"
          >
            <Building2 className="w-4 h-4" />
            <span>Register Your Clinic</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {clinics.slice(0, 6).map((clinic, idx) => {
            const fallbackImgs = [
              CLINIC_GALLERY_IMAGES.diagnosticsLounge,
              CLINIC_GALLERY_IMAGES.consultationSuite,
              CLINIC_GALLERY_IMAGES.familyPavilion,
            ];
            const clinicPhoto = clinic.imageUrl || fallbackImgs[idx % fallbackImgs.length];
            return (
              <div
                key={clinic.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[16/9] bg-slate-100 overflow-hidden border-b border-slate-100">
                    <img
                      src={clinicPhoto}
                      alt={`${clinic.name} interior`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-base font-bold text-slate-900">{clinic.name}</h3>
                    <p className="mt-1 text-xs text-[#2563eb] font-medium">{clinic.specialtyFocus}</p>
                    <p className="mt-3 text-xs text-slate-600 flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      <span>
                        {clinic.address} ({clinic.city})
                      </span>
                    </p>
                    <p className="mt-2 text-xs text-slate-500">
                      {clinic.hours} · {clinic.acceptsVideo ? "Telehealth Ready" : "In-Person"}
                      {clinic.emergencyCare ? " · Urgent Care" : ""}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center gap-2.5">
                  <a
                    href={`tel:${(clinic.phone || "").replace(/\s+/g, "")}`}
                    className="flex-1 min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#10b981]" />
                    <span>Call Clinic</span>
                  </a>
                  <Link
                    to="/book"
                    className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs font-semibold inline-flex items-center justify-center transition-colors"
                  >
                    Book Here
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 11. For Physicians & Clinics */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6">
        <div className="bg-slate-900 text-white rounded-2xl border border-slate-800 p-6 sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold text-emerald-400 mb-2">
                For Doctors & Clinics
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-bold leading-tight text-balance">
                Publish your clinic profile, update daily slots & manage patients.
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                Add yourself as a verified doctor in minutes, update your morning availability,
                receive instant patient booking alerts, and consult in clinic or over HD video.
              </p>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
                {PHYSICIAN_CAPABILITIES.map((cap) => (
                  <div key={cap.num} className="border-t border-white/20 pt-4">
                    <p className="font-mono text-xs font-semibold text-emerald-300">{cap.num}</p>
                    <h3 className="mt-1.5 font-display text-base font-semibold text-white">
                      {cap.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-blue-100 leading-relaxed">{cap.desc}</p>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/register-doctor"
                  className="inline-flex items-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#10b981] hover:bg-[#0da271] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <span>Add Yourself as Doctor</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/doctor-dashboard"
                  className="inline-flex items-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-white/12 hover:bg-white/20 border border-white/25 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <span>Doctor Login & Daily Slots</span>
                </Link>
              </div>
            </div>

            {/* Interactive Practice Growth Estimator */}
            <div className="lg:col-span-5 bg-white text-slate-900 rounded-2xl p-6 shadow-xl">
              <p className="text-xs font-semibold text-[#2563eb] mb-1">
                Practice Growth Estimator
              </p>
              <h3 className="font-display text-lg font-bold text-slate-900">
                Estimate your monthly clinic impact
              </h3>

              <div className="mt-5 space-y-5">
                <div>
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-slate-600 font-medium">Weekly consultations</span>
                    <span className="font-mono font-bold text-[#2563eb] tabular-nums">
                      {weeklyVisits} visits/wk
                    </span>
                  </div>
                  <input
                    type="range"
                    min="8"
                    max="90"
                    value={weeklyVisits}
                    onChange={(e) => setWeeklyVisits(Number(e.target.value))}
                    className="w-full accent-[#2563eb]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-slate-600 font-medium">Average consultation fee</span>
                    <span className="font-mono font-bold text-[#2563eb] tabular-nums">
                      ₹{avgFee.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="300"
                    max="2500"
                    step="50"
                    value={avgFee}
                    onChange={(e) => setAvgFee(Number(e.target.value))}
                    className="w-full accent-[#2563eb]"
                  />
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-200 grid grid-cols-2 gap-4">
                <div className="p-3.5 rounded-xl bg-blue-50">
                  <p className="text-[11px] text-slate-600">Est. Monthly Practice Revenue</p>
                  <p className="mt-1 font-mono text-xl sm:text-2xl font-bold text-[#2563eb] tabular-nums">
                    ₹{monthlyRevenue.toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-emerald-50">
                  <p className="text-[11px] text-slate-600">Admin Time Saved / Wk</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-[#0da271] tabular-nums">
                    {hoursSavedWeekly} hrs
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Health Article Reader Modal */}
      {activeArticle && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setActiveArticle(null)}
          />
          <div className="relative z-10 w-full sm:max-w-xl max-h-[85vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl p-6 sm:p-8 text-slate-900">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <p className="text-xs font-semibold text-[#0da271]">
                  {activeArticle.category} · {activeArticle.readTime}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
                  {activeArticle.title}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Written by {activeArticle.author} ({activeArticle.authorRole})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Close article"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="mt-4 text-sm text-slate-700 leading-relaxed">{activeArticle.summary}</p>

            <div className="mt-5 space-y-3">
              {activeArticle.points.map((pt, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <Check className="w-4 h-4 text-[#10b981] shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </div>
              ))}
            </div>

            <div className="mt-7 pt-4 border-t border-slate-200 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  const docId = activeArticle.doctorId;
                  setActiveArticle(null);
                  navigate("/book", { state: { doctorId: docId } });
                }}
                className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold transition-colors"
              >
                Consult {activeArticle.author}
              </button>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}