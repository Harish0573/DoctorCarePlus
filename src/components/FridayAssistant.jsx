import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  X,
  Send,
  ArrowRight,
  Mic,
  MicOff,
  RotateCcw,
  AlertCircle,
  HeartHandshake,
  Pill,
  GripHorizontal,
} from "lucide-react";
import { useUser } from "../context/UserContext";
import { FridayRealIcon } from "./MedicalIcons";
import { generateFridayChatResponse } from "../utils/fridayEngine";

function formatChatTime(date = new Date()) {
  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
}

const INITIAL_MESSAGE = {
  id: "friday-welcome",
  role: "assistant",
  text: "Hi! I'm Friday, your care guide. Tell me what you're feeling or ask anything — I'll help step by step.",
  time: formatChatTime(),
  quickReplies: [
    "I have a mild headache",
    "Cold & fever care",
    "Find a doctor in Nagpur",
  ],
};

const ROUTE_POPUPS = {
  home: [
    {
      tag: "Quick Care",
      title: "Headache, fever or cold?",
      body: "Tap for quick home relief & safe OTC guidance.",
      prompt: "I have mild fever and headache, what should I do?",
    },
    {
      tag: "Doctor Match",
      title: "Not sure which specialist?",
      body: "Share your symptoms — I'll suggest the right doctor.",
      prompt: "Help me pick the right specialist for my symptoms",
    },
    {
      tag: "Same-Day Slots",
      title: "Need a doctor today?",
      body: "Find open clinic or HD video slots in seconds.",
      prompt: "Which doctors are available today for a video consult?",
    },
    {
      tag: "Medicine Info",
      title: "Question about a medicine?",
      body: "Get clear, step-by-step guidance anytime.",
      prompt: "Can you guide me on safe everyday OTC relief?",
    },
    {
      tag: "Checkups",
      title: "Planning a health checkup?",
      body: "I can help choose the right preventive panel.",
      prompt: "Which preventive health checkup package should I book?",
    },
  ],
  book: [
    {
      tag: "Booking Help",
      title: "Clinic or HD video visit?",
      body: "Tell me your concern and I'll suggest the best option.",
      prompt: "Should I book an in-clinic visit or a video consult?",
    },
    {
      tag: "Visit Prep",
      title: "Ready for your consult?",
      body: "Tap for a quick 3-point checklist before your visit.",
      prompt: "What should I prepare before my doctor appointment?",
    },
  ],
  doctor: [
    {
      tag: "Consult Tip",
      title: "Checking this doctor?",
      body: "Ask what symptoms or reports to keep ready.",
      prompt: "What details should I share with this specialist?",
    },
    {
      tag: "Quick Guide",
      title: "Need home relief first?",
      body: "Share how you feel while you pick a time slot.",
      prompt: "Can you suggest gentle home care before my appointment?",
    },
  ],
  patient: [
    {
      tag: "My Care",
      title: "Questions after a visit?",
      body: "Ask Friday about recovery tips or follow-up care.",
      prompt: "Can you share simple everyday recovery tips?",
    },
    {
      tag: "Symptom Check",
      title: "Feeling mild symptoms?",
      body: "Tell me what you feel — I help step by step.",
      prompt: "I'm feeling a bit unwell today, can you help?",
    },
  ],
  portal: [
    {
      tag: "Quick Guide",
      title: "Setting up your clinic?",
      body: "Ask me anything about listings, slots, or profiles.",
      prompt: "How do I manage daily slots and clinic listings?",
    },
  ],
};

