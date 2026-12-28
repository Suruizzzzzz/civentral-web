/**
 * CIVENTRAL - GLOBAL SESSION WATCHER ENGINE
 * 5-Minute Session Countdown with Wall-Clock Sync, Silent Keep-Alive & "Stay or Leave" Modal
 */
(function () {
  'use strict';

  const SESSION_DURATION_SECONDS = 300; // 5 minutes
  const SESSION_DURATION_MS = SESSION_DURATION_SECONDS * 1000;
  const WARNING_THRESHOLD_SECONDS = 60; // Highlight navbar timer under 1 minute
  const ACTIVE_KEEP_ALIVE_INTERVAL_MS = 240000; // Refresh server PHP session every 4 minutes while active
  const STORAGE_PING_KEY = 'civentral_session_last_ping';
  const STORAGE_EXPIRES_KEY = 'civentral_session_expires_at';
  const ACTIVITY_THROTTLE_MS = 5000;

  let expiresAt = Date.now() + SESSION_DURATION_MS;
  let remainingSeconds = SESSION_DURATION_SECONDS;
  let watcherInterval = null;
  let isPinging = false;
  let isTimedOut = false;
  let lastActivityResetAt = 0;
  let lastServerKeepAliveAt = Date.now();

  function getBasePath() {
    if (typeof window.civentralBasePath !== 'undefined' && window.civentralBasePath) {
      return window.civentralBasePath;
    }
    const path = window.location.pathname;
    if (path.includes('/pages/')) {
      const depth = path.split('/pages/')[1].split('/').length - 1;
      return depth > 0 ? '../'.repeat(depth + 1) : '../';
    }
    return '../';
  }

  function formatTime(totalSeconds) {
    const s = Math.max(0, Math.floor(totalSeconds));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function writeExpiresAt(timestampMs) {
    try {
      localStorage.setItem(STORAGE_EXPIRES_KEY, String(timestampMs));
    } catch (e) {}
  }

  function readExpiresAt() {
    try {
      const raw = localStorage.getItem(STORAGE_EXPIRES_KEY);
      if (!raw) return null;
      const parsed = Number(raw);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  function isTimeoutModalVisible() {
    const modal = document.getElementById('sessionTimeoutModal');
    return Boolean(modal && !modal.classList.contains('hidden'));
  }

  function getRemainingSecondsFromClock() {
    if (isTimedOut) return 0;
    return Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
  }

  function openTimeoutModal() {
    const modal = document.getElementById('sessionTimeoutModal');
    if (!modal || !modal.classList.contains('hidden')) return;

    modal.classList.remove('hidden');
    requestAnimationFrame(function () {
      modal.classList.remove('opacity-0');
      const card = document.getElementById('sessionTimeoutModalCard');
      if (card) {
        card.classList.remove('scale-95');
        card.classList.add('scale-100');
      }
    });

    if (typeof window.initLucideIcons === 'function') {
      window.initLucideIcons(modal);
    }
  }

  function closeTimeoutModal() {
    const modal = document.getElementById('sessionTimeoutModal');
    if (!modal || modal.classList.contains('hidden')) return;

    modal.classList.add('opacity-0');
    const card = document.getElementById('sessionTimeoutModalCard');
    if (card) {
      card.classList.remove('scale-100');
      card.classList.add('scale-95');
    }
    setTimeout(function () {
      if (!isTimedOut) {
        modal.classList.add('hidden');
      }
    }, 200);
  }

  function updateDisplays() {
    remainingSeconds = getRemainingSecondsFromClock();
    const formatted = formatTime(remainingSeconds);

    const navCountdownEl = document.getElementById('inactivityCountdown');
    if (navCountdownEl) {
      navCountdownEl.textContent = formatted;
      if (remainingSeconds <= WARNING_THRESHOLD_SECONDS) {
        navCountdownEl.classList.add('text-rose-500', 'dark:text-rose-400');
        navCountdownEl.classList.remove('text-slate-500', 'dark:text-slate-400');
      } else {
        navCountdownEl.classList.remove('text-rose-500', 'dark:text-rose-400');
        navCountdownEl.classList.add('text-slate-500', 'dark:text-slate-400');
      }
    }

    if (isTimedOut || remainingSeconds <= 0) {
      openTimeoutModal();
    } else {
      closeTimeoutModal();
    }
  }

  function stopTicker() {
    if (watcherInterval) {
      clearInterval(watcherInterval);
      watcherInterval = null;
    }
  }

  function startTicker() {
    stopTicker();
    watcherInterval = setInterval(evaluateExpiration, 1000);
  }

  function pauseAtTimeout() {
    isTimedOut = true;
    expiresAt = Math.min(expiresAt, Date.now());
    writeExpiresAt(expiresAt);
    remainingSeconds = 0;
    stopTicker();
    updateDisplays();
  }

  function evaluateExpiration() {
    if (isTimedOut) {
      openTimeoutModal();
      return true;
    }

    const storedExpiresAt = readExpiresAt();
    if (storedExpiresAt !== null) {
      if (storedExpiresAt > expiresAt || storedExpiresAt <= Date.now()) {
        expiresAt = storedExpiresAt;
      }
    }

    if (Date.now() >= expiresAt) {
      pauseAtTimeout();
      return true;
    }

    updateDisplays();
    return false;
  }

  function handleTimeoutLogout() {
    stopTicker();
    try {
      localStorage.removeItem(STORAGE_EXPIRES_KEY);
      localStorage.removeItem(STORAGE_PING_KEY);
    } catch (e) {}
    const basePath = getBasePath();
    window.location.href = basePath + 'pages/logout.php?reason=timeout';
  }

  async function silentKeepAlive() {
    if (isPinging || isTimedOut) return;
    lastServerKeepAliveAt = Date.now();
    try {
      const response = await fetch(getBasePath() + 'pages/keep-alive.php', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin'
      });
      if (response.status === 401) {
        pauseAtTimeout();
      } else if (response.ok) {
        try {
          localStorage.setItem(STORAGE_PING_KEY, String(Date.now()));
        } catch (e) {}
      }
    } catch (e) {
      // Ignore transient background keep-alive errors
    }
  }

  async function resumeSession() {
    if (isPinging) return;
    isPinging = true;

    const resumeBtn = document.getElementById('btnTimeoutResumeSession');
    const originalBtnHtml = resumeBtn ? resumeBtn.innerHTML : '<span>Stay Signed In</span>';
    if (resumeBtn) {
      resumeBtn.disabled = true;
      resumeBtn.classList.add('opacity-75', 'cursor-not-allowed');
      resumeBtn.innerHTML = '<i data-lucide="loader-2" stroke-width="1.75" class="w-3.5 h-3.5 animate-spin inline-block shrink-0" aria-hidden="true"></i> <span>Extending...</span>';
      if (typeof window.initLucideIcons === 'function') {
        window.initLucideIcons(resumeBtn);
      }
    }

    try {
      const response = await fetch(getBasePath() + 'pages/keep-alive.php', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        credentials: 'same-origin'
      });

      const data = await response.json().catch(function () { return null; });

      if (response.ok && data && data.status === 'success') {
        lastServerKeepAliveAt = Date.now();
        resetTimer(SESSION_DURATION_SECONDS);

        try {
          localStorage.setItem(STORAGE_PING_KEY, String(Date.now()));
        } catch (e) {}

        if (typeof window.showToast === 'function') {
          window.showToast('Session extended. You remain signed in.', false);
        }
      } else if (response.status === 401) {
        handleTimeoutLogout();
      } else if (typeof window.showToast === 'function') {
        window.showToast((data && data.message) || 'Unable to extend session. Please save your work.', 'error');
      }
    } catch (err) {
      console.error('[SessionWatcher] Keep-alive error:', err);
      if (typeof window.showToast === 'function') {
        window.showToast('Network error extending session.', 'error');
      }
    } finally {
      isPinging = false;
      if (resumeBtn) {
        resumeBtn.disabled = false;
        resumeBtn.classList.remove('opacity-75', 'cursor-not-allowed');
        resumeBtn.innerHTML = originalBtnHtml;
        if (typeof window.initLucideIcons === 'function') {
          window.initLucideIcons(resumeBtn);
        }
      }
    }
  }

  function resetTimer(seconds) {
    const targetSeconds = typeof seconds === 'number' ? seconds : SESSION_DURATION_SECONDS;
    const nextSeconds = Math.max(0, Math.floor(targetSeconds));
    if (nextSeconds <= 0) {
      pauseAtTimeout();
      return;
    }
    const now = Date.now();
    isTimedOut = false;
    expiresAt = now + nextSeconds * 1000;
    lastActivityResetAt = now;
    writeExpiresAt(expiresAt);
    remainingSeconds = nextSeconds;
    updateDisplays();
    startTicker();
  }

  function handleUserActivity() {
    if (isTimedOut || isTimeoutModalVisible() || Date.now() >= expiresAt) {
      if (!isTimedOut && Date.now() >= expiresAt) {
        pauseAtTimeout();
      }
      return;
    }

    const now = Date.now();
    if (now - lastActivityResetAt < ACTIVITY_THROTTLE_MS) {
      return;
    }
    lastActivityResetAt = now;
    expiresAt = now + SESSION_DURATION_MS;
    writeExpiresAt(expiresAt);
    remainingSeconds = SESSION_DURATION_SECONDS;
    updateDisplays();

    if (now - lastServerKeepAliveAt >= ACTIVE_KEEP_ALIVE_INTERVAL_MS) {
      silentKeepAlive();
    }
  }

  function setupListeners() {
    const logoutBtn = document.getElementById('btnTimeoutLogoutNow');
    if (logoutBtn && !logoutBtn.dataset.bound) {
      logoutBtn.dataset.bound = '1';
      logoutBtn.addEventListener('click', function (e) {
        e.preventDefault();
        handleTimeoutLogout();
      });
    }

    const resumeBtn = document.getElementById('btnTimeoutResumeSession');
    if (resumeBtn && !resumeBtn.dataset.bound) {
      resumeBtn.dataset.bound = '1';
      resumeBtn.addEventListener('click', function (e) {
        e.preventDefault();
        resumeSession();
      });
    }

    ['mousemove', 'keydown', 'mousedown', 'click', 'touchstart', 'scroll'].forEach(function (evt) {
      document.addEventListener(evt, handleUserActivity, { passive: true });
    });

    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') {
        evaluateExpiration();
      }
    });

    window.addEventListener('focus', function () {
      evaluateExpiration();
    });

    window.addEventListener('pageshow', function (e) {
      if (e.persisted) {
        evaluateExpiration();
      }
    });

    window.addEventListener('storage', function (e) {
      if (e.key === STORAGE_PING_KEY) {
        resetTimer(SESSION_DURATION_SECONDS);
      } else if (e.key === STORAGE_EXPIRES_KEY && e.newValue) {
        const nextExpiresAt = Number(e.newValue);
        if (!Number.isFinite(nextExpiresAt)) return;
        if (nextExpiresAt <= Date.now()) {
          expiresAt = nextExpiresAt;
          pauseAtTimeout();
        } else if (!isTimedOut && !isTimeoutModalVisible() && nextExpiresAt > expiresAt) {
          expiresAt = nextExpiresAt;
          updateDisplays();
        }
      }
    });
  }

  function init() {
    setupListeners();
    if (window.CIVENTRAL_SESSION_IDLE_EXPIRED) {
      pauseAtTimeout();
    } else {
      resetTimer(SESSION_DURATION_SECONDS);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.CiventralSessionWatcher = {
    resetTimer: resetTimer,
    resumeSession: resumeSession,
    handleTimeoutLogout: handleTimeoutLogout,
    updateDisplays: updateDisplays,
    getRemainingSeconds: function () {
      return getRemainingSecondsFromClock();
    }
  };

  window.resetInactivityTimer = function () {
    handleUserActivity();
  };
  window.updateCountdownDisplay = function () {
    updateDisplays();
  };
})();
