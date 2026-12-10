import { useState } from "react";
import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, ShieldCheck, X } from "lucide-react";
import { useUser } from "../context/UserContext";

const POLICIES = {
  privacy: {
    title: "Privacy Policy & Medical Data Protection",
    updated: "Last updated: December 2026",
    sections: [
      {
        heading: "1. Health & Account Data You Share",
        body: "DoctorCare+ collects only the profile details you explicitly enter (name, contact information, blood group, allergies, appointment symptoms, and physician credentials) to schedule consultations and deliver real-time doctor-patient alerts.",
      },
      {
        heading: "2. Strict Owner-Scoped Access",
        body: "Your personal health profile and appointment records are protected by Firebase Authentication and owner-scoped Firestore Security Rules. Only you and the physician assigned to your booking can read or update your consultation records.",
      },
      {
        heading: "3. Care Guide Conversations",
        body: "Questions entered in the DoctorCare+ Care Guide are processed locally on your device to match specialties and share general home-care tips. Your messages are never shared with advertisers or third-party data brokers.",
      },
      {
        heading: "4. Your Rights & Control",
        body: "You may update your health profile, cancel upcoming appointments, or request deletion of your data at any time via privacy@doctorcareplus.app.",
      },
    ],
  },
  terms: {
    title: "Terms of Service",
    updated: "Last updated: December 2026",
    sections: [
      {
        heading: "1. Platform Role",
        body: "DoctorCare+ connects patients with independent, verified medical practitioners and clinics for in-person and HD video consultations.",
      },
      {
        heading: "2. Medical Disclaimer",
        body: "The built-in Care Guide provides navigation help, specialty matching, and general wellness education. It is not a substitute for professional medical diagnosis, prescription, or emergency care. For emergencies, call 108 / 112 immediately.",
      },
      {
        heading: "3. Appointments & Rescheduling",
        body: "Patients may reschedule or cancel pending appointments directly from My Appointments prior to consultation completion.",
      },
    ],
  },
  telehealth: {
    title: "Telehealth Informed Consent",
    updated: "Last updated: December 2026",
    sections: [
      {
        heading: "1. Scope of Video Consultations",
        body: "HD video consultations allow licensed physicians to review symptoms, discuss lab reports, and issue follow-up digital prescriptions when clinically appropriate.",
      },
      {
        heading: "2. Limitations",
        body: "Some physical examinations, diagnostic scans, and urgent procedures require an in-person clinic visit. Your physician will advise whenever an in-clinic evaluation is required.",
      },
    ],
  },
};

const SOCIAL_LINKS = [
  {
    name: "Facebook",
    href: "https://facebook.com",
    path: "M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z",
  },
  {
    name: "Instagram",
    href: "https://instagram.com",
    path: "M16 3H8a5 5 0 0 0-5 5v8a5 5 0 0 0 5 5h8a5 5 0 0 0 5-5V8a5 5 0 0 0-5-5zm-4 13a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm4.5-8.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2z",
  },
  {
    name: "X (Twitter)",
    href: "https://x.com",
    path: "M4 4l11.733 16h4.267l-11.733-16zM4 20l6.768-6.768M13.232 10.768L20 4",
  },
  {
    name: "LinkedIn",
    href: "https://linkedin.com",
    path: "M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4z",
  },
  {
    name: "YouTube",
    href: "https://youtube.com",
    path: "M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33zM9.75 15.02V8.48l5.75 3.27-5.75 3.27z",
  },
];

