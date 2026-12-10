import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Stethoscope,
  HeartPulse,
  AlertCircle,
  Mail,
  Phone,
  Lock,
  CheckCircle2,
  User,
} from "lucide-react";
import { useUser } from "../context/UserContext";

export default function Login() {
  const {
    user,
    authError,
    setAuthError,
    signInWithGoogle,
    registerWithEmailPass,
    signInWithEmailPass,
    sendEmailOtpLink,
    sendPhoneOtp,
    confirmPhoneOtp,
  } = useUser();

  const navigate = useNavigate();
  const location = useLocation();

  const [roleChoice, setRoleChoice] = useState(
    location.pathname.includes("doctor") ? "doctor" : "patient"
  );
  const [authMethod, setAuthMethod] = useState("email"); // 'email' | 'email-otp' | 'phone-otp'
  const [isSignUp, setIsSignUp] = useState(location.pathname === "/register");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("+91");
  const [otpCode, setOtpCode] = useState("");
  const [phoneConfirmation, setPhoneConfirmation] = useState(null);
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const profileRole = roleChoice === "doctor" ? "doctor" : "patient";

  const redirectAfterAuth = () => {
    if (roleChoice === "doctor") {
      navigate("/doctor-dashboard");
    } else {
      navigate("/patient/dashboard");
    }
  };

  const handleGoogleSignIn = async () => {
    setBusy(true);
    const signedIn = await signInWithGoogle(profileRole);
    setBusy(false);
    if (signedIn) redirectAfterAuth();
  };

  const handleEmailPassSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const signedIn = isSignUp
      ? await registerWithEmailPass(name, email, password, profileRole)
      : await signInWithEmailPass(email, password, profileRole);
    setBusy(false);
    if (signedIn) redirectAfterAuth();
  };

  const handleEmailOtpSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const sent = await sendEmailOtpLink(email, profileRole);
    setBusy(false);
    if (sent) setEmailOtpSent(true);
  };

  const handlePhoneSendOtp = async (e) => {
    e.preventDefault();
    setBusy(true);
    const confirmation = await sendPhoneOtp(phone, "recaptcha-container");
    setBusy(false);
    if (confirmation) setPhoneConfirmation(confirmation);
  };

  const handlePhoneVerifyOtp = async (e) => {
    e.preventDefault();
    if (!phoneConfirmation) return;
    setBusy(true);
    const signedIn = await confirmPhoneOtp(phoneConfirmation, otpCode, name, profileRole);
    setBusy(false);
    if (signedIn) redirectAfterAuth();
  };

  return (
    <main className="max-w-xl mx-auto px-4 sm:px-6 py-10 pb-24">
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-9 shadow-sm">
        <p className="text-xs font-semibold text-[#2563eb] mb-1.5">DoctorCare+ Account Access</p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          {user
            ? "You are signed in"
            : isSignUp && authMethod === "email"
              ? "Create your DoctorCare+ account"
              : "Sign in to DoctorCare+"}
        </h1>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          Choose Patient or Doctor workspace, then sign in with Google, Email &amp; Password, Email
          OTP, or Mobile SMS OTP.
        </p>

        {/* Workspace Role Selector */}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRoleChoice("patient")}
            className={`p-3.5 rounded-2xl border text-left transition-colors ${
              roleChoice === "patient"
                ? "border-[#2563eb] bg-blue-50/80"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <HeartPulse className="w-5 h-5 text-[#2563eb] mb-1.5" />
            <p className="text-sm font-bold text-slate-900">Patient</p>
            <p className="text-[11px] text-slate-500">Book visits &amp; care alerts</p>
          </button>

          <button
            type="button"
            onClick={() => setRoleChoice("doctor")}
            className={`p-3.5 rounded-2xl border text-left transition-colors ${
              roleChoice === "doctor"
                ? "border-[#2563eb] bg-blue-50/80"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <Stethoscope className="w-5 h-5 text-[#2563eb] mb-1.5" />
            <p className="text-sm font-bold text-slate-900">Doctor</p>
            <p className="text-[11px] text-slate-500">Daily slots &amp; patient alerts</p>
          </button>
        </div>

        {user ? (
          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={redirectAfterAuth}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold transition-colors"
            >
              Open {roleChoice === "doctor" ? "Doctor Dashboard" : "My Appointments"}
            </button>
          </div>
        ) : (
          <>
            {/* Quick Google Sign-In */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={busy}
              className="mt-6 w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-50 text-white text-sm font-semibold transition-colors"
            >
              {busy ? "Please wait..." : "Continue with Google (Instant Verified)"}
            </button>

            <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
              <div className="h-px flex-1 bg-slate-200" />
              <span>or use Email / Real OTP Login</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

                {/* Auth Method Tabs */}
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl mb-5">
                  {[
                    { id: "email", label: "Email / Sign Up" },
                    { id: "email-otp", label: "Email OTP" },
                    { id: "phone-otp", label: "Mobile OTP" },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setAuthMethod(t.id);
                        setAuthError("");
                      }}
                      className={`min-h-[38px] px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                        authMethod === t.id
                          ? "bg-white text-slate-900 shadow-sm"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {authError && (
                  <div className="mb-4 flex items-start gap-2 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 leading-relaxed">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{authError}</span>
                  </div>
                )}

                {/* Mode 1: Email & Password Login / Create Account */}
                {authMethod === "email" && (
                  <form onSubmit={handleEmailPassSubmit} className="space-y-4">
                    {isSignUp && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Full Name *
                        </label>
                        <div className="relative">
                          <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder={roleChoice === "doctor" ? "Dr. Rohan Mehta" : "Aarav Sharma"}
                            className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563eb]"
                          />
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Email Address *
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563eb]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Password *
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="At least 6 characters"
                          className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563eb]"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full min-h-[46px] rounded-xl bg-[#10b981] hover:bg-[#0da271] disabled:opacity-50 text-white text-sm font-semibold transition-colors"
                    >
                      {busy
                        ? "Processing..."
                        : isSignUp
                          ? `Create ${roleChoice === "doctor" ? "Doctor" : "Patient"} Account`
                          : "Sign In with Email"}
                    </button>

                    <p className="text-center text-xs text-slate-600 pt-1">
                      {isSignUp ? "Already have an account?" : "New to DoctorCare+?"}{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setIsSignUp((v) => !v);
                          setAuthError("");
                        }}
                        className="font-semibold text-[#2563eb] hover:underline"
                      >
                        {isSignUp ? "Sign In" : "Create New Account"}
                      </button>
                    </p>
                  </form>
                )}

                {/* Mode 2: Real Firebase Email OTP / Passwordless Sign-In Link */}
                {authMethod === "email-otp" && (
                  <form onSubmit={handleEmailOtpSubmit} className="space-y-4">
                    {emailOtpSent ? (
                      <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-slate-800 space-y-2">
                        <p className="font-semibold text-[#2563eb] flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" />
                          Email OTP Link Sent to {email}
                        </p>
                        <p className="leading-relaxed">
                          Open your inbox and tap the one-time Firebase sign-in link to log in
                          instantly without a password.
                        </p>
                        <button
                          type="button"
                          onClick={() => setEmailOtpSent(false)}
                          className="text-[#2563eb] font-semibold hover:underline"
                        >
                          Use a different email
                        </button>
                      </div>
                    ) : (
                      <>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Email Address for One-Time Login *
                          </label>
                          <div className="relative">
                            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="email"
                              required
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="you@example.com"
                              className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563eb]"
                            />
                          </div>
                        </div>
                        <button
                          type="submit"
                          disabled={busy}
                          className="w-full min-h-[46px] rounded-xl bg-[#10b981] hover:bg-[#0da271] disabled:opacity-50 text-white text-sm font-semibold transition-colors"
                        >
                          {busy ? "Sending Email OTP..." : "Send Email OTP Verification Link"}
                        </button>
                      </>
                    )}
                  </form>
                )}

                {/* Mode 3: Real Firebase Phone SMS OTP */}
                {authMethod === "phone-otp" && (
                  <div className="space-y-4">
                    {!phoneConfirmation ? (
                      <form onSubmit={handlePhoneSendOtp} className="space-y-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Your Name (for new accounts)
                          </label>
                          <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder={roleChoice === "doctor" ? "Dr. Priya Patel" : "Rahul Verma"}
                            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563eb]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Mobile Number with Country Code *
                          </label>
                          <div className="relative">
                            <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="tel"
                              required
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              placeholder="+919876543210"
                              className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:border-[#2563eb]"
                            />
                          </div>
                        </div>
                        <button
                          type="submit"
                          disabled={busy}
                          className="w-full min-h-[46px] rounded-xl bg-[#10b981] hover:bg-[#0da271] disabled:opacity-50 text-white text-sm font-semibold transition-colors"
                        >
                          {busy ? "Sending SMS OTP..." : "Send Real SMS OTP"}
                        </button>
                      </form>
                    ) : (
                      <form onSubmit={handlePhoneVerifyOtp} className="space-y-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Enter 6-Digit SMS OTP sent to {phone}
                          </label>
                          <input
                            type="text"
                            required
                            inputMode="numeric"
                            maxLength={6}
                            value={otpCode}
                            onChange={(e) => setOtpCode(e.target.value)}
                            placeholder="123456"
                            className="w-full min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-200 text-center font-mono text-lg tracking-[0.4em] focus:outline-none focus:border-[#2563eb]"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={busy}
                          className="w-full min-h-[46px] rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-50 text-white text-sm font-semibold transition-colors"
                        >
                          {busy ? "Verifying OTP..." : "Verify OTP & Sign In"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPhoneConfirmation(null);
                            setOtpCode("");
                          }}
                          className="w-full text-xs font-semibold text-slate-600 hover:text-slate-900"
                        >
                          Change mobile number
                        </button>
                      </form>
                    )}
                    <div id="recaptcha-container" />
                  </div>
                )}
          </>
        )}

        <div className="mt-6 pt-5 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
          <ShieldCheck className="w-4 h-4 text-[#2563eb] shrink-0" />
          <span>Protected by Firebase Authentication & encrypted Firestore access controls.</span>
        </div>
      </div>
    </main>
  );
}