<?php
$apkDownloadUrl = 'https://github.com/Suruizzzzzz/civentral-apps/releases/download/v1.0.0/civentral-v1.1.0-preview.apk';
$apkFilename = 'civentral-v1.1.0-preview.apk';
?>
<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Civentral</title>
  <link rel="icon" type="image/png" href="assets/images/logo.png">
  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
  <!--  Palette -->
  <style type="text/tailwindcss">
    @custom-variant dark (&:where(.dark, .dark *));
    @theme {
      --color-brand-light: #EEF5FF;
      --color-brand-border: #B4D4FF;
      --color-brand-medium: #86B6F6;
      --color-brand-dark: #176B87;
    }
  </style>
  <!-- fonts -->
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <link rel="stylesheet" href="assets/css/index.css?v=<?= filemtime(__DIR__ . '/assets/css/index.css') ?>">
  <style>
    html, body {
      overflow-x: clip;
      max-width: 100%;
    }
    html.theme-ready body,
    html.theme-ready header,
    html.theme-ready nav,
    html.theme-ready section,
    html.theme-ready footer,
    html.theme-ready article,
    html.theme-ready input,
    html.theme-ready button,
    html.theme-ready a,
    html.theme-ready .rounded-xl,
    html.theme-ready .rounded-2xl,
    html.theme-ready .rounded-3xl {
      transition: background-color 0.28s ease, color 0.28s ease, border-color 0.28s ease, box-shadow 0.28s ease, transform 0.25s ease;
    }
    html.theme-ready #carouselTrack {
      transition: transform 1s ease-in-out;
    }
    html.theme-ready #mobileAppThreeCanvas {
      transition: none;
    }
    #themeToggleIcon,
    #navThemeToggleIcon {
      transition: transform 0.25s ease, opacity 0.2s ease, color 0.2s ease;
    }
    #mainNavbar #navThemeToggleBtn {
      display: none;
    }
    #mainNavbar.is-scrolled {
      background-color: rgba(255, 255, 255, 0.88);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-bottom-color: rgba(226, 232, 240, 0.8);
      box-shadow: 0 1px 3px 0 rgba(15, 23, 42, 0.08), 0 1px 2px -1px rgba(15, 23, 42, 0.06);
    }
    html.dark #mainNavbar.is-scrolled {
      background-color: rgba(11, 17, 32, 0.88);
      border-bottom-color: rgba(30, 41, 59, 0.8);
      box-shadow: 0 4px 12px -2px rgba(0, 0, 0, 0.45);
    }
    #mainNavbar.is-scrolled #navThemeToggleBtn {
      display: inline-flex;
    }

    /* Mobile menu dropdown fix: ensure it appears above other content */
    #mobileMenu {
      position: absolute;
      top: 100%;
      left: 0;
      right: 0;
      z-index: 50;
      background: inherit;
      box-shadow: 0 8px 16px -4px rgba(15, 23, 42, 0.15);
    }
    html.dark #mobileMenu {
      box-shadow: 0 8px 16px -4px rgba(0, 0, 0, 0.4);
    }
    /* When menu is open, ensure nav allows overflow */
    #mainNavbar.menu-open {
      overflow: visible;
    }
    html.theme-transitioning,
    html.theme-transitioning *,
    html.theme-transitioning *::before,
    html.theme-transitioning *::after {
      transition: none !important;
    }
    ::view-transition-old(root),
    ::view-transition-new(root) {
      animation: none;
      mix-blend-mode: normal;
    }
    ::view-transition-old(root) {
      z-index: 1;
    }
    ::view-transition-new(root) {
      z-index: 9999;
    }

    /* ─── Citizen Guide Phone Showcase ─────────────────────────────── */

    :root {
      --brand-blue: #0284c7;
      --accent: #0284c7;
    }
    html.dark {
      --brand-blue: #38bdf8;
      --accent: #38bdf8;
    }

    /* Breathing ambient glow (scale-only so wrapper translate + step opacity stay intact) */
    @keyframes civ-breathe {
      0%, 100% { opacity: 0.72; transform: scale(0.95); }
      50%       { opacity: 1;    transform: scale(1.08); }
    }
    @keyframes civ-breathe-b {
      0%, 100% { opacity: 0.95; transform: scale(1.05); }
      50%       { opacity: 0.65; transform: scale(0.94); }
    }

    /* Showcase card wrapper */
    #phoneShowcaseCard {
      position: relative;
      overflow: hidden;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 1.5rem;
      padding: 2rem 2.5rem;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 560px;
      --civ-step-a: 1;
      --civ-step-b: 0.85;
    }
    html.dark #phoneShowcaseCard {
      background: #111827;
      border-color: #1e293b;
    }

    /* Subtle ambient spotlight shift across steps 01–05 */
    #phoneShowcaseCard[data-step="0"] { --civ-step-a: 1.00; --civ-step-b: 0.75; }
    #phoneShowcaseCard[data-step="1"] { --civ-step-a: 0.90; --civ-step-b: 1.05; }
    #phoneShowcaseCard[data-step="2"] { --civ-step-a: 1.18; --civ-step-b: 0.85; }
    #phoneShowcaseCard[data-step="3"] { --civ-step-a: 0.85; --civ-step-b: 1.22; }
    #phoneShowcaseCard[data-step="4"] { --civ-step-a: 1.12; --civ-step-b: 1.30; }

    /* Clipped background stage for blurred glows */
    .civ-stage-bg {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      overflow: hidden;
      pointer-events: none;
      z-index: 0;
    }

    /* Full-bleed waving dot-matrix canvas behind phone frame */
    #phoneMeshCanvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 0;
    }

    /* Ambient glow orb wrappers handle position + mode/step opacity transitions */
    .civ-glow-wrap {
      position: absolute;
      top: 50%; left: 50%;
      pointer-events: none;
      transition: opacity 550ms ease;
    }
    .civ-glow-wrap-a {
      width: 280px; height: 280px;
      transform: translate(-56%, -60%);
      opacity: calc(0.12 * var(--civ-step-a));
    }
    html.dark .civ-glow-wrap-a {
      opacity: calc(0.24 * var(--civ-step-a));
    }
    .civ-glow-wrap-b {
      width: 230px; height: 230px;
      transform: translate(-28%, -32%);
      opacity: calc(0.14 * var(--civ-step-b));
    }
    html.dark .civ-glow-wrap-b {
      opacity: calc(0.20 * var(--civ-step-b));
    }

    /* Inner orb elements run breathing keyframes */
    .civ-glow-a,
    .civ-glow-b {
      width: 100%; height: 100%;
      border-radius: 50%;
    }
    .civ-glow-a {
      background: radial-gradient(circle, #176b87 0%, transparent 70%);
      filter: blur(56px);
      animation: civ-breathe 10s ease-in-out infinite;
    }
    .civ-glow-b {
      background: radial-gradient(circle, #38bdf8 0%, transparent 70%);
      filter: blur(52px);
      animation: civ-breathe-b 10s ease-in-out infinite;
    }

    /* Phone bezel metallic/glass rim — modern mobile aspect ratio 9:19.5 */
    #phoneBezel {
      position: relative;
      width: 270px;
      aspect-ratio: 9 / 19.5;
      max-width: 290px;
      border-radius: 2.4rem;
      box-shadow:
        0 0 0 6px #334155,
        0 0 0 7px rgba(255,255,255,.10),
        0 24px 60px rgba(0,0,0,.35),
        inset 0 1px 0 rgba(255,255,255,.18);
      background: #ffffff;
      overflow: hidden;
      z-index: 1;
    }

    /* Workflow screens - fill bezel with top safe-area clearance for notch */
    .workflow-screen {
      position: absolute;
      inset: 0;
      padding-top: 1.5rem; /* pt-6 equivalent — clears the notch */
      background: #ffffff;
    }
    .workflow-screen img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      object-position: top;
      display: block;
    }
    html:not(.dark) #phoneBezel {
      box-shadow:
        0 0 0 6px #94a3b8,
        0 0 0 7px rgba(255,255,255,.65),
        0 24px 60px rgba(15,23,42,.18),
        inset 0 1px 0 rgba(255,255,255,.70);
    }

    /* Step controls pill — centered below phone */
    #workflowControlsPill {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    #workflowControlsPill button {
      background: rgba(248,250,252,.92);
      border: 1px solid #e2e8f0;
      border-radius: 9999px;
      box-shadow: 0 1px 4px rgba(15,23,42,.08);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
    }
    html.dark #workflowControlsPill button {
      background: rgba(15,23,42,.85);
      border-color: #334155;
      box-shadow: 0 1px 6px rgba(0,0,0,.35);
    }
    #workflowCounter {
      background: transparent !important;
      border: none !important;
      box-shadow: none !important;
    }
  </style>
  <script>
    (function() {
      const savedTheme = localStorage.getItem('civentral_theme');
      if (savedTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      window.syncPublicThemeUI = function() {
        const isDark = document.documentElement.classList.contains('dark');
        const icon = document.getElementById('themeToggleIcon');
        const navIcon = document.getElementById('navThemeToggleIcon');
        if (icon) {
          icon.className = isDark
            ? 'fa-solid fa-sun text-xs text-amber-400 rotate-180'
            : 'fa-solid fa-moon text-xs text-slate-300 rotate-0';
        }
        if (navIcon) {
          navIcon.className = isDark
            ? 'fa-solid fa-sun text-sm text-amber-400 rotate-180'
            : 'fa-solid fa-moon text-sm text-slate-600 rotate-0';
        }
      };
      window.togglePublicTheme = function(e) {
        const applyTheme = function() {
          const isDark = document.documentElement.classList.contains('dark');
          if (isDark) {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('civentral_theme', 'light');
          } else {
            document.documentElement.classList.add('dark');
            localStorage.setItem('civentral_theme', 'dark');
          }
          window.syncPublicThemeUI();
          window.dispatchEvent(new Event('civentralThemeChanged'));
        };

        const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!document.startViewTransition || reducedMotion) {
          applyTheme();
          return;
        }

        let x = window.innerWidth / 2;
        let y = window.innerHeight / 2;
        if (e && typeof e.clientX === 'number' && (e.clientX !== 0 || e.clientY !== 0)) {
          x = e.clientX;
          y = e.clientY;
        } else {
          const candidates = [
            e && e.currentTarget,
            document.getElementById('navThemeToggleBtn'),
            document.getElementById('themeToggleBtn')
          ];
          for (let i = 0; i < candidates.length; i++) {
            const btn = candidates[i];
            if (btn && btn.getBoundingClientRect) {
              const rect = btn.getBoundingClientRect();
              if (rect.width > 0 || rect.height > 0) {
                x = rect.left + rect.width / 2;
                y = rect.top + rect.height / 2;
                break;
              }
            }
          }
        }

        const endRadius = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y)
        );

        document.documentElement.classList.add('theme-transitioning');
        const transition = document.startViewTransition(applyTheme);
        window.__civentralThemeTransition = transition;

        transition.ready.then(function() {
          document.documentElement.animate(
            {
              clipPath: [
                'circle(0px at ' + x + 'px ' + y + 'px)',
                'circle(' + endRadius + 'px at ' + x + 'px ' + y + 'px)'
              ]
            },
            {
              duration: 500,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)'
            }
          );
        }).catch(function() {});

        transition.finished.finally(function() {
          if (window.__civentralThemeTransition === transition) {
            document.documentElement.classList.remove('theme-transitioning');
          }
        });
      };
      requestAnimationFrame(function() {
        requestAnimationFrame(function() {
          document.documentElement.classList.add('theme-ready');
        });
      });
    })();
  </script>
