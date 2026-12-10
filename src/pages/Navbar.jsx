import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LogOut,
  LayoutDashboard,
  Calendar,
  Stethoscope,
  Building2,
  Bell,
  MapPin,
} from "lucide-react";
import { useUser } from "../context/UserContext";
import {
  BrandMedicalCrossIcon,
  NavHomeIcon,
  NavVideoBookIcon,
  NavDoctorsIcon,
  NavCareHeartIcon,
} from "../components/MedicalIcons";

const NAV_LINKS = [
  { label: "Find Doctors", to: "/", icon: NavHomeIcon },
  { label: "Video Consult", to: "/book", icon: NavVideoBookIcon },
  { label: "For Doctors", to: "/register-doctor", icon: NavDoctorsIcon },
  { label: "Doctor Portal", to: "/doctor-dashboard", icon: NavDoctorsIcon },
  { label: "My Care", to: "/patient/dashboard", icon: NavCareHeartIcon },
];

export default function Navbar() {
  const {
    user,
    profile,
    logout,
    unreadCount,
    setNotifOpen,
    userLocation,
    locatingUser,
    detectUserLocation,
  } = useUser();
  const location = useLocation();
  const navigate = useNavigate();
  const [accountOpen, setAccountOpen] = useState(false);

  const navContainerRef = useRef(null);
  const linkRefs = useRef([]);
  const [bubbleStyle, setBubbleStyle] = useState({ left: 0, width: 0, opacity: 0 });

  const activeIndex = NAV_LINKS.findIndex((item) =>
    item.to === "/" ? location.pathname === "/" : location.pathname.startsWith(item.to)
  );

  // Measure active desktop link so the soft pill bubble glides smoothly on route changes
  const updateBubble = () => {
    const container = navContainerRef.current;
    const activeEl = activeIndex >= 0 ? linkRefs.current[activeIndex] : null;
    if (!container || !activeEl) {
      setBubbleStyle((prev) => ({ ...prev, opacity: 0 }));
      return;
    }
    const cRect = container.getBoundingClientRect();
    const aRect = activeEl.getBoundingClientRect();
    setBubbleStyle({
      left: aRect.left - cRect.left,
      width: aRect.width,
      opacity: 1,
    });
  };

  useLayoutEffect(() => {
    updateBubble();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, location.pathname]);

  useEffect(() => {
    window.addEventListener("resize", updateBubble);
    return () => window.removeEventListener("resize", updateBubble);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex]);

  const handleSignOut = async () => {
    setAccountOpen(false);
    await logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-[0_1px_3px_rgba(15,23,42,0.05)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Logo Emblem + Wordmark (shows patient location only after login) */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/"
            aria-label="DoctorCare+ Home"
            className="flex items-center gap-3 shrink-0 group"
          >
            <BrandMedicalCrossIcon className="w-10 h-10 shrink-0 drop-shadow-[0_2px_6px_rgba(29,78,216,0.22)] transition-transform duration-200 group-hover:scale-[1.04]" />
            <div className="leading-tight">
              <span className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 group-hover:text-[#1d4ed8] transition-colors block">
                DoctorCare<span className="text-[#1d4ed8]">+</span>
              </span>
              {user && userLocation && (
                <span className="flex items-center gap-1 text-[10.5px] font-medium text-slate-500">
                  <MapPin className="w-2.5 h-2.5 text-[#10b981] shrink-0" />
                  <span className="truncate max-w-[155px] sm:max-w-none">{userLocation}</span>
                </span>
              )}
            </div>
          </Link>
          {user && !userLocation && (
            <button
              type="button"
              onClick={() => detectUserLocation()}
              disabled={locatingUser}
              className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-[#1d4ed8] px-2 py-1 rounded-lg hover:bg-blue-50 transition-colors"
            >
              <MapPin className="w-3 h-3 text-[#10b981] shrink-0" />
              <span>{locatingUser ? "Locating..." : "Set location"}</span>
            </button>
          )}
        </div>

        {/* Zone 2: Desktop Primary Navigation with Smooth Gliding Soft Bubble */}
        <nav
          ref={navContainerRef}
          className="hidden md:flex relative items-center gap-1 p-1 rounded-2xl bg-slate-100/80 border border-slate-200/70"
          aria-label="Primary"
        >
          <div
            aria-hidden="true"
            style={{
              transform: `translateX(${bubbleStyle.left}px)`,
              width: `${bubbleStyle.width}px`,
              opacity: bubbleStyle.opacity,
              transition:
                "transform 360ms cubic-bezier(0.34, 1.35, 0.64, 1), width 320ms cubic-bezier(0.34, 1.35, 0.64, 1), opacity 200ms ease",
            }}
            className="absolute top-1 bottom-1 left-0 rounded-xl bg-white border border-blue-200/90 shadow-xs pointer-events-none"
          />

          {NAV_LINKS.map((item, idx) => {
            const Icon = item.icon;
            const active = idx === activeIndex;
            return (
              <Link
                key={item.to}
                ref={(el) => {
                  linkRefs.current[idx] = el;
                }}
                to={item.to}
                className={`relative z-10 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm whitespace-nowrap shrink-0 transition-colors duration-200 ${
                  active
                    ? "text-[#2563eb] font-semibold"
                    : "text-slate-600 hover:text-slate-900 font-medium"
                }`}
              >
                <Icon active={active} className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Real-time Alerts & Account (No top 3-line menu on mobile — shifted to bottom bar!) */}
        <div className="flex items-center gap-2 shrink-0">
          {user && (
            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
              className="relative min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-blue-50 hover:border-blue-200 text-slate-700 hover:text-[#2563eb] transition-colors shrink-0"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#10b981] text-white text-[10px] font-bold flex items-center justify-center leading-none">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>
          )}

          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setAccountOpen((o) => !o)}
                className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-800 flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <span className="w-6 h-6 rounded-full bg-[#2563eb] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {(profile?.displayName || user.displayName || user.phoneNumber || "M")[0]?.toUpperCase()}
                </span>
                <span className="max-w-[96px] truncate hidden sm:inline">
                  {(profile?.displayName || user.displayName || user.phoneNumber || "Account").split(" ")[0]}
                </span>
              </button>

              {accountOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setAccountOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-2xl shadow-lg py-2 z-50">
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {profile?.displayName || user.displayName || "DoctorCare+ Member"}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {user.email || user.phoneNumber || userLocation || "Signed-in account"}
                      </p>
                    </div>
                    <div className="py-1">
                      <button
                        type="button"
                        onClick={() => {
                          setAccountOpen(false);
                          setNotifOpen(true);
                        }}
                        className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-slate-700 hover:bg-blue-50 hover:text-[#2563eb]"
                      >
                        <span className="flex items-center gap-2.5">
                          <Bell className="w-4 h-4 text-slate-400" />
                          Live Alerts
                        </span>
                        {unreadCount > 0 && (
                          <span className="text-xs font-semibold text-[#10b981]">{unreadCount} new</span>
                        )}
                      </button>
                      <Link
                        to="/patient/dashboard"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                      >
                        <Calendar className="w-4 h-4 text-slate-400" />
                        My Appointments
                      </Link>
                      <Link
                        to="/doctor-dashboard"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                      >
                        <LayoutDashboard className="w-4 h-4 text-slate-400" />
                        Doctor Dashboard & Slots
                      </Link>
                      <Link
                        to="/register-doctor"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                      >
                        <Stethoscope className="w-4 h-4 text-slate-400" />
                        Add Yourself as Doctor
                      </Link>
                      <Link
                        to="/add-clinic"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                      >
                        <Building2 className="w-4 h-4 text-slate-400" />
                        Add Clinic Facility
                      </Link>
                    </div>
                    <div className="border-t border-slate-100 pt-1">
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-rose-700 hover:bg-rose-50 text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-xs sm:text-sm font-semibold transition-colors flex items-center whitespace-nowrap shrink-0"
            >
              Login / Signup
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}