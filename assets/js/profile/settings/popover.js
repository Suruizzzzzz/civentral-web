// Settings Popover
// Floating, viewport-clamped hover/focus popover rendered directly on document.body

(function () {
  'use strict';

  const TRIGGER_SELECTOR = '.settings-popover-trigger';
  const TONE_CLASSES = {
    navy: 'bg-slate-50 dark:bg-slate-800 text-[#1E3A8A] dark:text-[#93C5FD] border-slate-200 dark:border-slate-700',
    amber: 'bg-slate-50 dark:bg-slate-800 text-amber-600 dark:text-amber-400 border-slate-200 dark:border-slate-700',
    rose: 'bg-red-50/70 dark:bg-red-950/50 text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/60'
  };

  let popoverEl = null;
  let activeTrigger = null;
  let showTimer = null;
  let hideTimer = null;

  function ensurePopoverElement() {
    if (popoverEl && document.body.contains(popoverEl)) return popoverEl;

    popoverEl = document.getElementById('settingsFloatingPopover');
    if (!popoverEl) {
      popoverEl = document.createElement('div');
      popoverEl.id = 'settingsFloatingPopover';
      popoverEl.setAttribute('role', 'tooltip');
      popoverEl.className = 'fixed top-0 left-0 z-[100080] pointer-events-none hidden opacity-0 translate-y-1 transition-[opacity,transform] duration-[120ms] ease-out';
      popoverEl.innerHTML =
        '<div class="relative rounded-none border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg px-3 py-2 flex items-center gap-2.5 max-w-xs">' +
          '<div id="settingsPopoverIconBox" class="w-7 h-7 rounded-none border flex items-center justify-center shrink-0">' +
            '<i data-lucide="info" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>' +
          '</div>' +
          '<div class="min-w-0 text-left">' +
            '<div id="settingsPopoverTitle" class="text-xs font-bold text-slate-900 dark:text-white leading-tight"></div>' +
            '<div id="settingsPopoverSubtitle" class="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-tight mt-0.5 hidden"></div>' +
          '</div>' +
          '<span id="settingsPopoverArrow" class="absolute w-2 h-2 rotate-45 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"></span>' +
        '</div>';
      document.body.appendChild(popoverEl);
    }

    return popoverEl;
  }

  function positionPopover(trigger) {
    if (!trigger) return;
    const el = ensurePopoverElement();
    const rect = trigger.getBoundingClientRect();
    if (!rect.width && !rect.height) return;

    const title = (trigger.getAttribute('data-popover-title') || '').trim();
    const subtitle = (trigger.getAttribute('data-popover-subtitle') || '').trim();
    const iconName = (trigger.getAttribute('data-popover-icon') || 'info').trim();
    const toneKey = (trigger.getAttribute('data-popover-tone') || 'navy').toLowerCase();

    const iconBox = document.getElementById('settingsPopoverIconBox');
    const titleEl = document.getElementById('settingsPopoverTitle');
    const subEl = document.getElementById('settingsPopoverSubtitle');
    const arrowEl = document.getElementById('settingsPopoverArrow');

    if (iconBox) {
      iconBox.className = 'w-7 h-7 rounded-none border flex items-center justify-center shrink-0 ' + (TONE_CLASSES[toneKey] || TONE_CLASSES.navy);
      iconBox.innerHTML = '<i data-lucide="' + iconName.replace(/[^a-z0-9-]/gi, '') + '" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>';
      if (typeof window.initLucideIcons === 'function') {
        window.initLucideIcons(iconBox);
      }
    }

    if (titleEl) {
      titleEl.textContent = title || subtitle;
    }
    if (subEl) {
      if (title && subtitle) {
        subEl.textContent = subtitle;
        subEl.classList.remove('hidden');
      } else {
        subEl.textContent = '';
        subEl.classList.add('hidden');
      }
    }

    el.classList.remove('hidden');
    const popRect = el.getBoundingClientRect();
    const gap = 8;
    const vw = window.innerWidth;
    const centerX = rect.left + rect.width / 2;

    let left = centerX - popRect.width / 2;
    left = Math.min(vw - popRect.width - 12, Math.max(12, left));

    let placedBelow = false;
    let top = rect.top - popRect.height - gap;
    if (top < 12) {
      top = rect.bottom + gap;
      placedBelow = true;
    }

    el.style.left = Math.round(left) + 'px';
    el.style.top = Math.round(top) + 'px';

    if (arrowEl) {
      const arrowLeft = Math.min(popRect.width - 14, Math.max(10, centerX - left - 4));
      arrowEl.style.left = Math.round(arrowLeft) + 'px';
      if (placedBelow) {
        arrowEl.style.top = '-5px';
        arrowEl.style.bottom = '';
        arrowEl.className = 'absolute w-2 h-2 rotate-45 bg-white dark:bg-slate-900 border-l border-t border-slate-200 dark:border-slate-700';
      } else {
        arrowEl.style.bottom = '-5px';
        arrowEl.style.top = '';
        arrowEl.className = 'absolute w-2 h-2 rotate-45 bg-white dark:bg-slate-900 border-r border-b border-slate-200 dark:border-slate-700';
      }
    }
  }

  function hideNow(immediate) {
    clearTimeout(showTimer);
    clearTimeout(hideTimer);
    if (!popoverEl) return;

    const collapse = function () {
      activeTrigger = null;
      popoverEl.classList.remove('opacity-100', 'translate-y-0');
      popoverEl.classList.add('opacity-0', 'translate-y-1');
      setTimeout(function () {
        if (!activeTrigger && popoverEl) {
          popoverEl.classList.add('hidden');
        }
      }, 125);
    };

    if (immediate) {
      activeTrigger = null;
      popoverEl.classList.remove('opacity-100', 'translate-y-0');
      popoverEl.classList.add('opacity-0', 'translate-y-1', 'hidden');
    } else {
      hideTimer = setTimeout(collapse, 60);
    }
  }

  function showFor(trigger, immediate) {
    clearTimeout(showTimer);
    clearTimeout(hideTimer);
    activeTrigger = trigger;

    const reveal = function () {
      if (!activeTrigger || !document.body.contains(activeTrigger)) return;
      positionPopover(activeTrigger);
      requestAnimationFrame(function () {
        if (!popoverEl) return;
        popoverEl.classList.remove('opacity-0', 'translate-y-1');
        popoverEl.classList.add('opacity-100', 'translate-y-0');
      });
    };

    if (immediate) reveal();
    else showTimer = setTimeout(reveal, 60);
  }

  function initSettingsPopovers() {
    if (window.__settingsPopoversBound) return;
    window.__settingsPopoversBound = true;
    ensurePopoverElement();

    document.addEventListener('mouseover', function (e) {
      const trigger = e.target.closest && e.target.closest(TRIGGER_SELECTOR);
      if (!trigger) return;
      if (trigger === activeTrigger && popoverEl && !popoverEl.classList.contains('hidden')) {
        clearTimeout(hideTimer);
        return;
      }
      showFor(trigger, false);
    });

    document.addEventListener('mouseout', function (e) {
      const trigger = e.target.closest && e.target.closest(TRIGGER_SELECTOR);
      if (!trigger) return;
      if (e.relatedTarget && trigger.contains(e.relatedTarget)) return;
      hideNow(false);
    });

    document.addEventListener('focusin', function (e) {
      const trigger = e.target.closest && e.target.closest(TRIGGER_SELECTOR);
      if (!trigger) return;
      let focusVisible = false;
      try {
        focusVisible = trigger.matches(':focus-visible');
      } catch (_) {
        focusVisible = true;
      }
      if (focusVisible) showFor(trigger, true);
    });

    document.addEventListener('focusout', function (e) {
      const trigger = e.target.closest && e.target.closest(TRIGGER_SELECTOR);
      if (!trigger) return;
      hideNow(false);
    });

    document.addEventListener('click', function () {
      hideNow(true);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        hideNow(true);
      }
    });

    window.addEventListener('scroll', function () {
      hideNow(true);
    }, true);

    window.addEventListener('resize', function () {
      hideNow(true);
    });
  }

  window.initSettingsPopovers = initSettingsPopovers;
})();
