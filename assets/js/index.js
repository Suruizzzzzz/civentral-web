// Live Clock Engine
    function updateClock() {
      const now = new Date();
      const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' };
      document.getElementById('liveClock').innerText = now.toLocaleDateString('en-US', options);
    }
    setInterval(updateClock, 1000);
    updateClock();

    // Mobile Responsive Menu Drawer Trigger Controller
    function toggleMobileMenu() {
      const menu = document.getElementById('mobileMenu');
      const icon = document.getElementById('menuIcon');
      if (menu.classList.contains('hidden')) {
        menu.classList.remove('hidden');
        icon.className = 'fa-solid fa-xmark text-xl';
      } else {
        menu.classList.add('hidden');
        icon.className = 'fa-solid fa-bars text-xl';
      }
    }

    // Auto-Scrolling Slider Loop Mechanics
    let currentSlide = 0;
    const totalSlides = 2;
    function setSlide(index) {
      currentSlide = index;
      document.getElementById('carouselTrack').style.transform = `translateX(-${currentSlide * 100}%)`;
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
        workflowTitle: "How to Access Civentral Services",
        workflowSubtitle: "Follow three simple steps on your phone to register your citizen profile, apply for municipal programs, and claim services.",
        step1Title: "Download the Civentral App (APK)",
        step1Desc: "Install the official Civentral Citizen Mobile App on your Android device to access city services anywhere.",
        step1Cta: "Download Civentral APK",
        step2Title: "Register & Verify Your Citizen ID",
        step2Desc: "Create your account inside the app and complete your basic citizen profile to generate your digital Citizen ID.",
        step2Tag: "One-Time Citizen Verification",
        step3Title: "Apply, Track & Claim via QR",
        step3Desc: "Submit scholarship or department applications, track real-time approval status, and present your QR ticket for releases.",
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
        appMetaLine: "Official Android Package \u2022 Free Citizen Access",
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
        workflowTitle: "Paano Gamitin ang mga Serbisyo ng Civentral",
        workflowSubtitle: "Sundin ang tatlong simpleng hakbang sa iyong telepono upang irehistro ang iyong profile, mag-apply sa mga programa, at kumuha ng serbisyo.",
        step1Title: "I-download ang Civentral App (APK)",
        step1Desc: "I-install ang opisyal na Civentral Citizen Mobile App sa iyong Android device upang ma-access ang mga serbisyo ng lungsod kahit saan.",
        step1Cta: "I-download ang Civentral APK",
        step2Title: "Magrehistro at I-verify ang Citizen ID",
        step2Desc: "Gumawa ng account sa loob ng app at kumpletuhin ang iyong basic citizen profile upang mabuo ang iyong digital Citizen ID.",
        step2Tag: "Isang Beses na Pag-verify ng Mamamayan",
        step3Title: "Mag-apply, Subaybayan at Kunin gamit ang QR",
        step3Desc: "Magpasa ng aplikasyon sa scholarship o departamento, subaybayan ang real-time na estado, at ipakita ang iyong QR ticket sa pagkuha.",
        step3Tag: "Real-Time na Estado at Pagkuha gamit ang QR",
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
        appMetaLine: "Opisyal na Android Package \u2022 Libreng Access ng Mamamayan",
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