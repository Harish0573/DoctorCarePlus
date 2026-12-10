import { useEffect, useState } from "react";
import axios from "axios";

/* ─── STYLES ─── */
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=DM+Sans:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --primary:        #1a56db;
    --primary-dark:   #0e3fa5;
    --primary-light:  #dbeafe;
    --primary-glow:   rgba(26, 86, 219, 0.18);
    --accent:         #06b6d4;
    --accent-light:   #cffafe;
    --success:        #059669;
    --success-light:  #d1fae5;
    --danger:         #dc2626;
    --surface:        #ffffff;
    --surface-2:      #f8faff;
    --surface-3:      #f1f5f9;
    --text-1:         #0f172a;
    --text-2:         #334155;
    --text-3:         #64748b;
    --text-inv:       #ffffff;
    --border:         rgba(15, 23, 42, 0.08);
    --border-strong:  rgba(15, 23, 42, 0.16);
    --radius-sm:      8px;
    --radius-md:      14px;
    --radius-lg:      22px;
    --radius-xl:      32px;
    --shadow-sm:      0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04);
    --shadow-md:      0 4px 16px rgba(0,0,0,0.08), 0 2px 6px rgba(0,0,0,0.05);
    --shadow-lg:      0 20px 60px rgba(26,86,219,0.14), 0 8px 24px rgba(0,0,0,0.08);
    --shadow-card:    0 2px 12px rgba(26,86,219,0.08), 0 1px 4px rgba(0,0,0,0.04);
    --transition:     all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    --transition-fast:all 0.18s cubic-bezier(0.4, 0, 0.2, 1);
    --transition-spring: all 0.42s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  /* ── PAGE SHELL ── */
  .book-page {
    font-family: 'DM Sans', sans-serif;
    min-height: 100vh;
    background: var(--surface-2);
    color: var(--text-1);
    position: relative;
    overflow-x: hidden;
  }

  /* ── ANIMATED BG BLOBS ── */
  .book-bg {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 0;
    overflow: hidden;
  }
  .book-blob {
    position: absolute;
    border-radius: 50%;
    filter: blur(100px);
    opacity: 0.22;
    animation: blobDrift 12s ease-in-out infinite;
  }
  .book-blob-1 {
    width: 600px; height: 600px;
    background: radial-gradient(circle, #1a56db, transparent 70%);
    top: -200px; right: -150px;
    animation-delay: 0s;
  }
  .book-blob-2 {
    width: 440px; height: 440px;
    background: radial-gradient(circle, #06b6d4, transparent 70%);
    bottom: -120px; left: -100px;
    animation-delay: -5s;
  }
  .book-blob-3 {
    width: 300px; height: 300px;
    background: radial-gradient(circle, #8b5cf6, transparent 70%);
    top: 50%; left: 50%;
    transform: translate(-50%, -50%);
    animation-delay: -9s;
  }
  @keyframes blobDrift {
    0%, 100% { transform: scale(1) translate(0, 0); }
    33%       { transform: scale(1.08) translate(20px, -20px); }
    66%       { transform: scale(0.95) translate(-15px, 15px); }
  }

  /* ── CONTENT WRAP ── */
  .book-wrap {
    position: relative;
    z-index: 1;
    max-width: 760px;
    margin: 0 auto;
    padding: 56px 24px 80px;
  }

  /* ── HEADER ── */
  .book-header {
    text-align: center;
    margin-bottom: 48px;
    animation: fadeDown 0.65s ease both;
  }
  .book-header-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: var(--primary-light);
    color: var(--primary);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.8px;
    text-transform: uppercase;
    padding: 6px 16px;
    border-radius: 100px;
    margin-bottom: 18px;
  }
  .book-title {
    font-family: 'Playfair Display', serif;
    font-size: clamp(2rem, 4vw, 2.8rem);
    font-weight: 700;
    color: var(--text-1);
    line-height: 1.18;
    letter-spacing: -0.02em;
    margin-bottom: 12px;
  }
  .book-title span {
    color: var(--primary);
    position: relative;
  }
  .book-title span::after {
    content: '';
    position: absolute;
    bottom: -4px; left: 0; right: 0;
    height: 3px;
    background: linear-gradient(90deg, var(--primary), var(--accent));
    border-radius: 2px;
  }
  .book-sub {
    font-size: 1rem;
    color: var(--text-3);
    line-height: 1.6;
  }

  /* ── PROGRESS STEPS ── */
  .progress-bar-wrap {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0;
    margin-bottom: 44px;
    animation: fadeDown 0.7s ease 0.1s both;
  }
  .prog-step {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    position: relative;
  }
  .prog-circle {
    width: 36px; height: 36px;
    border-radius: 50%;
    border: 2px solid var(--border-strong);
    background: var(--surface);
    display: flex; align-items: center; justify-content: center;
    font-size: 13px;
    font-weight: 600;
    color: var(--text-3);
    transition: var(--transition-spring);
    position: relative;
    z-index: 1;
  }
  .prog-circle.done {
    background: var(--primary);
    border-color: var(--primary);
    color: #fff;
    box-shadow: 0 0 0 4px var(--primary-glow);
  }
  .prog-circle.active {
    background: var(--primary);
    border-color: var(--primary);
    color: #fff;
    box-shadow: 0 0 0 5px var(--primary-glow);
    transform: scale(1.1);
  }
  .prog-label {
    font-size: 11px;
    font-weight: 500;
    color: var(--text-3);
    white-space: nowrap;
  }
  .prog-label.active { color: var(--primary); font-weight: 600; }
  .prog-label.done   { color: var(--success); }
  .prog-line {
    width: 80px; height: 2px;
    background: var(--border-strong);
    margin: 0 2px;
    margin-bottom: 22px;
    flex-shrink: 0;
    border-radius: 2px;
    overflow: hidden;
    position: relative;
  }
  .prog-line-fill {
    position: absolute;
    top: 0; left: 0; bottom: 0;
    background: var(--primary);
    width: 0%;
    transition: width 0.5s ease;
    border-radius: 2px;
  }
  .prog-line-fill.filled { width: 100%; }

  /* ── CARD SECTIONS ── */
  .book-card {
    background: var(--surface);
    border-radius: var(--radius-lg);
    border: 1px solid var(--border);
    padding: 32px 32px;
    margin-bottom: 20px;
    box-shadow: var(--shadow-card);
    transition: var(--transition);
    animation: fadeUp 0.55s ease both;
  }
  .book-card:hover {
    box-shadow: var(--shadow-md);
    border-color: rgba(26,86,219,0.12);
  }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeDown {
    from { opacity: 0; transform: translateY(-16px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .book-card-header {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 24px;
  }
  .book-card-icon {
    width: 44px; height: 44px;
    border-radius: var(--radius-sm);
    background: var(--primary-light);
    display: flex; align-items: center; justify-content: center;
    font-size: 20px;
    flex-shrink: 0;
  }
  .book-card-title {
    font-size: 1rem;
    font-weight: 600;
    color: var(--text-1);
  }
  .book-card-desc {
    font-size: 12.5px;
    color: var(--text-3);
    margin-top: 2px;
  }
  .book-card-step-num {
    margin-left: auto;
    font-size: 11px;
    font-weight: 600;
    color: var(--text-3);
    background: var(--surface-3);
    padding: 4px 10px;
    border-radius: 100px;
  }

  /* ── INPUT ── */
  .input-wrap {
    position: relative;
  }
  .input-label {
    display: block;
    font-size: 12px;
    font-weight: 600;
    color: var(--text-2);
    text-transform: uppercase;
    letter-spacing: 0.7px;
    margin-bottom: 8px;
  }
  .input-prefix-icon {
    position: absolute;
    left: 16px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 16px;
    color: var(--text-3);
    pointer-events: none;
  }
  .book-input {
    width: 100%;
    padding: 14px 18px 14px 46px;
    border: 1.5px solid var(--border-strong);
    border-radius: var(--radius-md);
    font-family: 'DM Sans', sans-serif;
    font-size: 15px;
    color: var(--text-1);
    background: var(--surface);
    outline: none;
    transition: var(--transition);
    box-shadow: var(--shadow-sm);
  }
  .book-input:focus {
    border-color: var(--primary);
    box-shadow: 0 0 0 4px var(--primary-glow);
  }
  .book-input::placeholder { color: var(--text-3); }
  .book-input.no-icon { padding-left: 18px; }

  /* ── DOCTOR GRID ── */
  .doctors-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
    gap: 14px;
  }
  .doc-pick-card {
    border: 1.5px solid var(--border-strong);
    border-radius: var(--radius-md);
    padding: 18px 16px;
    cursor: pointer;
    transition: var(--transition-spring);
    background: var(--surface);
    position: relative;
    overflow: hidden;
  }
  .doc-pick-card::after {
    content: '';
    position: absolute;
    inset: 0;
    background: var(--primary);
    opacity: 0;
    transition: opacity 0.3s ease;
  }
  .doc-pick-card:hover {
    border-color: var(--primary);
    transform: translateY(-3px);
    box-shadow: 0 6px 20px rgba(26,86,219,0.15);
  }
  .doc-pick-card.selected {
    border-color: var(--primary);
    background: var(--primary);
    box-shadow: 0 6px 24px rgba(26,86,219,0.35);
    transform: translateY(-3px);
  }
  .doc-pick-card.selected .doc-pick-name,
  .doc-pick-card.selected .doc-pick-spec,
  .doc-pick-card.selected .doc-pick-exp {
    color: #fff;
  }
  .doc-pick-card.selected .doc-pick-avatar {
    background: rgba(255,255,255,0.22);
    color: #fff;
  }
  .doc-pick-card.selected .doc-check {
    opacity: 1;
    transform: scale(1);
  }
  .doc-pick-avatar {
    width: 44px; height: 44px;
    border-radius: 10px;
    background: var(--primary-light);
    color: var(--primary);
    font-family: 'Playfair Display', serif;
    font-size: 16px;
    font-weight: 700;
    display: flex; align-items: center; justify-content: center;
    margin-bottom: 12px;
    transition: var(--transition);
  }
  .doc-pick-name {
    font-size: 13.5px;
    font-weight: 600;
    color: var(--text-1);
    margin-bottom: 3px;
    line-height: 1.3;
    transition: var(--transition-fast);
  }
  .doc-pick-spec {
    font-size: 11.5px;
    color: var(--text-3);
    margin-bottom: 6px;
    transition: var(--transition-fast);
  }
  .doc-pick-exp {
    font-size: 11px;
    color: var(--text-3);
    transition: var(--transition-fast);
  }
  .doc-check {
    position: absolute;
    top: 12px; right: 12px;
    width: 20px; height: 20px;
    background: rgba(255,255,255,0.25);
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 11px;
    opacity: 0;
    transform: scale(0.5);
    transition: var(--transition-spring);
  }

  /* ── SELECTED DOCTOR BANNER ── */
  .selected-banner {
    display: flex;
    align-items: center;
    gap: 12px;
    background: var(--primary-light);
    border: 1.5px solid rgba(26,86,219,0.2);
    border-radius: var(--radius-md);
    padding: 14px 18px;
    margin-top: 16px;
    animation: fadeUp 0.35s ease both;
  }
  .selected-banner-icon { font-size: 20px; }
  .selected-banner-text {
    flex: 1;
  }
  .selected-banner-name {
    font-size: 14px;
    font-weight: 600;
    color: var(--primary);
  }
  .selected-banner-spec {
    font-size: 12px;
    color: var(--text-3);
  }
  .selected-banner-clear {
    background: none;
    border: none;
    color: var(--text-3);
    cursor: pointer;
    font-size: 18px;
    line-height: 1;
    padding: 4px;
    border-radius: 50%;
    transition: var(--transition-fast);
  }
  .selected-banner-clear:hover { background: rgba(26,86,219,0.1); color: var(--primary); }

  /* ── DATE INPUT ── */
  .date-input-styled {
    width: 100%;
    padding: 14px 18px 14px 46px;
    border: 1.5px solid var(--border-strong);
    border-radius: var(--radius-md);
    font-family: 'DM Sans', sans-serif;
    font-size: 15px;
    color: var(--text-1);
    background: var(--surface);
    outline: none;
    transition: var(--transition);
    box-shadow: var(--shadow-sm);
    cursor: pointer;
    appearance: none;
    -webkit-appearance: none;
  }
  .date-input-styled:focus {
    border-color: var(--primary);
    box-shadow: 0 0 0 4px var(--primary-glow);
  }

  /* ── TIME SLOTS ── */
  .slots-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
    gap: 12px;
  }
  .slot-btn {
    border: 1.5px solid var(--border-strong);
    border-radius: var(--radius-md);
    background: var(--surface);
    color: var(--text-2);
    font-family: 'DM Sans', sans-serif;
    font-size: 13.5px;
    font-weight: 500;
    padding: 12px 10px;
    cursor: pointer;
    transition: var(--transition-spring);
    text-align: center;
    position: relative;
    overflow: hidden;
  }
  .slot-btn::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, var(--primary), var(--accent));
    opacity: 0;
    transition: opacity 0.3s ease;
  }
  .slot-btn-label {
    position: relative;
    z-index: 1;
  }
  .slot-period {
    display: block;
    font-size: 10px;
    color: var(--text-3);
    margin-top: 2px;
    position: relative; z-index: 1;
    transition: var(--transition-fast);
  }
  .slot-btn:hover {
    border-color: var(--primary);
    transform: translateY(-2px);
    box-shadow: 0 4px 14px rgba(26,86,219,0.15);
    color: var(--primary);
  }
  .slot-btn.active {
    border-color: var(--primary);
    color: #fff;
    box-shadow: 0 6px 20px rgba(26,86,219,0.35);
    transform: translateY(-2px);
  }
  .slot-btn.active::before { opacity: 1; }
  .slot-btn.active .slot-period { color: rgba(255,255,255,0.75); }

  /* ── SUMMARY CARD ── */
  .summary-card {
    background: var(--surface);
    border-radius: var(--radius-lg);
    border: 1.5px solid rgba(26,86,219,0.15);
    padding: 28px;
    margin-bottom: 20px;
    box-shadow: var(--shadow-card);
    animation: fadeUp 0.6s ease 0.1s both;
  }
  .summary-title {
    font-size: 13px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: var(--text-3);
    margin-bottom: 18px;
  }
  .summary-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 0;
    border-bottom: 1px solid var(--border);
    gap: 12px;
  }
  .summary-row:last-child { border-bottom: none; padding-bottom: 0; }
  .summary-row-label {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 13.5px;
    color: var(--text-3);
    font-weight: 500;
    flex-shrink: 0;
  }
  .summary-row-label-icon { font-size: 15px; }
  .summary-row-value {
    font-size: 14px;
    font-weight: 600;
    color: var(--text-1);
    text-align: right;
  }
  .summary-empty {
    font-style: italic;
    color: var(--text-3);
    font-weight: 400;
    font-size: 13px;
  }

  /* ── BOOK BUTTON ── */
  .btn-book-main {
    width: 100%;
    padding: 17px 28px;
    background: linear-gradient(135deg, var(--primary), var(--primary-dark));
    color: #ffffff;
    border: none;
    border-radius: var(--radius-md);
    font-family: 'DM Sans', sans-serif;
    font-size: 16px;
    font-weight: 700;
    cursor: pointer;
    transition: var(--transition-spring);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    box-shadow: 0 4px 20px rgba(26,86,219,0.4);
    letter-spacing: 0.2px;
    position: relative;
    overflow: hidden;
    animation: fadeUp 0.65s ease 0.15s both;
  }
  .btn-book-main::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, var(--accent), var(--primary));
    opacity: 0;
    transition: opacity 0.35s ease;
  }
  .btn-book-main:not(:disabled):hover {
    transform: translateY(-3px) scale(1.01);
    box-shadow: 0 8px 32px rgba(26,86,219,0.5);
  }
  .btn-book-main:not(:disabled):hover::before { opacity: 1; }
  .btn-book-main:active { transform: scale(0.98); }
  .btn-book-main:disabled {
    opacity: 0.45;
    cursor: not-allowed;
    box-shadow: none;
    transform: none;
  }
  .btn-label { position: relative; z-index: 1; }
  .btn-arrow  { position: relative; z-index: 1; font-size: 18px; }

  /* ── SUCCESS STATE ── */
  .success-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.55);
    backdrop-filter: blur(6px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 999;
    animation: fadeIn 0.35s ease both;
    padding: 24px;
  }
  .success-modal {
    background: var(--surface);
    border-radius: var(--radius-xl);
    padding: 52px 44px;
    text-align: center;
    max-width: 420px;
    width: 100%;
    box-shadow: 0 32px 80px rgba(0,0,0,0.22);
    animation: scaleIn 0.45s cubic-bezier(0.34,1.56,0.64,1) both;
  }
  @keyframes scaleIn {
    from { opacity: 0; transform: scale(0.7); }
    to   { opacity: 1; transform: scale(1); }
  }
  .success-checkmark {
    width: 80px; height: 80px;
    border-radius: 50%;
    background: var(--success-light);
    display: flex; align-items: center; justify-content: center;
    font-size: 36px;
    margin: 0 auto 24px;
    animation: bounceIn 0.6s cubic-bezier(0.34,1.56,0.64,1) 0.2s both;
  }
  @keyframes bounceIn {
    from { transform: scale(0); opacity: 0; }
    to   { transform: scale(1); opacity: 1; }
  }
  .success-title {
    font-family: 'Playfair Display', serif;
    font-size: 1.7rem;
    font-weight: 700;
    color: var(--text-1);
    margin-bottom: 10px;
  }
  .success-sub {
    font-size: 14.5px;
    color: var(--text-3);
    line-height: 1.6;
    margin-bottom: 32px;
  }
  .success-confetti {
    font-size: 28px;
    letter-spacing: 6px;
    margin-bottom: 24px;
    display: block;
    animation: fadeIn 0.4s ease 0.5s both;
  }
  .btn-success-close {
    width: 100%;
    padding: 14px;
    background: var(--success);
    color: #fff;
    border: none;
    border-radius: var(--radius-md);
    font-family: 'DM Sans', sans-serif;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: var(--transition-spring);
    box-shadow: 0 4px 16px rgba(5,150,105,0.35);
  }
  .btn-success-close:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(5,150,105,0.45);
  }

  /* ── VALIDATION HINTS ── */
  .field-hint {
    font-size: 11.5px;
    color: var(--text-3);
    margin-top: 7px;
    display: flex;
    align-items: center;
    gap: 5px;
  }
  .field-hint.ok { color: var(--success); }

  /* ── LOADING SKELETON ── */
  .skeleton {
    background: linear-gradient(90deg, var(--surface-3) 25%, #e8edf5 50%, var(--surface-3) 75%);
    background-size: 200% 100%;
    animation: shimmer 1.6s infinite;
    border-radius: 10px;
  }
  @keyframes shimmer {
    0%   { background-position: 200% 0; }
    100% { background-position: -200% 0; }
  }

  /* ── MISC ── */
  @keyframes fadeIn {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  @keyframes pulse-dot {
    0%, 100% { box-shadow: 0 0 0 3px rgba(5,150,105,0.3); }
    50%       { box-shadow: 0 0 0 7px rgba(5,150,105,0.1); }
  }

  /* ── RESPONSIVE ── */
  @media (max-width: 600px) {
    .book-wrap   { padding: 36px 16px 60px; }
    .book-card   { padding: 22px 18px; }
    .prog-line   { width: 44px; }
    .slots-grid  { grid-template-columns: repeat(3, 1fr); }
    .doctors-grid{ grid-template-columns: repeat(2, 1fr); }
    .success-modal { padding: 36px 24px; }
  }
`;

/* ─── HELPERS ─── */
const initials = (name = "") =>
  name.split(" ").map(w => w[0] || "").slice(0, 2).join("").toUpperCase() || "DR";

const SLOTS = [
  { label: "10:00 AM", period: "Morning"   },
  { label: "11:00 AM", period: "Morning"   },
  { label: "12:00 PM", period: "Afternoon" },
  { label: "02:00 PM", period: "Afternoon" },
  { label: "03:00 PM", period: "Afternoon" },
  { label: "04:00 PM", period: "Evening"   },
];

/* ─── PROGRESS ─── */
const getStep = (data, selectedDoctor) => {
  if (!data.patientName) return 1;
  if (!selectedDoctor)   return 2;
  if (!data.date)        return 3;
  if (!data.time)        return 4;
  return 4;
};

const STEPS = [
  { num: "1", label: "Patient"  },
  { num: "2", label: "Doctor"   },
  { num: "3", label: "Date"     },
  { num: "4", label: "Time"     },
];

/* ─── COMPONENT ─── */
export default function AppointmentBooking() {
  const [data, setData] = useState({
    patientName: "",
    doctorId: "",
    date: "",
    time: ""
  });
  const [doctors,        setDoctors]        = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [success,        setSuccess]        = useState(false);
  const [loading,        setLoading]        = useState(true);
  const [booking,        setBooking]        = useState(false);

  const currentStep = getStep(data, selectedDoctor);

  /* ✅ ORIGINAL API — UNCHANGED */
  useEffect(() => {
    axios.get("http://localhost:8080/api/user/doctors")
      .then(res => setDoctors(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  /* ✅ BOOK API — UNCHANGED */
  const book = async () => {
    setBooking(true);
    try {
      await axios.post("http://localhost:8080/api/appointment/book", data);
      setSuccess(true);
      setData({ patientName: "", doctorId: "", date: "", time: "" });
      setSelectedDoctor(null);
    } catch (error) {
      console.error(error);
      alert("Booking failed");
    } finally {
      setBooking(false);
    }
  };

  const isReady = data.patientName && data.doctorId && data.time;

  return (
    <>
      <style>{css}</style>
      <div className="book-page">

        {/* BG BLOBS */}
        <div className="book-bg">
          <div className="book-blob book-blob-1" />
          <div className="book-blob book-blob-2" />
          <div className="book-blob book-blob-3" />
        </div>

        <div className="book-wrap">

          {/* ── HEADER ── */}
          <div className="book-header">
            <div className="book-header-badge">📅 Appointment Booking</div>
            <h1 className="book-title">Book Your <span>Consultation</span></h1>
            <p className="book-sub">Fill in the details below to schedule your appointment with a specialist.</p>
          </div>

          {/* ── PROGRESS ── */}
          <div className="progress-bar-wrap">
            {STEPS.map((s, i) => {
              const stepNum  = i + 1;
              const isDone   = currentStep > stepNum;
              const isActive = currentStep === stepNum;
              return (
                <div key={i} style={{ display: "flex", alignItems: "center" }}>
                  <div className="prog-step">
                    <div className={`prog-circle ${isDone ? "done" : isActive ? "active" : ""}`}>
                      {isDone ? "✓" : s.num}
                    </div>
                    <span className={`prog-label ${isDone ? "done" : isActive ? "active" : ""}`}>
                      {s.label}
                    </span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className="prog-line" style={{ marginBottom: 22 }}>
                      <div className={`prog-line-fill ${isDone ? "filled" : ""}`} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* ── STEP 1: PATIENT NAME ── */}
          <div className="book-card" style={{ animationDelay: "0s" }}>
            <div className="book-card-header">
              <div className="book-card-icon">👤</div>
              <div>
                <div className="book-card-title">Patient Information</div>
                <div className="book-card-desc">Enter the name of the patient</div>
              </div>
              <div className="book-card-step-num">Step 1 of 4</div>
            </div>

            <div className="input-wrap">
              <label className="input-label">Full Name</label>
              <span className="input-prefix-icon">👤</span>
              <input
                className="book-input"
                placeholder="e.g. Rahul Sharma"
                value={data.patientName}
                onChange={e => setData({ ...data, patientName: e.target.value })}
              />
            </div>
            {data.patientName && (
              <p className="field-hint ok">✓ Hello, {data.patientName}!</p>
            )}
          </div>

          {/* ── STEP 2: SELECT DOCTOR ── */}
          <div className="book-card" style={{ animationDelay: "0.06s" }}>
            <div className="book-card-header">
              <div className="book-card-icon">🩺</div>
              <div>
                <div className="book-card-title">Choose a Doctor</div>
                <div className="book-card-desc">Select your preferred specialist</div>
              </div>
              <div className="book-card-step-num">Step 2 of 4</div>
            </div>

            {loading ? (
              <div className="doctors-grid">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} style={{ height: 130, borderRadius: 14 }} className="skeleton" />
                ))}
              </div>
            ) : (
              <div className="doctors-grid">
                {doctors.map(doc => (
                  <div
                    key={doc.id}
                    className={`doc-pick-card ${selectedDoctor?.id === doc.id ? "selected" : ""}`}
                    onClick={() => {
                      setSelectedDoctor(doc);
                      setData({ ...data, doctorId: doc.id });
                    }}
                  >
                    <div className="doc-check">✓</div>
                    <div className="doc-pick-avatar">{initials(doc.name)}</div>
                    <div className="doc-pick-name">{doc.name}</div>
                    <div className="doc-pick-spec">{doc.specialization}</div>
                    {doc.experience && (
                      <div className="doc-pick-exp">🏅 {doc.experience} yrs exp</div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {selectedDoctor && (
              <div className="selected-banner">
                <div className="selected-banner-icon">✅</div>
                <div className="selected-banner-text">
                  <div className="selected-banner-name">{selectedDoctor.name}</div>
                  <div className="selected-banner-spec">{selectedDoctor.specialization}</div>
                </div>
                <button
                  className="selected-banner-clear"
                  onClick={() => {
                    setSelectedDoctor(null);
                    setData({ ...data, doctorId: "" });
                  }}
                  title="Clear selection"
                >
                  ✕
                </button>
              </div>
            )}
          </div>

          {/* ── STEP 3: DATE ── */}
          <div className="book-card" style={{ animationDelay: "0.12s" }}>
            <div className="book-card-header">
              <div className="book-card-icon">📆</div>
              <div>
                <div className="book-card-title">Preferred Date</div>
                <div className="book-card-desc">Pick a date for your visit</div>
              </div>
              <div className="book-card-step-num">Step 3 of 4</div>
            </div>

            <div className="input-wrap">
              <label className="input-label">Appointment Date</label>
              <span className="input-prefix-icon">📆</span>
              <input
                type="date"
                className="date-input-styled"
                value={data.date}
                min={new Date().toISOString().split("T")[0]}
                onChange={e => setData({ ...data, date: e.target.value })}
              />
            </div>
            {data.date && (
              <p className="field-hint ok">
                ✓ {new Date(data.date).toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
              </p>
            )}
          </div>

          {/* ── STEP 4: TIME SLOT ── */}
          <div className="book-card" style={{ animationDelay: "0.18s" }}>
            <div className="book-card-header">
              <div className="book-card-icon">⏰</div>
              <div>
                <div className="book-card-title">Select Time Slot</div>
                <div className="book-card-desc">Choose a time that suits you</div>
              </div>
              <div className="book-card-step-num">Step 4 of 4</div>
            </div>

            <div className="slots-grid">
              {SLOTS.map((slot, i) => (
                <button
                  key={i}
                  className={`slot-btn ${data.time === slot.label ? "active" : ""}`}
                  onClick={() => setData({ ...data, time: slot.label })}
                >
                  <span className="slot-btn-label">{slot.label}</span>
                  <span className="slot-period">{slot.period}</span>
                </button>
              ))}
            </div>
          </div>

          {/* ── SUMMARY ── */}
          <div className="summary-card">
            <div className="summary-title">Appointment Summary</div>
            <div className="summary-row">
              <span className="summary-row-label">
                <span className="summary-row-label-icon">👤</span> Patient
              </span>
              <span className="summary-row-value">
                {data.patientName || <span className="summary-empty">Not entered</span>}
              </span>
            </div>
            <div className="summary-row">
              <span className="summary-row-label">
                <span className="summary-row-label-icon">🩺</span> Doctor
              </span>
              <span className="summary-row-value">
                {selectedDoctor
                  ? `${selectedDoctor.name} · ${selectedDoctor.specialization}`
                  : <span className="summary-empty">Not selected</span>}
              </span>
            </div>
            <div className="summary-row">
              <span className="summary-row-label">
                <span className="summary-row-label-icon">📆</span> Date
              </span>
              <span className="summary-row-value">
                {data.date
                  ? new Date(data.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                  : <span className="summary-empty">Not chosen</span>}
              </span>
            </div>
            <div className="summary-row">
              <span className="summary-row-label">
                <span className="summary-row-label-icon">⏰</span> Time
              </span>
              <span className="summary-row-value">
                {data.time || <span className="summary-empty">Not chosen</span>}
              </span>
            </div>
          </div>

          {/* ── BOOK BUTTON ── */}
          <button
            className="btn-book-main"
            onClick={book}
            disabled={!isReady || booking}
          >
            {booking ? (
              <>
                <span className="btn-label">Booking…</span>
              </>
            ) : (
              <>
                <span className="btn-label">Confirm Appointment</span>
                <span className="btn-arrow">→</span>
              </>
            )}
          </button>

        </div>

        {/* ── SUCCESS MODAL ── */}
        {success && (
          <div className="success-overlay">
            <div className="success-modal">
              <div className="success-checkmark">✅</div>
              <span className="success-confetti">🎉 🎊 🎉</span>
              <h2 className="success-title">Booked!</h2>
              <p className="success-sub">
                Your appointment has been confirmed successfully.
                You will receive a reminder before your visit.
              </p>
              <button
                className="btn-success-close"
                onClick={() => setSuccess(false)}
              >
                Done ✓
              </button>
            </div>
          </div>
        )}

      </div>
    </>
  );
}