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

  <!-- Citizen Onboarding Guide (3-Step App Workflow) -->
  <section id="workflow" class="py-16 sm:py-20 bg-slate-100/80 dark:bg-[#0F172A] border-y border-[#E2E8F0] dark:border-[#1E293B] px-4 sm:px-6 transition-colors duration-200">
    <div class="max-w-7xl mx-auto space-y-10">
      <!-- Section Header -->
      <div class="text-center space-y-3 max-w-2xl mx-auto">
        <span class="inline-block text-xs font-bold uppercase tracking-widest text-[#176B87] dark:text-[#38BDF8] bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#334155] px-3.5 py-1 rounded-full shadow-2xs" id="workflowBadge">GET STARTED AS A CITIZEN</span>
        <h2 class="text-2xl sm:text-4xl font-black text-[#0F172A] dark:text-[#F8FAFC] tracking-tight" id="workflowTitle">How to Access Civentral Services</h2>
        <p class="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] max-w-xl mx-auto leading-relaxed" id="workflowSubtitle">
          Follow three simple steps on your phone to register your citizen profile, apply for municipal programs, and claim services.
        </p>
      </div>

      <!-- 3-Column Horizontal Step Grid -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
        <!-- Step 01 -->
        <div class="bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between">
          <div class="space-y-4">
            <div class="flex items-center justify-between">
              <div class="h-11 w-11 rounded-xl bg-brand-light dark:bg-[#1E293B] border border-brand-border dark:border-[#334155] flex items-center justify-center text-[#176B87] dark:text-[#38BDF8]">
                <i class="fa-solid fa-mobile-screen-button text-base"></i>
              </div>
              <span class="text-2xl font-black font-mono text-[#176B87]/25 dark:text-[#38BDF8]/30 tracking-tighter">01</span>
            </div>
            <div class="space-y-2">
              <h3 class="font-extrabold text-[#0F172A] dark:text-[#F8FAFC] text-base sm:text-lg" id="step1Title">Download the Civentral App (APK)</h3>
              <p class="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed" id="step1Desc">
                Install the official Civentral Citizen Mobile App on your Android device to access city services anywhere.
              </p>
            </div>
          </div>
          <div class="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B]">
            <a href="#download-app" class="group inline-flex items-center gap-2 text-xs font-bold text-[#176B87] dark:text-[#38BDF8] hover:underline">
              <span id="step1Cta">Download Civentral APK</span>
              <i class="fa-solid fa-arrow-right text-[11px] transition-transform duration-200 group-hover:translate-x-1"></i>
            </a>
          </div>
        </div>

        <!-- Step 02 -->
        <div class="bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between">
          <div class="space-y-4">
            <div class="flex items-center justify-between">
              <div class="h-11 w-11 rounded-xl bg-brand-light dark:bg-[#1E293B] border border-brand-border dark:border-[#334155] flex items-center justify-center text-[#176B87] dark:text-[#38BDF8]">
                <i class="fa-solid fa-user-check text-base"></i>
              </div>
              <span class="text-2xl font-black font-mono text-[#176B87]/25 dark:text-[#38BDF8]/30 tracking-tighter">02</span>
            </div>
            <div class="space-y-2">
              <h3 class="font-extrabold text-[#0F172A] dark:text-[#F8FAFC] text-base sm:text-lg" id="step2Title">Register &amp; Verify Your Citizen ID</h3>
              <p class="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed" id="step2Desc">
                Create your account inside the app and complete your basic citizen profile to generate your digital Citizen ID.
              </p>
            </div>
          </div>
          <div class="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
            <i class="fa-solid fa-circle-check text-[#176B87] dark:text-[#38BDF8] text-xs"></i>
            <span id="step2Tag">One-Time Citizen Verification</span>
          </div>
        </div>

        <!-- Step 03 -->
        <div class="bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between">
          <div class="space-y-4">
            <div class="flex items-center justify-between">
              <div class="h-11 w-11 rounded-xl bg-brand-light dark:bg-[#1E293B] border border-brand-border dark:border-[#334155] flex items-center justify-center text-[#176B87] dark:text-[#38BDF8]">
                <i class="fa-solid fa-qrcode text-base"></i>
              </div>
              <span class="text-2xl font-black font-mono text-[#176B87]/25 dark:text-[#38BDF8]/30 tracking-tighter">03</span>
            </div>
            <div class="space-y-2">
              <h3 class="font-extrabold text-[#0F172A] dark:text-[#F8FAFC] text-base sm:text-lg" id="step3Title">Apply, Track &amp; Claim via QR</h3>
              <p class="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed" id="step3Desc">
                Submit scholarship or department applications, track real-time approval status, and present your QR ticket for releases.
              </p>
            </div>
          </div>
          <div class="pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
            <i class="fa-solid fa-bolt text-[#176B87] dark:text-[#38BDF8] text-xs"></i>
            <span id="step3Tag">Real-Time Status &amp; QR Claiming</span>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Services -->
  <section id="features" class="py-16 sm:py-24 px-4 sm:px-6 max-w-7xl mx-auto space-y-12">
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
              <a href="#" class="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#176B87] hover:bg-[#12566D] dark:bg-[#38BDF8] dark:hover:bg-[#0EA5E9] text-white dark:text-[#0B1120] font-bold text-sm shadow-md hover:-translate-y-0.5 transition-all duration-200">
                <i class="fa-solid fa-download text-xs"></i>
                <span id="appBtnLabel">Download APK</span>
              </a>
            </div>

            <div class="pt-4 border-t border-slate-200 dark:border-slate-800">
              <p class="text-xs font-medium text-[#475569] dark:text-slate-400" id="appMetaLine">
                Official Android Package &bull; Free Citizen Access
              </p>
            </div>
          </div>

          <!-- Right Column: QR Box -->
          <div class="md:col-span-5">
            <div class="bg-slate-100/80 dark:bg-slate-800/70 rounded-2xl p-6 text-center space-y-3 border border-slate-200/70 dark:border-slate-700/60 max-w-xs mx-auto md:max-w-none">
              <a href="#" class="inline-block w-36 h-36 mx-auto bg-white p-2.5 rounded-xl border border-slate-200/80 shadow-2xs hover:scale-[1.02] transition-transform">
                <svg viewBox="0 0 21 21" class="w-full h-full text-[#0F172A]" shape-rendering="crispEdges" role="img" aria-label="QR code to download Civentral Android APK">
                  <rect width="21" height="21" fill="#ffffff"/>
                  <!-- Finder Top-Left -->
                  <path fill="currentColor" d="M0 0h7v7H0V0zm1 1v5h5V1H1zm1 1h3v3H2V2z"/>
                  <!-- Finder Top-Right -->
                  <path fill="currentColor" d="M14 0h7v7h-7V0zm1 1v5h5V1h-5zm1 1h3v3h-3V2z"/>
                  <!-- Finder Bottom-Left -->
                  <path fill="currentColor" d="M0 14h7v7H0v-7zm1 1v5h5v-5H1zm1 1h3v3H2v-3z"/>
                  <!-- Timing & Data Matrix -->
                  <path fill="currentColor" d="M8 1h2v1H8zm3 0h1v2h-1zm-3 2h1v1H8zm2 1h2v1h-2zm-2 2h1v1H8zm2 0h1v1h-1zm2 0h1v1h-1zM6 8h1v1H6zm2 0h2v1H8zm3 0h1v2h-1zm2 0h2v1h-2zm3 0h2v1h-2zm3 0h2v1h-2zM1 9h2v1H1zm3 0h1v2H4zm2 1h1v1H6zm2 0h2v2H8zm4 0h1v1h-1zm2 0h2v1h-2zm3 0h1v2h-1zm2 0h2v1h-2zM0 11h1v2H0zm2 0h2v1H2zm3 1h2v1H5zm4 0h2v1H9zm3-1h2v2h-2zm3 1h1v1h-1zm3 0h2v1h-2zM8 14h2v2H8zm3 0h2v1h-2zm3 0h1v2h-1zm2 0h3v1h-3zm4 0h1v3h-1zM9 16h1v2H9zm2 0h1v1h-1zm2 1h2v1h-2zm3-1h2v2h-2zm3 1h1v2h-1zM8 19h2v2H8zm3 0h2v1h-2zm3-1h1v3h-1zm2 1h2v2h-2zm3 1h2v1h-2z"/>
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

  <script src="assets/js/index.js"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.min.js"></script>
  <script defer src="assets/js/three-mobile-bg.js"></script>
</body>
</html>