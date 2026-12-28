// ACCOUNT STATUS UI

// PAGINATION STATE
let currentAccountPage = 1;
const accountPageSize = 10;
let activeFilteredAccounts = [];

window.currentAccountPage = currentAccountPage;

window.resetAccountStatusPage = function() {
  currentAccountPage = 1;
  window.currentAccountPage = 1;
};

window.changeAccountStatusPage = function(targetPage) {
  currentAccountPage = targetPage;
  window.currentAccountPage = targetPage;
  renderTable(activeFilteredAccounts);
};

function normalizeAccountLabel(label) {
  return String(label ?? '')
    .replace(/\bEuducation\b/gi, 'Education')
    .replace(/\bEudcation\b/gi, 'Education')
    .replace(/\bSchoolarship\b/gi, 'Scholarship')
    .replace(/\bAdminmistrator\b/gi, 'Administrator')
    .replace(/\bAdiministrator\b/gi, 'Administrator')
    .trim();
}
window.normalizeAccountLabel = normalizeAccountLabel;

function escapeAsHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// FLOATING POPOVERS FOR ROW CONTROLS & EXPORT
function initAccountStatusPopovers() {
  if (window.__asActionPopoversBound) return;
  window.__asActionPopoversBound = true;

  const toneMap = {
    navy: {
      box: 'bg-[#1E3A8A]/10 text-[#1E3A8A] dark:bg-sky-950/60 dark:text-sky-300 border-[#1E3A8A]/25 dark:border-sky-800',
      icon: 'shield-check'
    },
    emerald: {
      box: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
      icon: 'lock-open'
    },
    rose: {
      box: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800',
      icon: 'lock'
    },
    amber: {
      box: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800',
      icon: 'archive'
    }
  };

  let popoverEl = document.getElementById('asActionFloatingPopover');
  if (!popoverEl) {
    popoverEl = document.createElement('div');
    popoverEl.id = 'asActionFloatingPopover';
    popoverEl.setAttribute('role', 'tooltip');
    popoverEl.className = 'fixed top-0 left-0 z-[100080] pointer-events-none hidden opacity-0 translate-y-1 transition-[opacity,transform] duration-[140ms] ease-out';
    popoverEl.innerHTML = `
      <div class="relative rounded-none border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg px-3 py-2 flex items-center gap-2.5 max-w-[min(360px,calc(100vw-24px))]">
        <div id="asActionPopoverIconBox" class="w-7 h-7 rounded-none border flex items-center justify-center shrink-0">
          <span id="asActionPopoverIconSlot" class="inline-flex items-center justify-center"></span>
        </div>
        <div class="min-w-0 text-left">
          <div id="asActionPopoverTitle" class="text-xs font-bold text-slate-900 dark:text-white leading-snug break-words">Action</div>
          <div id="asActionPopoverSubtitle" class="text-[11px] font-medium font-mono text-slate-500 dark:text-slate-400 leading-tight mt-0.5 hidden break-words"></div>
        </div>
        <span id="asActionPopoverArrow" class="absolute w-2 h-2 rotate-45 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700"></span>
      </div>
    `;
    document.body.appendChild(popoverEl);
  }

  const TRIGGER_SELECTOR = '.as-action-popover-trigger';
  let showTimer = null;
  let hideTimer = null;
  let activeTrigger = null;

  const positionPopover = (trigger) => {
    if (!trigger || !popoverEl) return;
    const btnRect = trigger.getBoundingClientRect();
    if (!btnRect.width && !btnRect.height) return;

    const toneKey = (trigger.getAttribute('data-popover-tone') || 'navy').toLowerCase();
    const tone = toneMap[toneKey] || toneMap.navy;
    const titleText = trigger.getAttribute('data-popover-title') || trigger.getAttribute('aria-label') || 'Action';
    const subtitleText = (trigger.getAttribute('data-popover-subtitle') || '').trim();
    const iconName = trigger.getAttribute('data-popover-icon') || tone.icon;

    const iconBox = document.getElementById('asActionPopoverIconBox');
    const iconSlot = document.getElementById('asActionPopoverIconSlot');
    const titleEl = document.getElementById('asActionPopoverTitle');
    const subEl = document.getElementById('asActionPopoverSubtitle');
    const arrowEl = document.getElementById('asActionPopoverArrow');

    if (iconBox) iconBox.className = `w-7 h-7 rounded-none border flex items-center justify-center shrink-0 ${tone.box}`;
    if (iconSlot) {
      iconSlot.innerHTML = `<i data-lucide="${escapeAsHtml(iconName)}" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0 inline-block" aria-hidden="true"></i>`;
      if (window.initLucideIcons) window.initLucideIcons(iconSlot);
      else if (window.lucide?.createIcons) window.lucide.createIcons({ nodes: [iconSlot] });
    }
    if (titleEl) titleEl.textContent = titleText;
    if (subEl) {
      if (subtitleText !== '') {
        subEl.textContent = subtitleText;
        subEl.classList.remove('hidden');
      } else {
        subEl.textContent = '';
        subEl.classList.add('hidden');
      }
    }

    popoverEl.classList.remove('hidden');
    const popRect = popoverEl.getBoundingClientRect();
    const gap = 8;
    const vw = window.innerWidth;
    const btnCenterX = btnRect.left + btnRect.width / 2;

    let left = btnRect.right - popRect.width;
    left = Math.min(vw - popRect.width - 12, Math.max(12, left));

    let placedBelow = false;
    let top = btnRect.top - popRect.height - gap;
    if (top < 12) {
      top = btnRect.bottom + gap;
      placedBelow = true;
    }

    popoverEl.style.left = `${Math.round(left)}px`;
    popoverEl.style.top = `${Math.round(top)}px`;

    if (arrowEl) {
      const arrowLeft = Math.min(popRect.width - 14, Math.max(10, btnCenterX - left - 4));
      arrowEl.style.left = `${Math.round(arrowLeft)}px`;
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
  };

  const showFor = (trigger, immediate = false) => {
    clearTimeout(hideTimer);
    clearTimeout(showTimer);
    activeTrigger = trigger;
    const reveal = () => {
      if (!activeTrigger || !document.body.contains(activeTrigger)) return;
      positionPopover(activeTrigger);
      requestAnimationFrame(() => {
        popoverEl.classList.remove('opacity-0', 'translate-y-1');
        popoverEl.classList.add('opacity-100', 'translate-y-0');
      });
    };
    if (immediate) reveal();
    else showTimer = setTimeout(reveal, 75);
  };

  const hideNow = (immediate = false) => {
    clearTimeout(showTimer);
    clearTimeout(hideTimer);
    const collapse = () => {
      activeTrigger = null;
      popoverEl.classList.remove('opacity-100', 'translate-y-0');
      popoverEl.classList.add('opacity-0', 'translate-y-1');
      setTimeout(() => {
        if (!activeTrigger) popoverEl.classList.add('hidden');
      }, 145);
    };
    if (immediate) {
      activeTrigger = null;
      popoverEl.classList.remove('opacity-100', 'translate-y-0');
      popoverEl.classList.add('opacity-0', 'translate-y-1', 'hidden');
    } else {
      hideTimer = setTimeout(collapse, 60);
    }
  };

  document.addEventListener('mouseover', (e) => {
    const btn = e.target.closest?.(TRIGGER_SELECTOR);
    if (!btn) return;
    if (btn === activeTrigger && !popoverEl.classList.contains('hidden')) {
      clearTimeout(hideTimer);
      return;
    }
    showFor(btn, false);
  });

  document.addEventListener('mouseout', (e) => {
    const btn = e.target.closest?.(TRIGGER_SELECTOR);
    if (!btn) return;
    if (e.relatedTarget && btn.contains(e.relatedTarget)) return;
    hideNow(false);
  });

  document.addEventListener('focusin', (e) => {
    const btn = e.target.closest?.(TRIGGER_SELECTOR);
    if (!btn) return;
    let isFocusVisible = false;
    try { isFocusVisible = btn.matches(':focus-visible'); } catch (_) { isFocusVisible = true; }
    if (isFocusVisible) showFor(btn, true);
  });

  document.addEventListener('focusout', (e) => {
    const btn = e.target.closest?.(TRIGGER_SELECTOR);
    if (!btn) return;
    hideNow(false);
  });

  document.addEventListener('click', (e) => {
    if (!popoverEl.classList.contains('hidden') && !e.target.closest?.(TRIGGER_SELECTOR)) {
      hideNow(true);
    }
  }, true);

  window.addEventListener('scroll', () => {
    if (!popoverEl.classList.contains('hidden')) hideNow(true);
  }, true);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !popoverEl.classList.contains('hidden')) {
      hideNow(true);
    }
  });
}
window.initAccountStatusPopovers = initAccountStatusPopovers;

