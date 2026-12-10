import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

/* ─── STYLES ─── */
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=DM+Sans:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --primary:           #1a56db;
    --primary-dark:      #0e3fa5;
    --primary-light:     #dbeafe;
    --primary-glow:      rgba(26,86,219,0.18);
    --accent:            #06b6d4;
    --accent-light:      #cffafe;
    --success:           #059669;
    --success-light:     #d1fae5;
    --danger:            #dc2626;
    --danger-light:      #fee2e2;
    --warning:           #d97706;
    --warning-light:     #fef3c7;
    --surface:           #ffffff;
    --surface-2:         #f8faff;
    --surface-3:         #f1f5f9;
    --text-1:            #0f172a;
    --text-2:            #334155;
    --text-3:            #64748b;
    --border:            rgba(15,23,42,0.08);
    --border-strong:     rgba(15,23,42,0.16);
    --radius-sm:         8px;
    --radius-md:         14px;
    --radius-lg:         22px;
    --radius-xl:         32px;
    --shadow-sm:         0 1px 3px rgba(0,0,0,0.06);
    --shadow-md:         0 4px 16px rgba(0,0,0,0.08);
    --shadow-lg:         0 20px 60px rgba(26,86,219,0.14), 0 8px 24px rgba(0,0,0,0.08);
    --transition:        all 0.3s cubic-bezier(0.4,0,0.2,1);
    --transition-fast:   all 0.18s cubic-bezier(0.4,0,0.2,1);
    --transition-spring: all 0.42s cubic-bezier(0.34,1.56,0.64,1);
  }

  /* ── PAGE ── */
  .dreg-page {
    font-family: 'DM Sans', sans-serif;
    min-height: 100vh;
    background: var(--surface-2);
    color: var(--text-1);
    display: flex;
    flex-direction: column;
    position: relative;
    overflow-x: hidden;
  }

  /* ── BG BLOBS ── */
  .dreg-bg {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 0;
    overflow: hidden;
  }
  .dreg-blob {
    position: absolute;
    border-radius: 50%;
    filter: blur(110px);
    opacity: 0.2;
    animation: blobDrift 14s ease-in-out infinite;
  }
  .dreg-blob-1 {
    width: 580px; height: 580px;
    background: radial-gradient(circle, #1a56db, transparent 70%);
    top: -180px; right: -140px;
    animation-delay: 0s;
  }
  .dreg-blob-2 {
    width: 420px; height: 420px;
    background: radial-gradient(circle, #06b6d4, transparent 70%);
    bottom: -100px; left: -80px;
    animation-delay: -6s;
  }
  .dreg-blob-3 {
    width: 280px; height: 280px;
    background: radial-gradient(circle, #8b5cf6, transparent 70%);
    top: 45%; left: 45%;
    animation-delay: -10s;
  }
  @keyframes blobDrift {
    0%, 100% { transform: scale(1) translate(0, 0); }
    33%       { transform: scale(1.1) translate(18px, -22px); }
    66%       { transform: scale(0.94) translate(-14px, 16px); }
  }

  /* ── SPLIT LAYOUT ── */
  .dreg-layout {
    position: relative;
    z-index: 1;
    display: flex;
    min-height: 100vh;
  }

  /* ── LEFT PANEL ── */
  .dreg-left {
    width: 380px;
    flex-shrink: 0;
    background: linear-gradient(160deg, #0b1f5c 0%, #1a56db 55%, #0891b2 100%);
    padding: 56px 44px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    position: sticky;
    top: 0;
    height: 100vh;
    overflow: hidden;
  }
  .dreg-left-grid {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px);
    background-size: 52px 52px;
    pointer-events: none;
  }
  .dreg-left-orb {
    position: absolute;
    border-radius: 50%;
    filter: blur(70px);
    pointer-events: none;
  }
  .dreg-left-orb-1 {
    width: 340px; height: 340px;
    background: radial-gradient(circle, rgba(6,182,212,0.35), transparent 70%);
    top: -80px; right: -80px;
  }
  .dreg-left-orb-2 {
    width: 240px; height: 240px;
    background: radial-gradient(circle, rgba(139,92,246,0.3), transparent 70%);
    bottom: 40px; left: -40px;
  }

  .dreg-left-top { position: relative; z-index: 1; }
  .dreg-logo {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 52px;
  }
  .dreg-logo-icon {
    width: 46px; height: 46px;
    border-radius: 12px;
    background: rgba(255,255,255,0.15);
    border: 1px solid rgba(255,255,255,0.2);
    backdrop-filter: blur(8px);
    display: flex; align-items: center; justify-content: center;
    font-size: 22px;
  }
  .dreg-logo-name {
    font-family: 'Playfair Display', serif;
    font-size: 1.3rem;
    font-weight: 700;
    color: #fff;
    letter-spacing: -0.01em;
  }
  .dreg-logo-name span { color: #67e8f9; }

  .dreg-left-title {
    font-family: 'Playfair Display', serif;
    font-size: 2rem;
    font-weight: 700;
    color: #fff;
    line-height: 1.2;
    letter-spacing: -0.02em;
    margin-bottom: 16px;
  }
  .dreg-left-title em {
    font-style: normal;
    color: #67e8f9;
  }
  .dreg-left-sub {
    font-size: 14px;
    color: rgba(255,255,255,0.62);
    line-height: 1.7;
    margin-bottom: 40px;
  }

  .dreg-perks {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .dreg-perk {
    display: flex;
    align-items: flex-start;
    gap: 14px;
    animation: fadeRight 0.6s ease both;
  }
  .dreg-perk:nth-child(1) { animation-delay: 0.1s; }
  .dreg-perk:nth-child(2) { animation-delay: 0.2s; }
  .dreg-perk:nth-child(3) { animation-delay: 0.3s; }
  .dreg-perk:nth-child(4) { animation-delay: 0.4s; }
  @keyframes fadeRight {
    from { opacity: 0; transform: translateX(-16px); }
    to   { opacity: 1; transform: translateX(0); }
  }
  .dreg-perk-icon {
    width: 38px; height: 38px;
    border-radius: 10px;
    background: rgba(255,255,255,0.12);
    border: 1px solid rgba(255,255,255,0.15);
    display: flex; align-items: center; justify-content: center;
    font-size: 17px;
    flex-shrink: 0;
    transition: var(--transition);
  }
  .dreg-perk:hover .dreg-perk-icon {
    background: rgba(255,255,255,0.22);
    transform: scale(1.08);
  }
  .dreg-perk-text strong {
    display: block;
    font-size: 13.5px;
    font-weight: 600;
    color: #fff;
    margin-bottom: 2px;
  }
  .dreg-perk-text span {
    font-size: 12px;
    color: rgba(255,255,255,0.52);
    line-height: 1.5;
  }

  .dreg-left-bottom {
    position: relative;
    z-index: 1;
  }
  .dreg-testimonial {
    background: rgba(255,255,255,0.08);
    border: 1px solid rgba(255,255,255,0.14);
    border-radius: var(--radius-md);
    padding: 20px;
    backdrop-filter: blur(6px);
  }
  .dreg-testimonial-text {
    font-size: 13px;
    color: rgba(255,255,255,0.75);
    line-height: 1.65;
    font-style: italic;
    margin-bottom: 14px;
  }
  .dreg-testimonial-author {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .dreg-t-avatar {
    width: 34px; height: 34px;
    border-radius: 50%;
    background: rgba(255,255,255,0.2);
    display: flex; align-items: center; justify-content: center;
    font-size: 13px;
    font-weight: 700;
    color: #fff;
    font-family: 'Playfair Display', serif;
  }
  .dreg-t-name {
    font-size: 12.5px;
    font-weight: 600;
    color: #fff;
  }
  .dreg-t-role {
    font-size: 11px;
    color: rgba(255,255,255,0.5);
  }
  .dreg-t-stars {
    margin-left: auto;
    font-size: 12px;
    color: #fbbf24;
    letter-spacing: 1px;
  }

  /* ── RIGHT PANEL ── */
  .dreg-right {
    flex: 1;
    padding: 56px 52px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-height: 100vh;
  }

  /* ── FORM HEADER ── */
  .dreg-form-header {
    margin-bottom: 36px;
    animation: fadeDown 0.6s ease both;
  }
  .dreg-form-badge {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    background: var(--primary-light);
    color: var(--primary);
    font-size: 11.5px;
    font-weight: 600;
    letter-spacing: 0.8px;
    text-transform: uppercase;
    padding: 5px 14px;
    border-radius: 100px;
    margin-bottom: 14px;
  }
  .dreg-form-title {
    font-family: 'Playfair Display', serif;
    font-size: clamp(1.6rem, 2.5vw, 2.2rem);
    font-weight: 700;
    color: var(--text-1);
    letter-spacing: -0.02em;
    line-height: 1.2;
    margin-bottom: 8px;
  }
  .dreg-form-sub {
    font-size: 14px;
    color: var(--text-3);
    line-height: 1.6;
  }

  /* ── STEP TABS ── */
  .dreg-step-tabs {
    display: flex;
    gap: 6px;
    margin-bottom: 28px;
    background: var(--surface-3);
    padding: 5px;
    border-radius: var(--radius-md);
    animation: fadeDown 0.65s ease 0.05s both;
  }
  .dreg-step-tab {
    flex: 1;
    padding: 10px 8px;
    border: none;
    border-radius: 10px;
    background: transparent;
    font-family: 'DM Sans', sans-serif;
    font-size: 12.5px;
    font-weight: 500;
    color: var(--text-3);
    cursor: pointer;
    transition: var(--transition);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    white-space: nowrap;
  }
  .dreg-step-tab.active {
    background: var(--surface);
    color: var(--primary);
    font-weight: 600;
    box-shadow: var(--shadow-sm);
  }
  .dreg-step-tab.done {
    color: var(--success);
  }
  .dreg-step-tab-icon { font-size: 14px; }

  /* ── ALERT / MESSAGE ── */
  .dreg-alert {
    display: flex;
    align-items: center;
    gap: 12px;
    border-radius: var(--radius-md);
    padding: 14px 18px;
    font-size: 14px;
    font-weight: 500;
    margin-bottom: 24px;
    animation: fadeDown 0.4s ease both;
    border: 1.5px solid;
  }
  .dreg-alert.success {
    background: var(--success-light);
    border-color: rgba(5,150,105,0.25);
    color: var(--success);
  }
  .dreg-alert.error {
    background: var(--danger-light);
    border-color: rgba(220,38,38,0.2);
    color: var(--danger);
  }
  .dreg-alert-icon { font-size: 18px; }

  /* ── FORM GRID ── */
  .dreg-form-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 18px;
    animation: fadeUp 0.6s ease 0.1s both;
  }
  .dreg-form-full { grid-column: 1 / -1; }

  /* ── FIELD ── */
  .dreg-field { display: flex; flex-direction: column; gap: 7px; }
  .dreg-label {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--text-2);
    text-transform: uppercase;
    letter-spacing: 0.8px;
    display: flex;
    align-items: center;
    gap: 5px;
  }
  .dreg-label-req { color: var(--danger); font-size: 13px; }
  .dreg-input-wrap { position: relative; }
  .dreg-input-icon {
    position: absolute;
    left: 14px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 15px;
    color: var(--text-3);
    pointer-events: none;
    transition: var(--transition-fast);
  }
  .dreg-input {
    width: 100%;
    padding: 13px 16px 13px 42px;
    border: 1.5px solid var(--border-strong);
    border-radius: var(--radius-md);
    font-family: 'DM Sans', sans-serif;
    font-size: 14.5px;
    color: var(--text-1);
    background: var(--surface);
    outline: none;
    transition: var(--transition);
    box-shadow: var(--shadow-sm);
  }
  .dreg-input:focus {
    border-color: var(--primary);
    box-shadow: 0 0 0 4px var(--primary-glow);
  }
  .dreg-input:focus + .dreg-input-icon,
  .dreg-input-wrap:focus-within .dreg-input-icon {
    color: var(--primary);
  }
  .dreg-input::placeholder { color: var(--text-3); font-size: 14px; }
  .dreg-input.filled { border-color: rgba(5,150,105,0.4); }
  .dreg-input.no-icon { padding-left: 16px; }

  /* password eye toggle */
  .dreg-eye {
    position: absolute;
    right: 14px;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    cursor: pointer;
    font-size: 16px;
    color: var(--text-3);
    padding: 4px;
    border-radius: 6px;
    transition: var(--transition-fast);
    line-height: 1;
  }
  .dreg-eye:hover { color: var(--primary); background: var(--primary-light); }

  /* strength bar */
  .dreg-strength-wrap { margin-top: 8px; }
  .dreg-strength-bar {
    height: 4px;
    border-radius: 2px;
    background: var(--surface-3);
    overflow: hidden;
    margin-bottom: 5px;
  }
  .dreg-strength-fill {
    height: 100%;
    border-radius: 2px;
    transition: width 0.4s ease, background 0.4s ease;
  }
  .dreg-strength-label {
    font-size: 11px;
    font-weight: 500;
  }

  /* field hint */
  .dreg-hint {
    font-size: 11.5px;
    color: var(--text-3);
    display: flex;
    align-items: center;
    gap: 5px;
    margin-top: 1px;
  }
  .dreg-hint.ok { color: var(--success); }

  /* ── DIVIDER ── */
  .dreg-divider {
    grid-column: 1 / -1;
    display: flex;
    align-items: center;
    gap: 14px;
    margin: 4px 0;
  }
  .dreg-divider-line { flex: 1; height: 1px; background: var(--border); }
  .dreg-divider-label {
    font-size: 11px;
    font-weight: 600;
    color: var(--text-3);
    text-transform: uppercase;
    letter-spacing: 1px;
    white-space: nowrap;
  }

  /* ── SPECIALIZATION PILLS ── */
  .dreg-spec-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 4px;
  }
  .dreg-spec-pill {
    padding: 7px 14px;
    border: 1.5px solid var(--border-strong);
    border-radius: 100px;
    font-size: 12.5px;
    font-weight: 500;
    color: var(--text-2);
    background: var(--surface);
    cursor: pointer;
    transition: var(--transition-spring);
  }
  .dreg-spec-pill:hover {
    border-color: var(--primary);
    color: var(--primary);
    transform: translateY(-1px);
  }
  .dreg-spec-pill.active {
    background: var(--primary);
    border-color: var(--primary);
    color: #fff;
    box-shadow: 0 3px 10px rgba(26,86,219,0.3);
    transform: translateY(-1px);
  }

  /* ── SUBMIT BTN ── */
  .dreg-submit-wrap {
    grid-column: 1 / -1;
    display: flex;
    flex-direction: column;
    gap: 14px;
    margin-top: 8px;
  }
  .dreg-btn-submit {
    width: 100%;
    padding: 16px 28px;
    background: linear-gradient(135deg, var(--primary), var(--primary-dark));
    color: #fff;
    border: none;
    border-radius: var(--radius-md);
    font-family: 'DM Sans', sans-serif;
    font-size: 15.5px;
    font-weight: 700;
    cursor: pointer;
    transition: var(--transition-spring);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    box-shadow: 0 4px 20px rgba(26,86,219,0.38);
    position: relative;
    overflow: hidden;
    letter-spacing: 0.2px;
  }
  .dreg-btn-submit::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, var(--accent), var(--primary));
    opacity: 0;
    transition: opacity 0.35s ease;
  }
  .dreg-btn-submit:not(:disabled):hover {
    transform: translateY(-3px) scale(1.01);
    box-shadow: 0 8px 32px rgba(26,86,219,0.48);
  }
  .dreg-btn-submit:not(:disabled):hover::before { opacity: 1; }
  .dreg-btn-submit:active { transform: scale(0.98); }
  .dreg-btn-submit:disabled {
    opacity: 0.45;
    cursor: not-allowed;
    box-shadow: none;
    transform: none;
  }
  .dreg-btn-label { position: relative; z-index: 1; }
  .dreg-btn-icon  { position: relative; z-index: 1; font-size: 18px; }

  .dreg-login-link {
    text-align: center;
    font-size: 13.5px;
    color: var(--text-3);
  }
  .dreg-login-link a {
    color: var(--primary);
    font-weight: 600;
    text-decoration: none;
    transition: var(--transition-fast);
  }
  .dreg-login-link a:hover { text-decoration: underline; }

  /* ── TERMS ── */
  .dreg-terms {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    grid-column: 1 / -1;
    background: var(--surface-3);
    border-radius: var(--radius-sm);
    padding: 12px 14px;
  }
  .dreg-terms input[type="checkbox"] {
    width: 16px; height: 16px;
    margin-top: 2px;
    accent-color: var(--primary);
    cursor: pointer;
    flex-shrink: 0;
  }
  .dreg-terms-label {
    font-size: 12.5px;
    color: var(--text-3);
    line-height: 1.55;
  }
  .dreg-terms-label a {
    color: var(--primary);
    font-weight: 500;
    text-decoration: none;
  }
  .dreg-terms-label a:hover { text-decoration: underline; }

  /* ── SUCCESS OVERLAY ── */
  .dreg-success-overlay {
    position: fixed;
    inset: 0;
    background: rgba(15,23,42,0.55);
    backdrop-filter: blur(7px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 999;
    animation: fadeIn 0.3s ease both;
    padding: 24px;
  }
  .dreg-success-modal {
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
  .dreg-success-ring {
    width: 88px; height: 88px;
    border-radius: 50%;
    background: var(--success-light);
    border: 3px solid rgba(5,150,105,0.2);
    display: flex; align-items: center; justify-content: center;
    font-size: 38px;
    margin: 0 auto 24px;
    animation: bounceIn 0.65s cubic-bezier(0.34,1.56,0.64,1) 0.15s both;
  }
  @keyframes bounceIn {
    from { transform: scale(0); opacity: 0; }
    to   { transform: scale(1); opacity: 1; }
  }
  .dreg-success-title {
    font-family: 'Playfair Display', serif;
    font-size: 1.8rem;
    font-weight: 700;
    color: var(--text-1);
    margin-bottom: 10px;
  }
  .dreg-success-sub {
    font-size: 14px;
    color: var(--text-3);
    line-height: 1.65;
    margin-bottom: 10px;
  }
  .dreg-redirect-bar {
    height: 4px;
    border-radius: 2px;
    background: var(--surface-3);
    overflow: hidden;
    margin: 20px 0 0;
  }
  .dreg-redirect-fill {
    height: 100%;
    background: linear-gradient(90deg, var(--primary), var(--accent));
    border-radius: 2px;
    animation: fillBar 1s linear both;
  }
  @keyframes fillBar {
    from { width: 0%; }
    to   { width: 100%; }
  }
  .dreg-redirect-text {
    font-size: 12px;
    color: var(--text-3);
    margin-top: 8px;
  }

  /* ── PROGRESS DOTS ── */
  .dreg-prog-dots {
    display: flex;
    gap: 6px;
    justify-content: center;
    margin-top: 32px;
  }
  .dreg-dot {
    width: 8px; height: 8px;
    border-radius: 50%;
    background: var(--border-strong);
    transition: var(--transition-spring);
  }
  .dreg-dot.active {
    width: 24px;
    border-radius: 4px;
    background: var(--primary);
  }

  /* ── ANIMS ── */
  @keyframes fadeDown {
    from { opacity: 0; transform: translateY(-14px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(14px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeIn {
    from { opacity: 0; }
    to   { opacity: 1; }
  }

  /* ── RESPONSIVE ── */
  @media (max-width: 860px) {
    .dreg-layout { flex-direction: column; }
    .dreg-left {
      width: 100%;
      height: auto;
      position: static;
      padding: 36px 28px;
    }
    .dreg-right { padding: 36px 24px; min-height: unset; }
    .dreg-form-grid { grid-template-columns: 1fr; }
    .dreg-form-full { grid-column: 1; }
    .dreg-left-title { font-size: 1.6rem; }
  }
  @media (max-width: 480px) {
    .dreg-step-tabs { display: none; }
    .dreg-spec-pill { font-size: 11.5px; padding: 6px 11px; }
  }
`;

/* ─── SPECIALIZATIONS ─── */
const SPECS = [
  "Cardiology", "Dermatology", "Pediatrics",
  "Neurology",  "Orthopedics", "Ophthalmology",
  "Dentistry",  "Psychiatry",  "General Medicine"
];

/* ─── PASSWORD STRENGTH ─── */
const pwStrength = (pw) => {
  if (!pw) return { score: 0, label: "", color: "" };
  let score = 0;
  if (pw.length >= 8)            score++;
  if (/[A-Z]/.test(pw))         score++;
  if (/[0-9]/.test(pw))         score++;
  if (/[^A-Za-z0-9]/.test(pw))  score++;
  const map = [
    { label: "",        color: "transparent",   pct: 0   },
    { label: "Weak",    color: "#dc2626",        pct: 25  },
    { label: "Fair",    color: "#d97706",        pct: 50  },
    { label: "Good",    color: "#2563eb",        pct: 75  },
    { label: "Strong",  color: "#059669",        pct: 100 },
  ];
  return map[score];
};

/* ─── PERKS ─── */
const PERKS = [
  { icon: "📅", title: "Smart Scheduling",     desc: "Auto-manage appointments with conflict-free slots" },
  { icon: "👥", title: "Grow Your Patient Base", desc: "Get discovered by thousands of nearby patients" },
  { icon: "📊", title: "Analytics Dashboard",  desc: "Track earnings, ratings, and patient trends" },
  { icon: "🔒", title: "100% Secure & Private", desc: "End-to-end encrypted patient data" },
];

/* ─── COMPONENT ─── */
const DoctorRegister = () => {
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState({
    name: "",
    email: "",
    password: "",
    specialization: "",
    qualification: "",
    experience: "",
    licenseNumber: ""
  });

  const [message,   setMessage]   = useState("");
  const [msgType,   setMsgType]   = useState("success");
  const [loading,   setLoading]   = useState(false);
  const [showPw,    setShowPw]    = useState(false);
  const [agreed,    setAgreed]    = useState(false);
  const [showModal, setShowModal] = useState(false);

  const strength = pwStrength(doctor.password);

  /* ✅ ORIGINAL HANDLER — UNCHANGED */
  const handleChange = (e) => {
    setDoctor({ ...doctor, [e.target.name]: e.target.value });
  };

  /* quick-pick specialization */
  const pickSpec = (s) => {
    setDoctor({ ...doctor, specialization: s });
  };

  /* ✅ ORIGINAL SUBMIT — UNCHANGED */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const res = await axios.post(
        "http://localhost:8080/api/auth/register",
        { ...doctor, role: "DOCTOR" }
      );
      setMsgType("success");
      setMessage("✅ Doctor Registered Successfully");
      localStorage.setItem("userId", res.data.userId);
      localStorage.setItem("role",   res.data.role);
      setShowModal(true);
      setTimeout(() => navigate("/doctor-dashboard"), 1000);
    } catch (error) {
      console.error(error);
      setMsgType("error");
      setMessage(error.response?.data?.message || "❌ Registration failed");
    } finally {
      setLoading(false);
    }
  };

  /* completion score for progress dots */
  const filled = [
    doctor.name, doctor.email, doctor.password,
    doctor.specialization, doctor.qualification,
    doctor.experience, doctor.licenseNumber
  ].filter(Boolean).length;
  const pct = Math.round((filled / 7) * 100);

  return (
    <>
      <style>{css}</style>
      <div className="dreg-page">

        {/* BG BLOBS */}
        <div className="dreg-bg">
          <div className="dreg-blob dreg-blob-1" />
          <div className="dreg-blob dreg-blob-2" />
          <div className="dreg-blob dreg-blob-3" />
        </div>

        <div className="dreg-layout">

          {/* ── LEFT PANEL ── */}
          <aside className="dreg-left">
            <div className="dreg-left-grid" />
            <div className="dreg-left-orb dreg-left-orb-1" />
            <div className="dreg-left-orb dreg-left-orb-2" />

            <div className="dreg-left-top">
              <div className="dreg-logo">
                <div className="dreg-logo-icon">🏥</div>
                <div className="dreg-logo-name">Medi<span>Book</span></div>
              </div>

              <h2 className="dreg-left-title">
                Join as a<br /><em>Verified Doctor</em>
              </h2>
              <p className="dreg-left-sub">
                Connect with thousands of patients, manage your practice, and grow your medical career — all in one platform.
              </p>

              <div className="dreg-perks">
                {PERKS.map((p, i) => (
                  <div className="dreg-perk" key={i}>
                    <div className="dreg-perk-icon">{p.icon}</div>
                    <div className="dreg-perk-text">
                      <strong>{p.title}</strong>
                      <span>{p.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="dreg-left-bottom">
              <div className="dreg-testimonial">
                <p className="dreg-testimonial-text">
                  "Joining MediBook was the best decision for my practice. My appointment load grew 3× in just two months!"
                </p>
                <div className="dreg-testimonial-author">
                  <div className="dreg-t-avatar">SA</div>
                  <div>
                    <div className="dreg-t-name">Dr. Sandeep Ahuja</div>
                    <div className="dreg-t-role">Cardiologist, Mumbai</div>
                  </div>
                  <div className="dreg-t-stars">★★★★★</div>
                </div>
              </div>
            </div>
          </aside>

          {/* ── RIGHT PANEL ── */}
          <main className="dreg-right">

            <div className="dreg-form-header">
              <div className="dreg-form-badge">🩺 Doctor Registration</div>
              <h1 className="dreg-form-title">Create Your Profile</h1>
              <p className="dreg-form-sub">Fill in your details to get verified and start accepting patients.</p>
            </div>

            {/* STEP TABS */}
            <div className="dreg-step-tabs">
              <div className={`dreg-step-tab ${filled >= 0 ? "active" : ""}`}>
                <span className="dreg-step-tab-icon">👤</span> Personal
              </div>
              <div className={`dreg-step-tab ${filled >= 3 ? "active" : ""}`}>
                <span className="dreg-step-tab-icon">🎓</span> Credentials
              </div>
              <div className={`dreg-step-tab ${filled >= 6 ? "active" : ""}`}>
                <span className="dreg-step-tab-icon">🏥</span> Practice
              </div>
            </div>

            {/* PROGRESS DOTS */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--text-3)", marginBottom: 6 }}>
                <span>Profile completion</span>
                <span style={{ fontWeight: 600, color: pct === 100 ? "var(--success)" : "var(--primary)" }}>{pct}%</span>
              </div>
              <div style={{ height: 5, borderRadius: 3, background: "var(--surface-3)", overflow: "hidden" }}>
                <div style={{
                  height: "100%",
                  width: `${pct}%`,
                  borderRadius: 3,
                  background: "linear-gradient(90deg, var(--primary), var(--accent))",
                  transition: "width 0.45s ease"
                }} />
              </div>
            </div>

            {/* ALERT */}
            {message && (
              <div className={`dreg-alert ${msgType}`}>
                <span className="dreg-alert-icon">{msgType === "success" ? "✅" : "❌"}</span>
                <span>{message.replace(/^[✅❌]\s*/, "")}</span>
              </div>
            )}

            {/* FORM */}
            <form onSubmit={handleSubmit}>
              <div className="dreg-form-grid">

                {/* ── PERSONAL INFO ── */}
                <div className="dreg-divider dreg-form-full">
                  <div className="dreg-divider-line" />
                  <span className="dreg-divider-label">Personal Info</span>
                  <div className="dreg-divider-line" />
                </div>

                {/* Name */}
                <div className="dreg-field">
                  <label className="dreg-label">Full Name <span className="dreg-label-req">*</span></label>
                  <div className="dreg-input-wrap">
                    <span className="dreg-input-icon">👤</span>
                    <input
                      type="text"
                      name="name"
                      className={`dreg-input ${doctor.name ? "filled" : ""}`}
                      placeholder="Dr. Rahul Sharma"
                      value={doctor.name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  {doctor.name && <p className="dreg-hint ok">✓ Nice to meet you, {doctor.name.split(" ")[0]}!</p>}
                </div>

                {/* Email */}
                <div className="dreg-field">
                  <label className="dreg-label">Email Address <span className="dreg-label-req">*</span></label>
                  <div className="dreg-input-wrap">
                    <span className="dreg-input-icon">📧</span>
                    <input
                      type="email"
                      name="email"
                      className={`dreg-input ${doctor.email ? "filled" : ""}`}
                      placeholder="doctor@hospital.com"
                      value={doctor.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  {doctor.email && <p className="dreg-hint ok">✓ Looks valid</p>}
                </div>

                {/* Password */}
                <div className="dreg-field dreg-form-full">
                  <label className="dreg-label">Password <span className="dreg-label-req">*</span></label>
                  <div className="dreg-input-wrap">
                    <span className="dreg-input-icon">🔒</span>
                    <input
                      type={showPw ? "text" : "password"}
                      name="password"
                      className={`dreg-input ${doctor.password ? "filled" : ""}`}
                      placeholder="Create a strong password"
                      value={doctor.password}
                      onChange={handleChange}
                      required
                    />
                    <button
                      type="button"
                      className="dreg-eye"
                      onClick={() => setShowPw(v => !v)}
                      tabIndex={-1}
                    >
                      {showPw ? "🙈" : "👁️"}
                    </button>
                  </div>
                  {doctor.password && (
                    <div className="dreg-strength-wrap">
                      <div className="dreg-strength-bar">
                        <div
                          className="dreg-strength-fill"
                          style={{ width: `${strength.pct}%`, background: strength.color }}
                        />
                      </div>
                      <span className="dreg-strength-label" style={{ color: strength.color }}>
                        {strength.label} password
                      </span>
                    </div>
                  )}
                </div>

                {/* ── CREDENTIALS ── */}
                <div className="dreg-divider dreg-form-full">
                  <div className="dreg-divider-line" />
                  <span className="dreg-divider-label">Credentials</span>
                  <div className="dreg-divider-line" />
                </div>

                {/* Specialization quick-pick */}
                <div className="dreg-field dreg-form-full">
                  <label className="dreg-label">Specialization <span className="dreg-label-req">*</span></label>
                  <div className="dreg-spec-grid">
                    {SPECS.map(s => (
                      <button
                        key={s}
                        type="button"
                        className={`dreg-spec-pill ${doctor.specialization === s ? "active" : ""}`}
                        onClick={() => pickSpec(s)}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  <div className="dreg-input-wrap" style={{ marginTop: 10 }}>
                    <span className="dreg-input-icon">🏥</span>
                    <input
                      type="text"
                      name="specialization"
                      className={`dreg-input ${doctor.specialization ? "filled" : ""}`}
                      placeholder="Or type your specialization…"
                      value={doctor.specialization}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  {doctor.specialization && <p className="dreg-hint ok">✓ {doctor.specialization}</p>}
                </div>

                {/* Qualification */}
                <div className="dreg-field">
                  <label className="dreg-label">Qualification <span className="dreg-label-req">*</span></label>
                  <div className="dreg-input-wrap">
                    <span className="dreg-input-icon">🎓</span>
                    <input
                      type="text"
                      name="qualification"
                      className={`dreg-input ${doctor.qualification ? "filled" : ""}`}
                      placeholder="e.g. MBBS, MD"
                      value={doctor.qualification}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                {/* Experience */}
                <div className="dreg-field">
                  <label className="dreg-label">Experience (Years) <span className="dreg-label-req">*</span></label>
                  <div className="dreg-input-wrap">
                    <span className="dreg-input-icon">🏅</span>
                    <input
                      type="number"
                      name="experience"
                      className={`dreg-input ${doctor.experience ? "filled" : ""}`}
                      placeholder="e.g. 8"
                      min="0" max="60"
                      value={doctor.experience}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  {doctor.experience && (
                    <p className="dreg-hint ok">
                      ✓ {doctor.experience} {doctor.experience === "1" ? "year" : "years"} of experience
                    </p>
                  )}
                </div>

                {/* ── PRACTICE ── */}
                <div className="dreg-divider dreg-form-full">
                  <div className="dreg-divider-line" />
                  <span className="dreg-divider-label">Practice</span>
                  <div className="dreg-divider-line" />
                </div>

                {/* License Number */}
                <div className="dreg-field dreg-form-full">
                  <label className="dreg-label">Medical License Number <span className="dreg-label-req">*</span></label>
                  <div className="dreg-input-wrap">
                    <span className="dreg-input-icon">📋</span>
                    <input
                      type="text"
                      name="licenseNumber"
                      className={`dreg-input ${doctor.licenseNumber ? "filled" : ""}`}
                      placeholder="e.g. MH-2024-00123"
                      value={doctor.licenseNumber}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <p className="dreg-hint">🔒 Your license is verified securely and never shared publicly.</p>
                </div>

                {/* Terms */}
                <div className="dreg-terms">
                  <input
                    type="checkbox"
                    id="dreg-agree"
                    checked={agreed}
                    onChange={e => setAgreed(e.target.checked)}
                  />
                  <label htmlFor="dreg-agree" className="dreg-terms-label">
                    I agree to the <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.
                    I confirm that all information provided is accurate.
                  </label>
                </div>

                {/* SUBMIT */}
                <div className="dreg-submit-wrap">
                  <button
                    type="submit"
                    className="dreg-btn-submit"
                    disabled={loading || !agreed}
                  >
                    {loading ? (
                      <span className="dreg-btn-label">Registering…</span>
                    ) : (
                      <>
                        <span className="dreg-btn-label">Register as Doctor</span>
                        <span className="dreg-btn-icon">→</span>
                      </>
                    )}
                  </button>

                  <p className="dreg-login-link">
                    Already registered? <a href="/login">Sign in to your dashboard</a>
                  </p>
                </div>

              </div>
            </form>

          </main>
        </div>

        {/* ── SUCCESS MODAL ── */}
        {showModal && (
          <div className="dreg-success-overlay">
            <div className="dreg-success-modal">
              <div className="dreg-success-ring">✅</div>
              <h2 className="dreg-success-title">Welcome aboard!</h2>
              <p className="dreg-success-sub">
                Your doctor profile has been created successfully.<br />
                Redirecting you to your dashboard…
              </p>
              <div className="dreg-redirect-bar">
                <div className="dreg-redirect-fill" />
              </div>
              <p className="dreg-redirect-text">Redirecting in 1 second…</p>
            </div>
          </div>
        )}

      </div>
    </>
  );
};

export default DoctorRegister;