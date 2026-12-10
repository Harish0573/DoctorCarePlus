import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { X, MapPin, Building2, Stethoscope, LogOut, Calendar } from "lucide-react";
import { useUser } from "../context/UserContext";
import {
  NavHomeIcon,
  NavVideoBookIcon,
  NavDoctorsIcon,
  NavCareHeartIcon,
  NavMenuLinesIcon,
} from "./MedicalIcons";

export default function MobileBottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, userLocation, logout } = useUser();
  const [menuOpen, setMenuOpen] = useState(false);

  const tabs = [
    { id: "home", label: "Home", to: "/", icon: NavHomeIcon },
    { id: "book", label: "Book", to: "/book", icon: NavVideoBookIcon },
    { id: "doctors", label: "Doctors", to: "/doctor-dashboard", icon: NavDoctorsIcon },
    { id: "care", label: "My Care", to: "/patient/dashboard", icon: NavCareHeartIcon },
    { id: "menu", label: "Menu", action: () => setMenuOpen((o) => !o), icon: NavMenuLinesIcon },
  ];

  // Determine which tab index holds the gliding soft bubble
  let activeIndex = 0;
  if (menuOpen) {
    activeIndex = 4;
  } else if (location.pathname.startsWith("/book")) {
    activeIndex = 1;
  } else if (
    location.pathname.startsWith("/doctor-dashboard") ||
    location.pathname.startsWith("/register-doctor")
  ) {
    activeIndex = 2;
  } else if (location.pathname.startsWith("/patient")) {
    activeIndex = 3;
  } else if (location.pathname === "/") {
    activeIndex = 0;
  } else {
    activeIndex = 4;
  }

  const handleSignOut = async () => {
    setMenuOpen(false);
    await logout();
    navigate("/");
  };

  return (
    <>
      {/* Slide-Up Mobile Menu Sheet (shifted from top 3-line menu to bottom bar) */}
      {menuOpen && (
        <div className="md:hidden fixed inset-0 z-40">
          <div
            className="fixed inset-0 bg-slate-950/45"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-label="Mobile menu"
            className="fixed left-3 right-3 bottom-[84px] z-50 bg-white rounded-3xl border border-slate-200 shadow-2xl p-4 space-y-1.5"
          >
            <div className="flex items-center justify-between px-2 pb-2.5 border-b border-slate-100">
              <div>
                <p className="font-display text-sm font-bold text-slate-900">DoctorCare+ Menu</p>
                {user && userLocation && (
                  <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-[#10b981]" />
                    <span>{userLocation}</span>
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-800 hover:bg-blue-50 hover:text-[#2563eb]"
            >
              <NavHomeIcon active={location.pathname === "/"} className="w-5 h-5" />
              <span>Find Doctors & Health Concerns</span>
            </Link>
            <Link
              to="/book"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-800 hover:bg-blue-50 hover:text-[#2563eb]"
            >
              <Calendar className="w-5 h-5 text-[#2563eb]" />
              <span>Book Clinic or Video Visit</span>
            </Link>
            <Link
              to="/register-doctor"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-800 hover:bg-blue-50 hover:text-[#2563eb]"
            >
              <Stethoscope className="w-5 h-5 text-[#10b981]" />
              <span>Add Yourself as a Doctor</span>
            </Link>
            <Link
              to="/add-clinic"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-800 hover:bg-blue-50 hover:text-[#2563eb]"
            >
              <Building2 className="w-5 h-5 text-[#2563eb]" />
              <span>Register Your Clinic</span>
            </Link>

            {user ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-rose-700 hover:bg-rose-50 text-left"
              >
                <LogOut className="w-5 h-5" />
                <span>Sign Out</span>
              </button>
            ) : (
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="block text-center mt-2 py-2.5 rounded-xl bg-[#2563eb] text-white text-sm font-semibold"
              >
                Login / Create Account
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Smooth Gliding-Bubble Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-2.5 left-3 right-3 z-40 bg-white border border-slate-200/90 rounded-2xl shadow-[0_8px_30px_rgba(15,23,42,0.12)] px-1.5 py-1.5 pb-safe"
      >
        <div className="relative grid grid-cols-5 items-center h-14">
          {/* Soft Sliding Bubble Pill */}
          <div
            aria-hidden="true"
            style={{
              transform: `translateX(${activeIndex * 100}%)`,
              transition: "transform 360ms cubic-bezier(0.34, 1.35, 0.64, 1)",
            }}
            className="absolute top-0.5 bottom-0.5 left-0 w-1/5 px-1 pointer-events-none"
          >
            <div className="w-full h-full rounded-xl bg-blue-50 border border-blue-200/80 shadow-xs" />
          </div>

          {tabs.map((tab, idx) => {
            const Icon = tab.icon;
            const active = idx === activeIndex;
            const itemClass = `relative z-10 h-full flex flex-col items-center justify-center gap-1 rounded-xl transition-colors duration-200 select-none ${
              active ? "text-[#2563eb]" : "text-slate-600 hover:text-slate-900"
            }`;

            const inner = (
              <>
                <span
                  className={`transition-transform duration-300 ${
                    active ? "-translate-y-0.5 scale-105" : ""
                  }`}
                >
                  <Icon active={active} className="w-[22px] h-[22px]" />
                </span>
                <span
                  className={`text-[10.5px] leading-none tracking-tight ${
                    active ? "font-bold text-[#2563eb]" : "font-medium text-slate-600"
                  }`}
                >
                  {tab.label}
                </span>
              </>
            );

            if (tab.action) {
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={tab.action}
                  aria-expanded={menuOpen}
                  className={itemClass}
                >
                  {inner}
                </button>
              );
            }

            return (
              <Link
                key={tab.id}
                to={tab.to}
                onClick={() => setMenuOpen(false)}
                className={itemClass}
              >
                {inner}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