function getPopupsForRoute(pathname) {
  if (pathname.startsWith("/book")) return ROUTE_POPUPS.book;
  if (pathname.startsWith("/doctor/")) return ROUTE_POPUPS.doctor;
  if (pathname.startsWith("/patient") || pathname.startsWith("/appointments")) {
    return ROUTE_POPUPS.patient;
  }
  if (
    pathname.startsWith("/doctor-dashboard") ||
    pathname.startsWith("/register-doctor") ||
    pathname.startsWith("/add-clinic")
  ) {
    return ROUTE_POPUPS.portal;
  }
  return ROUTE_POPUPS.home;
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export default function FridayAssistant() {
  const {
    fridayOpen,
    setFridayOpen,
    fridayPrompt,
    setFridayPrompt,
    doctors,
    clinics,
    user,
    profile,
  } = useUser();
  const location = useLocation();
  const navigate = useNavigate();

  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [listening, setListening] = useState(false);
  const [showTeaser, setShowTeaser] = useState(true);
  const [teaserIndex, setTeaserIndex] = useState(0);
  const [iconHop, setIconHop] = useState(false);
  const [serverChatReady, setServerChatReady] = useState(false);

  const routePopups = getPopupsForRoute(location.pathname);
  const activePopup = routePopups[teaserIndex % routePopups.length] || routePopups[0];

  // Show a fresh contextual popup when switching pages (hidden on /admin)
  useEffect(() => {
    if (location.pathname.startsWith("/admin")) {
      setShowTeaser(false);
      return;
    }
    setTeaserIndex(0);
    setShowTeaser(false);
    const showTimer = setTimeout(() => {
      if (!fridayOpen) {
        setShowTeaser(true);
        setIconHop(true);
      }
    }, 1100);
    return () => clearTimeout(showTimer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  // Rotate through multiple different helpful popups as the user browses the site
  useEffect(() => {
    if (fridayOpen || !showTeaser || routePopups.length <= 1) return;
    const interval = setInterval(() => {
      setTeaserIndex((prev) => (prev + 1) % routePopups.length);
      setIconHop(true);
    }, 8500);
    return () => clearInterval(interval);
  }, [fridayOpen, showTeaser, routePopups.length]);

  useEffect(() => {
    if (!iconHop) return;
    const t = setTimeout(() => setIconHop(false), 560);
    return () => clearTimeout(t);
  }, [iconHop]);

  useEffect(() => {
    let mounted = true;
    fetch("/api/health")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (mounted && data?.geminiConfigured) {
          setServerChatReady(true);
        }
      })
      .catch(() => {
        // Stay on local multi-turn conversational engine seamlessly
      });
    return () => {
      mounted = false;
    };
  }, []);

  const scrollRef = useRef(null);
  const recognitionRef = useRef(null);
  const btnWrapRef = useRef(null);
  const popupRef = useRef(null);

  // Separate states: btnPos ONLY moves when user explicitly drags the floating icon!
  // Opening or closing Friday NEVER overwrites btnPos.
  const [btnPos, setBtnPos] = useState(null);
  const [popupPos, setPopupPos] = useState(null);

  const dragRef = useRef({
    active: false,
    moved: false,
    target: "button",
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    width: 56,
    height: 56,
  });

  const supportsSpeech =
    typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  // Compute where the compact popup should appear beside/above the floating icon without moving btnPos
  const computePopupAnchorNearButton = useCallback(() => {
    const vw = typeof window !== "undefined" ? window.innerWidth : 390;
    const vh = typeof window !== "undefined" ? window.innerHeight : 844;
    const isMobile = vw < 768;
    const popupW = Math.min(isMobile ? 332 : 368, vw - 24);
    const popupH = Math.min(isMobile ? 390 : 440, Math.round(vh * 0.56));
    const bottomSafe = isMobile ? 86 : 24;
    const rightSafe = isMobile ? 16 : 24;
    const btnSize = 56;
    const gap = 12;

    const btnLeft = btnPos ? btnPos.x : vw - rightSafe - btnSize;
    const btnTop = btnPos ? btnPos.y : vh - bottomSafe - btnSize;

    // Prefer placing the popup cleanly above the floating icon; if near top edge, place below it
    const spaceAbove = btnTop - 12;
    const idealY =
      spaceAbove >= popupH + gap
        ? btnTop - popupH - gap
        : btnTop + btnSize + gap;

    return {
      x: clamp(btnLeft + btnSize - popupW, 12, Math.max(12, vw - popupW - 12)),
      y: clamp(idealY, 12, Math.max(12, vh - popupH - 12)),
    };
  }, [btnPos]);

  // Keep button & popup inside viewport on window resize
  useEffect(() => {
    const handleResize = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setBtnPos((prev) =>
        prev
          ? {
              x: clamp(prev.x, 10, Math.max(10, vw - 66)),
              y: clamp(prev.y, 10, Math.max(10, vh - 140)),
            }
          : null
      );
      setPopupPos((prev) => {
        if (!prev || !popupRef.current) return prev;
        const r = popupRef.current.getBoundingClientRect();
        return {
          x: clamp(prev.x, 10, Math.max(10, vw - r.width - 10)),
          y: clamp(prev.y, 10, Math.max(10, vh - r.height - 10)),
        };
      });
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Whenever fridayOpen flips to true externally (e.g. from "Ask Friday" button on page),
  // compute a neat popup position near the button without touching btnPos.
  useEffect(() => {
    if (fridayOpen) {
      setPopupPos(computePopupAnchorNearButton());
    }
  }, [fridayOpen, computePopupAnchorNearButton]);

  const startDrag = (e, targetType) => {
    if (e.button !== undefined && e.button !== 0) return;
    if (e.target.closest("button[data-no-drag='true']")) return;

    const el = targetType === "button" ? btnWrapRef.current : popupRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();

    dragRef.current = {
      active: true,
      moved: false,
      target: targetType,
      startX: e.clientX,
      startY: e.clientY,
      originX: rect.left,
      originY: rect.top,
      width: rect.width,
      height: rect.height,
    };

    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const moveDrag = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (!dragRef.current.moved && Math.hypot(dx, dy) < 6) return;

    dragRef.current.moved = true;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const nextX = clamp(
      dragRef.current.originX + dx,
      10,
      Math.max(10, vw - dragRef.current.width - 10)
    );
    const nextY = clamp(
      dragRef.current.originY + dy,
      10,
      Math.max(10, vh - dragRef.current.height - 10)
    );

    if (dragRef.current.target === "button") {
      setBtnPos({ x: nextX, y: nextY });
    } else {
      setPopupPos({ x: nextX, y: nextY });
    }
  };

  const endDrag = (e, onTap) => {
    if (!dragRef.current.active) return;
    const wasDrag = dragRef.current.moved;
    dragRef.current.active = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    if (!wasDrag && typeof onTap === "function") {
      onTap();
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending, fridayOpen]);

  const sendMessage = async (textToSend) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || sending) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmed,
      time: formatChatTime(),
    };

    const recentHistory = [...messages, userMsg].slice(-12);
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setError("");
    setSending(true);

    let data = null;

    if (serverChatReady) {
      try {
        const res = await fetch("/api/friday/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: trimmed,
            history: recentHistory.slice(0, -1).map((m) => ({
              role: m.role,
              text: m.text,
            })),
            currentRoute: location.pathname,
            userRole: user ? profile?.profileType || "patient" : "guest",
            userName: profile?.displayName || user?.displayName || "",
            doctors: doctors.slice(0, 18).map((d) => ({
              id: d.id,
              name: d.name,
              specialization: d.specialization,
              clinicName: d.clinicName,
              city: d.city,
              consultationFee: d.consultationFee,
              videoAvailable: d.videoAvailable,
              isAvailableToday: d.isAvailableToday,
              rating: d.rating,
            })),
          }),
        });
        if (res.ok) {
          const parsed = await res.json();
          if (parsed && typeof parsed.reply === "string" && parsed.reply.trim()) {
            data = parsed;
          }
        }
      } catch {
        // Fall through cleanly to local multi-turn conversational engine
      }
    }

    if (!data) {
      await new Promise((resolve) => window.setTimeout(resolve, 180));
      data = generateFridayChatResponse({
        message: trimmed,
        history: recentHistory.slice(0, -1),
        currentRoute: location.pathname,
        userRole: user ? profile?.profileType || "patient" : "guest",
        userName: profile?.displayName || user?.displayName || "",
        doctors,
        clinics,
      });
    }

    setMessages((prev) => [
      ...prev,
      {
        id: `friday-${Date.now()}`,
        role: "assistant",
        text: data.reply,
        time: formatChatTime(),
        homeTherapy: Array.isArray(data.homeTherapy) ? data.homeTherapy : [],
        otcMedicineInfo: Array.isArray(data.otcMedicineInfo) ? data.otcMedicineInfo : [],
        suggestedAction: data.suggestedAction?.route ? data.suggestedAction : null,
        quickReplies: Array.isArray(data.quickReplies) ? data.quickReplies.slice(0, 3) : [],
      },
    ]);
    setSending(false);
  };

  useEffect(() => {
    if (fridayOpen && fridayPrompt) {
      const prompt = fridayPrompt;
      setFridayPrompt("");
      sendMessage(prompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fridayOpen, fridayPrompt]);

  const toggleVoice = () => {
    if (!supportsSpeech) return;
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRec();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  const handleActionClick = (action) => {
    if (!action?.route) return;
    const state = {};
    if (action.doctorId) state.doctorId = action.doctorId;
    if (action.specialty) state.specialty = action.specialty;
    navigate(action.route, Object.keys(state).length ? { state } : undefined);
    setFridayOpen(false);
  };

  const resetChat = () => {
    setMessages([INITIAL_MESSAGE]);
    setError("");
  };

  const handleToggleChat = () => {
    setShowTeaser(false);
    setFridayOpen((prev) => !prev);
  };

  const popupStyle = popupPos
    ? { left: `${popupPos.x}px`, top: `${popupPos.y}px` }
    : undefined;

  const btnStyle = btnPos
    ? { left: `${btnPos.x}px`, top: `${btnPos.y}px` }
    : undefined;

  return (
    <>
      {/* Compact Draggable Floating Popup (anchored cleanly near the floating icon, NOT fullscreen) */}
      {fridayOpen && (
        <aside
          ref={popupRef}
          role="dialog"
          aria-label="DoctorCare+ Care Guide"
          style={popupStyle}
          className={`fixed z-50 ${
            popupPos ? "" : "right-3.5 bottom-[154px] md:right-6 md:bottom-[92px]"
          } w-[332px] sm:w-[368px] max-w-[calc(100vw-24px)] h-[390px] sm:h-[440px] max-h-[56vh] bg-white rounded-xl border border-slate-200 shadow-[0_18px_42px_rgba(15,23,42,0.18)] flex flex-col overflow-hidden`}
        >
          {/* Draggable Header Bar */}
          <div
            onPointerDown={(e) => startDrag(e, "popup")}
            onPointerMove={moveDrag}
            onPointerUp={(e) => endDrag(e)}
            title="Drag to move popup"
            className="px-3.5 py-2.5 bg-[#1d4ed8] text-white flex items-center justify-between gap-2 cursor-grab active:cursor-grabbing touch-none select-none shrink-0"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                data-no-drag="true"
                onClick={() => setFridayOpen(false)}
                title="Close Care Guide"
                aria-label="Close Care Guide"
                className="rounded-full shrink-0 hover:scale-95 active:scale-90 transition-transform focus:outline-none"
              >
                <FridayRealIcon className="w-8 h-8" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="font-display text-sm font-bold text-white truncate">Care Guide</h2>
                  <GripHorizontal className="w-3.5 h-3.5 text-blue-200 shrink-0" />
                </div>
                <p className="text-[11px] text-blue-100 truncate">
                  Home care, OTC notes & doctors
                </p>
              </div>
            </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              data-no-drag="true"
              onClick={resetChat}
              title="Reset chat"
              aria-label="Reset chat"
              className="w-8 h-8 flex items-center justify-center rounded-lg text-blue-100 hover:bg-white/15 hover:text-white transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              data-no-drag="true"
              onClick={() => setFridayOpen(false)}
              aria-label="Close Friday popup"
              className="w-8 h-8 flex items-center justify-center rounded-lg text-blue-100 hover:bg-white/15 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Message Feed */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-3 bg-[#f9fafb]"
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-line ${
                  msg.role === "user"
                    ? "bg-[#2563eb] text-white rounded-br-sm shadow-xs"
                    : "bg-white border border-slate-200/90 text-slate-800 rounded-bl-sm shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
                }`}
              >
                {msg.text}
              </div>
              {msg.time && (
                <span className="mt-1 px-1 text-[10px] text-slate-400 tabular-nums">
                  {msg.role === "assistant" ? `Friday · ${msg.time}` : msg.time}
                </span>
              )}

              {msg.role === "assistant" && msg.homeTherapy?.length > 0 && (
                <div className="mt-1.5 max-w-[92%] w-full rounded-xl bg-white border border-blue-200/90 p-3 space-y-1">
                  <p className="text-[11px] font-semibold text-[#1d4ed8] flex items-center gap-1.5">
                    <HeartHandshake className="w-3.5 h-3.5" />
                    Quick Home Relief
                  </p>
                  <ul className="space-y-1 text-xs text-slate-700 leading-relaxed">
                    {msg.homeTherapy.map((tip, idx) => (
                      <li key={idx}>• {tip}</li>
                    ))}
                  </ul>
                </div>
              )}

              {msg.role === "assistant" && msg.otcMedicineInfo?.length > 0 && (
                <div className="mt-1.5 max-w-[92%] w-full rounded-xl bg-emerald-50/80 border border-emerald-200/90 p-3 space-y-1.5">
                  <p className="text-[11px] font-semibold text-emerald-800 flex items-center gap-1.5">
                    <Pill className="w-3.5 h-3.5" />
                    Common OTC Options · Confirm with pharmacist
                  </p>
                  <div className="space-y-1.5">
                    {msg.otcMedicineInfo.map((med, idx) =>
                      typeof med === "string" ? (
                        <p key={idx} className="text-xs text-slate-700 leading-relaxed">
                          • {med}
                        </p>
                      ) : (
                        <div
                          key={idx}
                          className="text-xs text-slate-700 leading-relaxed border-t first:border-t-0 border-emerald-200/70 pt-1.5 first:pt-0"
                        >
                          <p className="font-semibold text-slate-900">{med.name}</p>
                          {med.typicalUse && <p>{med.typicalUse}</p>}
                          {med.precaution && (
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              Precaution: {med.precaution}
                            </p>
                          )}
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

              {msg.suggestedAction && (
                <button
                  type="button"
                  onClick={() => handleActionClick(msg.suggestedAction)}
                  className="mt-1.5 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#10b981] hover:bg-[#0da271] text-white text-xs font-semibold transition-colors"
                >
                  <span>{msg.suggestedAction.label}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}

              {msg.role === "assistant" &&
                Array.isArray(msg.quickReplies) &&
                msg.quickReplies.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5 max-w-[94%]">
                    {msg.quickReplies.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => sendMessage(q)}
                        disabled={sending}
                        className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#2563eb] hover:text-[#2563eb] text-[11px] font-medium text-slate-700 transition-colors text-left"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}
            </div>
          ))}

          {sending && (
            <div className="flex items-start">
              <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-md px-3.5 py-2.5 text-xs text-slate-500">
                Typing...
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 leading-relaxed">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Compact Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="p-3 border-t border-slate-200 bg-white shrink-0"
        >
          <div className="flex items-center gap-1.5">
            {supportsSpeech && (
              <button
                type="button"
                onClick={toggleVoice}
                aria-label={listening ? "Stop voice input" : "Speak to Friday"}
                className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border transition-colors shrink-0 ${
                  listening
                    ? "bg-rose-600 border-rose-600 text-white"
                    : "bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900"
                }`}
              >
                {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            )}
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about symptoms or doctors..."
              className="flex-1 min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/15"
            />
            <button
              type="submit"
              disabled={!input.trim() || sending}
              aria-label="Send message to Friday"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-45 text-white transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </aside>
      )}

      {/* Sticky Icon-Only Draggable Toggle Button (stays at exact btnPos — tap to open or close!) */}
      <div
        ref={btnWrapRef}
        style={btnStyle}
        className={`fixed z-[51] ${
          btnPos ? "" : "right-4 bottom-[86px] md:right-6 md:bottom-6"
        } touch-none select-none`}
      >
        {/* Rotating Context-Aware Pop-up Bubble positioned cleanly above the icon when closed */}
        {showTeaser && !fridayOpen && activePopup && (
          <div
            key={`${location.pathname}-${teaserIndex}`}
            className={`dc-popup-in absolute bottom-[66px] ${
              btnPos && typeof window !== "undefined" && btnPos.x < window.innerWidth / 2
                ? "left-0 rounded-bl-sm"
                : "right-0 rounded-br-sm"
            } w-[230px] bg-white border border-slate-200/90 rounded-2xl px-3.5 py-2.5 shadow-[0_12px_30px_rgba(15,23,42,0.14)] text-xs text-slate-800`}
          >
            <button
              type="button"
              data-no-drag="true"
              onClick={() => setShowTeaser(false)}
              aria-label="Dismiss tip"
              className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-slate-800 text-white flex items-center justify-center hover:bg-slate-950"
            >
              <X className="w-3 h-3" />
            </button>
            <button
              type="button"
              data-no-drag="true"
              onClick={() => {
                setShowTeaser(false);
                setPopupPos(computePopupAnchorNearButton());
                setFridayOpen(true);
                if (activePopup.prompt) {
                  sendMessage(activePopup.prompt);
                }
              }}
              className="text-left block w-full group"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wide text-[#0da271]">
                  {activePopup.tag}
                </span>
                {routePopups.length > 1 && (
                  <span className="flex items-center gap-1" aria-hidden="true">
                    {routePopups.map((_, i) => (
                      <span
                        key={i}
                        className={`w-1.5 h-1.5 rounded-full transition-colors ${
                          i === teaserIndex % routePopups.length
                            ? "bg-[#1d4ed8]"
                            : "bg-slate-200"
                        }`}
                      />
                    ))}
                  </span>
                )}
              </div>
              <p className="mt-1 font-display font-bold text-[#1d4ed8] group-hover:text-[#1e40af] text-xs leading-snug">
                {activePopup.title}
              </p>
              <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                {activePopup.body}
              </p>
            </button>
          </div>
        )}

        {/* Icon-Only Circular Toggle Button (Open when closed, Close when open) */}
        <button
          type="button"
          onPointerDown={(e) => startDrag(e, "button")}
          onPointerMove={moveDrag}
          onPointerUp={(e) => endDrag(e, handleToggleChat)}
          aria-label={fridayOpen ? "Close Care Guide" : "Open Care Guide (drag to move)"}
          aria-expanded={fridayOpen}
          className={`w-14 h-14 rounded-full bg-white border shadow-[0_8px_24px_rgba(15,23,42,0.18)] flex items-center justify-center cursor-grab active:cursor-grabbing active:scale-95 transition-all ${
            fridayOpen ? "border-[#2563eb] ring-2 ring-[#2563eb]/35" : "border-slate-200"
          } ${iconHop && !fridayOpen ? "dc-friday-hop" : ""}`}
        >
          <FridayRealIcon className="w-11 h-11" animated={!fridayOpen} />
        </button>
      </div>
    </>
  );
}
