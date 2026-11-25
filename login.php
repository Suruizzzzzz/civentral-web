<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Civentral — Employee Access</title>
  <link rel="icon" type="image/png" href="assets/images/logo.png">
  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
  <style type="text/tailwindcss">
    @custom-variant dark (&:where(.dark, .dark *));
    @theme {
      --color-brand-light: #EEF5FF;
      --color-brand-border: #B4D4FF;
      --color-brand-medium: #86B6F6;
      --color-brand-dark: #176B87;
    }
  </style>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <style>
    html, body {
      overflow-x: hidden;
      max-width: 100%;
    }
    html.theme-ready body,
    html.theme-ready input,
    html.theme-ready button,
    html.theme-ready a,
    html.theme-ready #loginRightPanel,
    html.theme-ready .rounded-lg,
    html.theme-ready .rounded-xl,
    html.theme-ready .rounded-2xl {
      transition: background-color 0.28s ease, color 0.28s ease, border-color 0.28s ease, box-shadow 0.28s ease;
    }
    html.theme-ready #loginLeftPanel,
    html.theme-ready #loginLeftPanel * {
      transition: none;
    }
    #themeToggleIcon {
      transition: transform 0.25s ease, opacity 0.2s ease, color 0.2s ease;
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
        if (icon) {
          icon.className = isDark
            ? 'fa-solid fa-sun text-sm text-amber-400 rotate-180'
            : 'fa-solid fa-moon text-sm text-slate-500 rotate-0';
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
          const btn = (e && e.currentTarget) || document.getElementById('themeToggleBtn');
          if (btn && btn.getBoundingClientRect) {
            const rect = btn.getBoundingClientRect();
            if (rect.width > 0 || rect.height > 0) {
              x = rect.left + rect.width / 2;
              y = rect.top + rect.height / 2;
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
<body class="bg-white dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F8FAFC] min-h-screen font-sans antialiased selection:bg-brand-medium selection:text-white">

  <div class="min-h-screen flex flex-col lg:flex-row relative">
    
    <!-- Left Architectural Panel (Fixed Light/Bright Style) -->
    <div id="loginLeftPanel" class="hidden lg:block lg:w-1/2 xl:w-3/5 bg-white relative overflow-hidden">
      <div class="absolute inset-0 bg-[url(assets/images/building-bg.jpg)] bg-cover bg-left bg-no-repeat mix-blend-multiply"></div>
      <div class="absolute inset-0 bg-gradient-to-r from-[#176B87]/10 via-transparent to-white"></div>
      
      <!-- Decorative Enterprise Tagline Overlay -->
      <div class="absolute bottom-8 left-8 right-8 text-slate-700/80 pointer-events-none">
        <span class="text-xs font-bold tracking-widest uppercase text-[#176B87] block mb-1">OFFICIAL MUNICIPAL PLATFORM</span>
        <p class="text-sm font-semibold text-slate-600 max-w-lg leading-relaxed">
          Integrated Local Government Operations &amp; Service Management System
        </p>
      </div>
    </div>

    <div id="loginRightPanel" class="flex-1 flex flex-col justify-between px-5 py-6 sm:px-8 sm:py-8 lg:p-10 bg-white dark:bg-[#0B1120] z-10 lg:border-l lg:border-[#E2E8F0] dark:lg:border-[#1E293B] min-h-screen lg:h-screen lg:max-h-screen overflow-y-auto">
      
      <div class="flex justify-end mb-4">
        <button type="button" id="themeToggleBtn" onclick="togglePublicTheme(event)" class="relative z-50 w-9 h-9 rounded-full flex items-center justify-center border border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/60 text-slate-500 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700 transition cursor-pointer touch-manipulation focus:outline-none" title="Toggle theme" aria-label="Toggle theme">
          <i id="themeToggleIcon" class="fa-solid fa-moon text-sm"></i>
        </button>
      </div>

      <div class="w-full max-w-md mx-auto space-y-3 my-auto relative">
  
        <div class="w-full space-y-3">
          <div class="flex flex-col items-center justify-center text-center pb-1 w-full">
            <img src="assets/images/logo.png" alt="Civentral Graphic" class="h-20 sm:h-24 w-auto object-contain -mb-1">
            <span class="text-3xl sm:text-4xl font-black text-[#176B87] dark:text-[#38BDF8] tracking-[0.12em] uppercase font-sans">
              Civentral
            </span>
            <span class="text-[9px] sm:text-[10px] font-semibold tracking-[0.2em] uppercase text-slate-400 dark:text-[#94A3B8] mt-0.5">
              Digital Government Platform
            </span>
          </div>
          
          <div class="flex flex-col items-center lg:items-start text-center lg:text-left space-y-1 pt-4 sm:pt-6">
            <h1 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">Employee Access</h1>
            <p class="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] font-medium">Sign in using your Employee ID and password.</p>
          </div>
        </div>

        <div id="statusModal" class="hidden transform transition-all duration-300 ease-out border rounded-xl p-3 flex items-start space-x-3 shadow-lg relative my-1">
          <div id="modalIcon" class="shrink-0 mt-0.5"></div>
          <div class="flex-1">
            <p id="modalTitle" class="text-xs font-bold uppercase tracking-wider mb-0.5"></p>
            <p id="modalMessage" class="text-xs font-medium leading-relaxed"></p>
          </div>
        </div>

        <form id="loginForm"
              method="POST"
              action=""
              autocomplete="on"
              class="space-y-3"
              onsubmit="handleLogin(event)">
    
        <div class="space-y-1">
          <label for="employeeId" class="text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">Employee ID</label>
          <div class="relative flex items-center">
            <span class="absolute left-3.5 text-slate-400">
              <i class="fa-solid fa-user-tie text-sm"></i>
            </span>
            <input 
              type="text" 
              id="employeeId" 
              name="username"
              autocomplete="username"
              placeholder="Enter your Employee ID or email" 
              required
              class="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#334155] rounded-lg text-base sm:text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#176B87] dark:focus:border-[#38BDF8] focus:ring-1 focus:ring-[#176B87] dark:focus:ring-[#38BDF8] transition"
            />
          </div>
        </div>

        <div class="space-y-1">
          <label for="password" class="text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">Password</label>
          <div class="relative flex items-center">
            <span class="absolute left-3.5 text-slate-400">
              <i class="fa-solid fa-key text-sm"></i>
            </span>
            <input 
              type="password" 
              id="password" 
              name="password"
              autocomplete="current-password"
              placeholder="Enter your password" 
              required
              class="w-full pl-10 pr-11 py-2.5 bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#334155] rounded-lg text-base sm:text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#176B87] dark:focus:border-[#38BDF8] focus:ring-1 focus:ring-[#176B87] dark:focus:ring-[#38BDF8] transition"
            />
            <button 
              type="button" 
              onclick="togglePasswordVisibility()" 
              aria-label="Toggle password visibility"
              class="absolute right-2 min-w-[36px] min-h-[36px] inline-flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none cursor-pointer touch-manipulation"
            >
              <i id="passwordIcon" class="fa-solid fa-eye-slash text-sm"></i>
            </button>
          </div>
        </div>

        <div class="flex items-center justify-between pt-0.5">
          <label class="flex items-center space-x-2 cursor-pointer select-none min-h-[36px]">
            <input 
              type="checkbox" 
              class="w-4 h-4 text-[#176B87] border-slate-300 dark:border-[#334155] rounded focus:ring-[#176B87] accent-[#176B87]"
            />
            <span class="text-xs text-[#475569] dark:text-[#94A3B8]">Keep me signed in</span>
          </label>
          <button type="button" onclick="openForgotModal()" class="text-xs font-semibold text-[#176B87] dark:text-[#38BDF8] hover:underline focus:outline-none cursor-pointer min-h-[36px] inline-flex items-center">Forgot password?</button>
        </div>

        <button 
          type="submit" 
          class="w-full min-h-[44px] py-3 px-4 bg-[#176B87] hover:bg-[#12566D] dark:bg-[#1E5B82] dark:hover:bg-[#176B87] text-white font-semibold rounded-lg text-sm transition shadow-sm focus:outline-none cursor-pointer touch-manipulation"
        >
          Sign in
        </button>
      </form>

      <div class="relative flex py-1.5 items-center">
        <div class="flex-grow border-t border-[#E2E8F0] dark:border-[#1E293B]"></div>
        <span class="flex-shrink mx-4 text-xs font-semibold text-slate-400 dark:text-[#94A3B8] tracking-wider">OR</span>
        <div class="flex-grow border-t border-[#E2E8F0] dark:border-[#1E293B]"></div>
      </div>

      <a 
        href="index.php"
        class="inline-flex items-center justify-center min-h-[44px] text-center w-full py-2.5 px-4 bg-white dark:bg-[#1E293B] hover:bg-[#176B87] hover:text-white dark:hover:bg-[#176B87] text-[#176B87] dark:text-[#38BDF8] font-medium border border-[#176B87] dark:border-[#334155] rounded-lg text-sm transition focus:outline-none touch-manipulation"
      >
        Back to Home
      </a>

  </div>

      <div class="text-center pt-3 sm:pt-4">
        <p class="text-[10px] md:text-xs font-medium text-slate-400 dark:text-slate-500 tracking-wide leading-relaxed max-w-sm mx-auto">
          Authorized personnel only. Unauthorized access attempts are logged and may be prosecuted under RA 8792.
        </p>
      </div>

    </div>
  </div>

  <!-- 2FA OTP Verification Modal -->
  <div id="otpModal" class="hidden fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs transition-all duration-300 opacity-0">
    <div class="bg-white dark:bg-[#111827] rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6 sm:p-8 transform scale-95 transition-all duration-300 border border-[#E2E8F0] dark:border-[#334155] relative">
      
      <!-- Close / Back Button -->
      <button type="button" onclick="closeOtpModal()" class="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition cursor-pointer" aria-label="Close">
        <i class="fa-solid fa-xmark text-lg"></i>
      </button>

      <div class="text-center space-y-3 mb-6">
        <div class="h-14 w-14 rounded-2xl bg-brand-light dark:bg-[#1E293B] border border-brand-border dark:border-[#334155] flex items-center justify-center text-[#176B87] dark:text-[#38BDF8] mx-auto shadow-xs">
          <i class="fa-solid fa-shield-halved text-2xl"></i>
        </div>
        <h3 class="text-xl font-black text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">Two-Factor Verification</h3>
        <p class="text-xs text-[#475569] dark:text-[#94A3B8] max-w-xs mx-auto leading-relaxed">
          We sent a 6-digit security code to <strong id="otpMaskedEmail" class="text-[#176B87] dark:text-[#38BDF8] font-mono">your email</strong>.
        </p>
        <div id="otpCodeExpiryContainer" class="flex items-center justify-center gap-1.5 text-xs text-[#475569] dark:text-[#94A3B8] pt-1">
          <i class="fa-regular fa-clock text-slate-400"></i>
          <span>Verification code expires in 5 minutes.</span>
        </div>
      </div>

      <!-- OTP Form -->
      <form id="otpForm" onsubmit="handleVerifyOTP(event)" class="space-y-6">
        
        <!-- 6 Input boxes -->
        <div class="flex justify-between items-center gap-2 max-w-xs mx-auto">
          <input type="text" maxlength="1" pattern="[0-9]*" inputmode="numeric" class="otp-input w-11 h-12 text-center text-xl font-bold font-mono text-[#176B87] dark:text-[#38BDF8] bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-xl focus:bg-white dark:focus:bg-[#0B1120] focus:border-[#176B87] dark:focus:border-[#38BDF8] focus:ring-2 focus:ring-[#176B87]/20 focus:outline-none transition" required autofocus />
          <input type="text" maxlength="1" pattern="[0-9]*" inputmode="numeric" class="otp-input w-11 h-12 text-center text-xl font-bold font-mono text-[#176B87] dark:text-[#38BDF8] bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-xl focus:bg-white dark:focus:bg-[#0B1120] focus:border-[#176B87] dark:focus:border-[#38BDF8] focus:ring-2 focus:ring-[#176B87]/20 focus:outline-none transition" required />
          <input type="text" maxlength="1" pattern="[0-9]*" inputmode="numeric" class="otp-input w-11 h-12 text-center text-xl font-bold font-mono text-[#176B87] dark:text-[#38BDF8] bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-xl focus:bg-white dark:focus:bg-[#0B1120] focus:border-[#176B87] dark:focus:border-[#38BDF8] focus:ring-2 focus:ring-[#176B87]/20 focus:outline-none transition" required />
          <input type="text" maxlength="1" pattern="[0-9]*" inputmode="numeric" class="otp-input w-11 h-12 text-center text-xl font-bold font-mono text-[#176B87] dark:text-[#38BDF8] bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-xl focus:bg-white dark:focus:bg-[#0B1120] focus:border-[#176B87] dark:focus:border-[#38BDF8] focus:ring-2 focus:ring-[#176B87]/20 focus:outline-none transition" required />
          <input type="text" maxlength="1" pattern="[0-9]*" inputmode="numeric" class="otp-input w-11 h-12 text-center text-xl font-bold font-mono text-[#176B87] dark:text-[#38BDF8] bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-xl focus:bg-white dark:focus:bg-[#0B1120] focus:border-[#176B87] dark:focus:border-[#38BDF8] focus:ring-2 focus:ring-[#176B87]/20 focus:outline-none transition" required />
          <input type="text" maxlength="1" pattern="[0-9]*" inputmode="numeric" class="otp-input w-11 h-12 text-center text-xl font-bold font-mono text-[#176B87] dark:text-[#38BDF8] bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-xl focus:bg-white dark:focus:bg-[#0B1120] focus:border-[#176B87] dark:focus:border-[#38BDF8] focus:ring-2 focus:ring-[#176B87]/20 focus:outline-none transition" required />
        </div>

        <div id="otpAlert" class="hidden text-xs text-center p-3 rounded-lg border"></div>

        <button 
          type="submit" 
          id="btnVerifyOtp"
          class="w-full py-3 px-4 bg-[#176B87] hover:bg-[#12566D] dark:bg-[#1E5B82] dark:hover:bg-[#176B87] text-white font-bold rounded-xl text-sm transition shadow-sm focus:outline-none cursor-pointer flex items-center justify-center gap-2"
        >
          <span>Verify &amp; Complete Sign In</span>
        </button>

        <div class="text-center pt-2">
          <p class="text-xs text-[#475569] dark:text-[#94A3B8]">
            Didn't receive the code? 
            <button type="button" id="btnResendOtp" onclick="handleResendOTP()" class="font-bold text-[#176B87] dark:text-[#38BDF8] hover:underline cursor-pointer focus:outline-none">
              Resend Code
            </button>
            <span id="resendTimerText" class="text-slate-400 font-semibold hidden ml-1"></span>
          </p>
        </div>

      </form>

    </div>
  </div>

  <!-- ============================================================
       Forgot Password Modal  (3-step: identifier -> OTP -> new password)
       ============================================================ -->
  <div id="forgotModal" class="hidden fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs transition-all duration-300 opacity-0">
    <div class="bg-white dark:bg-[#111827] rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6 sm:p-8 transform scale-95 transition-all duration-300 border border-[#E2E8F0] dark:border-[#334155] relative">

      <!-- Close button -->
      <button type="button" onclick="closeForgotModal()" class="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition cursor-pointer" aria-label="Close">
        <i class="fa-solid fa-xmark text-lg"></i>
      </button>

      <!-- STEP 1: Enter identifier -->
      <div id="fpStep1" class="space-y-4">
        <div class="text-center space-y-2 mb-4">
          <div class="h-14 w-14 rounded-2xl bg-brand-light dark:bg-[#1E293B] border border-brand-border dark:border-[#334155] flex items-center justify-center text-[#176B87] dark:text-[#38BDF8] mx-auto shadow-xs">
            <i class="fa-solid fa-key text-2xl"></i>
          </div>
          <h3 class="text-xl font-black text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">Forgot Password</h3>
          <p class="text-xs text-[#475569] dark:text-[#94A3B8] max-w-xs mx-auto leading-relaxed">
            Enter your Employee ID or registered email to receive a password reset code.
          </p>
        </div>

        <form id="fpForm1" onsubmit="handleForgotStep1(event)" class="space-y-4">
          <div class="space-y-1">
            <label for="fpIdentifier" class="text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">Employee ID or Email</label>
            <div class="relative flex items-center">
              <span class="absolute left-3.5 text-slate-400"><i class="fa-solid fa-user text-sm"></i></span>
              <input
                type="text"
                id="fpIdentifier"
                placeholder="Enter Employee ID or email"
                required
                autocomplete="username"
                class="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-lg text-base sm:text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#176B87] dark:focus:border-[#38BDF8] focus:ring-1 focus:ring-[#176B87] dark:focus:ring-[#38BDF8] transition"
              />
            </div>
          </div>

          <div id="fpAlert1" class="hidden text-xs text-center p-3 rounded-lg border"></div>

          <button
            type="submit"
            id="fpBtn1"
            class="w-full py-3 px-4 bg-[#176B87] hover:bg-[#12566D] dark:bg-[#1E5B82] dark:hover:bg-[#176B87] text-white font-bold rounded-xl text-sm transition shadow-sm focus:outline-none cursor-pointer flex items-center justify-center gap-2"
          >
            <span>Send Reset Code</span>
          </button>

          <p class="text-center text-xs text-[#475569] dark:text-[#94A3B8]">
            Remember your password?
            <button type="button" onclick="closeForgotModal()" class="font-bold text-[#176B87] dark:text-[#38BDF8] hover:underline focus:outline-none cursor-pointer">Sign in</button>
          </p>
        </form>
      </div>

      <!-- STEP 2: Verify OTP -->
      <div id="fpStep2" class="hidden space-y-4">
        <div class="text-center space-y-2 mb-4">
          <div class="h-14 w-14 rounded-2xl bg-brand-light dark:bg-[#1E293B] border border-brand-border dark:border-[#334155] flex items-center justify-center text-[#176B87] dark:text-[#38BDF8] mx-auto shadow-xs">
            <i class="fa-solid fa-envelope-open-text text-2xl"></i>
          </div>
          <h3 class="text-xl font-black text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">Security Verification</h3>
          <p class="text-xs text-[#475569] dark:text-[#94A3B8] max-w-xs mx-auto leading-relaxed">
            We sent a 6-digit reset code to <strong id="fpMaskedEmail" class="text-[#176B87] dark:text-[#38BDF8] font-mono">your email</strong>. It expires in 10 minutes.
          </p>
        </div>

        <form id="fpForm2" onsubmit="handleForgotStep2(event)" class="space-y-5">
          <!-- 6 OTP boxes -->
          <div class="flex justify-between items-center gap-2 max-w-xs mx-auto">
            <input type="text" maxlength="1" pattern="[0-9]*" inputmode="numeric" class="fp-otp-input w-11 h-12 text-center text-xl font-bold font-mono text-[#176B87] dark:text-[#38BDF8] bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-xl focus:bg-white dark:focus:bg-[#0B1120] focus:border-[#176B87] dark:focus:border-[#38BDF8] focus:ring-2 focus:ring-[#176B87]/20 focus:outline-none transition" required autofocus />
            <input type="text" maxlength="1" pattern="[0-9]*" inputmode="numeric" class="fp-otp-input w-11 h-12 text-center text-xl font-bold font-mono text-[#176B87] dark:text-[#38BDF8] bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-xl focus:bg-white dark:focus:bg-[#0B1120] focus:border-[#176B87] dark:focus:border-[#38BDF8] focus:ring-2 focus:ring-[#176B87]/20 focus:outline-none transition" required />
            <input type="text" maxlength="1" pattern="[0-9]*" inputmode="numeric" class="fp-otp-input w-11 h-12 text-center text-xl font-bold font-mono text-[#176B87] dark:text-[#38BDF8] bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-xl focus:bg-white dark:focus:bg-[#0B1120] focus:border-[#176B87] dark:focus:border-[#38BDF8] focus:ring-2 focus:ring-[#176B87]/20 focus:outline-none transition" required />
            <input type="text" maxlength="1" pattern="[0-9]*" inputmode="numeric" class="fp-otp-input w-11 h-12 text-center text-xl font-bold font-mono text-[#176B87] dark:text-[#38BDF8] bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-xl focus:bg-white dark:focus:bg-[#0B1120] focus:border-[#176B87] dark:focus:border-[#38BDF8] focus:ring-2 focus:ring-[#176B87]/20 focus:outline-none transition" required />
            <input type="text" maxlength="1" pattern="[0-9]*" inputmode="numeric" class="fp-otp-input w-11 h-12 text-center text-xl font-bold font-mono text-[#176B87] dark:text-[#38BDF8] bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-xl focus:bg-white dark:focus:bg-[#0B1120] focus:border-[#176B87] dark:focus:border-[#38BDF8] focus:ring-2 focus:ring-[#176B87]/20 focus:outline-none transition" required />
            <input type="text" maxlength="1" pattern="[0-9]*" inputmode="numeric" class="fp-otp-input w-11 h-12 text-center text-xl font-bold font-mono text-[#176B87] dark:text-[#38BDF8] bg-[#F8FAFC] dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-xl focus:bg-white dark:focus:bg-[#0B1120] focus:border-[#176B87] dark:focus:border-[#38BDF8] focus:ring-2 focus:ring-[#176B87]/20 focus:outline-none transition" required />
          </div>

          <div id="fpAlert2" class="hidden text-xs text-center p-3 rounded-lg border"></div>

          <button
            type="submit"
            id="fpBtn2"
            class="w-full py-3 px-4 bg-[#176B87] hover:bg-[#12566D] dark:bg-[#1E5B82] dark:hover:bg-[#176B87] text-white font-bold rounded-xl text-sm transition shadow-sm focus:outline-none cursor-pointer flex items-center justify-center gap-2"
          >
            <span>Verify Code</span>
          </button>

          <div class="text-center pt-1">
            <p class="text-xs text-[#475569] dark:text-[#94A3B8]">
              Didn't receive the code?
              <button type="button" id="fpResendBtn" onclick="handleForgotResend()" class="font-bold text-[#176B87] dark:text-[#38BDF8] hover:underline cursor-pointer focus:outline-none">Resend</button>
              <span id="fpResendTimer" class="text-slate-400 font-semibold hidden ml-1"></span>
            </p>
          </div>
        </form>
      </div>

      <!-- STEP 3: New Password -->
      <div id="fpStep3" class="hidden space-y-4">
        <div class="text-center space-y-2 mb-4">
          <div class="h-14 w-14 rounded-2xl bg-brand-light dark:bg-[#1E293B] border border-brand-border dark:border-[#334155] flex items-center justify-center text-[#176B87] dark:text-[#38BDF8] mx-auto shadow-xs">
            <i class="fa-solid fa-lock text-2xl"></i>
          </div>
          <h3 class="text-xl font-black text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">Create New Password</h3>
          <p class="text-xs text-[#475569] dark:text-[#94A3B8] max-w-xs mx-auto leading-relaxed">
            Choose a strong password. Must be 8+ characters with uppercase, lowercase, number, and special character.
          </p>
        </div>

        <form id="fpForm3" onsubmit="handleForgotStep3(event)" class="space-y-4">
          <!-- New password -->
          <div class="space-y-1">
            <label for="fpNewPass" class="text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">New Password</label>
            <div class="relative flex items-center">
              <span class="absolute left-3.5 text-slate-400"><i class="fa-solid fa-key text-sm"></i></span>
              <input
                type="password"
                id="fpNewPass"
                placeholder="New password"
                required
                autocomplete="new-password"
                class="w-full pl-10 pr-10 py-2.5 bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-lg text-base sm:text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#176B87] dark:focus:border-[#38BDF8] focus:ring-1 focus:ring-[#176B87] dark:focus:ring-[#38BDF8] transition"
              />
              <button type="button" onclick="toggleFpPass('fpNewPass','fpNewPassIcon')" class="absolute right-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none cursor-pointer" aria-label="Toggle new password visibility">
                <i id="fpNewPassIcon" class="fa-solid fa-eye-slash text-sm"></i>
              </button>
            </div>
          </div>

          <!-- Confirm password -->
          <div class="space-y-1">
            <label for="fpConfirmPass" class="text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">Confirm Password</label>
            <div class="relative flex items-center">
              <span class="absolute left-3.5 text-slate-400"><i class="fa-solid fa-lock text-sm"></i></span>
              <input
                type="password"
                id="fpConfirmPass"
                placeholder="Repeat new password"
                required
                autocomplete="new-password"
                class="w-full pl-10 pr-10 py-2.5 bg-white dark:bg-[#1E293B] border border-[#E2E8F0] dark:border-[#334155] rounded-lg text-base sm:text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#176B87] dark:focus:border-[#38BDF8] focus:ring-1 focus:ring-[#176B87] dark:focus:ring-[#38BDF8] transition"
              />
              <button type="button" onclick="toggleFpPass('fpConfirmPass','fpConfirmPassIcon')" class="absolute right-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none cursor-pointer" aria-label="Toggle confirm password visibility">
                <i id="fpConfirmPassIcon" class="fa-solid fa-eye-slash text-sm"></i>
              </button>
            </div>
          </div>

          <!-- Password strength bar -->
          <div class="space-y-1">
            <div class="h-1.5 w-full bg-slate-100 dark:bg-[#1E293B] rounded-full overflow-hidden">
              <div id="fpStrengthBar" class="h-full rounded-full transition-all duration-300 w-0"></div>
            </div>
            <p id="fpStrengthLabel" class="text-[10px] text-slate-400 text-right"></p>
          </div>

          <div id="fpAlert3" class="hidden text-xs text-center p-3 rounded-lg border"></div>

          <button
            type="submit"
            id="fpBtn3"
            class="w-full py-3 px-4 bg-[#176B87] hover:bg-[#12566D] dark:bg-[#1E5B82] dark:hover:bg-[#176B87] text-white font-bold rounded-xl text-sm transition shadow-sm focus:outline-none cursor-pointer flex items-center justify-center gap-2"
          >
            <span>Reset Password</span>
          </button>
        </form>
      </div>

      <!-- STEP 4: Success -->
      <div id="fpStep4" class="hidden text-center space-y-5 py-2">
        <div class="h-16 w-16 rounded-full bg-emerald-100 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mx-auto shadow-xs">
          <i class="fa-solid fa-check text-2xl"></i>
        </div>
        <div class="space-y-2">
          <h3 class="text-xl font-black text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">Password Reset Successful</h3>
          <p class="text-xs text-[#475569] dark:text-[#94A3B8] max-w-xs mx-auto leading-relaxed">
            Your password has been updated successfully. You can now sign in with your new password.
          </p>
        </div>
        <button
          type="button"
          onclick="closeForgotModal()"
          class="w-full py-3 px-4 bg-[#176B87] hover:bg-[#12566D] dark:bg-[#1E5B82] dark:hover:bg-[#176B87] text-white font-bold rounded-xl text-sm transition shadow-sm focus:outline-none cursor-pointer"
        >
          Back to Sign In
        </button>
      </div>

    </div>
  </div>

  <script src="assets/js/login.js"></script>
</body>
</html>