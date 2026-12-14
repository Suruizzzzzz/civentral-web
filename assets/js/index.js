    // Live Clock Engine
    function updateClock() {
      const el = document.getElementById('liveClock');
      if (!el) return;
      const now = new Date();
      const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' };
      el.innerText = now.toLocaleDateString('en-US', options);
    }
    setInterval(updateClock, 1000);
    updateClock();

    // Mobile Responsive Menu Drawer Trigger Controller
    function toggleMobileMenu() {
      const menu = document.getElementById('mobileMenu');
      const icon = document.getElementById('menuIcon');
      const navbar = document.getElementById('mainNavbar');
      if (menu.classList.contains('hidden')) {
        menu.classList.remove('hidden');
        icon.className = 'fa-solid fa-xmark text-xl';
        navbar.classList.add('menu-open');
      } else {
        menu.classList.add('hidden');
        icon.className = 'fa-solid fa-bars text-xl';
        navbar.classList.remove('menu-open');
      }
    }

    // Auto-Scrolling Slider Loop Mechanics
    let currentSlide = 0;
    const totalSlides = 2;
    function setSlide(index) {
      const track = document.getElementById('carouselTrack');
      if (!track) return;
      currentSlide = index;
      track.style.transform = `translateX(-${currentSlide * 100}%)`;
      const dots = document.querySelectorAll('.id-dot');
      dots.forEach((dot, i) => {
        dot.className = i === currentSlide ? "h-2 w-8 bg-white rounded-full transition-all duration-300 id-dot" : "h-2 w-2 bg-white/50 rounded-full transition-all duration-300 id-dot";
      });
    }
    setInterval(() => { setSlide((currentSlide + 1) % totalSlides); }, 5000);

    // Dynamic Bilingual Mapping System
    const languageMatrix = {
      en: {
        navTagline: "City Government Portal",
        heroBadge: "City Government of Civentral",
        heroTitle: "Serving Citizens with Transparency and Speed",
        heroSubtitle: "Apply for scholarships, verify citizen records, renew business permits, and track municipal requests online.",
        heroBtnPrimary: "Explore Services",
        heroBtnSecondary: "Get Mobile App",
        advisoryBadge: "OFFICIAL NOTICE",
        advisoryText: "Online applications for Municipal Scholarships and Citizen Services are now open via the Civentral Portal and Mobile App.",
        leaderBadge: "City Leadership",
        leaderTitle: "The Local Government Executive Council",
        leaderSubtitle: "Guiding the sustainable development and growth of Civentral through dedicated public service.",
        titleMayor: "City Mayor",
        titleViceMayor: "City Vice Mayor",
        titleCouncil: "Sangguniang Panlungsod",
        subtitleCouncil: "City Council Members",
workflowBadge: "GET STARTED AS A CITIZEN",
        workflowTitle: "Everything you need for city services.",
        workflowSubtitle: "Follow five simple steps on your phone to register your citizen profile, apply for municipal programs, and claim services.",
        step1Title: "Download the Civentral App (APK)",
        step1Desc: "Install the official Civentral Citizen Mobile App on your Android device to access city services anywhere.",
        step1Cta: "Download Civentral APK",
        step2Title: "Register & Verify Your Citizen ID",
        step2Desc: "Create your account inside the app and complete your basic citizen profile to generate your digital Citizen ID.",
        step3Title: "Browse & Apply for Services",
        step3Desc: "Select your department (such as Education & Scholarship), fill out the digital form, and upload required documents.",
        step4Title: "Track Real-Time Status",
        step4Desc: "Monitor every stage from initial review to committee evaluation and digital certificate issuance.",
        step5Title: "Claim via QR Ticket",
        step5Desc: "Present your auto-generated QR pass at the LGU releasing desk for fast, paperless verification and claiming.",
        step3Tag: "Real-Time Status & QR Claiming",
        servicesBadge: "Municipal Departments",
        servicesTitle: "City Government Services & Offices",
        servicesSubtitle: "Access official online portals, verify records, and track applications across Civentral city departments.",
        dept1Title: "Citizen Identity Registry",
        dept1Desc: "Birth, marriage, and residency records, digital citizen ID issuance, and official identity verification.",
        dept2Title: "Business Permits & Licensing",
        dept2Desc: "New business permit applications, annual renewals, tax assessments, and regulatory clearances.",
        dept3Title: "Social Welfare & Development",
        dept3Desc: "Financial assistance (AICS), senior citizen and PWD benefits, and community welfare programs.",
        dept4Title: "City Health & Sanitation",
        dept4Desc: "Health certificates, sanitary permits, medical assistance, and municipal health center records.",
        dept5Title: "Education & Scholarships",
        dept5Desc: "Student scholarship applications, academic grant tracking, semestral renewals, and school verification.",
        dept6Title: "Urban Planning & Zoning",
        dept6Desc: "Locational clearances, zoning certifications, building site inspections, and city development records.",
        dept7Title: "City Treasury & Revenue",
        dept7Desc: "Real property tax (RPT) billing, official receipt verification, and municipal fee payments.",
        dept8Title: "Transport & Traffic Management",
        dept8Desc: "Tricycle franchise registration, traffic violation clearances, and public transport route management.",
        dept9Title: "Public Assets & Facilities",
        dept9Desc: "Public venue reservations, municipal facility bookings, and city property inventory management.",
        appEyebrow: "DOWNLOAD",
        appTitle: "Get Civentral for Android",
        appDesc: "Download the official citizen mobile app directly to your phone—free and easy to use.",
        appCardTitle: "Civentral Citizen App",
        appCardDesc: "Access municipal scholarships, digital Citizen ID, and real-time service updates.",
        appBtnLabel: "Download APK",
        appMetaLine: "Official Android Package \u2022 v1.0.0 \u2022 Free Citizen Access",
        appQrLabel: "Scan with phone camera",
        appQrHelper: "Direct Android download link",
        apkStep1Title: "Download APK",
        apkStep1Desc: "Tap the download button above or scan the QR code from your phone's browser.",
        apkStep2Title: "Allow Unknown Apps",
        apkStep2Desc: "If prompted by Android, toggle \"Allow from this source\" in Settings for your browser or Files app.",
        apkStep3Title: "Install & Launch",
        apkStep3Desc: "Tap the completed file notification, press Install, and sign in to access Civentral citizen services.",
        directoryBadge: "Official Contact Directory",
        directoryTitle: "Department Directory & Hotlines"
      },
      tl: {
        navTagline: "Portal ng Pamahalaang Lungsod",
        heroBadge: "Pamahalaang Lungsod ng Civentral",
        heroTitle: "Paglilingkod sa Mamamayan nang may Katapatan at Bilis",
        heroSubtitle: "Mag-apply para sa mga scholarship, mag-verify ng rekord ng mamamayan, mag-renew ng business permit, at subaybayan ang mga serbisyong munisipal online.",
        heroBtnPrimary: "Tingnan ang Serbisyo",
        heroBtnSecondary: "I-download ang App",
        advisoryBadge: "OPISYAL NA ABISO",
        advisoryText: "Bukas na ang online na aplikasyon para sa Municipal Scholarships at mga Serbisyong Pambayan sa Civentral Portal at Mobile App.",
        leaderBadge: "Pamunuan ng Lungsod",
        leaderTitle: "Ang Konseho Ehekutibo ng Pamahalaang Lokal",
        leaderSubtitle: "Pinangungunahan ang maayos na pag-asenso at pag-unlad ng Civentral sa pamamagitan ng tapat na serbisyo.",
        titleMayor: "Alkalde ng Lungsod",
        titleViceMayor: "Bise Alkalde ng Lungsod",
        titleCouncil: "Sangguniang Panlungsod",
        subtitleCouncil: "Mga Miyembro ng Konseho",
      workflowBadge: "MAGSIMULA BILANG MAMAMAYAN",
        workflowTitle: "Lahat ng kailangan mo para sa serbisyo ng lungsod.",
        workflowSubtitle: "Sundin ang limang simpleng hakbang sa iyong telepono upang irehistro ang iyong profile, mag-apply sa mga programa, at kumuha ng serbisyo.",
        step1Title: "I-download ang Civentral App (APK)",
        step1Desc: "I-install ang opisyal na Civentral Citizen Mobile App sa iyong Android device upang ma-access ang mga serbisyo ng lungsod kahit saan.",
        step1Cta: "I-download ang Civentral APK",
        step2Title: "Magrehistro at I-verify ang Citizen ID",
        step2Desc: "Gumawa ng account sa loob ng app at kumpletuhin ang iyong basic citizen profile upang mabuo ang iyong digital Citizen ID.",
        step3Title: "Pumili at Mag-apply sa Serbisyo",
        step3Desc: "Piliin ang departamento (tulad ng Edukasyon at Scholarship), sagutan ang form, at mag-upload ng mga kailangang dokumento.",
        step4Title: "Subaybayan ang Real-Time na Estado",
        step4Desc: "Sundan ang bawat yugto mula sa paunang pagsusuri hanggang sa ebalwasyon at paglabas ng digital certificate.",
        step5Title: "Kunin gamit ang QR Ticket",
        step5Desc: "Ipakita ang iyong QR pass sa releasing desk ng lungsod para sa mabilis at paperless na beripikasyon at pagkuha.",
        servicesBadge: "Mga Kagawaran ng Lungsod",
        servicesTitle: "Mga Serbisyo at Opisina ng Pamahalaang Lungsod",
        servicesSubtitle: "Buksan ang mga opisyal na portal, mag-verify ng rekord, at subaybayan ang iyong mga aplikasyon sa bawat kagawaran ng Civentral.",
        dept1Title: "Rehistro ng Pagkakakilanlan",
        dept1Desc: "Mga rekord ng kapanganakan, kasal, at paninirahan, digital citizen ID, at opisyal na pagberipika ng pagkakakilanlan.",
        dept2Title: "Permit sa Negosyo at Lisensya",
        dept2Desc: "Mga bagong aplikasyon ng business permit, taunang pag-renew, pagtatasa ng buwis, at mga clearance.",
        dept3Title: "Kagalingan at Pagpapaunlad Panlipunan",
        dept3Desc: "Tulong pinansyal (AICS), mga benepisyo para sa senior citizen at PWD, at mga programang pangkomunidad.",
        dept4Title: "Kalusugan at Kalinisan ng Lungsod",
        dept4Desc: "Mga health certificate, sanitary permit, tulong medikal, at mga rekord ng sentrong pangkalusugan.",
        dept5Title: "Edukasyon at mga Scholarship",
        dept5Desc: "Mga aplikasyon para sa scholarship ng mag-aaral, pagsubaybay ng grant, at pagberipika ng paaralan.",
        dept6Title: "Pagpaplano ng Lungsod at Zoning",
        dept6Desc: "Mga locational clearance, sertipikasyon ng zoning, inspeksyon sa gusali, at mga rekord ng pagpapaunlad.",
        dept7Title: "Ingat-Yaman at Kita ng Lungsod",
        dept7Desc: "Pagsingil ng amilyar (RPT), pagberipika ng opisyal na resibo, at mga bayarin sa munisipyo.",
        dept8Title: "Transportasyon at Trapiko",
        dept8Desc: "Pagpaparehistro ng prangkisa ng traysikel, traffic clearance, at pamamahala ng pampublikong ruta.",
        dept9Title: "Mga Ari-arian at Pasilidad ng Bayan",
        dept9Desc: "Pagpapareserba ng mga pampublikong lugar, pasilidad ng lungsod, at imbentaryo ng ari-ariang munisipal.",
        appEyebrow: "I-DOWNLOAD",
        appTitle: "Kunin ang Civentral para sa Android",
        appDesc: "I-download ang opisyal na citizen mobile app sa iyong telepono—libre at madaling gamitin.",
        appCardTitle: "Civentral Citizen App",
        appCardDesc: "Ma-access ang mga municipal scholarship, digital Citizen ID, at real-time na balita sa serbisyo.",
        appBtnLabel: "I-download ang APK",
        appMetaLine: "Opisyal na Android Package \u2022 v1.0.0 \u2022 Libreng Access ng Mamamayan",
        appQrLabel: "I-scan gamit ang camera ng telepono",
        appQrHelper: "Direktang link ng pag-download sa Android",
        apkStep1Title: "I-download ang APK",
        apkStep1Desc: "Pindutin ang download button sa itaas o i-scan ang QR code mula sa browser ng iyong telepono.",
        apkStep2Title: "Payagan ang Unknown Apps",
        apkStep2Desc: "Kung hihingin ng Android, i-on ang \"Allow from this source\" sa Settings para sa iyong browser o Files app.",
        apkStep3Title: "I-install at Buksan",
        apkStep3Desc: "Pindutin ang natapos na file notification, pindutin ang Install, at mag-sign in upang magamit ang Civentral.",
        directoryBadge: "Opisyal na Direktoryo",
        directoryTitle: "Direktoryo ng mga Kagawaran at Hotline"
      }
    };

    function changeLanguage(lang) {
      const translation = languageMatrix[lang];
      for (const key in translation) {
        const element = document.getElementById(key);
        if (element) element.innerText = translation[key];
      }
      document.querySelectorAll('.dept-open-label').forEach(el => {
        el.innerText = lang === 'tl' ? 'Buksan ang Portal' : 'Open Portal';
      });
      document.getElementById('lang-en').className = lang === 'en' ? 'py-1 px-1.5 text-white hover:text-brand-medium transition cursor-pointer touch-manipulation' : 'py-1 px-1.5 text-slate-400 hover:text-brand-medium transition cursor-pointer touch-manipulation';
      document.getElementById('lang-tl').className = lang === 'tl' ? 'py-1 px-1.5 text-white hover:text-brand-medium transition cursor-pointer touch-manipulation' : 'py-1 px-1.5 text-slate-400 hover:text-brand-medium transition cursor-pointer touch-manipulation';
    }

    // Light / Dark Theme Sync (shared `civentral_theme` key with dashboard)
    function syncPublicThemeUI() {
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
    }
    // Interactive Citizen Guide Scrollytelling with Continuous Step Progress Bar
    let activeWorkflowStep = -1;

    function updateWorkflowUI(stepIndex, stepProgressPercent) {
      const items = document.querySelectorAll('.workflow-item');
      const screens = document.querySelectorAll('.workflow-screen');
      const counter = document.getElementById('workflowCounter');
      if (!items.length) return;

      const clampedIndex = Math.max(0, Math.min(items.length - 1, stepIndex));
      const clampedPercent = Math.max(0, Math.min(100, stepProgressPercent));

      // 1. Always update the active step's progress bar width smoothly (0% -> 100%)
      items.forEach((item, i) => {
        const bar = item.querySelector('.workflow-bar');
        if (!bar) return;

        // Remove instant w-full / w-0 classes so inline width controls the fill
        bar.classList.remove('w-full', 'w-0', 'transition-all', 'duration-300');

        if (i === clampedIndex) {
          bar.style.width = `${clampedPercent}%`;
        } else {
          bar.style.width = '0%';
        }
      });

      // 2. Only toggle row expansion & phone screen when the active step index changes
      if (clampedIndex === activeWorkflowStep) return;
      activeWorkflowStep = clampedIndex;

      items.forEach((item, i) => {
        const isSelected = i === activeWorkflowStep;
        const label = item.querySelector('.workflow-label');
        const num = item.querySelector('.workflow-num');
        const body = item.querySelector('.workflow-body');

        item.dataset.active = String(isSelected);

        if (label) {
          label.classList.toggle('font-extrabold', isSelected);
          label.classList.toggle('font-bold', !isSelected);
          label.classList.toggle('text-[#0F172A]', isSelected);
          label.classList.toggle('dark:text-[#F8FAFC]', isSelected);
          label.classList.toggle('text-[#475569]', !isSelected);
          label.classList.toggle('dark:text-[#94A3B8]', !isSelected);
        }

        if (num) {
          num.classList.toggle('text-[#176B87]', isSelected);
          num.classList.toggle('dark:text-[#38BDF8]', isSelected);
          num.classList.toggle('text-[#94A3B8]', !isSelected);
          num.classList.toggle('dark:text-[#64748B]', !isSelected);
        }

        if (body) {
          body.classList.toggle('max-h-36', isSelected);
          body.classList.toggle('max-h-0', !isSelected);
        }
      });

      screens.forEach((screen, i) => {
        const isSelected = i === activeWorkflowStep;
        screen.classList.toggle('opacity-100', isSelected);
        screen.classList.toggle('opacity-0', !isSelected);
        screen.classList.toggle('pointer-events-none', !isSelected);
      });

      if (counter) {
        counter.textContent = `${String(activeWorkflowStep + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
      }

      const showcaseCard = document.getElementById('phoneShowcaseCard');
      if (showcaseCard) {
        showcaseCard.dataset.step = String(activeWorkflowStep);
      }
    }

    function scrollToWorkflowStep(index) {
      const section = document.getElementById('workflow');
      const items = document.querySelectorAll('.workflow-item');
      if (!section || !items.length) return;

      const targetIndex = (index + items.length) % items.length;

      if (window.innerWidth >= 1024) {
        const sectionTop = section.offsetTop;
        const scrollableDistance = section.offsetHeight - window.innerHeight;
        if (scrollableDistance > 0) {
          const stepSlice = scrollableDistance / items.length;
          // Land right at the start of that step (5% into its slice) so its bar starts filling
          const targetY = sectionTop + stepSlice * targetIndex + stepSlice * 0.05;
          window.scrollTo({ top: targetY, behavior: 'smooth' });
          return;
        }
      }

      // Mobile fallback (non-sticky): show full bar on tapped step
      updateWorkflowUI(targetIndex, 100);
    }

    function handleWorkflowScroll() {
      const section = document.getElementById('workflow');
      const items = document.querySelectorAll('.workflow-item');
      if (!section || !items.length) return;

      if (window.innerWidth < 1024) {
        if (activeWorkflowStep === -1) updateWorkflowUI(0, 100);
        return;
      }

      const rect = section.getBoundingClientRect();
      const scrollableDistance = section.offsetHeight - window.innerHeight;
      if (scrollableDistance <= 0) return;

      // Overall section progress: 0.0 -> 1.0
      const scrolled = Math.max(0, Math.min(scrollableDistance, -rect.top));
      const overallProgress = scrolled / scrollableDistance;

      // Multiply by total steps (e.g., 0.0 -> 5.0)
      const exactPosition = overallProgress * items.length;
      const stepIndex = Math.min(items.length - 1, Math.floor(exactPosition));

      // Fractional part (0.0 -> 1.0) is how far through the current step you've scrolled
      const withinStepFraction =
        overallProgress >= 1 ? 1 : exactPosition - stepIndex;

      updateWorkflowUI(stepIndex, withinStepFraction * 100);
    }

    window.addEventListener('scroll', handleWorkflowScroll, { passive: true });

    document.addEventListener('DOMContentLoaded', function() {
      const items = document.querySelectorAll('.workflow-item');
      items.forEach((item, index) => {
        const trigger = item.querySelector('.workflow-trigger');
        if (trigger) {
          trigger.addEventListener('click', function() {
            scrollToWorkflowStep(index);
          });
        }
      });

      const prevBtn = document.getElementById('workflowPrev');
      const nextBtn = document.getElementById('workflowNext');
      if (prevBtn) prevBtn.addEventListener('click', function() { scrollToWorkflowStep(activeWorkflowStep - 1); });
      if (nextBtn) nextBtn.addEventListener('click', function() { scrollToWorkflowStep(activeWorkflowStep + 1); });

      handleWorkflowScroll();
    });

    window.setWorkflowStep = function(index) {
      scrollToWorkflowStep(index);
    };

    function togglePublicTheme(e) {
      const applyTheme = function() {
        const isDark = document.documentElement.classList.contains('dark');
        if (isDark) {
          document.documentElement.classList.remove('dark');
          localStorage.setItem('civentral_theme', 'light');
        } else {
          document.documentElement.classList.add('dark');
          localStorage.setItem('civentral_theme', 'dark');
        }
        syncPublicThemeUI();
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
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`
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
    }

    // Smart Sticky Navbar Scroll State
    function handleNavbarScroll() {
      const navbar = document.getElementById('mainNavbar');
      if (!navbar) return;
      if (window.scrollY > 36) {
        navbar.classList.add('is-scrolled');
      } else {
        navbar.classList.remove('is-scrolled');
      }
    }

    window.addEventListener('scroll', handleNavbarScroll, { passive: true });
    document.addEventListener('DOMContentLoaded', handleNavbarScroll);
    handleNavbarScroll();

    window.syncPublicThemeUI = syncPublicThemeUI;
    window.togglePublicTheme = togglePublicTheme;
    window.changeLanguage = changeLanguage;
    window.toggleMobileMenu = toggleMobileMenu;
    window.setSlide = setSlide;

    window.addEventListener('storage', function(e) {
      if (e.key === 'civentral_theme') {
        if (e.newValue === 'dark') {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
        syncPublicThemeUI();
      }
    });

    document.addEventListener('DOMContentLoaded', syncPublicThemeUI);
    syncPublicThemeUI();

    // Theme-Aligned Waving 2D Dot-Matrix Canvas behind Citizen Guide Phone Frame
    (function initPhoneDotMatrix() {
      const canvas = document.getElementById('phoneMeshCanvas');
      const card = document.getElementById('phoneShowcaseCard');
      if (!canvas || !card) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const SPACING = 22;
      const CURSOR_RADIUS = 120;
      const reducedMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

      let width = 0;
      let height = 0;
      let cols = 0;
      let rows = 0;
      let offsetX = 0;
      let offsetY = 0;
      let rafId = 0;
      let time = 0;
      let lastNow = 0;
      let isVisible = true;
      const pointer = { x: 0, y: 0, active: false };

      function getThemeDotRgb() {
        const root = document.documentElement;
        const body = document.body;
        const isDark = root.classList.contains('dark')
          || root.getAttribute('data-theme') === 'dark'
          || (body && body.getAttribute('data-theme') === 'dark');
        return isDark ? '56, 189, 248' : '2, 132, 199';
      }

      let dotRgb = getThemeDotRgb();

      function resizeCanvas() {
        const rect = card.getBoundingClientRect();
        width = Math.max(1, Math.round(rect.width));
        height = Math.max(1, Math.round(rect.height));
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        cols = Math.max(2, Math.floor(width / SPACING) + 1);
        rows = Math.max(2, Math.floor(height / SPACING) + 1);
        offsetX = (width - (cols - 1) * SPACING) * 0.5;
        offsetY = (height - (rows - 1) * SPACING) * 0.5;
      }

      function drawFrame(now) {
        const dt = lastNow ? Math.min((now - lastNow) / 1000, 0.05) : 0;
        lastNow = now;

        const animate = !(reducedMotionQuery && reducedMotionQuery.matches);
        if (animate) time += dt * 1.45;

        ctx.clearRect(0, 0, width, height);

        const cx = width * 0.5;
        const cy = height * 0.5;
        const invHalfW = 1 / Math.max(1, cx);
        const invHalfH = 1 / Math.max(1, cy);

        for (let r = 0; r < rows; r++) {
          const baseY = offsetY + r * SPACING;
          const ny = (baseY - cy) * invHalfH;

          for (let c = 0; c < cols; c++) {
            const baseX = offsetX + c * SPACING;
            const nx = (baseX - cx) * invHalfW;

            // Smooth outer edge vignette fade + gentle softening directly behind phone center
            const edgeDist = Math.hypot(nx, ny);
            const edgeFactor = Math.max(0, Math.min(1, 1 - Math.max(0, edgeDist - 0.52) / 0.56));
            if (edgeFactor <= 0.01) continue;

            const bezelDist = Math.hypot((baseX - cx) / 140, (baseY - cy) / 260);
            const centerSoften = 0.52 + 0.48 * Math.min(1, Math.max(0, (bezelDist - 0.55) / 0.55));

            // Layered diagonal sine/cosine waves
            const waveX = Math.cos(r * 0.24 + time * 0.8);
            const waveY = Math.sin(c * 0.28 + time);
            const crest = (waveY + waveX + 2) * 0.25; // normalized [0..1]

            let x = baseX + waveX * 3;
            let y = baseY + waveY * 3;
            let radius = 1.0 + crest * 1.3;            // 1.0px -> 2.3px
            let alpha = 0.14 + crest * 0.54;           // 0.14 -> 0.68

            // Subtle cursor ripple boost within 120px
            if (pointer.active) {
              const dx = x - pointer.x;
              const dy = y - pointer.y;
              const cDist = Math.hypot(dx, dy);
              if (cDist < CURSOR_RADIUS) {
                const influence = 1 - cDist / CURSOR_RADIUS;
                const boost = influence * influence;
                radius += boost * 0.9;
                alpha = Math.min(0.85, alpha + boost * 0.24);
                if (cDist > 0.5) {
                  const push = Math.sin(influence * Math.PI) * 2.5 * boost;
                  x += (dx / cDist) * push;
                  y += (dy / cDist) * push;
                }
              }
            }

            const finalAlpha = alpha * edgeFactor * centerSoften;
            if (finalAlpha <= 0.01) continue;

            ctx.fillStyle = `rgba(${dotRgb}, ${finalAlpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      function tick(now) {
        rafId = 0;
        if (!isVisible) return;
        drawFrame(now);
        if (!(reducedMotionQuery && reducedMotionQuery.matches)) {
          rafId = requestAnimationFrame(tick);
        }
      }

      function startLoop() {
        if (!isVisible) return;
        if (reducedMotionQuery && reducedMotionQuery.matches) {
          lastNow = 0;
          drawFrame(performance.now());
          return;
        }
        if (!rafId) {
          lastNow = 0;
          rafId = requestAnimationFrame(tick);
        }
      }

      function stopLoop() {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      }

      function refreshTheme() {
        dotRgb = getThemeDotRgb();
        if (!rafId) drawFrame(performance.now());
      }

      card.addEventListener('mousemove', function(e) {
        const rect = card.getBoundingClientRect();
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
        pointer.active = true;
      }, { passive: true });

      card.addEventListener('mouseleave', function() {
        pointer.active = false;
      });

      const observerOpts = { attributes: true, attributeFilter: ['class', 'data-theme'] };
      const themeObserver = new MutationObserver(refreshTheme);
      themeObserver.observe(document.documentElement, observerOpts);
      if (document.body) themeObserver.observe(document.body, observerOpts);
      window.addEventListener('civentralThemeChanged', refreshTheme);

      if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(function() {
          resizeCanvas();
          if (!rafId) drawFrame(performance.now());
        }).observe(card);
      } else {
        window.addEventListener('resize', resizeCanvas);
      }

      if (typeof IntersectionObserver !== 'undefined') {
        new IntersectionObserver(function(entries) {
          isVisible = entries.some(entry => entry.isIntersecting);
          if (isVisible) startLoop();
          else stopLoop();
        }, { threshold: 0.05 }).observe(card);
      }

      if (reducedMotionQuery && reducedMotionQuery.addEventListener) {
        reducedMotionQuery.addEventListener('change', function() {
          stopLoop();
          startLoop();
        });
      }

      resizeCanvas();
      startLoop();
    })();

    // ==========================================================================
    // FEATURES SECTION — FULL-WIDTH ORGANIC PIXEL CLUSTER CANVAS (Light & Dark)
    // ==========================================================================
    (function initFeaturesPixelClusters() {
      try {
        const canvas = document.getElementById('featuresPixelCanvas');
        const section = document.getElementById('features');
        if (!canvas || !section) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const TILE_SIZE = 11;          // 11px square tiles
        const GAP = 3;                 // 3px clean gaps between squares
        const PITCH = TILE_SIZE + GAP; // 14px grid step
        const HOVER_RADIUS = 120;      // 120px cursor interaction radius
        const reducedMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

        // Light mode: soft ice-blue & cool slate squares
        const LIGHT_PALETTE = [
          { r: 148, g: 163, b: 184, alpha: 0.22 }, // cool slate
          { r: 186, g: 212, b: 238, alpha: 0.32 }, // soft ice-blue
          { r: 100, g: 116, b: 139, alpha: 0.14 }  // muted slate
        ];

        // Dark mode: very low-contrast slate/navy clusters (glare-free)
        const DARK_PALETTE = [
          { r: 148, g: 163, b: 184, alpha: 0.06 }, // subtle slate
          { r: 56,  g: 189, b: 248, alpha: 0.04 }, // subtle sky accent
          { r: 148, g: 163, b: 184, alpha: 0.05 }
        ];

        // Interactive hover highlight tints
        const LIGHT_HIGHLIGHT = { r: 37, g: 99, b: 235, alpha: 0.28 };  // refined civic blue
        const DARK_HIGHLIGHT  = { r: 56, g: 189, b: 248, alpha: 0.45 }; // civic cyan / sky-blue glow

        // Full-width asymmetrical cluster anchors across left, card rows, and right
        const CLUSTER_SEEDS = [
          // Left wing & flanking upper header
          { nx: 0.06, ny: 0.22, rx: 0.14, ry: 0.20, density: 0.88 },
          { nx: 0.16, ny: 0.15, rx: 0.13, ry: 0.14, density: 0.78 },
          { nx: 0.08, ny: 0.54, rx: 0.15, ry: 0.24, density: 0.84 },
          { nx: 0.11, ny: 0.83, rx: 0.16, ry: 0.17, density: 0.82 },
          // Right wing & flanking upper header
          { nx: 0.94, ny: 0.20, rx: 0.14, ry: 0.20, density: 0.88 },
          { nx: 0.84, ny: 0.14, rx: 0.13, ry: 0.14, density: 0.78 },
          { nx: 0.92, ny: 0.56, rx: 0.15, ry: 0.24, density: 0.84 },
          { nx: 0.89, ny: 0.84, rx: 0.16, ry: 0.17, density: 0.82 },
          // Across upper, middle & lower card rows (visible in card gutters & margins)
          { nx: 0.30, ny: 0.37, rx: 0.16, ry: 0.16, density: 0.76 },
          { nx: 0.52, ny: 0.42, rx: 0.18, ry: 0.16, density: 0.72 },
          { nx: 0.72, ny: 0.36, rx: 0.16, ry: 0.16, density: 0.76 },
          { nx: 0.36, ny: 0.70, rx: 0.18, ry: 0.18, density: 0.74 },
          { nx: 0.65, ny: 0.72, rx: 0.18, ry: 0.18, density: 0.74 }
        ];

        let width = 0;
        let height = 0;
        let dpr = 1;
        let tiles = [];
        let rafId = 0;
        let time = 0;
        let lastNow = 0;
        let isVisible = true;
        const pointer = { x: 0, y: 0, active: false };

        function isDarkMode() {
          return document.documentElement.classList.contains('dark');
        }

        // Deterministic 2D hash in [0, 1)
        function hash2d(c, r, salt) {
          let h = Math.imul(c + 374761393, 668265263) ^ Math.imul(r + 1274126177, 2246822519) ^ salt;
          h = Math.imul(h ^ (h >>> 13), 1274126177);
          return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
        }

        // Smooth value noise for organic stepped cluster islands
        function smoothNoise(x, y, salt) {
          const x0 = Math.floor(x);
          const y0 = Math.floor(y);
          const fx = x - x0;
          const fy = y - y0;
          const u = fx * fx * (3 - 2 * fx);
          const v = fy * fy * (3 - 2 * fy);
          const a = hash2d(x0, y0, salt);
          const b = hash2d(x0 + 1, y0, salt);
          const c = hash2d(x0, y0 + 1, salt);
          const d = hash2d(x0 + 1, y0 + 1, salt);
          return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
        }

        function computeTileGrid() {
          tiles = [];
          if (width <= 0 || height <= 0) return;

          const cols = Math.floor(width / PITCH);
          const rows = Math.floor(height / PITCH);
          const offsetX = (width - cols * PITCH + GAP) * 0.5;
          const offsetY = (height - rows * PITCH + GAP) * 0.5;

          for (let r = 0; r < rows; r++) {
            const y = offsetY + r * PITCH;
            const ny = (y + TILE_SIZE * 0.5) / height;
            // Smooth vertical edge fade over outer 10%
            const edgeY = Math.min(ny / 0.10, (1 - ny) / 0.10, 1);
            if (edgeY <= 0.04) continue;

            for (let c = 0; c < cols; c++) {
              const x = offsetX + c * PITCH;
              const nx = (x + TILE_SIZE * 0.5) / width;
              // Smooth horizontal edge fade over outer 4%
              const edgeX = Math.min(nx / 0.04, (1 - nx) / 0.04, 1);
              if (edgeX <= 0.04) continue;

              // Gently clear the center area directly behind the badge & heading
              const titleDx = (nx - 0.50) / 0.24;
              const titleDy = (ny - 0.12) / 0.12;
              const titleDist = Math.hypot(titleDx, titleDy);
              if (titleDist < 0.72) continue;
              const titleFade = titleDist >= 1.15 ? 1 : (titleDist - 0.72) / (1.15 - 0.72);

              // Blend cluster envelope with coarse stepped noise for cohesive groupings
              const macroNoise = smoothNoise(c * 0.34, r * 0.34, 71);
              let bestStrength = 0;

              for (let i = 0; i < CLUSTER_SEEDS.length; i++) {
                const cl = CLUSTER_SEEDS[i];
                const dx = (nx - cl.nx) / cl.rx;
                const dy = (ny - cl.ny) / cl.ry;
                const dist = Math.hypot(dx, dy) + (macroNoise - 0.5) * 0.32;
                if (dist < 1) {
                  const strength = cl.density * Math.pow(1 - dist, 1.15);
                  if (strength > bestStrength) bestStrength = strength;
                }
              }

              const effectiveStrength = bestStrength * titleFade;
              if (effectiveStrength <= 0.12) continue;

              // Cohesive cores with organic stepped edges and sparse outer dither
              const blockNoise = smoothNoise(c * 0.55, r * 0.55, 193);
              const microDither = hash2d(c, r, 211);
              const score = effectiveStrength * 0.65 + blockNoise * 0.25 + microDither * 0.10;
              if (score < 0.34) continue;

              // Group palette tones loosely by neighborhood so stepped blocks share shade
              const toneRoll = smoothNoise(c * 0.45, r * 0.45, 307) * 0.7 + hash2d(c, r, 313) * 0.3;
              const paletteIdx = toneRoll < 0.42 ? 0 : (toneRoll < 0.78 ? 1 : 2);
              const edgeFade = Math.min(1, edgeX * edgeY) * titleFade * Math.min(1, 0.55 + effectiveStrength * 0.6);
              const phase = hash2d(c, r, 409) * Math.PI * 2;
              const isAmbient = hash2d(c, r, 521) > 0.88 && titleFade > 0.55;

              tiles.push({
                x,
                y,
                cx: x + TILE_SIZE * 0.5,
                cy: y + TILE_SIZE * 0.5,
                paletteIdx,
                edgeFade,
                phase,
                isAmbient,
                heat: 0
              });
            }
          }
        }

        function resizeCanvas() {
          const rect = section.getBoundingClientRect();
          const nextW = Math.max(1, Math.round(rect.width));
          const nextH = Math.max(1, Math.round(rect.height));
          const nextDpr = Math.min(window.devicePixelRatio || 1, 2);

          if (nextW === width && nextH === height && nextDpr === dpr && tiles.length > 0) {
            return;
          }

          width = nextW;
          height = nextH;
          dpr = nextDpr;

          canvas.width = Math.round(width * dpr);
          canvas.height = Math.round(height * dpr);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

          computeTileGrid();
        }

        function drawFrame(now) {
          if (width <= 0 || height <= 0) return;

          const dt = lastNow ? Math.min((now - lastNow) / 1000, 0.05) : 0;
          lastNow = now;

          const animate = !(reducedMotionQuery && reducedMotionQuery.matches);
          if (animate) time += dt * 0.65;

          const dark = isDarkMode();
          const paletteSet = dark ? DARK_PALETTE : LIGHT_PALETTE;
          const highlight = dark ? DARK_HIGHLIGHT : LIGHT_HIGHLIGHT;
          const decay = dt > 0 ? Math.exp(-dt / 0.30) : 1; // ~750ms smooth fading trail
          const attack = dt > 0 ? Math.min(1, dt * 22) : 1;

          ctx.clearRect(0, 0, width, height);

          for (let i = 0; i < tiles.length; i++) {
            const tile = tiles[i];
            const palette = paletteSet[tile.paletteIdx];

            if (!animate) {
              tile.heat = 0;
            } else {
              let decayed = tile.heat * decay;
              if (decayed < 0.004) decayed = 0;

              let targetHeat = 0;
              if (pointer.active) {
                const dx = tile.cx - pointer.x;
                const dy = tile.cy - pointer.y;
                const dist = Math.hypot(dx, dy);
                if (dist < HOVER_RADIUS) {
                  targetHeat = Math.pow(1 - dist / HOVER_RADIUS, 1.35);
                }
              }

              tile.heat = targetHeat > decayed
                ? decayed + (targetHeat - decayed) * attack
                : decayed;
            }

            const heat = tile.heat;
            // Subtle idle shimmer on a small handful of outer tiles; static under reduced motion
            const ambientPulse = animate
              ? (tile.isAmbient
                  ? 0.80 + 0.34 * Math.sin(time * 1.4 + tile.phase)
                  : 0.90 + 0.10 * Math.sin(time + tile.phase))
              : 1;

            const baseAlpha = palette.alpha * tile.edgeFade * ambientPulse;
            const peakAlpha = highlight.alpha * (0.45 + 0.55 * tile.edgeFade);
            const alpha = baseAlpha + (peakAlpha - baseAlpha) * heat;
            if (alpha <= 0.005) continue;

            const r = Math.round(palette.r + (highlight.r - palette.r) * heat);
            const g = Math.round(palette.g + (highlight.g - palette.g) * heat);
            const b = Math.round(palette.b + (highlight.b - palette.b) * heat);

            const expand = heat * 1.8; // subtle +1px to +1.8px centered pop at peak heat
            const size = TILE_SIZE + expand;
            const drawX = tile.x - expand * 0.5;
            const drawY = tile.y - expand * 0.5;

            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
            ctx.fillRect(drawX, drawY, size, size);

            // Subtle crisp inner highlight for energized tiles in Dark Mode
            if (dark && heat > 0.08 && size > 5) {
              const innerAlpha = (0.24 * heat * (0.45 + 0.55 * tile.edgeFade)).toFixed(3);
              ctx.fillStyle = `rgba(224, 242, 254, ${innerAlpha})`;
              ctx.fillRect(drawX + 2.5, drawY + 2.5, size - 5, size - 5);
            }
          }
        }

        function tick(now) {
          rafId = 0;
          if (!isVisible) return;
          drawFrame(now);
          if (!(reducedMotionQuery && reducedMotionQuery.matches)) {
            rafId = requestAnimationFrame(tick);
          }
        }

        function startLoop() {
          if (!isVisible) {
            stopLoop();
            return;
          }
          if (reducedMotionQuery && reducedMotionQuery.matches) {
            lastNow = 0;
            drawFrame(performance.now());
            return;
          }
          if (!rafId) {
            lastNow = 0;
            rafId = requestAnimationFrame(tick);
          }
        }

        function stopLoop() {
          if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
        }

        function refreshTheme() {
          resizeCanvas();
          drawFrame(performance.now());
          startLoop();
        }

        section.addEventListener('mousemove', function(e) {
          const rect = canvas.getBoundingClientRect();
          pointer.x = e.clientX - rect.left;
          pointer.y = e.clientY - rect.top;
          pointer.active = true;
        }, { passive: true });

        section.addEventListener('mouseleave', function() {
          pointer.active = false;
        }, { passive: true });

        const observerOpts = { attributes: true, attributeFilter: ['class', 'data-theme'] };
        const themeObserver = new MutationObserver(refreshTheme);
        themeObserver.observe(document.documentElement, observerOpts);
        if (document.body) themeObserver.observe(document.body, observerOpts);
        window.addEventListener('civentralThemeChanged', refreshTheme);

        if (typeof ResizeObserver !== 'undefined') {
          new ResizeObserver(function() {
            resizeCanvas();
            if (!rafId) drawFrame(performance.now());
          }).observe(section);
        } else {
          window.addEventListener('resize', function() {
            resizeCanvas();
            if (!rafId) drawFrame(performance.now());
          });
        }

        if (typeof IntersectionObserver !== 'undefined') {
          new IntersectionObserver(function(entries) {
            isVisible = entries.some(entry => entry.isIntersecting);
            if (isVisible) startLoop();
            else stopLoop();
          }, { threshold: 0.02 }).observe(section);
        }

        if (reducedMotionQuery && reducedMotionQuery.addEventListener) {
          reducedMotionQuery.addEventListener('change', function() {
            stopLoop();
            startLoop();
          });
        }

        resizeCanvas();
        startLoop();
      } catch (err) {
        // Keep header/theme and other page scripts isolated from canvas errors
      }
    })();

    // ==========================================================================
    // CITIZEN GUIDE (#workflow) — DOUBLE-OUTLINED MICRO BOX MATRIX + SHIMMER
    // ==========================================================================
    (function initWorkflowBoxMatrix() {
      try {
        const canvas = document.getElementById('workflowPixelCanvas');
        const section = document.getElementById('workflow');
        if (!canvas || !section) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const PITCH = 22;
        const reducedMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

        let width = 0;
        let height = 0;
        let dpr = 1;
        let pattern = null;
        let patternDark = null;
        let shimmers = [];
        let rafId = 0;
        let time = 0;
        let lastNow = 0;
        let isVisible = true;

        function isDarkMode() {
          return document.documentElement.classList.contains('dark');
        }

        function hash1d(n) {
          let h = Math.imul(n + 374761393, 668265263);
          h = Math.imul(h ^ (h >>> 13), 1274126177);
          return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
        }

        function buildMatrixPattern(dark) {
          const tile = document.createElement('canvas');
          tile.width = Math.round(PITCH * dpr);
          tile.height = Math.round(PITCH * dpr);
          const tctx = tile.getContext('2d');
          if (!tctx) return null;

          tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          tctx.lineWidth = 1;

          // Outer 1px square frame (18x18 inside 22px pitch)
          tctx.strokeStyle = dark ? 'rgba(148, 163, 184, 0.06)' : 'rgba(148, 163, 184, 0.11)';
          tctx.strokeRect(2.5, 2.5, 17, 17);

          // Inner 1px square frame (10x10 centered inside outer frame)
          tctx.strokeStyle = dark ? 'rgba(37, 99, 235, 0.065)' : 'rgba(59, 130, 246, 0.09)';
          tctx.strokeRect(6.5, 6.5, 9, 9);

          return ctx.createPattern(tile, 'repeat');
        }

        function buildShimmers() {
          shimmers = [];
          if (width <= 0 || height <= 0) return;

          const cols = Math.floor(width / PITCH);
          const rows = Math.floor(height / PITCH);
          if (cols < 4 || rows < 4) return;

          const isDesktop = width >= 1024;
          const targetCount = Math.min(140, Math.max(40, Math.round((cols * rows) / 38)));
          const used = new Set();

          for (let i = 0; i < targetCount * 3 && shimmers.length < targetCount; i++) {
            const rx = hash1d(i * 17 + 11);
            const ry = hash1d(i * 31 + 29);

            // Bias highlights into right-hand voids & lower/around-phone regions away from text
            const minCol = isDesktop ? Math.floor(cols * 0.54) : 1;
            const col = minCol + Math.floor(rx * Math.max(1, cols - minCol - 1));
            const minRow = isDesktop ? 1 : Math.floor(rows * 0.50);
            const row = minRow + Math.floor(ry * Math.max(1, rows - minRow - 1));

            const key = `${col},${row}`;
            if (used.has(key)) continue;
            used.add(key);

            const period = 1.6 + hash1d(i * 47 + 7) * 2.4; // 1.6s – 4.0s infinite pulse cycle
            const phase = hash1d(i * 61 + 19) * Math.PI * 2;
            const isCyan = hash1d(i * 73 + 43) > 0.42;

            shimmers.push({
              x: col * PITCH,
              y: row * PITCH,
              speed: (Math.PI * 2) / period,
              phase,
              isCyan
            });
          }
        }

        function resizeCanvas() {
          const rect = section.getBoundingClientRect();
          const nextW = Math.max(1, Math.round(rect.width));
          const nextH = Math.max(1, Math.round(rect.height));
          const nextDpr = Math.min(window.devicePixelRatio || 1, 2);

          if (nextW === width && nextH === height && nextDpr === dpr && pattern) {
            return;
          }

          width = nextW;
          height = nextH;
          dpr = nextDpr;

          canvas.width = Math.round(width * dpr);
          canvas.height = Math.round(height * dpr);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

          const dark = isDarkMode();
          pattern = buildMatrixPattern(dark);
          patternDark = dark;
          buildShimmers();
        }

        function drawFrame(now) {
          if (width <= 0 || height <= 0) return;

          const dt = lastNow ? Math.min((now - lastNow) / 1000, 0.05) : 0;
          lastNow = now;

          const animate = !(reducedMotionQuery && reducedMotionQuery.matches);
          if (animate) time += dt;

          const dark = isDarkMode();
          if (!pattern || patternDark !== dark) {
            pattern = buildMatrixPattern(dark);
            patternDark = dark;
          }

          ctx.clearRect(0, 0, width, height);

          if (pattern) {
            ctx.fillStyle = pattern;
            ctx.fillRect(0, 0, width, height);
          }

          // Soft cyan/blue shimmer highlights pulsing across selected matrix cells
          for (let i = 0; i < shimmers.length; i++) {
            const s = shimmers[i];
            const wave = animate ? (0.5 + 0.5 * Math.sin(time * s.speed + s.phase)) : 0.55;
            const pulse = 0.2 + wave * 0.65; // 0.20 -> 0.85 smooth pulse

            const rgb = s.isCyan
              ? (dark ? '56, 189, 248' : '14, 165, 233')
              : (dark ? '59, 130, 246' : '37, 99, 235');

            const fillAlpha = (dark ? 0.14 : 0.12) * pulse;
            const strokeAlpha = (dark ? 0.34 : 0.26) * pulse;

            ctx.fillStyle = `rgba(${rgb}, ${fillAlpha.toFixed(3)})`;
            ctx.fillRect(s.x + 6, s.y + 6, 10, 10);

            ctx.strokeStyle = `rgba(${rgb}, ${strokeAlpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.strokeRect(s.x + 2.5, s.y + 2.5, 17, 17);
            ctx.strokeRect(s.x + 6.5, s.y + 6.5, 9, 9);
          }
        }

        function tick(now) {
          rafId = 0;
          if (!isVisible) return;
          drawFrame(now);
          if (!(reducedMotionQuery && reducedMotionQuery.matches)) {
            rafId = requestAnimationFrame(tick);
          }
        }

        function startLoop() {
          if (!isVisible) {
            stopLoop();
            return;
          }
          if (reducedMotionQuery && reducedMotionQuery.matches) {
            lastNow = 0;
            drawFrame(performance.now());
            return;
          }
          if (!rafId) {
            lastNow = 0;
            rafId = requestAnimationFrame(tick);
          }
        }

        function stopLoop() {
          if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
        }

        function refreshTheme() {
          pattern = null;
          drawFrame(performance.now());
          startLoop();
        }

        const observerOpts = { attributes: true, attributeFilter: ['class', 'data-theme'] };
        const themeObserver = new MutationObserver(refreshTheme);
        themeObserver.observe(document.documentElement, observerOpts);
        if (document.body) themeObserver.observe(document.body, observerOpts);
        window.addEventListener('civentralThemeChanged', refreshTheme);

        if (typeof ResizeObserver !== 'undefined') {
          new ResizeObserver(function() {
            resizeCanvas();
            if (!rafId) drawFrame(performance.now());
          }).observe(section);
        } else {
          window.addEventListener('resize', function() {
            resizeCanvas();
            if (!rafId) drawFrame(performance.now());
          });
        }

        if (typeof IntersectionObserver !== 'undefined') {
          new IntersectionObserver(function(entries) {
            isVisible = entries.some(entry => entry.isIntersecting);
            if (isVisible) startLoop();
            else stopLoop();
          }, { threshold: 0.02 }).observe(section);
        }

        if (reducedMotionQuery && reducedMotionQuery.addEventListener) {
          reducedMotionQuery.addEventListener('change', function() {
            stopLoop();
            startLoop();
          });
        }

        resizeCanvas();
        startLoop();
      } catch (err) {
        // Keep header/theme and other page scripts isolated from canvas errors
      }
    })();

    // Smooth Right-to-Left One-at-a-Time Scroll Transitions (Play-Once)
    (function initRightToLeftScrollTransitions() {
      if (typeof IntersectionObserver === 'undefined') return;
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const selectors = [
        '#leadership > .text-center',
        '#leadership .grid > div',
        '#leadership > .text-center.pt-2',
        '#workflow .lg\\:col-span-7 > .space-y-3',
        '#workflow #phoneShowcaseCard',
        '#features > .text-center',
        '#features .grid > a',
        '#download-app .text-center.mb-10',
        '#download-app .max-w-3xl.backdrop-blur-md',
        '#download-app .grid.md\\:grid-cols-3 > div',
        '#contacts-registry .space-y-2',
        '#contacts-registry .grid > div',
        'footer .grid > div',
        'footer .flex.flex-col.md\\:flex-row'
      ];

      const targets = [];
      selectors.forEach(function(sel) {
        document.querySelectorAll(sel).forEach(function(el) {
          if (!el.classList.contains('civ-rtl')) {
            el.classList.add('civ-rtl');
            targets.push(el);
          }
        });
      });

      if (!targets.length) return;

      let reachedBottom = false;
      const STAGGER_MS = 85;
      const DURATION_MS = 780;
      const EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
      const activeAnimations = new Map();

      function settleImmediately(el) {
        observer.unobserve(el);
        const running = activeAnimations.get(el);
        if (running) {
          running.cancel();
          activeAnimations.delete(el);
        }
        el.classList.add('is-rtl-done');
      }

      function revealWithStagger(el, delayMs) {
        observer.unobserve(el);
        if (typeof el.animate !== 'function') {
          el.classList.add('is-rtl-done');
          return;
        }

        const anim = el.animate(
          [
            { opacity: 0, transform: 'translate3d(42px, 0, 0)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0)' }
          ],
          {
            duration: DURATION_MS,
            delay: delayMs,
            easing: EASING,
            fill: 'both'
          }
        );

        activeAnimations.set(el, anim);
        anim.onfinish = function() {
          activeAnimations.delete(el);
          el.classList.add('is-rtl-done');
          anim.cancel();
        };
      }

      const observer = new IntersectionObserver(function(entries) {
        if (reachedBottom) return;

        const visible = [];
        entries.forEach(function(entry) {
          if (entry.isIntersecting) {
            visible.push(entry.target);
          } else if (entry.boundingClientRect.top < 0) {
            settleImmediately(entry.target);
          }
        });

        visible.sort(function(a, b) {
          return targets.indexOf(a) - targets.indexOf(b);
        });

        visible.forEach(function(el, idx) {
          revealWithStagger(el, idx * STAGGER_MS);
        });
      }, {
        threshold: 0.05,
        rootMargin: '0px 0px -3% 0px'
      });

      targets.forEach(function(el) {
        observer.observe(el);
      });

      function handleBottomReach() {
        if (reachedBottom) return;
        const scrollBottom = window.innerHeight + (window.scrollY || window.pageYOffset);
        const docHeight = document.documentElement.scrollHeight;
        if (scrollBottom >= docHeight - 6) {
          reachedBottom = true;
          targets.forEach(function(el) {
            if (!el.classList.contains('is-rtl-done')) {
              settleImmediately(el);
            }
          });
          observer.disconnect();
          window.removeEventListener('scroll', handleBottomReach);
        }
      }

      window.addEventListener('scroll', handleBottomReach, { passive: true });
      handleBottomReach();
    })();