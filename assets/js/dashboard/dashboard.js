// Scoped SuperAdmin Dashboard Interactions (Lucide + Standby Popover)
(function () {
  'use strict';

  let isRenderingIcons = false;
  let popoverEl = null;
  let activeTrigger = null;

  function renderLucideIcons(root) {
    if (typeof window.initLucideIcons === 'function') {
      window.initLucideIcons(root || document);
      return;
    }
    if (!window.lucide || typeof window.lucide.createIcons !== 'function') return;
    if (isRenderingIcons) return;
    isRenderingIcons = true;
    try {
      window.lucide.createIcons();
    } catch (e) {
      // Ignore transient Lucide rendering issues
    } finally {
      isRenderingIcons = false;
    }
  }

  function escapeText(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function ensurePopoverElement() {
    if (popoverEl && document.body.contains(popoverEl)) {
      return popoverEl;
    }

    popoverEl = document.createElement('div');
    popoverEl.id = 'civStandbyPopover';
    popoverEl.className = 'civ-standby-popover hidden';
    popoverEl.setAttribute('role', 'dialog');
    popoverEl.setAttribute('aria-modal', 'false');
    popoverEl.setAttribute('aria-labelledby', 'civPopoverTitle');
    popoverEl.setAttribute('aria-describedby', 'civPopoverBody');
    popoverEl.setAttribute('tabindex', '-1');

    popoverEl.addEventListener('click', function (event) {
      if (event.target.closest('[data-popover-close="true"]')) {
        closePopover(true);
      }
    });

    document.body.appendChild(popoverEl);
    return popoverEl;
  }

  function populatePopover(deptName, scopeNote) {
    const el = ensurePopoverElement();
    const safeTitle = escapeText(deptName || 'Department Module');
    const safeNote = escapeText(
      scopeNote || 'Departmental subsystem integration is currently in progress.'
    );

    el.innerHTML =
      '<div class="civ-popover-header">' +
        '<span class="civ-popover-status">' +
          '<i data-lucide="info" stroke-width="1.75" class="w-3 h-3 shrink-0" aria-hidden="true"></i>' +
          '<span>Module Standby</span>' +
        '</span>' +
        '<button type="button" data-popover-close="true" class="civ-popover-close" aria-label="Close department status popover">' +
          '<i data-lucide="x" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>' +
        '</button>' +
      '</div>' +
      '<div class="space-y-1">' +
        '<h3 id="civPopoverTitle" class="civ-popover-title">' + safeTitle + '</h3>' +
        '<p id="civPopoverBody" class="civ-popover-body">' + safeNote + '</p>' +
      '</div>' +
      '<div class="civ-popover-footer">' +
        '<span class="civ-popover-meta">Gateway: Standby</span>' +
        '<button type="button" data-popover-close="true" class="civ-popover-dismiss">' +
          '<i data-lucide="check" stroke-width="1.75" class="w-3 h-3 shrink-0" aria-hidden="true"></i>' +
          '<span>Dismiss</span>' +
        '</button>' +
      '</div>';

    renderLucideIcons();
  }

  function positionPopover(trigger) {
    if (!popoverEl || !trigger) return;

    const headerEl = document.querySelector('header');
    const headerBottom = headerEl ? headerEl.getBoundingClientRect().bottom : 80;
    const minTop = Math.max(12, headerBottom + 8);
    const margin = 12;
    const gap = 8;

    const cardRect = trigger.getBoundingClientRect();
    const footerEl = trigger.querySelector('.civ-dept-footer');
    const footerRect = footerEl ? footerEl.getBoundingClientRect() : null;

    // Measure popover dimensions off-screen before final placement
    popoverEl.style.left = '0px';
    popoverEl.style.top = '0px';
    const popRect = popoverEl.getBoundingClientRect();
    const popW = popRect.width || 300;
    const popH = popRect.height || 160;

    const spaceAbove = cardRect.top - minTop - gap;
    const spaceBelow = window.innerHeight - cardRect.bottom - margin - gap;
    const spaceRight = window.innerWidth - cardRect.right - margin - gap;
    const spaceLeft = cardRect.left - margin - gap;

    let left = cardRect.left;
    let top = cardRect.bottom + gap;

    if (spaceBelow >= popH) {
      top = cardRect.bottom + gap;
    } else if (spaceAbove >= popH) {
      top = cardRect.top - popH - gap;
    } else if (spaceRight >= popW) {
      left = cardRect.right + gap;
      top = cardRect.top;
    } else if (spaceLeft >= popW) {
      left = cardRect.left - popW - gap;
      top = cardRect.top;
    } else if (footerRect && footerRect.top - minTop - gap >= popH) {
      // Fallback inside tall mobile cards: anchor above the card footer so Access Department remains clear
      top = footerRect.top - popH - gap;
    } else {
      top = spaceBelow >= spaceAbove ? cardRect.bottom + gap : cardRect.top - popH - gap;
    }

    // Clamp cleanly within viewport bounds
    const maxLeft = Math.max(margin, window.innerWidth - popW - margin);
    const maxTop = Math.max(minTop, window.innerHeight - popH - margin);
    left = Math.min(Math.max(margin, left), maxLeft);
    top = Math.min(Math.max(minTop, top), maxTop);

    // Guard against covering the active card's footer link if clamped on compact screens
    if (footerRect) {
      const horizOverlap = left < footerRect.right && left + popW > footerRect.left;
      const vertOverlap = top < footerRect.bottom && top + popH > footerRect.top;
      if (horizOverlap && vertOverlap) {
        const aboveFooter = footerRect.top - popH - gap;
        if (aboveFooter >= minTop) {
          top = aboveFooter;
        }
      }
    }

    popoverEl.style.left = Math.round(left) + 'px';
    popoverEl.style.top = Math.round(top) + 'px';
  }

  function openPopover(trigger) {
    if (!trigger) return;

    if (activeTrigger === trigger && popoverEl && !popoverEl.classList.contains('hidden')) {
      closePopover(false);
      return;
    }

    if (activeTrigger && activeTrigger !== trigger) {
      activeTrigger.classList.remove('is-popover-open');
      activeTrigger.setAttribute('aria-expanded', 'false');
    }

    activeTrigger = trigger;
    activeTrigger.classList.add('is-popover-open');
    activeTrigger.setAttribute('aria-expanded', 'true');

    const deptName = trigger.getAttribute('data-dept-name') || '';
    const scopeNote = trigger.getAttribute('data-dept-note') || '';
    populatePopover(deptName, scopeNote);

    popoverEl.classList.remove('hidden');
    positionPopover(trigger);

    requestAnimationFrame(function () {
      if (popoverEl) {
        popoverEl.classList.add('is-open');
      }
    });
  }

  function closePopover(restoreFocus) {
    if (!popoverEl || popoverEl.classList.contains('hidden')) return;

    const prevTrigger = activeTrigger;
    popoverEl.classList.remove('is-open');
    popoverEl.classList.add('hidden');

    if (prevTrigger) {
      prevTrigger.classList.remove('is-popover-open');
      prevTrigger.setAttribute('aria-expanded', 'false');
      if (restoreFocus) {
        prevTrigger.focus({ preventScroll: true });
      }
    }

    activeTrigger = null;
  }

  function bindStandbyCards() {
    const grid = document.getElementById('departmentGatewayGrid');
    if (!grid) return;

    grid.addEventListener('click', function (event) {
      const trigger = event.target.closest('button[data-dept-standby="true"]');
      if (!trigger) return;
      openPopover(trigger);
    });
  }

  function bindPopoverDismiss() {
    document.addEventListener('click', function (event) {
      if (!popoverEl || popoverEl.classList.contains('hidden')) return;
      if (popoverEl.contains(event.target)) return;
      if (event.target.closest('button[data-dept-standby="true"]')) return;
      closePopover(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && popoverEl && !popoverEl.classList.contains('hidden')) {
        event.preventDefault();
        closePopover(true);
      }
    });

    function handleScroll() {
      if (!activeTrigger || !popoverEl || popoverEl.classList.contains('hidden')) return;
      const rect = activeTrigger.getBoundingClientRect();
      if (rect.bottom < 80 || rect.top > window.innerHeight) {
        closePopover(false);
      } else {
        positionPopover(activeTrigger);
      }
    }

    const mainEl = document.querySelector('main.civ-dashboard-main');
    if (mainEl) {
      mainEl.addEventListener('scroll', handleScroll, { passive: true });
    }
    window.addEventListener('scroll', handleScroll, { passive: true });

    window.addEventListener('resize', function () {
      if (activeTrigger && popoverEl && !popoverEl.classList.contains('hidden')) {
        positionPopover(activeTrigger);
      }
    });
  }

  function syncAccessibilityStates() {
    const notifBtn = document.getElementById('notifDropdownBtn');
    const notifMenu = document.getElementById('notifDropdownMenu');
    if (notifBtn && notifMenu) {
      notifBtn.setAttribute('aria-haspopup', 'true');
      notifBtn.setAttribute('aria-controls', 'notifDropdownMenu');
      notifBtn.setAttribute('aria-expanded', notifMenu.classList.contains('hidden') ? 'false' : 'true');
    }

    const profileBtn = document.getElementById('profileDropdownBtn');
    const profileMenu = document.getElementById('profileDropdownMenu');
    if (profileBtn && profileMenu) {
      profileBtn.setAttribute('aria-haspopup', 'true');
      profileBtn.setAttribute('aria-controls', 'profileDropdownMenu');
      profileBtn.setAttribute('aria-expanded', profileMenu.classList.contains('hidden') ? 'false' : 'true');
    }
  }

  function initDashboard() {
    renderLucideIcons();
    bindStandbyCards();
    bindPopoverDismiss();
    syncAccessibilityStates();

    document.addEventListener('click', function () {
      setTimeout(syncAccessibilityStates, 200);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDashboard);
  } else {
    initDashboard();
  }
})();