</head>
<body class="bg-[#F8FAFC] dark:bg-[#0B1120] font-sans antialiased text-[#0F172A] dark:text-[#F8FAFC]">

  <!-- Top Utility Bar (Non-Sticky, scrolls away naturally) -->
  <div id="topUtilityBar" class="bg-[#0F172A] dark:bg-[#060A15] text-white text-xs px-4 sm:px-6 py-2 flex flex-col sm:flex-row items-center justify-between border-b border-slate-800 gap-1.5 sm:gap-2 relative z-50">
    <div class="flex items-center space-x-2 font-mono text-[11px] sm:text-xs text-slate-300 text-center sm:text-left">
      <i class="fa-solid fa-calendar-day text-brand-medium shrink-0"></i>
      <span id="liveClock">Loading Date &amp; Time...</span>
    </div>
    <div class="flex items-center gap-4 sm:gap-3 text-[11px] font-bold tracking-wider">
      <div class="flex items-center space-x-2">
        <button type="button" onclick="changeLanguage('en')" id="lang-en" class="py-1 px-1.5 text-white hover:text-brand-medium transition cursor-pointer touch-manipulation">ENGLISH</button>
        <span class="text-slate-600">|</span>
        <button type="button" onclick="changeLanguage('tl')" id="lang-tl" class="py-1 px-1.5 text-slate-400 hover:text-brand-medium transition cursor-pointer touch-manipulation">TAGALOG</button>
      </div>
      <span class="text-slate-700">|</span>
      <button type="button" id="themeToggleBtn" onclick="togglePublicTheme(event)" class="relative z-50 inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-lg text-slate-300 hover:text-amber-300 hover:bg-white/5 transition cursor-pointer touch-manipulation focus:outline-none" title="Toggle theme" aria-label="Toggle theme">
        <i id="themeToggleIcon" class="fa-solid fa-moon text-xs text-slate-300"></i>
      </button>
    </div>
  </div>

  <!-- Main Navigation Bar (Pins to top:0 on scroll) -->
  <nav id="mainNavbar" class="sticky top-0 z-40 w-full bg-white dark:bg-[#0B1120] border-b border-[#E2E8F0] dark:border-[#1E293B]">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-4">
      <div class="flex items-center space-x-3 shrink-0">
        <img src="assets/images/logo.png" alt="Civentral Logo" class="h-10 w-auto object-contain">
        <div class="flex flex-col">
          <span class="text-xl font-black text-[#176B87] dark:text-[#F8FAFC] tracking-wider uppercase leading-none">CIVENTRAL</span>
          <span class="text-[10px] font-bold text-[#176B87] dark:text-[#38BDF8] tracking-widest uppercase mt-0.5" id="navTagline">City Government Portal</span>
        </div>
      </div>
      
      <!-- For desktop menu -->
      <div class="hidden lg:flex items-center space-x-6">
        <a href="#city-showcase" class="text-sm font-semibold text-[#475569] dark:text-[#94A3B8] hover:text-[#176B87] dark:hover:text-[#38BDF8] transition">Home</a>
        <a href="#leadership" class="text-sm font-semibold text-[#475569] dark:text-[#94A3B8] hover:text-[#176B87] dark:hover:text-[#38BDF8] transition">Officials</a>
        <a href="#workflow" class="text-sm font-semibold text-[#475569] dark:text-[#94A3B8] hover:text-[#176B87] dark:hover:text-[#38BDF8] transition">How It Works</a>
        <a href="#features" class="text-sm font-semibold text-[#475569] dark:text-[#94A3B8] hover:text-[#176B87] dark:hover:text-[#38BDF8] transition">Services</a>
        <a href="#download-app" class="text-sm font-semibold text-[#475569] dark:text-[#94A3B8] hover:text-[#176B87] dark:hover:text-[#38BDF8] transition">Mobile App</a>
      </div>

      <div class="flex items-center space-x-2.5 shrink-0">
        <button type="button" id="navThemeToggleBtn" onclick="togglePublicTheme(event)" class="w-9 h-9 rounded-full items-center justify-center border border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/60 hover:border-slate-300 dark:hover:border-slate-700 transition cursor-pointer touch-manipulation focus:outline-none" title="Toggle theme" aria-label="Toggle theme">
          <i id="navThemeToggleIcon" class="fa-solid fa-moon text-sm text-slate-600"></i>
        </button>
        <a href="login.php" class="hidden lg:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-[#176B87] dark:text-[#38BDF8] border border-brand-medium dark:border-[#334155] bg-brand-light dark:bg-[#1E293B] hover:bg-[#176B87] hover:text-white hover:border-[#176B87] dark:hover:bg-[#1E5B82] dark:hover:text-white dark:hover:border-[#38BDF8]/50 rounded-lg shadow-xs transition">
          Employee Portal <i class="fa-solid fa-arrow-right-to-bracket ml-2 text-xs"></i>
        </a>
        <!-- Mobile -->
        <button type="button" onclick="toggleMobileMenu()" class="lg:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-[#475569] dark:text-[#94A3B8] hover:text-[#176B87] dark:hover:text-[#38BDF8] rounded-lg focus:outline-none cursor-pointer touch-manipulation" aria-label="Toggle menu">
          <i id="menuIcon" class="fa-solid fa-bars text-xl"></i>
        </button>
      </div>
    </div>

    <!-- Dropdown Mobile Menu -->
    <div id="mobileMenu" class="hidden lg:hidden border-t border-[#E2E8F0] dark:border-[#1E293B] px-4 sm:px-6 pb-4 pt-3 flex flex-col space-y-1.5">
      <a href="#city-showcase" onclick="toggleMobileMenu()" class="min-h-[44px] flex items-center text-sm font-semibold text-[#475569] dark:text-[#94A3B8] hover:text-[#176B87] dark:hover:text-[#38BDF8] px-2 rounded-lg">Home</a>
      <a href="#leadership" onclick="toggleMobileMenu()" class="min-h-[44px] flex items-center text-sm font-semibold text-[#475569] dark:text-[#94A3B8] hover:text-[#176B87] dark:hover:text-[#38BDF8] px-2 rounded-lg">Officials</a>
      <a href="#workflow" onclick="toggleMobileMenu()" class="min-h-[44px] flex items-center text-sm font-semibold text-[#475569] dark:text-[#94A3B8] hover:text-[#176B87] dark:hover:text-[#38BDF8] px-2 rounded-lg">How It Works</a>
      <a href="#features" onclick="toggleMobileMenu()" class="min-h-[44px] flex items-center text-sm font-semibold text-[#475569] dark:text-[#94A3B8] hover:text-[#176B87] dark:hover:text-[#38BDF8] px-2 rounded-lg">Services</a>
      <a href="#download-app" onclick="toggleMobileMenu()" class="min-h-[44px] flex items-center text-sm font-semibold text-[#475569] dark:text-[#94A3B8] hover:text-[#176B87] dark:hover:text-[#38BDF8] px-2 rounded-lg mb-2">Mobile App</a>
      <a href="login.php" class="w-full min-h-[44px] inline-flex items-center justify-center text-sm font-semibold text-[#176B87] dark:text-[#38BDF8] border border-brand-medium dark:border-[#334155] bg-brand-light dark:bg-[#1E293B] rounded-lg">
        Employee Portal <i class="fa-solid fa-arrow-right-to-bracket ml-1.5 text-xs"></i>
      </a>
    </div>
  </nav>

  <!-- HERO SEC -->
  <header id="city-showcase" class="relative bg-slate-900 min-h-[430px] h-[440px] sm:h-[480px] md:h-[560px] overflow-hidden">
    <div class="absolute inset-0 flex transition-transform duration-1000 ease-in-out" id="carouselTrack">
      <div class="w-full h-full shrink-0 bg-cover bg-center relative bg-[url('assets/images/main-building.jpg')] bg-slate-800">
        <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/50 to-slate-950/30"></div>
      </div>
      <div class="w-full h-full shrink-0 bg-cover bg-center relative bg-[url('assets/images/park.jpg')] bg-slate-700">
        <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/50 to-slate-950/30"></div>
      </div>
    </div>

    <div class="absolute inset-0 z-10 flex items-center justify-center px-4 sm:px-6 text-center">
      <div class="max-w-4xl w-full space-y-4 sm:space-y-6">
        <span class="inline-block text-[10px] sm:text-xs font-bold tracking-[0.2em] sm:tracking-[0.3em] uppercase text-[#38BDF8] bg-slate-950/50 backdrop-blur-xs px-3 sm:px-4 py-1.5 rounded-full border border-white/20" id="heroBadge">
          City Government of Civentral
        </span>
        <h1 class="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight" id="heroTitle">
          Serving Citizens with Transparency and Speed
        </h1>
        <p class="text-xs sm:text-base text-slate-200 max-w-2xl mx-auto leading-relaxed" id="heroSubtitle">
          Apply for scholarships, verify citizen records, renew business permits, and track municipal requests online.
        </p>
        <div class="pt-2 sm:pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 max-w-md sm:max-w-none mx-auto">
          <a href="#features" class="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center px-5 sm:px-6 py-3 bg-[#176B87] hover:bg-[#12566D] dark:bg-[#38BDF8] dark:hover:bg-[#0EA5E9] text-white dark:text-[#0B1120] font-bold rounded-lg text-xs sm:text-sm transition shadow-md" id="heroBtnPrimary">Explore Services</a>
          <a href="#download-app" class="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center px-5 sm:px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold border border-white/30 rounded-lg text-xs sm:text-sm transition" id="heroBtnSecondary">Get Mobile App</a>
        </div>
      </div>
    </div>

    <div class="absolute bottom-6 left-0 right-0 z-20 flex justify-center space-x-2">
      <button onclick="setSlide(0)" class="h-2 w-8 bg-white rounded-full transition-all duration-300 id-dot cursor-pointer"></button>
      <button onclick="setSlide(1)" class="h-2 w-2 bg-white/50 rounded-full transition-all duration-300 id-dot cursor-pointer"></button>
    </div>
  </header>

  <!-- Slim Top Advisory Strip -->
  <div class="bg-[#176B87] dark:bg-[#0F172A] border-y border-[#12566D] dark:border-[#1E293B] text-white px-4 sm:px-6 py-3 transition-colors duration-200">
    <div class="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 text-center sm:text-left">
      <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-white/15 dark:bg-[#38BDF8]/15 border border-white/25 dark:border-[#38BDF8]/30 text-[10px] font-black uppercase tracking-widest text-white dark:text-[#38BDF8] shrink-0">
        <i class="fa-solid fa-bullhorn text-[10px]"></i>
        <span id="advisoryBadge">OFFICIAL NOTICE</span>
      </span>
      <p class="text-xs sm:text-sm font-medium text-white/95 dark:text-slate-200 leading-snug" id="advisoryText">
        Online applications for Municipal Scholarships and Citizen Services are now open via the Civentral Portal and Mobile App.
      </p>
    </div>
  </div>

  <!-- Leader -->
  <section id="leadership" class="py-16 sm:py-24 px-4 sm:px-6 max-w-7xl mx-auto space-y-12">
    <div class="text-center space-y-3 max-w-2xl mx-auto">
      <span class="text-xs font-bold uppercase tracking-wider text-[#176B87] dark:text-[#38BDF8]" id="leaderBadge">City Leadership</span>
      <h2 class="text-2xl sm:text-3xl font-black text-[#0F172A] dark:text-[#F8FAFC] tracking-tight" id="leaderTitle">The Local Government Executive Council</h2>
      <p class="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8]" id="leaderSubtitle">
        Guiding the sustainable development and growth of Civentral through dedicated public service.
      </p>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
      <!-- Mayor -->
      <div class="bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-6 text-center space-y-4 shadow-xs transition-colors">
        <div class="h-28 w-28 rounded-full border-2 border-brand-medium dark:border-[#38BDF8]/60 mx-auto overflow-hidden bg-slate-100 dark:bg-[#1E293B]">
          <img src="assets/images/mayor.jpg" alt="City Mayor" class="w-full h-full object-cover object-top">
        </div>
        <div>
          <h4 class="font-extrabold text-[#0F172A] dark:text-[#F8FAFC] text-base">Hon. Dale Gonzalo "Along" Malapitan</h4>
          <p class="text-xs font-bold text-[#176B87] dark:text-[#38BDF8] uppercase tracking-widest mt-0.5" id="titleMayor">City Mayor</p>
        </div>
      </div>
      <!-- Vice Mayor -->
      <div class="bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-6 text-center space-y-4 shadow-xs transition-colors">
        <div class="h-28 w-28 rounded-full border-2 border-brand-medium dark:border-[#38BDF8]/60 mx-auto overflow-hidden bg-slate-100 dark:bg-[#1E293B]">
          <img src="assets/images/Vice.jpg" alt="City Vice Mayor" class="w-full h-full object-cover object-top">
        </div>
        <div>
          <h4 class="font-extrabold text-[#0F172A] dark:text-[#F8FAFC] text-base">Hon. Karina Teh-Limsico</h4>
          <p class="text-xs font-bold text-[#176B87] dark:text-[#38BDF8] uppercase tracking-widest mt-0.5" id="titleViceMayor">City Vice Mayor</p>
        </div>
      </div>
      <!-- Sangguniang Panlungsod -->
      <div class="bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-6 text-center space-y-4 shadow-xs transition-colors">
        <div class="h-24 w-24 rounded-full bg-brand-light dark:bg-[#1E293B] border-2 border-brand-medium dark:border-[#38BDF8]/60 mx-auto overflow-hidden flex items-center justify-center text-[#176B87] dark:text-[#38BDF8]">
          <i class="fa-solid fa-users text-3xl"></i>
        </div>
        <div>
          <h4 class="font-extrabold text-[#0F172A] dark:text-[#F8FAFC] text-sm sm:text-base" id="titleCouncil">Sangguniang Panlungsod</h4>
          <p class="text-[11px] font-bold text-[#176B87] dark:text-[#38BDF8] uppercase tracking-widest mt-0.5" id="subtitleCouncil">City Council Members</p>
        </div>
      </div>
    </div>

    <!-- All Officials -->
    <div class="text-center pt-2">
      <a href="officials.html" class="inline-flex items-center space-x-2 text-xs font-bold text-[#176B87] dark:text-[#38BDF8] bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] px-5 py-2.5 rounded-lg shadow-xs hover:bg-brand-light dark:hover:bg-[#1E293B] transition">
        <span>View Full Organizational Directory</span>
        <i class="fa-solid fa-chevron-right text-[10px]"></i>
      </a>
    </div>
  </section>

  <section id="workflow" class="relative py-16 lg:py-0 lg:min-h-[260vh] bg-slate-100/80 dark:bg-[#0F172A] border-y border-[#E2E8F0] dark:border-[#1E293B] px-4 sm:px-6 transition-colors duration-200">
  <canvas id="workflowPixelCanvas" aria-hidden="true"></canvas>
  <div class="max-w-7xl mx-auto lg:sticky lg:top-16 lg:min-h-[calc(100vh-4rem)] grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center py-8 lg:py-12">
    
    <!-- Left Column: Header + Interactive Accordion (7 cols) -->
    <div class="lg:col-span-7 space-y-8">
      <div class="space-y-3 max-w-xl">
        <!-- Plain uppercase monospace label — no border, no background, no dot -->
        <span id="workflowBadge" class="block font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#475569] dark:text-[#94A3B8]">
          CITIZEN GUIDE
        </span>

        <!-- Heavy tight-tracked display heading -->
        <h2 id="workflowTitle" class="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-black text-[#0F172A] dark:text-[#F8FAFC] tracking-[-0.03em] leading-[1.08]">
          Everything you need for city services.
        </h2>

        <!-- Muted subtitle -->
        <p id="workflowSubtitle" class="text-sm sm:text-base text-[#475569] dark:text-[#94A3B8] leading-relaxed">
          Create one verified citizen account, apply for municipal programs, and claim services via QR.
        </p>
      </div>

      <!-- Accordion List -->
      <div id="workflowAccordion" class="divide-y divide-[#E2E8F0] dark:divide-[#1E293B] border-y border-[#E2E8F0] dark:border-[#1E293B]">
        
        <!-- Step 01 (Active by default) -->
        <div class="workflow-item group relative" data-step="0" data-active="true">
          <div class="workflow-bar absolute -top-px left-0 h-0.5 bg-[#176B87] dark:bg-[#38BDF8] transition-all duration-300 w-full"></div>
          <button type="button" class="workflow-trigger w-full py-5 flex items-center justify-between text-left cursor-pointer">
            <span id="step1Title" class="workflow-label text-base sm:text-lg font-extrabold text-[#0F172A] dark:text-[#F8FAFC] transition-colors">
              Download the Civentral App (APK)
            </span>
            <span class="workflow-num font-mono text-xs font-bold text-[#176B87] dark:text-[#38BDF8] transition-colors">01</span>
          </button>
          <div class="workflow-body overflow-hidden transition-all duration-300 max-h-36 pb-5 space-y-3">
            <p id="step1Desc" class="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed max-w-lg">
              Install the official Civentral Citizen Mobile App on your Android device to access city services anywhere.
            </p>
            <a href="#download-app" class="inline-flex items-center gap-2 text-xs font-bold text-[#176B87] dark:text-[#38BDF8] hover:underline">
              <span id="step1Cta">Download Civentral APK</span>
              <i class="fa-solid fa-arrow-right text-[11px]"></i>
            </a>
          </div>
        </div>

        <!-- Step 02 -->
        <div class="workflow-item group relative" data-step="1" data-active="false">
          <div class="workflow-bar absolute -top-px left-0 h-0.5 bg-[#176B87] dark:bg-[#38BDF8] transition-all duration-300 w-0"></div>
          <button type="button" class="workflow-trigger w-full py-5 flex items-center justify-between text-left cursor-pointer">
            <span id="step2Title" class="workflow-label text-base sm:text-lg font-bold text-[#475569] dark:text-[#94A3B8] group-hover:text-[#0F172A] dark:group-hover:text-[#F8FAFC] transition-colors">
              Register &amp; Verify Your Citizen ID
            </span>
            <span class="workflow-num font-mono text-xs font-bold text-[#94A3B8] dark:text-[#64748B] transition-colors">02</span>
          </button>
          <div class="workflow-body overflow-hidden transition-all duration-300 max-h-0">
            <p id="step2Desc" class="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed max-w-lg pb-5">
              Create your account inside the app and complete your basic citizen profile to generate your digital Citizen ID.
            </p>
          </div>
        </div>

        <!-- Step 03 -->
        <div class="workflow-item group relative" data-step="2" data-active="false">
          <div class="workflow-bar absolute -top-px left-0 h-0.5 bg-[#176B87] dark:bg-[#38BDF8] transition-all duration-300 w-0"></div>
          <button type="button" class="workflow-trigger w-full py-5 flex items-center justify-between text-left cursor-pointer">
            <span id="step3Title" class="workflow-label text-base sm:text-lg font-bold text-[#475569] dark:text-[#94A3B8] group-hover:text-[#0F172A] dark:group-hover:text-[#F8FAFC] transition-colors">
              Browse &amp; Apply for Services
            </span>
            <span class="workflow-num font-mono text-xs font-bold text-[#94A3B8] dark:text-[#64748B] transition-colors">03</span>
          </button>
          <div class="workflow-body overflow-hidden transition-all duration-300 max-h-0">
            <p id="step3Desc" class="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed max-w-lg pb-5">
              Select your department (such as Education &amp; Scholarship), fill out the digital form, and upload required documents.
            </p>
          </div>
        </div>

        <!-- Step 04 -->
        <div class="workflow-item group relative" data-step="3" data-active="false">
          <div class="workflow-bar absolute -top-px left-0 h-0.5 bg-[#176B87] dark:bg-[#38BDF8] transition-all duration-300 w-0"></div>
          <button type="button" class="workflow-trigger w-full py-5 flex items-center justify-between text-left cursor-pointer">
            <span class="workflow-label text-base sm:text-lg font-bold text-[#475569] dark:text-[#94A3B8] group-hover:text-[#0F172A] dark:group-hover:text-[#F8FAFC] transition-colors">
              Track Real-Time Status
            </span>
            <span class="workflow-num font-mono text-xs font-bold text-[#94A3B8] dark:text-[#64748B] transition-colors">04</span>
          </button>
          <div class="workflow-body overflow-hidden transition-all duration-300 max-h-0">
            <p class="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed max-w-lg pb-5">
              Monitor every stage from initial review to committee evaluation and digital certificate issuance.
            </p>
          </div>
        </div>

        <!-- Step 05 -->
        <div class="workflow-item group relative" data-step="4" data-active="false">
          <div class="workflow-bar absolute -top-px left-0 h-0.5 bg-[#176B87] dark:bg-[#38BDF8] transition-all duration-300 w-0"></div>
          <button type="button" class="workflow-trigger w-full py-5 flex items-center justify-between text-left cursor-pointer">
            <span class="workflow-label text-base sm:text-lg font-bold text-[#475569] dark:text-[#94A3B8] group-hover:text-[#0F172A] dark:group-hover:text-[#F8FAFC] transition-colors">
              Claim via QR Ticket
            </span>
            <span class="workflow-num font-mono text-xs font-bold text-[#94A3B8] dark:text-[#64748B] transition-colors">05</span>
          </button>
          <div class="workflow-body overflow-hidden transition-all duration-300 max-h-0">
            <p class="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed max-w-lg pb-5">
              Present your auto-generated QR pass at the LGU releasing desk for fast, paperless verification and claiming.
            </p>
          </div>
        </div>

      </div>
    </div>

    <!-- Right Column: Showcase Card + Blank Phone Mockup (5 cols) -->
    <div class="lg:col-span-5">
      <div id="phoneShowcaseCard" data-step="0" class="flex flex-col items-center">
        <!-- Clipped breathing ambient glow stage -->
        <div class="civ-stage-bg" aria-hidden="true">
          <div class="civ-glow-wrap civ-glow-wrap-a"><div class="civ-glow-a"></div></div>
          <div class="civ-glow-wrap civ-glow-wrap-b"><div class="civ-glow-b"></div></div>
        </div>

        <!-- Theme-aligned animated constellation mesh -->
        <canvas id="phoneMeshCanvas" aria-hidden="true"></canvas>

        <!-- Phone Bezel -->
        <div id="phoneBezel">
          <!-- Top Speaker Notch -->
          <div class="relative z-20 w-24 h-4 bg-slate-800 dark:bg-[#334155] rounded-b-xl mx-auto"></div>

          <!-- Screen 01: Login / Welcome -->
          <div class="workflow-screen transition-opacity duration-300 opacity-100" data-screen="0">
            <img src="assets/images/login.jpg" alt="Civentral App - Login Screen">
          </div>

          <!-- Screen 02: Verify Citizenship -->
          <div class="workflow-screen transition-opacity duration-300 opacity-0 pointer-events-none" data-screen="1">
            <img src="assets/images/verify.png" alt="Civentral App - Verify Citizenship">
          </div>

          <!-- Screen 03: Browse & Apply for Services -->
          <div class="workflow-screen transition-opacity duration-300 opacity-0 pointer-events-none" data-screen="2">
            <img src="assets/images/services.jpg" alt="Civentral App - Municipal Services Directory">
          </div>

          <!-- Screen 04: Track Real-Time Status -->
          <div class="workflow-screen transition-opacity duration-300 opacity-0 pointer-events-none" data-screen="3">
            <img src="assets/images/tracker.jpg" alt="Civentral App - Application Tracker">
          </div>

          <!-- Screen 05: Digital Citizen ID / QR Claim -->
          <div class="workflow-screen transition-opacity duration-300 opacity-0 pointer-events-none" data-screen="4">
            <img src="assets/images/qr.png" alt="Civentral App - Digital Citizen ID and QR Claim">
          </div>
        </div>

        <!-- Step Controls Pill — centered below phone -->
        <div id="workflowControlsPill" class="mt-4 flex items-center gap-2">
          <button type="button" id="workflowPrev" aria-label="Previous step" class="h-8 w-8 rounded-full border border-[#CBD5E1] dark:border-[#334155] text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#176B87] dark:hover:border-[#38BDF8] hover:text-[#176B87] dark:hover:text-[#38BDF8] flex items-center justify-center text-xs transition-colors cursor-pointer touch-manipulation">
            <i class="fa-solid fa-chevron-left text-sm"></i>
          </button>
          <span id="workflowCounter" class="font-mono text-sm font-bold text-[#475569] dark:text-[#94A3B8] px-2 min-w-[60px] text-center">01 / 05</span>
          <button type="button" id="workflowNext" aria-label="Next step" class="h-8 w-8 rounded-full border border-[#CBD5E1] dark:border-[#334155] text-[#0F172A] dark:text-[#F8FAFC] hover:border-[#176B87] dark:hover:border-[#38BDF8] hover:text-[#176B87] dark:hover:text-[#38BDF8] flex items-center justify-center text-xs transition-colors cursor-pointer touch-manipulation">
            <i class="fa-solid fa-chevron-right text-sm"></i>
          </button>
        </div>

      </div>
    </div>

  </div>
</section>

  <!-- Services -->
  <section id="features" class="py-16 sm:py-24 px-4 sm:px-6 max-w-7xl mx-auto space-y-12">
    <!-- Organic pixel cluster canvas (light mode only) -->
    <canvas id="featuresPixelCanvas" aria-hidden="true"></canvas>
    <div class="text-center space-y-3 max-w-2xl mx-auto">
      <span class="inline-block text-xs font-bold uppercase tracking-widest text-[#176B87] dark:text-[#38BDF8] bg-brand-light dark:bg-[#1E293B] px-3.5 py-1 rounded-full border border-[#E2E8F0] dark:border-[#334155]" id="servicesBadge">Municipal Departments</span>
      <h2 class="text-2xl sm:text-4xl font-black text-[#0F172A] dark:text-[#F8FAFC] tracking-tight" id="servicesTitle">City Government Services &amp; Offices</h2>
      <p class="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] max-w-xl mx-auto leading-relaxed" id="servicesSubtitle">
        Access official online portals, verify records, and track applications across Civentral city departments.
      </p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <!-- 1. Citizen Identity Registry -->
      <a href="https://citizenship.civentral.tech/login.php" class="group bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#176B87] dark:hover:border-[#38BDF8] rounded-2xl p-6 flex flex-col justify-between space-y-5 shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300">
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <div class="h-10 w-10 rounded-xl bg-blue-50 dark:bg-blue-500/15 border border-blue-100 dark:border-blue-500/30 flex items-center justify-center text-blue-600 dark:text-blue-400 shadow-2xs">
              <i class="fa-solid fa-id-card text-sm"></i>
            </div>
            <span class="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-200/60 dark:border-blue-500/30">CIVIL REGISTRY</span>
          </div>
          <h4 class="font-extrabold text-[#0F172A] dark:text-[#F8FAFC] text-base group-hover:text-[#176B87] dark:group-hover:text-[#38BDF8] transition-colors" id="dept1Title">Citizen Identity Registry</h4>
          <p class="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed" id="dept1Desc">Birth, marriage, and residency records, digital citizen ID issuance, and official identity verification.</p>
        </div>
        <div class="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between text-xs font-bold text-[#176B87] dark:text-[#38BDF8]">
          <span class="dept-open-label">Open Portal</span>
          <i class="fa-solid fa-arrow-right text-xs transition-transform duration-200 group-hover:translate-x-1"></i>
        </div>
      </a>

      <!-- 2. Business Permits & Licensing -->
      <a href="https://permit.civentral.tech/login.php" class="group bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#176B87] dark:hover:border-[#38BDF8] rounded-2xl p-6 flex flex-col justify-between space-y-5 shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300">
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <div class="h-10 w-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-100 dark:border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-2xs">
              <i class="fa-solid fa-file-signature text-sm"></i>
            </div>
            <span class="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-500/30">BPLO &amp; PERMITS</span>
          </div>
          <h4 class="font-extrabold text-[#0F172A] dark:text-[#F8FAFC] text-base group-hover:text-[#176B87] dark:group-hover:text-[#38BDF8] transition-colors" id="dept2Title">Business Permits &amp; Licensing</h4>
          <p class="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed" id="dept2Desc">New business permit applications, annual renewals, tax assessments, and regulatory clearances.</p>
        </div>
        <div class="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between text-xs font-bold text-[#176B87] dark:text-[#38BDF8]">
          <span class="dept-open-label">Open Portal</span>
          <i class="fa-solid fa-arrow-right text-xs transition-transform duration-200 group-hover:translate-x-1"></i>
        </div>
      </a>

      <!-- 3. Social Welfare & Development -->
      <a href="https://socialservices.civentral.tech/login.php" class="group bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#176B87] dark:hover:border-[#38BDF8] rounded-2xl p-6 flex flex-col justify-between space-y-5 shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300">
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <div class="h-10 w-10 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-100 dark:border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 shadow-2xs">
              <i class="fa-solid fa-hand-holding-heart text-sm"></i>
            </div>
            <span class="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-200/60 dark:border-amber-500/30">CSWDO AID</span>
          </div>
          <h4 class="font-extrabold text-[#0F172A] dark:text-[#F8FAFC] text-base group-hover:text-[#176B87] dark:group-hover:text-[#38BDF8] transition-colors" id="dept3Title">Social Welfare &amp; Development</h4>
          <p class="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed" id="dept3Desc">Financial assistance (AICS), senior citizen and PWD benefits, and community welfare programs.</p>
        </div>
        <div class="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between text-xs font-bold text-[#176B87] dark:text-[#38BDF8]">
          <span class="dept-open-label">Open Portal</span>
          <i class="fa-solid fa-arrow-right text-xs transition-transform duration-200 group-hover:translate-x-1"></i>
        </div>
      </a>

      <!-- 4. City Health & Sanitation -->
      <a href="https://healthsanitation.civentral.tech/login.php" class="group bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#176B87] dark:hover:border-[#38BDF8] rounded-2xl p-6 flex flex-col justify-between space-y-5 shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300">
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <div class="h-10 w-10 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-100 dark:border-rose-500/30 flex items-center justify-center text-rose-600 dark:text-rose-400 shadow-2xs">
              <i class="fa-solid fa-heart-pulse text-sm"></i>
            </div>
            <span class="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-200/60 dark:border-rose-500/30">CITY HEALTH</span>
          </div>
          <h4 class="font-extrabold text-[#0F172A] dark:text-[#F8FAFC] text-base group-hover:text-[#176B87] dark:group-hover:text-[#38BDF8] transition-colors" id="dept4Title">City Health &amp; Sanitation</h4>
          <p class="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed" id="dept4Desc">Health certificates, sanitary permits, medical assistance, and municipal health center records.</p>
        </div>
        <div class="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between text-xs font-bold text-[#176B87] dark:text-[#38BDF8]">
          <span class="dept-open-label">Open Portal</span>
          <i class="fa-solid fa-arrow-right text-xs transition-transform duration-200 group-hover:translate-x-1"></i>
        </div>
      </a>

      <!-- 5. Education & Scholarships -->
      <a href="https://education.civentral.tech/login.php" class="group bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#176B87] dark:hover:border-[#38BDF8] rounded-2xl p-6 flex flex-col justify-between space-y-5 shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300">
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <div class="h-10 w-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-100 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shadow-2xs">
              <i class="fa-solid fa-graduation-cap text-sm"></i>
            </div>
            <span class="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-500/30">SCHOLARSHIPS</span>
          </div>
          <h4 class="font-extrabold text-[#0F172A] dark:text-[#F8FAFC] text-base group-hover:text-[#176B87] dark:group-hover:text-[#38BDF8] transition-colors" id="dept5Title">Education &amp; Scholarships</h4>
          <p class="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed" id="dept5Desc">Student scholarship applications, academic grant tracking, semestral renewals, and school verification.</p>
        </div>
        <div class="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between text-xs font-bold text-[#176B87] dark:text-[#38BDF8]">
          <span class="dept-open-label">Open Portal</span>
          <i class="fa-solid fa-arrow-right text-xs transition-transform duration-200 group-hover:translate-x-1"></i>
        </div>
      </a>

      <!-- 6. Urban Planning & Zoning -->
      <a href="https://urbanplanning.civentral.tech/login.php" class="group bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#176B87] dark:hover:border-[#38BDF8] rounded-2xl p-6 flex flex-col justify-between space-y-5 shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300">
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <div class="h-10 w-10 rounded-xl bg-cyan-50 dark:bg-cyan-500/15 border border-cyan-100 dark:border-cyan-500/30 flex items-center justify-center text-cyan-700 dark:text-cyan-400 shadow-2xs">
              <i class="fa-solid fa-map-location-dot text-sm"></i>
            </div>
            <span class="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-cyan-50 dark:bg-cyan-500/15 text-cyan-800 dark:text-cyan-300 border border-cyan-200/60 dark:border-cyan-500/30">ZONING &amp; CPDO</span>
          </div>
          <h4 class="font-extrabold text-[#0F172A] dark:text-[#F8FAFC] text-base group-hover:text-[#176B87] dark:group-hover:text-[#38BDF8] transition-colors" id="dept6Title">Urban Planning &amp; Zoning</h4>
          <p class="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed" id="dept6Desc">Locational clearances, zoning certifications, building site inspections, and city development records.</p>
        </div>
        <div class="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between text-xs font-bold text-[#176B87] dark:text-[#38BDF8]">
          <span class="dept-open-label">Open Portal</span>
          <i class="fa-solid fa-arrow-right text-xs transition-transform duration-200 group-hover:translate-x-1"></i>
        </div>
      </a>

      <!-- 7. City Treasury & Revenue -->
      <a href="https://revenue.civentral.tech/login.php" class="group bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#176B87] dark:hover:border-[#38BDF8] rounded-2xl p-6 flex flex-col justify-between space-y-5 shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300">
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <div class="h-10 w-10 rounded-xl bg-teal-50 dark:bg-teal-500/15 border border-teal-100 dark:border-teal-500/30 flex items-center justify-center text-teal-700 dark:text-teal-400 shadow-2xs">
              <i class="fa-solid fa-cash-register text-sm"></i>
            </div>
            <span class="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-teal-50 dark:bg-teal-500/15 text-teal-800 dark:text-teal-300 border border-teal-200/60 dark:border-teal-500/30">CITY TREASURY</span>
          </div>
          <h4 class="font-extrabold text-[#0F172A] dark:text-[#F8FAFC] text-base group-hover:text-[#176B87] dark:group-hover:text-[#38BDF8] transition-colors" id="dept7Title">City Treasury &amp; Revenue</h4>
          <p class="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed" id="dept7Desc">Real property tax (RPT) billing, official receipt verification, and municipal fee payments.</p>
        </div>
        <div class="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between text-xs font-bold text-[#176B87] dark:text-[#38BDF8]">
          <span class="dept-open-label">Open Portal</span>
          <i class="fa-solid fa-arrow-right text-xs transition-transform duration-200 group-hover:translate-x-1"></i>
        </div>
      </a>

      <!-- 8. Transport & Traffic Management -->
      <a href="https://transport.civentral.tech/login.php" class="group bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#176B87] dark:hover:border-[#38BDF8] rounded-2xl p-6 flex flex-col justify-between space-y-5 shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300">
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <div class="h-10 w-10 rounded-xl bg-purple-50 dark:bg-purple-500/15 border border-purple-100 dark:border-purple-500/30 flex items-center justify-center text-purple-700 dark:text-purple-400 shadow-2xs">
              <i class="fa-solid fa-bus text-sm"></i>
            </div>
            <span class="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-purple-50 dark:bg-purple-500/15 text-purple-800 dark:text-purple-300 border border-purple-200/60 dark:border-purple-500/30">TRAFFIC &amp; CPO</span>
          </div>
          <h4 class="font-extrabold text-[#0F172A] dark:text-[#F8FAFC] text-base group-hover:text-[#176B87] dark:group-hover:text-[#38BDF8] transition-colors" id="dept8Title">Transport &amp; Traffic Management</h4>
          <p class="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed" id="dept8Desc">Tricycle franchise registration, traffic violation clearances, and public transport route management.</p>
        </div>
        <div class="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between text-xs font-bold text-[#176B87] dark:text-[#38BDF8]">
          <span class="dept-open-label">Open Portal</span>
          <i class="fa-solid fa-arrow-right text-xs transition-transform duration-200 group-hover:translate-x-1"></i>
        </div>
      </a>

      <!-- 9. Public Assets & Facilities -->
      <a href="https://assets.civentral.tech/login.php" class="group bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#176B87] dark:hover:border-[#38BDF8] rounded-2xl p-6 flex flex-col justify-between space-y-5 shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300">
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <div class="h-10 w-10 rounded-xl bg-sky-50 dark:bg-sky-500/15 border border-sky-100 dark:border-sky-500/30 flex items-center justify-center text-sky-700 dark:text-sky-400 shadow-2xs">
              <i class="fa-solid fa-warehouse text-sm"></i>
            </div>
            <span class="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-sky-50 dark:bg-sky-500/15 text-sky-800 dark:text-sky-300 border border-sky-200/60 dark:border-sky-500/30">PUBLIC ASSETS</span>
          </div>
          <h4 class="font-extrabold text-[#0F172A] dark:text-[#F8FAFC] text-base group-hover:text-[#176B87] dark:group-hover:text-[#38BDF8] transition-colors" id="dept9Title">Public Assets &amp; Facilities</h4>
          <p class="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed" id="dept9Desc">Public venue reservations, municipal facility bookings, and city property inventory management.</p>
        </div>
        <div class="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between text-xs font-bold text-[#176B87] dark:text-[#38BDF8]">
          <span class="dept-open-label">Open Portal</span>
          <i class="fa-solid fa-arrow-right text-xs transition-transform duration-200 group-hover:translate-x-1"></i>
        </div>
      </a>
    </div>
  </section>

  <!-- Mobile App Showcase Section -->
  <section id="download-app" class="py-20 bg-gradient-to-br from-[#F1F5F9] via-[#E2E8F0]/70 to-[#F8FAFC] dark:bg-none dark:bg-[#09111E] relative overflow-hidden text-[#0F172A] dark:text-white border-y border-[#E2E8F0] dark:border-[#1E293B] transition-colors duration-200">
    <!-- Interactive 3D Civic Network Canvas -->
    <canvas id="mobileAppThreeCanvas" aria-hidden="true" class="absolute inset-0 w-full h-full pointer-events-none z-0"></canvas>

    <!-- Ambient Background Glow Effects -->
    <div class="absolute -top-32 -left-32 w-96 h-96 bg-[#176B87]/10 dark:bg-brand-medium/20 rounded-full blur-3xl pointer-events-none z-0"></div>
    <div class="absolute -bottom-32 -right-32 w-96 h-96 bg-[#86B6F6]/15 dark:bg-brand-dark/35 rounded-full blur-3xl pointer-events-none z-0"></div>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
      <!-- Top Centered Section Header -->
      <div class="text-center space-y-3 max-w-2xl mx-auto mb-10">
        <span class="block text-xs font-bold uppercase tracking-[0.2em] text-[#176B87] dark:text-[#38BDF8]" id="appEyebrow">DOWNLOAD</span>
        <h2 class="text-3xl sm:text-4xl font-black tracking-tight text-[#0F172A] dark:text-white" id="appTitle">
          Get Civentral for Android
        </h2>
        <p class="text-xs sm:text-sm text-[#475569] dark:text-slate-300 leading-relaxed" id="appDesc">
          Download the official citizen mobile app directly to your phone—free and easy to use.
        </p>
      </div>

      <!-- Main Centered Split Download Card -->
      <div class="max-w-3xl mx-auto bg-white/95 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 md:p-10 shadow-xl">
        <div class="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <!-- Left Column -->
          <div class="md:col-span-7 space-y-5 text-center md:text-left">
            <div class="space-y-2">
              <h3 class="text-2xl font-black tracking-tight text-[#0F172A] dark:text-white" id="appCardTitle">Civentral Citizen App</h3>
              <p class="text-xs sm:text-sm text-[#475569] dark:text-slate-300 leading-relaxed" id="appCardDesc">
                Access municipal scholarships, digital Citizen ID, and real-time service updates.
              </p>
            </div>

            <div>
              <a href="<?= htmlspecialchars($apkDownloadUrl, ENT_QUOTES, 'UTF-8') ?>" download="<?= htmlspecialchars($apkFilename, ENT_QUOTES, 'UTF-8') ?>" target="_blank" rel="noopener noreferrer" class="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#176B87] hover:bg-[#12566D] dark:bg-[#38BDF8] dark:hover:bg-[#0EA5E9] text-white dark:text-[#0B1120] font-bold text-sm shadow-md hover:-translate-y-0.5 transition-all duration-200">
                <i class="fa-solid fa-download text-xs"></i>
                <span id="appBtnLabel">Download APK</span>
              </a>
            </div>

            <div class="pt-4 border-t border-slate-200 dark:border-slate-800">
              <p class="text-xs font-medium text-[#475569] dark:text-slate-400" id="appMetaLine">
                Official Android Package &bull; v1.1.0 &bull; Free Citizen Access
              </p>
            </div>
          </div>

          <!-- Right Column: QR Box -->
          <div class="md:col-span-5">
            <div class="bg-slate-100/80 dark:bg-slate-800/70 rounded-2xl p-6 text-center space-y-3 border border-slate-200/70 dark:border-slate-700/60 max-w-xs mx-auto md:max-w-none">
              <a href="<?= htmlspecialchars($apkDownloadUrl, ENT_QUOTES, 'UTF-8') ?>" download="<?= htmlspecialchars($apkFilename, ENT_QUOTES, 'UTF-8') ?>" target="_blank" rel="noopener noreferrer" class="inline-block w-36 h-36 mx-auto bg-white p-2.5 rounded-xl border border-slate-200/80 shadow-2xs hover:scale-[1.02] transition-transform">
                <svg viewBox="0 0 37 37" class="w-full h-full text-[#0F172A]" shape-rendering="crispEdges" role="img" aria-label="QR code to download Civentral Android APK v1.1.0">
                  <rect width="37" height="37" fill="#ffffff"/>
                  <path fill="currentColor" d="M0 0h7v1H0zM9 0h1v1H9zM14 0h1v1H14zM17 0h3v1H17zM21 0h1v1H21zM23 0h1v1H23zM25 0h1v1H25zM28 0h1v1H28zM30 0h7v1H30zM0 1h1v1H0zM6 1h1v1H6zM8 1h2v1H8zM11 1h2v1H11zM15 1h1v1H15zM17 1h1v1H17zM21 1h1v1H21zM27 1h2v1H27zM30 1h1v1H30zM36 1h1v1H36zM0 2h1v1H0zM2 2h3v1H2zM6 2h1v1H6zM9 2h3v1H9zM16 2h1v1H16zM18 2h1v1H18zM21 2h2v1H21zM26 2h1v1H26zM30 2h1v1H30zM32 2h3v1H32zM36 2h1v1H36zM0 3h1v1H0zM2 3h3v1H2zM6 3h1v1H6zM8 3h2v1H8zM11 3h1v1H11zM13 3h1v1H13zM17 3h2v1H17zM20 3h1v1H20zM22 3h1v1H22zM24 3h4v1H24zM30 3h1v1H30zM32 3h3v1H32zM36 3h1v1H36zM0 4h1v1H0zM2 4h3v1H2zM6 4h1v1H6zM10 4h1v1H10zM12 4h2v1H12zM19 4h1v1H19zM21 4h3v1H21zM26 4h1v1H26zM28 4h1v1H28zM30 4h1v1H30zM32 4h3v1H32zM36 4h1v1H36zM0 5h1v1H0zM6 5h1v1H6zM8 5h1v1H8zM10 5h1v1H10zM14 5h3v1H14zM18 5h1v1H18zM24 5h5v1H24zM30 5h1v1H30zM36 5h1v1H36zM0 6h7v1H0zM8 6h1v1H8zM10 6h1v1H10zM12 6h1v1H12zM14 6h1v1H14zM16 6h1v1H16zM18 6h1v1H18zM20 6h1v1H20zM22 6h1v1H22zM24 6h1v1H24zM26 6h1v1H26zM28 6h1v1H28zM30 6h7v1H30zM12 7h1v1H12zM14 7h2v1H14zM18 7h5v1H18zM28 7h1v1H28zM0 8h5v1H0zM6 8h5v1H6zM12 8h8v1H12zM22 8h5v1H22zM29 8h1v1H29zM31 8h1v1H31zM33 8h1v1H33zM35 8h1v1H35zM0 9h1v1H0zM2 9h2v1H2zM7 9h1v1H7zM14 9h1v1H14zM17 9h3v1H17zM21 9h1v1H21zM23 9h1v1H23zM33 9h3v1H33zM0 10h2v1H0zM3 10h5v1H3zM9 10h1v1H9zM11 10h2v1H11zM15 10h1v1H15zM17 10h1v1H17zM20 10h3v1H20zM26 10h2v1H26zM29 10h1v1H29zM31 10h1v1H31zM33 10h2v1H33zM36 10h1v1H36zM1 11h2v1H1zM4 11h2v1H4zM7 11h1v1H7zM9 11h3v1H9zM16 11h1v1H16zM21 11h2v1H21zM26 11h1v1H26zM29 11h1v1H29zM31 11h3v1H31zM35 11h1v1H35zM2 12h1v1H2zM4 12h3v1H4zM8 12h1v1H8zM10 12h2v1H10zM13 12h2v1H13zM17 12h1v1H17zM20 12h1v1H20zM22 12h1v1H22zM24 12h3v1H24zM28 12h3v1H28zM32 12h3v1H32zM36 12h1v1H36zM0 13h1v1H0zM4 13h1v1H4zM8 13h3v1H8zM12 13h1v1H12zM14 13h1v1H14zM18 13h2v1H18zM21 13h3v1H21zM25 13h1v1H25zM28 13h4v1H28zM34 13h2v1H34zM1 14h3v1H1zM6 14h2v1H6zM10 14h1v1H10zM13 14h1v1H13zM15 14h4v1H15zM24 14h4v1H24zM30 14h3v1H30zM34 14h3v1H34zM0 15h1v1H0zM2 15h1v1H2zM4 15h1v1H4zM8 15h2v1H8zM12 15h1v1H12zM15 15h1v1H15zM19 15h6v1H19zM29 15h1v1H29zM31 15h3v1H31zM36 15h1v1H36zM0 16h1v1H0zM3 16h2v1H3zM6 16h3v1H6zM10 16h1v1H10zM12 16h6v1H12zM20 16h1v1H20zM25 16h2v1H25zM28 16h3v1H28zM32 16h3v1H32zM36 16h1v1H36zM0 17h1v1H0zM2 17h1v1H2zM5 17h1v1H5zM7 17h1v1H7zM9 17h1v1H9zM17 17h4v1H17zM23 17h1v1H23zM26 17h1v1H26zM28 17h2v1H28zM31 17h1v1H31zM34 17h2v1H34zM0 18h8v1H0zM9 18h4v1H9zM14 18h2v1H14zM18 18h1v1H18zM20 18h1v1H20zM22 18h1v1H22zM26 18h2v1H26zM29 18h4v1H29zM34 18h3v1H34zM0 19h6v1H0zM7 19h2v1H7zM11 19h1v1H11zM14 19h1v1H14zM16 19h1v1H16zM19 19h5v1H19zM29 19h2v1H29zM36 19h1v1H36zM0 20h1v1H0zM3 20h2v1H3zM6 20h1v1H6zM9 20h1v1H9zM11 20h7v1H11zM19 20h1v1H19zM22 20h5v1H22zM28 20h3v1H28zM32 20h5v1H32zM0 21h1v1H0zM4 21h1v1H4zM7 21h4v1H7zM12 21h1v1H12zM14 21h1v1H14zM16 21h1v1H16zM19 21h1v1H19zM21 21h1v1H21zM23 21h2v1H23zM26 21h1v1H26zM28 21h2v1H28zM31 21h1v1H31zM35 21h1v1H35zM3 22h1v1H3zM5 22h6v1H5zM13 22h5v1H13zM21 22h2v1H21zM25 22h1v1H25zM27 22h1v1H27zM30 22h1v1H30zM32 22h1v1H32zM34 22h3v1H34zM0 23h5v1H0zM7 23h3v1H7zM11 23h2v1H11zM15 23h2v1H15zM18 23h1v1H18zM20 23h2v1H20zM23 23h2v1H23zM31 23h2v1H31zM36 23h1v1H36zM0 24h3v1H0zM6 24h9v1H6zM17 24h1v1H17zM22 24h1v1H22zM25 24h2v1H25zM28 24h3v1H28zM32 24h5v1H32zM0 25h2v1H0zM4 25h2v1H4zM7 25h1v1H7zM10 25h2v1H10zM13 25h1v1H13zM18 25h3v1H18zM23 25h1v1H23zM28 25h2v1H28zM33 25h3v1H33zM0 26h1v1H0zM4 26h1v1H4zM6 26h1v1H6zM12 26h1v1H12zM15 26h1v1H15zM20 26h1v1H20zM22 26h1v1H22zM24 26h1v1H24zM27 26h1v1H27zM29 26h2v1H29zM32 26h1v1H32zM35 26h2v1H35zM0 27h1v1H0zM2 27h1v1H2zM4 27h2v1H4zM8 27h1v1H8zM12 27h1v1H12zM14 27h3v1H14zM21 27h2v1H21zM24 27h1v1H24zM26 27h1v1H26zM29 27h2v1H29zM36 27h1v1H36zM0 28h1v1H0zM5 28h2v1H5zM13 28h2v1H13zM17 28h1v1H17zM22 28h1v1H22zM25 28h2v1H25zM28 28h5v1H28zM34 28h1v1H34zM8 29h1v1H8zM10 29h2v1H10zM16 29h8v1H16zM25 29h1v1H25zM28 29h1v1H28zM32 29h1v1H32zM0 30h7v1H0zM8 30h1v1H8zM14 30h4v1H14zM20 30h1v1H20zM22 30h1v1H22zM24 30h1v1H24zM26 30h1v1H26zM28 30h1v1H28zM30 30h1v1H30zM32 30h2v1H32zM35 30h2v1H35zM0 31h1v1H0zM6 31h1v1H6zM12 31h1v1H12zM14 31h2v1H14zM18 31h5v1H18zM24 31h1v1H24zM28 31h1v1H28zM32 31h1v1H32zM35 31h1v1H35zM0 32h1v1H0zM2 32h3v1H2zM6 32h1v1H6zM8 32h1v1H8zM12 32h4v1H12zM17 32h1v1H17zM19 32h1v1H19zM22 32h1v1H22zM25 32h1v1H25zM27 32h8v1H27zM36 32h1v1H36zM0 33h1v1H0zM2 33h3v1H2zM6 33h1v1H6zM8 33h1v1H8zM10 33h2v1H10zM14 33h1v1H14zM16 33h1v1H16zM19 33h2v1H19zM23 33h1v1H23zM25 33h1v1H25zM27 33h4v1H27zM32 33h3v1H32zM0 34h1v1H0zM2 34h3v1H2zM6 34h1v1H6zM8 34h1v1H8zM12 34h4v1H12zM22 34h1v1H22zM26 34h3v1H26zM31 34h1v1H31zM33 34h1v1H33zM35 34h2v1H35zM0 35h1v1H0zM6 35h1v1H6zM8 35h1v1H8zM11 35h1v1H11zM14 35h1v1H14zM18 35h1v1H18zM20 35h2v1H20zM24 35h1v1H24zM26 35h1v1H26zM28 35h1v1H28zM31 35h1v1H31zM36 35h1v1H36zM0 36h7v1H0zM8 36h1v1H8zM11 36h3v1H11zM15 36h3v1H15zM19 36h1v1H19zM22 36h1v1H22zM24 36h3v1H24zM29 36h3v1H29zM34 36h3v1H34z"/>
                </svg>
              </a>
              <div class="space-y-0.5">
                <p class="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] flex items-center justify-center gap-1.5">
                  <i class="fa-solid fa-qrcode text-[#176B87] dark:text-[#38BDF8] text-xs"></i>
                  <span id="appQrLabel">Scan with phone camera</span>
                </p>
                <p class="text-[11px] text-[#475569] dark:text-slate-400" id="appQrHelper">Direct Android download link</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 3-Step APK Installation Row -->
      <div class="max-w-3xl mx-auto mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="bg-white/90 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2.5">
          <div class="flex items-center gap-2.5">
            <span class="h-6 w-6 rounded-full bg-[#176B87] dark:bg-[#38BDF8] text-white dark:text-[#0B1120] text-xs font-black flex items-center justify-center shrink-0">1</span>
            <h4 class="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]" id="apkStep1Title">Download APK</h4>
          </div>
          <p class="text-xs text-[#475569] dark:text-slate-300 leading-relaxed" id="apkStep1Desc">
            Tap the download button above or scan the QR code from your phone's browser.
          </p>
        </div>

        <div class="bg-white/90 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2.5">
          <div class="flex items-center gap-2.5">
            <span class="h-6 w-6 rounded-full bg-[#176B87] dark:bg-[#38BDF8] text-white dark:text-[#0B1120] text-xs font-black flex items-center justify-center shrink-0">2</span>
            <h4 class="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]" id="apkStep2Title">Allow Unknown Apps</h4>
          </div>
          <p class="text-xs text-[#475569] dark:text-slate-300 leading-relaxed" id="apkStep2Desc">
            If prompted by Android, toggle "Allow from this source" in Settings for your browser or Files app.
          </p>
        </div>

        <div class="bg-white/90 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2.5">
          <div class="flex items-center gap-2.5">
            <span class="h-6 w-6 rounded-full bg-[#176B87] dark:bg-[#38BDF8] text-white dark:text-[#0B1120] text-xs font-black flex items-center justify-center shrink-0">3</span>
            <h4 class="text-sm font-extrabold text-[#0F172A] dark:text-[#F8FAFC]" id="apkStep3Title">Install &amp; Launch</h4>
          </div>
          <p class="text-xs text-[#475569] dark:text-slate-300 leading-relaxed" id="apkStep3Desc">
            Tap the completed file notification, press Install, and sign in to access Civentral citizen services.
          </p>
        </div>
      </div>
    </div>
  </section>

  <!-- Contact -->
  <section id="contacts-registry" class="py-16 bg-slate-100 dark:bg-[#0F172A] border-t border-[#E2E8F0] dark:border-[#1E293B] px-4 sm:px-6 transition-colors duration-200">
    <div class="max-w-7xl mx-auto space-y-8">
      <div class="space-y-2">
        <span class="text-xs font-bold uppercase tracking-wider text-[#176B87] dark:text-[#38BDF8]" id="directoryBadge">Official Contact Directory</span>
        <h3 class="text-2xl font-black text-[#0F172A] dark:text-[#F8FAFC] tracking-tight" id="directoryTitle">Department Directory &amp; Hotlines</h3>
      </div>
      
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- 1. Mayor -->
        <div class="p-5 sm:p-4 bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] rounded-xl space-y-1.5 shadow-xs">
          <h5 class="text-xs font-black text-[#0F172A] dark:text-[#F8FAFC] uppercase tracking-wide">Office of the City Mayor</h5>
          <a href="tel:+63283327711" class="block text-xs font-semibold text-[#475569] dark:text-slate-300 hover:text-[#176B87] dark:hover:text-[#38BDF8] transition"><i class="fa-solid fa-phone mr-1.5 opacity-60"></i> (02) 8332-7711</a>
          <a href="mailto:mayor@civentral.gov.ph" class="block text-[11px] text-[#176B87] dark:text-[#38BDF8] font-medium hover:underline break-all"><i class="fa-solid fa-envelope mr-1.5 opacity-60"></i> mayor@civentral.gov.ph</a>
        </div>
        <!-- 2. Vice Mayor -->
        <div class="p-5 sm:p-4 bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] rounded-xl space-y-1.5 shadow-xs">
          <h5 class="text-xs font-black text-[#0F172A] dark:text-[#F8FAFC] uppercase tracking-wide">Office of the Vice Mayor</h5>
          <a href="tel:+63283327712" class="block text-xs font-semibold text-[#475569] dark:text-slate-300 hover:text-[#176B87] dark:hover:text-[#38BDF8] transition"><i class="fa-solid fa-phone mr-1.5 opacity-60"></i> (02) 8332-7712</a>
          <a href="mailto:vicemayor@civentral.gov.ph" class="block text-[11px] text-[#176B87] dark:text-[#38BDF8] font-medium hover:underline break-all"><i class="fa-solid fa-envelope mr-1.5 opacity-60"></i> vicemayor@civentral.gov.ph</a>
        </div>
        <!-- 3. Sangguniang Panlungsod -->
        <div class="p-5 sm:p-4 bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] rounded-xl space-y-1.5 shadow-xs">
          <h5 class="text-xs font-black text-[#0F172A] dark:text-[#F8FAFC] uppercase tracking-wide">Sangguniang Panlungsod</h5>
          <a href="tel:+63283328841" class="block text-xs font-semibold text-[#475569] dark:text-slate-300 hover:text-[#176B87] dark:hover:text-[#38BDF8] transition"><i class="fa-solid fa-phone mr-1.5 opacity-60"></i> (02) 8332-8841</a>
          <a href="mailto:council@civentral.gov.ph" class="block text-[11px] text-[#176B87] dark:text-[#38BDF8] font-medium hover:underline break-all"><i class="fa-solid fa-envelope mr-1.5 opacity-60"></i> council@civentral.gov.ph</a>
        </div>
        <!-- 4. Registry -->
        <div class="p-5 sm:p-4 bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] rounded-xl space-y-1.5 shadow-xs">
          <h5 class="text-xs font-black text-[#0F172A] dark:text-[#F8FAFC] uppercase tracking-wide">Civil Registry Department</h5>
          <a href="tel:+63283321122" class="block text-xs font-semibold text-[#475569] dark:text-slate-300 hover:text-[#176B87] dark:hover:text-[#38BDF8] transition"><i class="fa-solid fa-phone mr-1.5 opacity-60"></i> (02) 8332-1122</a>
          <a href="mailto:registry@civentral.gov.ph" class="block text-[11px] text-[#176B87] dark:text-[#38BDF8] font-medium hover:underline break-all"><i class="fa-solid fa-envelope mr-1.5 opacity-60"></i> registry@civentral.gov.ph</a>
        </div>
        <!-- 5. BPLO -->
        <div class="p-5 sm:p-4 bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] rounded-xl space-y-1.5 shadow-xs">
          <h5 class="text-xs font-black text-[#0F172A] dark:text-[#F8FAFC] uppercase tracking-wide">Business Permits &amp; Licensing</h5>
          <a href="tel:+63283324455" class="block text-xs font-semibold text-[#475569] dark:text-slate-300 hover:text-[#176B87] dark:hover:text-[#38BDF8] transition"><i class="fa-solid fa-phone mr-1.5 opacity-60"></i> (02) 8332-4455</a>
          <a href="mailto:bplo@civentral.gov.ph" class="block text-[11px] text-[#176B87] dark:text-[#38BDF8] font-medium hover:underline break-all"><i class="fa-solid fa-envelope mr-1.5 opacity-60"></i> bplo@civentral.gov.ph</a>
        </div>
        <!-- 6. Welfare -->
        <div class="p-5 sm:p-4 bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] rounded-xl space-y-1.5 shadow-xs">
          <h5 class="text-xs font-black text-[#0F172A] dark:text-[#F8FAFC] uppercase tracking-wide">Social Welfare &amp; Devt (CSWDO)</h5>
          <a href="tel:+63283326677" class="block text-xs font-semibold text-[#475569] dark:text-slate-300 hover:text-[#176B87] dark:hover:text-[#38BDF8] transition"><i class="fa-solid fa-phone mr-1.5 opacity-60"></i> (02) 8332-6677</a>
          <a href="mailto:cswdo@civentral.gov.ph" class="block text-[11px] text-[#176B87] dark:text-[#38BDF8] font-medium hover:underline break-all"><i class="fa-solid fa-envelope mr-1.5 opacity-60"></i> cswdo@civentral.gov.ph</a>
        </div>
        <!-- 7. Health -->
        <div class="p-5 sm:p-4 bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] rounded-xl space-y-1.5 shadow-xs">
          <h5 class="text-xs font-black text-[#0F172A] dark:text-[#F8FAFC] uppercase tracking-wide">City Health Department</h5>
          <a href="tel:+63283321024" class="block text-xs font-semibold text-[#475569] dark:text-slate-300 hover:text-[#176B87] dark:hover:text-[#38BDF8] transition"><i class="fa-solid fa-phone mr-1.5 opacity-60"></i> (02) 8332-1024</a>
          <a href="mailto:health@civentral.gov.ph" class="block text-[11px] text-[#176B87] dark:text-[#38BDF8] font-medium hover:underline break-all"><i class="fa-solid fa-envelope mr-1.5 opacity-60"></i> health@civentral.gov.ph</a>
        </div>
        <!-- 8. Treasury -->
        <div class="p-5 sm:p-4 bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] rounded-xl space-y-1.5 shadow-xs">
          <h5 class="text-xs font-black text-[#0F172A] dark:text-[#F8FAFC] uppercase tracking-wide">City Treasury Office</h5>
          <a href="tel:+63283325512" class="block text-xs font-semibold text-[#475569] dark:text-slate-300 hover:text-[#176B87] dark:hover:text-[#38BDF8] transition"><i class="fa-solid fa-phone mr-1.5 opacity-60"></i> (02) 8332-5512</a>
          <a href="mailto:treasury@civentral.gov.ph" class="block text-[11px] text-[#176B87] dark:text-[#38BDF8] font-medium hover:underline break-all"><i class="fa-solid fa-envelope mr-1.5 opacity-60"></i> treasury@civentral.gov.ph</a>
        </div>
        <!-- 9. Planning -->
        <div class="p-5 sm:p-4 bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] rounded-xl space-y-1.5 shadow-xs">
          <h5 class="text-xs font-black text-[#0F172A] dark:text-[#F8FAFC] uppercase tracking-wide">Urban Planning &amp; Zoning</h5>
          <a href="tel:+63283329900" class="block text-xs font-semibold text-[#475569] dark:text-slate-300 hover:text-[#176B87] dark:hover:text-[#38BDF8] transition"><i class="fa-solid fa-phone mr-1.5 opacity-60"></i> (02) 8332-9900</a>
          <a href="mailto:planning@civentral.gov.ph" class="block text-[11px] text-[#176B87] dark:text-[#38BDF8] font-medium hover:underline break-all"><i class="fa-solid fa-envelope mr-1.5 opacity-60"></i> planning@civentral.gov.ph</a>
        </div>
        <!-- 10. Traffic -->
        <div class="p-5 sm:p-4 bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] rounded-xl space-y-1.5 shadow-xs">
          <h5 class="text-xs font-black text-[#0F172A] dark:text-[#F8FAFC] uppercase tracking-wide">Transport &amp; Traffic Management</h5>
          <a href="tel:+63283323344" class="block text-xs font-semibold text-[#475569] dark:text-slate-300 hover:text-[#176B87] dark:hover:text-[#38BDF8] transition"><i class="fa-solid fa-phone mr-1.5 opacity-60"></i> (02) 8332-3344</a>
          <a href="mailto:traffic@civentral.gov.ph" class="block text-[11px] text-[#176B87] dark:text-[#38BDF8] font-medium hover:underline break-all"><i class="fa-solid fa-envelope mr-1.5 opacity-60"></i> traffic@civentral.gov.ph</a>
        </div>
        <!-- 11. Education & Scholarship Office -->
        <div class="p-5 sm:p-4 bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] rounded-xl space-y-1.5 shadow-xs">
          <h5 class="text-xs font-black text-[#0F172A] dark:text-[#F8FAFC] uppercase tracking-wide">Education &amp; Scholarship Office</h5>
          <a href="tel:+63283328890" class="block text-xs font-semibold text-[#475569] dark:text-slate-300 hover:text-[#176B87] dark:hover:text-[#38BDF8] transition"><i class="fa-solid fa-phone mr-1.5 opacity-60"></i> (02) 8332-8890</a>
          <a href="mailto:scholarship@civentral.gov.ph" class="block text-[11px] text-[#176B87] dark:text-[#38BDF8] font-medium hover:underline break-all"><i class="fa-solid fa-envelope mr-1.5 opacity-60"></i> scholarship@civentral.gov.ph</a>
        </div>
        <!-- 12. DRRMO -->
        <div class="p-5 sm:p-4 bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 rounded-xl space-y-1.5 shadow-xs">
          <h5 class="text-xs font-black text-rose-700 dark:text-rose-400 uppercase tracking-wide flex items-center gap-1.5"><i class="fa-solid fa-circle-exclamation text-[10px] animate-pulse"></i> DRRMO Emergency Command</h5>
          <a href="tel:911" class="block text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] hover:text-rose-600 dark:hover:text-rose-400 transition"><i class="fa-solid fa-phone mr-1.5 text-rose-500"></i> Hotline 911 / 8288-2323</a>
          <a href="mailto:drrmo@civentral.gov.ph" class="block text-[11px] text-[#475569] dark:text-[#94A3B8] font-medium hover:underline break-all"><i class="fa-solid fa-envelope mr-1.5 opacity-60"></i> drrmo@civentral.gov.ph</a>
        </div>
      </div>
    </div>
  </section>

  <!-- Footer -->
  <footer class="bg-[#176B87] dark:bg-[#0B1120] text-white/90 border-t-4 border-brand-medium dark:border-[#38BDF8] pt-16 pb-12 px-4 sm:px-6 transition-colors duration-200">
    <div class="max-w-7xl mx-auto space-y-12">
      
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 border-b border-white/15 dark:border-[#1E293B] pb-12">
        <div class="space-y-4">
          <div class="flex items-center space-x-2 text-white">
            <img src="assets/images/logo.png" alt="Civentral" class="h-8 w-auto object-contain brightness-200">
            <span class="text-lg font-black tracking-wide uppercase">City of Civentral</span>
          </div>
          <p class="text-xs leading-relaxed text-brand-light/80 dark:text-[#94A3B8]">
            Serving all barangays and districts with transparent, accessible online municipal services.
          </p>
        </div>
        <div class="space-y-3">
          <h5 class="text-xs font-bold uppercase text-white tracking-wider">Public Services</h5>
          <ul class="text-xs space-y-2 text-brand-light/80 dark:text-[#94A3B8]">
            <li><a href="#features" class="hover:text-white dark:hover:text-[#38BDF8] transition">Business Registrations</a></li>
            <li><a href="#features" class="hover:text-white dark:hover:text-[#38BDF8] transition">Real Property Tax Inquiries</a></li>
            <li><a href="#features" class="hover:text-white dark:hover:text-[#38BDF8] transition">Civil Registry Services</a></li>
          </ul>
        </div>
        <div class="space-y-3">
          <h5 class="text-xs font-bold uppercase text-white tracking-wider">Government Links</h5>
          <ul class="text-xs space-y-2 text-brand-light/80 dark:text-[#94A3B8]">
            <li><a href="#" class="hover:text-white dark:hover:text-[#38BDF8] transition">Transparency Board</a></li>
            <li><a href="#" class="hover:text-white dark:hover:text-[#38BDF8] transition">Municipal Code Regulations</a></li>
            <li><a href="login.php" class="hover:text-white text-brand-medium dark:text-[#38BDF8] font-semibold transition">Administrative Login Portal</a></li>
          </ul>
        </div>
        <div class="space-y-3">
          <h5 class="text-xs font-bold uppercase text-white tracking-wider">City Hall Contact</h5>
          <p class="text-xs leading-relaxed text-brand-light/80 dark:text-[#94A3B8]">
            City Hall Complex, Civentral Government Center, <br>
            Civentral City, Metro Manila, <br>
            Philippines
          </p>
        </div>
      </div>

      <div class="flex flex-col md:flex-row items-center justify-between space-y-6 md:space-y-0 text-center md:text-left">
        <div class="space-y-1 text-xs">
          <p class="text-brand-light dark:text-[#F8FAFC] font-medium">&copy; 2026 City Government of Civentral. All Rights Reserved.</p>
          <p class="text-brand-light/60 dark:text-[#94A3B8]">Protected under the Data Privacy Act of 2012 (RA 10173).</p>
        </div>
        <div class="text-[10px] font-bold text-slate-800 dark:text-[#F8FAFC] tracking-wider max-w-sm border border-brand-border/40 dark:border-[#334155] rounded-lg p-3 bg-brand-light dark:bg-[#1E293B]">
          DEPT ACCESS ONLY - UNAUTHORIZED USE IS LOGGED &amp; PROSECUTABLE UNDER RA 8792
        </div>
      </div>

    </div>
  </footer>

  <script src="assets/js/index.js?v=<?= filemtime(__DIR__ . '/assets/js/index.js') ?>"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.min.js"></script>
  <script defer src="assets/js/three-mobile-bg.js"></script>
</body>
</html>