// RENDER TABLE
function renderTable(usersList = accountUsers) {
  activeFilteredAccounts = usersList;
  const tbody = document.getElementById('statusTableBody');
  if (!tbody) return;
  tbody.innerHTML = '';

  const totalItems = activeFilteredAccounts.length;
  const totalPages = Math.ceil(totalItems / accountPageSize) || 1;

  if (currentAccountPage > totalPages) currentAccountPage = totalPages;
  if (currentAccountPage < 1) currentAccountPage = 1;
  window.currentAccountPage = currentAccountPage;

  if (totalItems === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" class="px-6 py-12 text-center text-slate-400 dark:text-slate-500 font-semibold">
          <i data-lucide="user-x" stroke-width="1.5" class="w-8 h-8 mx-auto mb-2.5 opacity-60" aria-hidden="true"></i>
          No profiles matched your filter criteria.
        </td>
      </tr>
    `;
    if (window.initLucideIcons) window.initLucideIcons(tbody);
    const pagText = document.getElementById('statusPaginationText');
    if (pagText) {
      pagText.innerHTML = `Showing <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> to <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> of <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> records`;
    }
    renderAccountPaginationControls(0, 1, 1);
    return;
  }

  const startIndex = (currentAccountPage - 1) * accountPageSize;
  const endIndex = Math.min(startIndex + accountPageSize, totalItems);
  const pageUsers = activeFilteredAccounts.slice(startIndex, endIndex);
  const rowsHtml = [];

  pageUsers.forEach(user => {
    let statusStyles = 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
    let dotPulse = '<span class="h-1.5 w-1.5 rounded-full bg-slate-400 shrink-0"></span>';

    if (user.status === 'Active') {
      statusStyles = 'bg-emerald-50 text-emerald-700 border-emerald-200/70 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60';
      dotPulse = '';
    } else if (user.status === 'Deactivated' || user.status === 'Inactive') {
      statusStyles = 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
      dotPulse = '<span class="h-1.5 w-1.5 rounded-full bg-slate-400 shrink-0"></span>';
    } else if (user.status === 'Locked') {
      statusStyles = 'bg-rose-50 text-rose-700 border-rose-200/70 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60';
      dotPulse = '<i data-lucide="lock" stroke-width="1.75" class="w-3 h-3 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true"></i>';
    } else if (user.status === 'Archived') {
      statusStyles = 'bg-amber-50 text-amber-700 border-amber-200/70 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60';
      dotPulse = '<i data-lucide="archive" stroke-width="1.75" class="w-3 h-3 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true"></i>';
    }

    let attemptsText = `<span class="tabular-nums">${escapeAsHtml(user.failedAttempts)}/5</span>`;
    if (user.failedAttempts >= 5 || user.status === 'Locked') {
      attemptsText = '<span class="text-rose-600 dark:text-rose-400 font-bold inline-flex items-center gap-1 tabular-nums"><i data-lucide="lock" stroke-width="1.75" class="w-3 h-3" aria-hidden="true"></i> Locked</span>';
    }

    const isChecked = user.status === 'Active' ? 'checked' : '';
    const isToggleDisabled = (user.status === 'Locked' || user.status === 'Archived');
    const toggleDisabledAttr = isToggleDisabled ? 'disabled' : '';
    const toggleTitle = isToggleDisabled
      ? `Status locked (${user.status})`
      : (user.status === 'Active' ? 'Deactivate Account' : 'Activate Account');
    const toggleTone = isToggleDisabled ? 'amber' : (user.status === 'Active' ? 'emerald' : 'navy');
    const toggleIcon = isToggleDisabled ? 'lock' : 'power';

    const isLocked = user.status === 'Locked';
    const lockBtnTitle = isLocked ? 'Unlock Account' : 'Lock Account Access';
    const lockBtnIcon = isLocked ? 'lock-open' : 'lock';
    const lockBtnTone = isLocked ? 'emerald' : 'rose';
    const lockBtnTheme = isLocked
      ? 'as-action-btn-emerald border-emerald-500/35 bg-emerald-50/80 text-emerald-700 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 dark:border-emerald-700/60 dark:bg-emerald-950/50 dark:text-emerald-300'
      : 'as-action-btn-rose border-rose-500/35 bg-rose-50/80 text-rose-700 hover:bg-rose-600 hover:text-white hover:border-rose-600 dark:border-rose-700/60 dark:bg-rose-950/50 dark:text-rose-300';

    const isArchived = user.status === 'Archived';
    const archiveBtnTitle = isArchived ? 'Restore Profile' : 'Archive Profile';
    const archiveBtnIcon = isArchived ? 'rotate-ccw' : 'archive';
    const archiveBtnTone = isArchived ? 'emerald' : 'amber';
    const archiveBtnTheme = isArchived
      ? 'as-action-btn-emerald border-emerald-500/35 bg-emerald-50/80 text-emerald-700 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 dark:border-emerald-700/60 dark:bg-emerald-950/50 dark:text-emerald-300'
      : 'as-action-btn-amber border-amber-500/35 bg-amber-50/80 text-amber-700 hover:bg-amber-600 hover:text-white hover:border-amber-600 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-300';

    const colors = ['bg-blue-600', 'bg-indigo-600', 'bg-purple-600', 'bg-rose-600', 'bg-emerald-600', 'bg-slate-600', 'bg-amber-600'];
    const colorIndex = (user.name.charCodeAt(0) + user.name.charCodeAt(user.name.length - 1)) % colors.length;
    const avatarBg = colors[colorIndex];

    let avatarHTML = `
      <div class="h-9 w-9 rounded-none ${avatarBg} text-white font-bold flex items-center justify-center text-xs shadow-2xs border border-white/20 shrink-0">
        ${escapeAsHtml(user.initials)}
      </div>
    `;
    if (user.profile_picture && user.profile_picture !== 'default-avatar.png') {
      let pic = user.profile_picture;
      if (!pic.startsWith('http') && !pic.startsWith('data:')) {
        const bPath = window.civentralBasePath || '../../';
        pic = bPath + pic.replace(/^\/+/, '');
      }
      avatarHTML = `<img src="${escapeAsHtml(pic)}" alt="${escapeAsHtml(user.name)}" class="h-9 w-9 rounded-none object-cover border border-slate-200 dark:border-slate-700 shadow-2xs shrink-0">`;
    }

    const safeIdAttr = escapeAsHtml(String(user.id).replace(/'/g, "\\'"));
    const subtitleText = escapeAsHtml(user.id);
    const displayDept = normalizeAccountLabel(user.dept || '');
    const displayPosition = normalizeAccountLabel(user.position || 'Staff Member') || 'Staff Member';
    const displayStatus = (user.status === 'Deactivated' || user.status === 'Inactive') ? 'Inactive' : user.status;

    rowsHtml.push(`
      <tr class="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition group">
        <!-- User Details -->
        <td class="py-3 px-4 border-b border-slate-100 dark:border-slate-800/60 align-middle">
          <div class="flex items-center space-x-3">
            ${avatarHTML}
            <div class="flex flex-col min-w-0">
              <span class="font-semibold text-slate-900 dark:text-slate-100 text-xs tracking-tight leading-snug truncate">${escapeAsHtml(user.name)}</span>
              <span class="text-[11px] font-normal text-slate-500 dark:text-slate-400 truncate"><span class="font-mono">${subtitleText}</span> &bull; ${escapeAsHtml(displayPosition)}${displayDept ? ` (${escapeAsHtml(displayDept)})` : ''}</span>
            </div>
          </div>
        </td>

        <!-- Current Status Badge -->
        <td class="py-3 px-4 border-b border-slate-100 dark:border-slate-800/60 align-middle whitespace-nowrap">
          <span class="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-none border ${statusStyles} inline-flex items-center${dotPulse ? ' gap-1.5' : ''} w-fit">
            ${dotPulse}
            <span>${escapeAsHtml(displayStatus)}</span>
          </span>
        </td>

        <!-- Security Health Indicators -->
        <td class="py-3 px-4 border-b border-slate-100 dark:border-slate-800/60 align-middle space-y-1">
          <div class="flex items-center gap-1.5">
            <span class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Last Login:</span>
            <span class="font-normal font-mono text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">${escapeAsHtml(user.lastLogin)}</span>
          </div>
          <div class="flex items-center gap-1.5">
            <span class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Failed Attempts:</span>
            <span class="font-normal text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">${attemptsText}</span>
          </div>
        </td>

        <!-- Action Controls -->
        <td class="py-3 px-4 text-right whitespace-nowrap border-b border-slate-100 dark:border-slate-800/60 align-middle">
          <div class="inline-flex items-center space-x-2">
            <!-- Status Toggle Switch -->
            <label class="as-action-popover-trigger relative inline-flex items-center ${isToggleDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} select-none" aria-label="${escapeAsHtml(toggleTitle)} (${subtitleText})" data-popover-title="${escapeAsHtml(toggleTitle)}" data-popover-subtitle="${subtitleText}" data-popover-tone="${toggleTone}" data-popover-icon="${toggleIcon}">
              <input type="checkbox" ${isChecked} ${toggleDisabledAttr} onchange="if(typeof handleStatusToggle === 'function') handleStatusToggle('${safeIdAttr}', this)" class="sr-only peer">
              <div class="w-8 h-4.5 bg-slate-200 dark:bg-slate-700 rounded-full peer peer-focus-visible:ring-2 peer-focus-visible:ring-[#1E3A8A]/40 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 dark:after:border-slate-600 after:border after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-emerald-500"></div>
            </label>

            <!-- Lock/Unlock toggle button -->
            <button type="button" onclick="if(typeof triggerLockToggle === 'function') triggerLockToggle('${safeIdAttr}')" aria-label="${escapeAsHtml(lockBtnTitle)} (${subtitleText})" data-popover-title="${escapeAsHtml(lockBtnTitle)}" data-popover-subtitle="${subtitleText}" data-popover-tone="${lockBtnTone}" data-popover-icon="${lockBtnIcon}" class="as-action-popover-trigger w-7 h-7 flex items-center justify-center border rounded-none transition cursor-pointer shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40 ${lockBtnTheme}">
              <i data-lucide="${lockBtnIcon}" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
            </button>

            <!-- Archive/Restore toggle button -->
            <button type="button" onclick="if(typeof triggerArchiveToggle === 'function') triggerArchiveToggle('${safeIdAttr}')" aria-label="${escapeAsHtml(archiveBtnTitle)} (${subtitleText})" data-popover-title="${escapeAsHtml(archiveBtnTitle)}" data-popover-subtitle="${subtitleText}" data-popover-tone="${archiveBtnTone}" data-popover-icon="${archiveBtnIcon}" class="as-action-popover-trigger w-7 h-7 flex items-center justify-center border rounded-none transition cursor-pointer shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40 ${archiveBtnTheme}">
              <i data-lucide="${archiveBtnIcon}" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
            </button>
          </div>
        </td>
      </tr>
    `);
  });

  tbody.innerHTML = rowsHtml.join('');
  if (window.initLucideIcons) window.initLucideIcons(tbody);
  initAccountStatusPopovers();

  const pagText = document.getElementById('statusPaginationText');
  if (pagText) {
    pagText.innerHTML = `Showing <span class="font-semibold text-slate-700 dark:text-slate-200">${startIndex + 1}</span> to <span class="font-semibold text-slate-700 dark:text-slate-200">${endIndex}</span> of <span class="font-semibold text-slate-700 dark:text-slate-200">${totalItems}</span> records`;
  }
  renderAccountPaginationControls(totalItems, totalPages, currentAccountPage);
}

// RENDER ACCOUNT STATUS PAGINATION CONTROLS
function renderAccountPaginationControls(totalItems, totalPages, currentPage) {
  const container = document.getElementById('statusPaginationControls');
  if (!container) return;

  const isPrevDisabled = currentPage <= 1 || totalItems === 0;
  const isNextDisabled = currentPage >= totalPages || totalItems === 0;

  let html = `
    <!-- Previous Button -->
    <button type="button" class="${isPrevDisabled ? 'px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed inline-flex items-center justify-center' : 'px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 transition cursor-pointer inline-flex items-center justify-center'}" 
            ${isPrevDisabled ? 'disabled' : ''} onclick="window.changeAccountStatusPage(${currentPage - 1})" aria-label="Previous Page">
      <i data-lucide="chevron-left" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
    </button>
  `;

  if (totalItems === 0) {
    html += `
      <button type="button" class="px-3.5 py-1.5 text-xs font-bold text-[#1E3A8A] dark:text-[#93C5FD] bg-[#EFF6FF] dark:bg-sky-950/50 border border-[#1E3A8A]/35 dark:border-[#93C5FD]/40 z-10 cursor-default" disabled>1</button>
    `;
  } else {
    let pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else if (currentPage <= 4) {
      pages = [1, 2, 3, 4, 5, '...', totalPages];
    } else if (currentPage >= totalPages - 3) {
      pages = [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    } else {
      pages = [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
    }

    pages.forEach(p => {
      if (p === '...') {
        html += `<span class="px-3.5 py-1.5 text-xs font-medium text-slate-400 dark:text-slate-500 border-l border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 select-none">...</span>`;
      } else if (p === currentPage) {
        html += `<button type="button" class="px-3.5 py-1.5 text-xs font-bold text-[#1E3A8A] dark:text-[#93C5FD] bg-[#EFF6FF] dark:bg-sky-950/50 border border-[#1E3A8A]/35 dark:border-[#93C5FD]/40 z-10 cursor-default" aria-current="page">${p}</button>`;
      } else {
        html += `<button type="button" class="px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 border-l border-slate-200 dark:border-slate-700 transition cursor-pointer" onclick="window.changeAccountStatusPage(${p})">${p}</button>`;
      }
    });
  }

  html += `
    <!-- Next Button -->
    <button type="button" class="${isNextDisabled ? 'px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed border-l border-slate-200 dark:border-slate-700 inline-flex items-center justify-center' : 'px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 border-l border-slate-200 dark:border-slate-700 transition cursor-pointer inline-flex items-center justify-center'}" 
            ${isNextDisabled ? 'disabled' : ''} onclick="window.changeAccountStatusPage(${currentPage + 1})" aria-label="Next Page">
      <i data-lucide="chevron-right" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
    </button>
  `;

  container.innerHTML = html;
  if (window.initLucideIcons) window.initLucideIcons(container);
}

// UPDATE FILTER COUNTS
function updateCounts() {
  const all = accountUsers.length;
  const active = accountUsers.filter(u => u.status === 'Active').length;
  const deactivated = accountUsers.filter(u => u.status === 'Deactivated' || u.status === 'Inactive').length;
  const locked = accountUsers.filter(u => u.status === 'Locked').length;
  const archived = accountUsers.filter(u => u.status === 'Archived').length;

  const countAll = document.getElementById('tabCountAll');
  const countActive = document.getElementById('tabCountActive');
  const countDeactivated = document.getElementById('tabCountDeactivated');
  const countLocked = document.getElementById('tabCountLocked');
  const countArchived = document.getElementById('tabCountArchived');

  if (countAll) countAll.innerText = all;
  if (countActive) countActive.innerText = active;
  if (countDeactivated) countDeactivated.innerText = deactivated;
  if (countLocked) countLocked.innerText = locked;
  if (countArchived) countArchived.innerText = archived;
}

// EXPORT TO CSV
function exportStatusList() {
  const searchInput = document.getElementById('statusSearchInput');
  const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
  const activeTab = window.activeStatusTab;

  let csvContent = "data:text/csv;charset=utf-8,";
  csvContent += "Employee ID,Full Name,Email Address,Department,Position,Operational Status,Last Authentication,Failed Counters\r\n";

  const filtered = accountUsers.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(query) ||
                          user.email.toLowerCase().includes(query) ||
                          user.id.toLowerCase().includes(query) ||
                          user.dept.toLowerCase().includes(query) ||
                          user.position.toLowerCase().includes(query);
    let matchesTab = true;
    if (activeTab !== 'all') {
      if (activeTab === 'Deactivated') {
        matchesTab = user.status === 'Deactivated' || user.status === 'Inactive';
      } else {
        matchesTab = user.status === activeTab;
      }
    }
    return matchesSearch && matchesTab;
  });

  filtered.forEach(user => {
    const dept = normalizeAccountLabel(user.dept || '');
    const pos = normalizeAccountLabel(user.position || '');
    const row = `"${user.id}","${user.name}","${user.email}","${dept}","${pos}","${user.status}","${user.lastLogin}","${user.failedAttempts}"`;
    csvContent += row + "\r\n";
  });

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `LGU_Account_Status_Roster_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);

  link.click();
  document.body.removeChild(link);

  try {
    fetch('../../api/employee/audit-logs.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      keepalive: true,
      body: JSON.stringify({
        action: 'CSV Report Exported',
        target_table: 'users',
        description: `Exported ${filtered.length} account status record(s) to CSV.`,
        status: 'Success',
        context_json: { event_type: 'activity', no_change: true, format: 'CSV', record_count: filtered.length }
      })
    }).catch(() => {});
  } catch (_) {}

  if (typeof showToast === 'function') showToast(`Successfully compiled and exported ${filtered.length} credentials records.`);
}

window.renderTable = renderTable;
window.updateCounts = updateCounts;
window.exportStatusList = exportStatusList;