export default function Footer() {
  const { openFridayWithPrompt } = useUser();
  const [activePolicy, setActivePolicy] = useState(null);

  return (
    <>
      <footer className="bg-slate-950 text-slate-300 mt-20 pb-24 md:pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-slate-800">
            {/* Brand + Contact + Social Icons */}
            <div className="lg:col-span-4 space-y-4">
              <Link to="/" className="font-display text-xl font-bold text-white inline-block">
                DoctorCare<span className="text-[#10b981]">+</span>
              </Link>
              <p className="text-xs font-semibold text-blue-300">
                DoctorCare+ · Kalmeshwar, Nagpur HQ · Instant Video Consults · Live Daily Slots
              </p>
              <p className="text-sm text-slate-400 leading-relaxed">
                Verified physicians, live daily slot availability, instant video consultations,
                and preventive checkups built for patients and clinics across India.
              </p>

              <div className="space-y-2 text-xs text-slate-400 pt-1">
                <a
                  href="tel:+917118271400"
                  className="flex items-center gap-2 hover:text-white transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#10b981]" />
                  <span>24/7 Care Helpline: +91 7118 271 400</span>
                </a>
                <a
                  href="mailto:care@doctorcareplus.app"
                  className="flex items-center gap-2 hover:text-white transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-[#10b981]" />
                  <span>care@doctorcareplus.app</span>
                </a>
                <p className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#10b981] shrink-0 mt-0.5" />
                  <span>
                    Official HQ: DoctorCare+ Main Pavilion, Main Road, Kalmeshwar, Dist. Nagpur,
                    Maharashtra 441501
                  </span>
                </p>
              </div>

              {/* Social Media Icons */}
              <div className="pt-2 flex items-center gap-2.5">
                {SOCIAL_LINKS.map((soc) => (
                  <a
                    key={soc.name}
                    href={soc.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={soc.name}
                    className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 hover:border-[#2563eb] hover:bg-[#2563eb]/20 hover:text-white text-slate-400 flex items-center justify-center transition-colors"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-4 h-4"
                      aria-hidden="true"
                    >
                      <path d={soc.path} />
                    </svg>
                  </a>
                ))}
              </div>
            </div>

            {/* For Patients */}
            <div className="lg:col-span-2">
              <h3 className="text-sm font-semibold text-white mb-4">For Patients</h3>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li>
                  <Link to="/" className="hover:text-white transition-colors">
                    Find Doctors
                  </Link>
                </li>
                <li>
                  <Link to="/book" className="hover:text-white transition-colors">
                    Book Video Consult
                  </Link>
                </li>
                <li>
                  <Link to="/patient/dashboard" className="hover:text-white transition-colors">
                    My Appointments
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      openFridayWithPrompt(
                        "I have a mild everyday health issue. Can you suggest safe home therapy or OTC medicine details?"
                      )
                    }
                    className="hover:text-white transition-colors text-left"
                  >
                    Symptom Care Guide
                  </button>
                </li>
              </ul>
            </div>

            {/* For Doctors */}
            <div className="lg:col-span-3">
              <h3 className="text-sm font-semibold text-white mb-4">For Doctors & Clinics</h3>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li>
                  <Link to="/register-doctor" className="hover:text-white transition-colors">
                    Add Yourself as Doctor
                  </Link>
                </li>
                <li>
                  <Link to="/doctor-dashboard" className="hover:text-white transition-colors">
                    Doctor Login & Daily Slots
                  </Link>
                </li>
                <li>
                  <Link to="/add-clinic" className="hover:text-white transition-colors">
                    Register Your Clinic
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-white transition-colors">
                    OTP & Account Login
                  </Link>
                </li>
              </ul>
            </div>

            {/* Legal & Trust */}
            <div className="lg:col-span-3">
              <h3 className="text-sm font-semibold text-white mb-4">Privacy & Legal</h3>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li>
                  <button
                    type="button"
                    onClick={() => setActivePolicy(POLICIES.privacy)}
                    className="hover:text-white transition-colors text-left"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActivePolicy(POLICIES.terms)}
                    className="hover:text-white transition-colors text-left"
                  >
                    Terms of Service
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActivePolicy(POLICIES.telehealth)}
                    className="hover:text-white transition-colors text-left"
                  >
                    Telehealth Informed Consent
                  </button>
                </li>
              </ul>

              <div className="mt-5 pt-4 border-t border-slate-800 flex items-start gap-2 text-xs text-slate-400">
                <ShieldCheck className="w-4 h-4 text-[#10b981] shrink-0 mt-0.5" />
                <span>
                  Verified license directory · Encrypted Firebase Auth & owner-scoped health records.
                </span>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} DoctorCare+ Clinical Network. All rights reserved.</p>
            <p>For medical emergencies, call emergency services immediately.</p>
          </div>
        </div>
      </footer>

      {/* Interactive Privacy / Terms / Telehealth Modal */}
      {activePolicy && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setActivePolicy(null)}
          />
          <div className="relative z-10 w-full sm:max-w-xl max-h-[85vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl p-6 sm:p-8 text-slate-900">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  {activePolicy.title}
                </h2>
                <p className="text-xs text-slate-500 mt-1">{activePolicy.updated}</p>
              </div>
              <button
                type="button"
                onClick={() => setActivePolicy(null)}
                aria-label="Close policy dialog"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-5 space-y-5">
              {activePolicy.sections.map((sec) => (
                <div key={sec.heading}>
                  <h3 className="font-display text-sm font-bold text-slate-900">{sec.heading}</h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{sec.body}</p>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setActivePolicy(null)}
              className="mt-7 w-full min-h-[44px] rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold transition-colors"
            >
              Understood
            </button>
          </div>
        </div>
      )}
    </>
  );
}
