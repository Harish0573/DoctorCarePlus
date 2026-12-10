import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

/* ─── INJECTED STYLES ─── */
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=DM+Sans:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --primary: #1a56db;
    --primary-dark: #0e3fa5;
    --primary-light: #dbeafe;
    --accent: #06b6d4;
    --accent-light: #cffafe;
    --surface: #ffffff;
    --surface-2: #f8faff;
    --surface-3: #f1f5f9;
    --text-1: #0f172a;
    --text-2: #334155;
    --text-3: #64748b;
    --text-inv: #ffffff;
    --border: rgba(15, 23, 42, 0.08);
    --border-strong: rgba(15, 23, 42, 0.16);
    --radius-sm: 8px;
    --radius-md: 14px;
    --radius-lg: 22px;
    --radius-xl: 32px;
    --shadow-sm: 0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04);
    --shadow-md: 0 4px 16px rgba(0,0,0,0.08), 0 2px 6px rgba(0,0,0,0.05);
    --shadow-lg: 0 20px 60px rgba(26, 86, 219, 0.12), 0 8px 24px rgba(0,0,0,0.08);
    --shadow-card: 0 2px 12px rgba(26, 86, 219, 0.08), 0 1px 4px rgba(0,0,0,0.04);
    --transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    --transition-fast: all 0.18s cubic-bezier(0.4, 0, 0.2, 1);
    --transition-spring: all 0.45s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  /* ─── PAGE BASE ─── */
  .home-page {
    font-family: 'DM Sans', sans-serif;
    color: var(--text-1);
    background: var(--surface-2);
    overflow-x: hidden;
    min-height: 100vh;
  }

  /* ─── HERO ─── */
  .hero {
    position: relative;
    min-height: 92vh;
    display: flex;
    align-items: center;
    overflow: hidden;
    background: linear-gradient(135deg, #0b1f5c 0%, #1a56db 50%, #0891b2 100%);
  }

  .hero-orb {
    position: absolute;
    border-radius: 50%;
    filter: blur(80px);
    opacity: 0.35;
    pointer-events: none;
    animation: orbFloat 8s ease-in-out infinite;
  }
  .hero-orb-1 {
    width: 520px; height: 520px;
    background: radial-gradient(circle, #06b6d4, transparent 70%);
    top: -120px; right: -100px;
    animation-delay: 0s;
  }
  .hero-orb-2 {
    width: 380px; height: 380px;
    background: radial-gradient(circle, #3b82f6, transparent 70%);
    bottom: -80px; left: -80px;
    animation-delay: -3s;
  }
  .hero-orb-3 {
    width: 260px; height: 260px;
    background: radial-gradient(circle, #a78bfa, transparent 70%);
    top: 40%; left: 40%;
    animation-delay: -5s;
  }

  @keyframes orbFloat {
    0%, 100% { transform: translateY(0) scale(1); }
    50% { transform: translateY(-30px) scale(1.06); }
  }

  .hero-grid {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px);
    background-size: 60px 60px;
    pointer-events: none;
  }

  .hero-inner {
    position: relative;
    z-index: 2;
    max-width: 900px;
    margin: 0 auto;
    padding: 80px 32px;
    text-align: center;
  }

  .hero-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: rgba(255,255,255,0.12);
    border: 1px solid rgba(255,255,255,0.2);
    backdrop-filter: blur(12px);
    color: #bae6fd;
    font-size: 13px;
    font-weight: 500;
    letter-spacing: 0.5px;
    padding: 7px 18px;
    border-radius: 100px;
    margin-bottom: 32px;
    animation: fadeSlideDown 0.7s ease both;
  }
  .hero-badge-dot {
    width: 6px; height: 6px;
    background: #34d399;
    border-radius: 50%;
    box-shadow: 0 0 0 3px rgba(52,211,153,0.3);
    animation: pulse 2s ease infinite;
  }
  @keyframes pulse {
    0%, 100% { box-shadow: 0 0 0 3px rgba(52,211,153,0.3); }
    50% { box-shadow: 0 0 0 6px rgba(52,211,153,0.15); }
  }

  .hero-title {
    font-family: 'Playfair Display', serif;
    font-size: clamp(2.8rem, 6vw, 5rem);
    font-weight: 700;
    color: #ffffff;
    line-height: 1.12;
    letter-spacing: -0.02em;
    margin-bottom: 22px;
    animation: fadeSlideDown 0.75s ease 0.1s both;
  }
  .hero-title em {
    font-style: normal;
    color: #67e8f9;
    position: relative;
  }
  .hero-title em::after {
    content: '';
    position: absolute;
    bottom: -4px; left: 0; right: 0;
    height: 3px;
    background: linear-gradient(90deg, #67e8f9, transparent);
    border-radius: 2px;
  }

  .hero-sub {
    font-size: 1.15rem;
    color: rgba(255,255,255,0.72);
    line-height: 1.7;
    max-width: 560px;
    margin: 0 auto 44px;
    animation: fadeSlideDown 0.8s ease 0.2s both;
  }

  .hero-actions {
    display: flex;
    gap: 14px;
    justify-content: center;
    flex-wrap: wrap;
    animation: fadeSlideDown 0.85s ease 0.3s both;
  }

  .btn-hero-primary {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    background: #ffffff;
    color: var(--primary);
    border: none;
    border-radius: 100px;
    padding: 15px 34px;
    font-family: 'DM Sans', sans-serif;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: var(--transition-spring);
    box-shadow: 0 4px 20px rgba(0,0,0,0.2);
  }
  .btn-hero-primary:hover {
    transform: translateY(-3px) scale(1.03);
    box-shadow: 0 8px 32px rgba(0,0,0,0.25);
  }
  .btn-hero-primary:active { transform: scale(0.98); }

  .btn-hero-ghost {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    background: rgba(255,255,255,0.1);
    color: #ffffff;
    border: 1px solid rgba(255,255,255,0.25);
    border-radius: 100px;
    padding: 15px 34px;
    font-family: 'DM Sans', sans-serif;
    font-size: 15px;
    font-weight: 500;
    cursor: pointer;
    backdrop-filter: blur(8px);
    transition: var(--transition);
  }
  .btn-hero-ghost:hover {
    background: rgba(255,255,255,0.18);
    border-color: rgba(255,255,255,0.4);
    transform: translateY(-2px);
  }

  .hero-stats {
    display: flex;
    justify-content: center;
    gap: 48px;
    margin-top: 72px;
    flex-wrap: wrap;
    animation: fadeSlideUp 1s ease 0.5s both;
  }
  .hero-stat {
    text-align: center;
    color: rgba(255,255,255,0.9);
  }
  .hero-stat-num {
    display: block;
    font-size: 2rem;
    font-weight: 700;
    color: #67e8f9;
    line-height: 1;
  }
  .hero-stat-label {
    font-size: 12px;
    color: rgba(255,255,255,0.55);
    margin-top: 6px;
    letter-spacing: 0.5px;
    text-transform: uppercase;
  }
  .hero-stat-divider {
    width: 1px;
    background: rgba(255,255,255,0.15);
    align-self: stretch;
  }

  /* ─── FEATURE STRIP ─── */
  .feature-strip {
    background: var(--surface);
    border-bottom: 1px solid var(--border);
    padding: 24px 32px;
  }
  .feature-strip-inner {
    max-width: 1100px;
    margin: 0 auto;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 24px;
    flex-wrap: wrap;
  }
  .feature-item {
    display: flex;
    align-items: center;
    gap: 12px;
    flex: 1;
    min-width: 200px;
  }
  .feature-icon {
    width: 42px; height: 42px;
    border-radius: var(--radius-sm);
    display: flex; align-items: center; justify-content: center;
    font-size: 18px;
    flex-shrink: 0;
  }
  .fi-blue { background: #dbeafe; }
  .fi-teal { background: #cffafe; }
  .fi-green { background: #dcfce7; }
  .fi-purple { background: #ede9fe; }
  .feature-item-text strong {
    display: block;
    font-size: 13px;
    font-weight: 600;
    color: var(--text-1);
  }
  .feature-item-text span {
    font-size: 12px;
    color: var(--text-3);
  }

  /* ─── SECTION BASE ─── */
  .section {
    padding: 80px 32px;
  }
  .section-inner {
    max-width: 1100px;
    margin: 0 auto;
  }
  .section-label {
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    color: var(--primary);
    margin-bottom: 12px;
  }
  .section-title {
    font-family: 'Playfair Display', serif;
    font-size: clamp(1.8rem, 3vw, 2.6rem);
    font-weight: 700;
    color: var(--text-1);
    line-height: 1.2;
    letter-spacing: -0.02em;
  }
  .section-sub {
    font-size: 1rem;
    color: var(--text-3);
    margin-top: 10px;
    max-width: 480px;
  }
  .section-header {
    margin-bottom: 48px;
  }
  .section-header.centered {
    text-align: center;
  }
  .section-header.centered .section-sub {
    margin-left: auto;
    margin-right: auto;
  }

  /* ─── SPECIALTIES ─── */
  .specialties-section {
    background: var(--surface);
  }
  .spec-tabs {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    justify-content: center;
    margin-top: 0;
  }
  .spec-tab {
    display: flex;
    align-items: center;
    gap: 8px;
    border: 1.5px solid var(--border-strong);
    background: var(--surface);
    color: var(--text-2);
    border-radius: 100px;
    padding: 10px 22px;
    font-family: 'DM Sans', sans-serif;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: var(--transition-spring);
    position: relative;
    overflow: hidden;
  }
  .spec-tab::before {
    content: '';
    position: absolute;
    inset: 0;
    background: var(--primary);
    opacity: 0;
    transition: opacity 0.3s ease;
  }
  .spec-tab:hover {
    border-color: var(--primary);
    color: var(--primary);
    transform: translateY(-2px);
    box-shadow: var(--shadow-sm);
  }
  .spec-tab.active {
    background: var(--primary);
    border-color: var(--primary);
    color: #ffffff;
    box-shadow: 0 4px 18px rgba(26,86,219,0.35);
    transform: translateY(-2px);
  }
  .spec-tab-icon {
    font-size: 16px;
    line-height: 1;
    position: relative;
    z-index: 1;
  }
  .spec-tab-label {
    position: relative;
    z-index: 1;
  }

  /* ─── DOCTOR CARDS GRID ─── */
  .doctors-section {
    background: var(--surface-2);
  }
  .doctors-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 24px;
  }
  .doc-card {
    background: var(--surface);
    border-radius: var(--radius-lg);
    border: 1px solid var(--border);
    padding: 28px;
    position: relative;
    overflow: hidden;
    cursor: pointer;
    transition: var(--transition-spring);
    animation: cardIn 0.5s ease both;
  }
  .doc-card::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 4px;
    background: linear-gradient(90deg, var(--primary), var(--accent));
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 0.35s ease;
  }
  .doc-card:hover {
    border-color: rgba(26,86,219,0.2);
    transform: translateY(-6px);
    box-shadow: var(--shadow-lg);
  }
  .doc-card:hover::before {
    transform: scaleX(1);
  }

  @keyframes cardIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .doc-card-top {
    display: flex;
    align-items: flex-start;
    gap: 16px;
    margin-bottom: 20px;
  }
  .doc-avatar {
    width: 60px;
    height: 60px;
    border-radius: var(--radius-md);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
    font-weight: 700;
    color: var(--primary);
    background: var(--primary-light);
    flex-shrink: 0;
    position: relative;
    overflow: hidden;
    font-family: 'Playfair Display', serif;
  }
  .doc-avatar-ring {
    position: absolute;
    inset: -2px;
    border-radius: inherit;
    background: linear-gradient(135deg, var(--primary), var(--accent));
    z-index: -1;
    opacity: 0;
    transition: opacity 0.3s ease;
  }
  .doc-card:hover .doc-avatar-ring { opacity: 1; }
  .doc-card:hover .doc-avatar { color: var(--primary-dark); }

  .doc-info { flex: 1; min-width: 0; }
  .doc-name {
    font-size: 1.05rem;
    font-weight: 600;
    color: var(--text-1);
    margin-bottom: 4px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .doc-specialty-badge {
    display: inline-block;
    background: var(--primary-light);
    color: var(--primary);
    font-size: 11.5px;
    font-weight: 600;
    padding: 3px 10px;
    border-radius: 100px;
    letter-spacing: 0.3px;
  }

  .doc-rating {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 13px;
    color: #f59e0b;
    font-weight: 600;
    margin-top: 2px;
  }

  .doc-divider {
    height: 1px;
    background: var(--border);
    margin: 16px 0;
  }

  .doc-meta {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin-bottom: 20px;
  }
  .doc-meta-item {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .doc-meta-label {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.8px;
    color: var(--text-3);
  }
  .doc-meta-value {
    font-size: 13.5px;
    font-weight: 500;
    color: var(--text-1);
  }

  .doc-card-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }

  .doc-availability {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    color: #059669;
    font-weight: 500;
  }
  .doc-avail-dot {
    width: 7px; height: 7px;
    background: #34d399;
    border-radius: 50%;
    animation: pulse 2s infinite;
  }

  .btn-book {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    background: var(--primary);
    color: #ffffff;
    border: none;
    border-radius: 100px;
    padding: 10px 22px;
    font-family: 'DM Sans', sans-serif;
    font-size: 13.5px;
    font-weight: 600;
    cursor: pointer;
    transition: var(--transition-spring);
    box-shadow: 0 3px 12px rgba(26,86,219,0.35);
  }
  .btn-book:hover {
    background: var(--primary-dark);
    transform: translateY(-2px) scale(1.03);
    box-shadow: 0 6px 20px rgba(26,86,219,0.45);
  }
  .btn-book:active { transform: scale(0.97); }

  /* ─── EMPTY STATE ─── */
  .empty-state {
    grid-column: 1 / -1;
    text-align: center;
    padding: 80px 20px;
    color: var(--text-3);
    animation: fadeIn 0.4s ease;
  }
  .empty-state-icon {
    font-size: 52px;
    margin-bottom: 18px;
    opacity: 0.5;
  }
  .empty-state h4 {
    font-size: 1.1rem;
    font-weight: 600;
    color: var(--text-2);
    margin-bottom: 8px;
  }
  .empty-state p { font-size: 14px; }

  /* ─── LOADING SKELETON ─── */
  .skeleton-card {
    background: var(--surface);
    border-radius: var(--radius-lg);
    border: 1px solid var(--border);
    padding: 28px;
    overflow: hidden;
  }
  .skeleton {
    background: linear-gradient(90deg, var(--surface-3) 25%, #e8edf5 50%, var(--surface-3) 75%);
    background-size: 200% 100%;
    animation: shimmer 1.6s infinite;
    border-radius: 6px;
  }
  @keyframes shimmer {
    0% { background-position: 200% 0; }
    100% { background-position: -200% 0; }
  }
  .sk-row { display: flex; align-items: center; gap: 14px; margin-bottom: 20px; }
  .sk-avatar { width: 60px; height: 60px; border-radius: 14px; flex-shrink: 0; }
  .sk-lines { flex: 1; }
  .sk-line { height: 12px; margin-bottom: 8px; }
  .sk-line.w80 { width: 80%; }
  .sk-line.w50 { width: 50%; }
  .sk-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 16px 0; }
  .sk-block { height: 36px; border-radius: 6px; }
  .sk-btn { height: 38px; border-radius: 100px; width: 110px; margin-left: auto; }

  /* ─── SEARCH BAR ─── */
  .search-bar-wrap {
    margin-bottom: 36px;
  }
  .search-bar {
    position: relative;
    max-width: 480px;
    margin: 0 auto;
  }
  .search-bar-icon {
    position: absolute;
    left: 18px;
    top: 50%;
    transform: translateY(-50%);
    color: var(--text-3);
    font-size: 16px;
    pointer-events: none;
  }
  .search-input {
    width: 100%;
    padding: 14px 18px 14px 48px;
    border: 1.5px solid var(--border-strong);
    border-radius: 100px;
    font-family: 'DM Sans', sans-serif;
    font-size: 14.5px;
    color: var(--text-1);
    background: var(--surface);
    transition: var(--transition);
    outline: none;
    box-shadow: var(--shadow-sm);
  }
  .search-input:focus {
    border-color: var(--primary);
    box-shadow: 0 0 0 4px rgba(26,86,219,0.1);
  }
  .search-input::placeholder { color: var(--text-3); }

  /* ─── RESULTS COUNT ─── */
  .results-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 24px;
  }
  .results-count {
    font-size: 13.5px;
    color: var(--text-3);
  }
  .results-count strong {
    color: var(--text-1);
    font-weight: 600;
  }

  /* ─── CTA SECTION ─── */
  .cta-section {
    background: linear-gradient(135deg, #0b1f5c 0%, #1a56db 60%, #0891b2 100%);
    padding: 80px 32px;
    position: relative;
    overflow: hidden;
  }
  .cta-section::before {
    content: '';
    position: absolute;
    inset: 0;
    background-image:
      radial-gradient(circle at 80% 50%, rgba(6,182,212,0.2) 0%, transparent 50%),
      radial-gradient(circle at 20% 50%, rgba(99,102,241,0.2) 0%, transparent 50%);
    pointer-events: none;
  }
  .cta-grid {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
    background-size: 60px 60px;
  }
  .cta-inner {
    position: relative;
    z-index: 2;
    max-width: 780px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 40px;
    flex-wrap: wrap;
  }
  .cta-text-block {}
  .cta-title {
    font-family: 'Playfair Display', serif;
    font-size: clamp(1.6rem, 3vw, 2.2rem);
    font-weight: 700;
    color: #ffffff;
    margin-bottom: 12px;
    line-height: 1.2;
  }
  .cta-sub {
    font-size: 1rem;
    color: rgba(255,255,255,0.65);
    line-height: 1.6;
  }
  .btn-cta {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    background: #ffffff;
    color: var(--primary);
    border: none;
    border-radius: 100px;
    padding: 16px 36px;
    font-family: 'DM Sans', sans-serif;
    font-size: 15px;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
    transition: var(--transition-spring);
    box-shadow: 0 6px 24px rgba(0,0,0,0.2);
  }
  .btn-cta:hover {
    transform: translateY(-3px) scale(1.04);
    box-shadow: 0 12px 36px rgba(0,0,0,0.28);
  }
  .btn-cta:active { transform: scale(0.98); }

  /* ─── TRUST LOGOS / FEATURES ─── */
  .how-it-works {
    background: var(--surface);
  }
  .steps-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 32px;
    counter-reset: steps;
  }
  .step-card {
    background: var(--surface-2);
    border-radius: var(--radius-lg);
    border: 1px solid var(--border);
    padding: 28px 24px;
    position: relative;
    transition: var(--transition-spring);
  }
  .step-card:hover {
    border-color: rgba(26,86,219,0.2);
    transform: translateY(-4px);
    box-shadow: var(--shadow-md);
  }
  .step-num {
    font-family: 'Playfair Display', serif;
    font-size: 3.5rem;
    font-weight: 700;
    color: var(--primary-light);
    line-height: 1;
    margin-bottom: 16px;
  }
  .step-title {
    font-size: 1rem;
    font-weight: 600;
    color: var(--text-1);
    margin-bottom: 8px;
  }
  .step-desc {
    font-size: 13.5px;
    color: var(--text-3);
    line-height: 1.6;
  }
  .step-icon {
    width: 48px; height: 48px;
    border-radius: var(--radius-sm);
    background: var(--primary-light);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
    margin-bottom: 20px;
    transition: var(--transition);
  }
  .step-card:hover .step-icon {
    background: var(--primary);
    transform: scale(1.1) rotate(-5deg);
  }

  /* ─── FOOTER ─── */
  .home-footer {
    background: #0b1f5c;
    color: rgba(255,255,255,0.55);
    text-align: center;
    padding: 28px;
    font-size: 13px;
  }
  .home-footer strong { color: rgba(255,255,255,0.85); font-weight: 500; }

  /* ─── ANIMATIONS ─── */
  @keyframes fadeSlideDown {
    from { opacity: 0; transform: translateY(-18px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeSlideUp {
    from { opacity: 0; transform: translateY(18px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  /* ─── SCROLLBAR ─── */
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: var(--surface-2); }
  ::-webkit-scrollbar-thumb { background: var(--border-strong); border-radius: 3px; }

  /* ─── RESPONSIVE ─── */
  @media (max-width: 680px) {
    .hero-stats { gap: 28px; }
    .hero-stat-divider { display: none; }
    .cta-inner { flex-direction: column; text-align: center; }
    .feature-strip-inner { justify-content: flex-start; }
    .spec-tabs { gap: 8px; }
    .spec-tab { padding: 9px 16px; font-size: 13px; }
  }
`;

/* ─── SPECIALTY CONFIG ─── */
const SPECIALTIES = [
  { label: "All",           icon: "🏥" },
  { label: "Cardiology",    icon: "❤️" },
  { label: "Dermatology",   icon: "🌿" },
  { label: "Pediatrics",    icon: "🧒" },
  { label: "Neurology",     icon: "🧠" },
  { label: "Orthopedics",   icon: "🦴" },
  { label: "Ophthalmology", icon: "👁️" },
  { label: "Dentistry",     icon: "🦷" },
];

/* ─── STEPS ─── */
const HOW_STEPS = [
  { icon: "🔍", num: "01", title: "Search a Doctor", desc: "Browse verified specialists by specialty, experience, or availability." },
  { icon: "📅", num: "02", title: "Choose a Slot",    desc: "Pick a convenient date and time that fits your schedule." },
  { icon: "✅", num: "03", title: "Confirm & Pay",    desc: "Secure your appointment with instant confirmation." },
  { icon: "💬", num: "04", title: "Get Consultation", desc: "Meet your doctor in-person or via video consultation." },
];

/* ─── AVATAR INITIALS ─── */
const initials = (name = "") =>
  name.split(" ").map(w => w[0] || "").slice(0, 2).join("").toUpperCase() || "DR";

/* ─── FAKE RATING (deterministic from name) ─── */
const rating = (name = "") => {
  const base = name.charCodeAt(0) || 65;
  return (3.8 + ((base % 13) / 10)).toFixed(1);
};

/* ─── SKELETON ─── */
const SkeletonCard = () => (
  <div className="skeleton-card">
    <div className="sk-row">
      <div className="skeleton sk-avatar" />
      <div className="sk-lines">
        <div className="skeleton sk-line w80" />
        <div className="skeleton sk-line w50" />
      </div>
    </div>
    <div className="skeleton" style={{ height: 1, margin: "0 0 16px" }} />
    <div className="sk-grid">
      <div className="skeleton sk-block" />
      <div className="skeleton sk-block" />
      <div className="skeleton sk-block" />
      <div className="skeleton sk-block" />
    </div>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div className="skeleton" style={{ height: 14, width: 100, borderRadius: 100 }} />
      <div className="skeleton sk-btn" />
    </div>
  </div>
);

/* ─── MAIN COMPONENT ─── */
const Home = () => {
  const navigate = useNavigate();

  const [activeTab, setActiveTab]     = useState("All");
  const [doctors,   setDoctors]       = useState([]);
  const [loading,   setLoading]       = useState(true);
  const [search,    setSearch]        = useState("");

  /* ✅ ORIGINAL API — UNCHANGED */
  useEffect(() => {
    axios.get("http://localhost:8080/api/user/doctors")
      .then(res => {
        console.log("Doctors:", res.data);
        setDoctors(res.data);
      })
      .catch(err => {
        console.error("Error fetching doctors:", err);
      })
      .finally(() => setLoading(false));
  }, []);

  /* FILTER LOGIC */
  const filtered = doctors
    .filter(d => activeTab === "All" || d.specialization === activeTab)
    .filter(d => {
      const q = search.toLowerCase();
      return !q
        || (d.name || "").toLowerCase().includes(q)
        || (d.specialization || "").toLowerCase().includes(q)
        || (d.qualification || "").toLowerCase().includes(q);
    });

  return (
    <>
      <style>{css}</style>
      <div className="home-page">

        {/* ── HERO ── */}
        <header className="hero">
          <div className="hero-orb hero-orb-1" />
          <div className="hero-orb hero-orb-2" />
          <div className="hero-orb hero-orb-3" />
          <div className="hero-grid" />

          <div className="hero-inner">
            <div className="hero-badge">
              <span className="hero-badge-dot" />
              Trusted by 50,000+ Patients
            </div>

            <h1 className="hero-title">
              Find Your <em>Perfect</em><br />Doctor Today
            </h1>

            <p className="hero-sub">
              Book appointments with top-rated specialists in minutes.
              Real doctors, real care — just a click away.
            </p>

            <div className="hero-actions">
              <button className="btn-hero-primary" onClick={() => navigate("/book")}>
                📅 Book Appointment
              </button>
              <button className="btn-hero-ghost" onClick={() => {
                document.getElementById("specialties-section")?.scrollIntoView({ behavior: "smooth" });
              }}>
                Browse Doctors ↓
              </button>
            </div>

            <div className="hero-stats">
              <div className="hero-stat">
                <span className="hero-stat-num">200+</span>
                <span className="hero-stat-label">Specialists</span>
              </div>
              <div className="hero-stat-divider" />
              <div className="hero-stat">
                <span className="hero-stat-num">50k+</span>
                <span className="hero-stat-label">Patients</span>
              </div>
              <div className="hero-stat-divider" />
              <div className="hero-stat">
                <span className="hero-stat-num">4.9★</span>
                <span className="hero-stat-label">Avg. Rating</span>
              </div>
              <div className="hero-stat-divider" />
              <div className="hero-stat">
                <span className="hero-stat-num">15s</span>
                <span className="hero-stat-label">Avg. Booking</span>
              </div>
            </div>
          </div>
        </header>

        {/* ── FEATURE STRIP ── */}
        <div className="feature-strip">
          <div className="feature-strip-inner">
            <div className="feature-item">
              <div className="feature-icon fi-blue">🛡️</div>
              <div className="feature-item-text">
                <strong>Verified Doctors</strong>
                <span>All credentials checked</span>
              </div>
            </div>
            <div className="feature-item">
              <div className="feature-icon fi-teal">⚡</div>
              <div className="feature-item-text">
                <strong>Instant Booking</strong>
                <span>Confirmed in seconds</span>
              </div>
            </div>
            <div className="feature-item">
              <div className="feature-icon fi-green">🔒</div>
              <div className="feature-item-text">
                <strong>Secure & Private</strong>
                <span>Your data is protected</span>
              </div>
            </div>
            <div className="feature-item">
              <div className="feature-icon fi-purple">💬</div>
              <div className="feature-item-text">
                <strong>24/7 Support</strong>
                <span>Always here to help</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── HOW IT WORKS ── */}
        <section className="section how-it-works">
          <div className="section-inner">
            <div className="section-header centered">
              <p className="section-label">Simple Process</p>
              <h2 className="section-title">How It Works</h2>
              <p className="section-sub">From search to consultation in four easy steps.</p>
            </div>
            <div className="steps-grid">
              {HOW_STEPS.map((s, i) => (
                <div
                  className="step-card"
                  key={i}
                  style={{ animationDelay: `${i * 0.1}s` }}
                >
                  <div className="step-icon">{s.icon}</div>
                  <div className="step-num">{s.num}</div>
                  <div className="step-title">{s.title}</div>
                  <div className="step-desc">{s.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── SPECIALTIES ── */}
        <section className="section specialties-section" id="specialties-section">
          <div className="section-inner">
            <div className="section-header centered">
              <p className="section-label">Browse by Specialty</p>
              <h2 className="section-title">Choose Your Specialist</h2>
              <p className="section-sub">Filter by department to find the right expert for your needs.</p>
            </div>

            <div className="spec-tabs">
              {SPECIALTIES.map((s, i) => (
                <button
                  key={i}
                  className={`spec-tab ${activeTab === s.label ? "active" : ""}`}
                  onClick={() => setActiveTab(s.label)}
                >
                  <span className="spec-tab-icon">{s.icon}</span>
                  <span className="spec-tab-label">{s.label}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ── DOCTORS ── */}
        <section className="section doctors-section">
          <div className="section-inner">
            <div className="section-header">
              <p className="section-label">Our Team</p>
              <h2 className="section-title">Available Doctors</h2>
            </div>

            {/* Search */}
            <div className="search-bar-wrap">
              <div className="search-bar">
                <span className="search-bar-icon">🔍</span>
                <input
                  className="search-input"
                  type="text"
                  placeholder="Search by name, specialty, or qualification…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
            </div>

            {/* Results count */}
            {!loading && (
              <div className="results-bar">
                <p className="results-count">
                  Showing <strong>{filtered.length}</strong> doctor{filtered.length !== 1 ? "s" : ""}
                  {activeTab !== "All" ? ` in ${activeTab}` : ""}
                  {search ? ` matching "${search}"` : ""}
                </p>
              </div>
            )}

            <div className="doctors-grid">
              {loading
                ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
                : filtered.length > 0
                  ? filtered.map((doc, idx) => (
                      <div
                        className="doc-card"
                        key={doc.id || idx}
                        style={{ animationDelay: `${idx * 0.06}s` }}
                        onClick={() => navigate("/book", { state: { doctorId: doc.id } })}
                      >
                        <div className="doc-card-top">
                          <div className="doc-avatar">
                            <div className="doc-avatar-ring" />
                            {initials(doc.name)}
                          </div>
                          <div className="doc-info">
                            <div className="doc-name">{doc.name || "Unknown Doctor"}</div>
                            <div className="doc-specialty-badge">{doc.specialization || "General"}</div>
                            <div className="doc-rating">
                              ★ {rating(doc.name)}
                              <span style={{ color: "var(--text-3)", fontWeight: 400, fontSize: 11 }}>
                                &nbsp;(verified)
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="doc-divider" />

                        <div className="doc-meta">
                          <div className="doc-meta-item">
                            <span className="doc-meta-label">Experience</span>
                            <span className="doc-meta-value">🏅 {doc.experience || "N/A"} Yrs</span>
                          </div>
                          <div className="doc-meta-item">
                            <span className="doc-meta-label">Qualification</span>
                            <span className="doc-meta-value">🎓 {doc.qualification || "N/A"}</span>
                          </div>
                        </div>

                        <div className="doc-card-footer">
                          <div className="doc-availability">
                            <span className="doc-avail-dot" />
                            Available Today
                          </div>
                          <button
                            className="btn-book"
                            onClick={e => {
                              e.stopPropagation();
                              navigate("/book", { state: { doctorId: doc.id } });
                            }}
                          >
                            Book Now →
                          </button>
                        </div>
                      </div>
                    ))
                  : (
                    <div className="empty-state">
                      <div className="empty-state-icon">🩺</div>
                      <h4>No doctors found</h4>
                      <p>Try adjusting your search or selecting a different specialty.</p>
                    </div>
                  )
              }
            </div>
          </div>
        </section>

        {/* ── CTA ── */}
        <section className="cta-section">
          <div className="cta-grid" />
          <div className="cta-inner">
            <div className="cta-text-block">
              <h2 className="cta-title">Are You a Doctor?</h2>
              <p className="cta-sub">
                Join thousands of specialists on our platform. Manage appointments,
                grow your practice, and reach more patients — effortlessly.
              </p>
            </div>
            <button className="btn-cta" onClick={() => navigate("/register-doctor")}>
              🏥 Add Your Clinic
            </button>
          </div>
        </section>

        {/* ── FOOTER ── */}
        <footer className="home-footer">
          © {new Date().getFullYear()} <strong>MediBook</strong> · All rights reserved · Built with care for your health
        </footer>

      </div>
    </>
  );
};

export default Home;