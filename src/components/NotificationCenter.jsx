import { useNavigate } from "react-router-dom";
import { Bell, X, CheckCheck, Calendar, FileText, Stethoscope } from "lucide-react";
import { useUser } from "../context/UserContext";

export default function NotificationCenter() {
  const navigate = useNavigate();
  const {
    user,
    notifications,
    unreadCount,
    notifOpen,
    setNotifOpen,
    markNotificationRead,
    markAllNotificationsRead,
  } = useUser();

  if (!user || !notifOpen) return null;

  const handleNotificationClick = async (notif) => {
    if (!notif.read) {
      await markNotificationRead(notif.id);
    }
    setNotifOpen(false);
    if (notif.type === "new_booking") {
      navigate("/doctor-dashboard");
    } else {
      navigate("/patient/dashboard");
    }
  };

  const getIcon = (type) => {
    if (type === "new_booking") return Stethoscope;
    if (type === "prescription_ready") return FileText;
    return Calendar;
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end items-end md:items-stretch">
      <div
        className="fixed inset-0 bg-slate-900/45"
        onClick={() => setNotifOpen(false)}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-label="Live Alerts & Notifications"
        className="relative z-10 w-full md:max-w-md h-[80vh] md:h-full bg-white rounded-t-3xl md:rounded-none border-t md:border-t-0 md:border-l border-slate-200 flex flex-col shadow-2xl"
      >
        <div className="md:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-slate-300" />
        </div>

        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#2563eb] text-white flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Care Alerts ({unreadCount} unread)
              </h2>
              <p className="text-xs text-slate-500">
                Real-time doctor & patient responses
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="min-h-[38px] px-2.5 rounded-xl text-xs font-semibold text-[#2563eb] hover:bg-blue-50 inline-flex items-center gap-1"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Read All</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setNotifOpen(false)}
              aria-label="Close alerts"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 bg-[#F8FAFF]">
          {notifications.length === 0 ? (
            <div className="p-10 text-center">
              <Bell className="w-8 h-8 text-slate-300 mx-auto mb-3" />
              <p className="font-display text-sm font-bold text-slate-900">
                No alerts yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                When a patient books your slot or a doctor approves/responds to your appointment,
                instant alerts appear here.
              </p>
            </div>
          ) : (
            notifications.map((notif) => {
              const Icon = getIcon(notif.type);
              return (
                <button
                  key={notif.id}
                  type="button"
                  onClick={() => handleNotificationClick(notif)}
                  className={`w-full text-left px-5 py-4 flex items-start gap-3.5 transition-colors hover:bg-blue-50/50 ${
                    notif.read ? "bg-white" : "bg-blue-50/40"
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                      notif.read
                        ? "bg-slate-100 text-slate-500"
                        : "bg-[#2563eb] text-white"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {notif.title}
                      </p>
                      {!notif.read && (
                        <span className="text-[11px] font-semibold text-[#2563eb] shrink-0">
                          New
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                      {notif.message}
                    </p>
                    <p className="mt-1.5 text-[11px] text-slate-400">
                      From {notif.senderName}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
