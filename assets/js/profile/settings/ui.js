// Settings UI
// Responsible for DOM manipulation and updating the user interface for settings

function formatMemberSinceDate(dateStr) {
  if (!dateStr) return '—';
  const raw = String(dateStr).trim();
  if (!raw || raw.toLowerCase() === 'null' || raw.startsWith('0000-00-00')) {
    return '—';
  }
  try {
    const normalized = raw.replace(/^(\d{4}-\d{2}-\d{2})\s+/, '$1T');
    const d = new Date(normalized);
    if (isNaN(d.getTime())) return raw;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch (e) {
    return raw;
  }
}

function revealSettingsPanels() {
  const pairs = [
    ['accountSkeletonState', 'accountRealContent'],
    ['securitySkeletonState', 'securityRealContent'],
    ['preferencesSkeletonState', 'preferencesRealContent']
  ];

  pairs.forEach(function ([skeletonId, realId]) {
    const sk = document.getElementById(skeletonId);
    const real = document.getElementById(realId);
    if (sk) sk.classList.add('hidden');
    if (real) real.classList.remove('hidden');
  });

  if (typeof syncThemeCardsUI === 'function') {
    syncThemeCardsUI();
  }
  if (typeof window.initLucideIcons === 'function') {
    window.initLucideIcons(document);
  }
}

function buildDefaultAvatarUri(name) {
  if (typeof buildLocalAvatarDataUri === 'function') {
    return buildLocalAvatarDataUri(name);
  }
  const parts = String(name || 'User').trim().split(/\s+/).filter(Boolean);
  const initials = (parts.length >= 2 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0] || 'U').slice(0, 2)).toUpperCase();
  const safe = initials.replace(/[^A-Z0-9]/g, '') || 'U';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" fill="#1E3A8A"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="Inter,sans-serif" font-size="52" font-weight="700">${safe}</text></svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

function handleSettingsFetchError(errorMessage = 'Unable to load your account profile details.') {
  const avatarImg = document.getElementById('avatarPreview');
  if (avatarImg) {
    avatarImg.src = buildDefaultAvatarUri('User');
  }

  const textFallbacks = {
    sidebarName: 'Unavailable',
    sidebarRole: '—',
    summaryEmpId: '—',
    summaryRole: '—',
    summaryDept: '—',
    summaryMemberSince: '—',
    profileLastLogin: '—',
    profileTotalLogins: '—'
  };

  Object.keys(textFallbacks).forEach(function (id) {
    const el = document.getElementById(id);
    if (el) el.innerText = textFallbacks[id];
  });

  ['fieldFullName', 'fieldPhone', 'fieldEmail', 'fieldPosition'].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) {
      el.value = '';
      el.placeholder = 'Unavailable';
    }
  });

  let banner = document.getElementById('settingsFetchErrorBanner');
  if (!banner) {
    const acctReal = document.getElementById('accountRealContent');
    if (acctReal) {
      banner = document.createElement('div');
      banner.id = 'settingsFetchErrorBanner';
      banner.className = 'mb-4 border border-rose-200 dark:border-rose-800/70 bg-rose-50/80 dark:bg-rose-950/30 rounded-none p-3.5 flex items-center justify-between gap-3 text-xs';
      acctReal.insertBefore(banner, acctReal.firstChild);
    }
  }
  if (banner) {
    banner.classList.remove('hidden');
    banner.innerHTML = '';
    const msgWrap = document.createElement('div');
    msgWrap.className = 'flex items-center gap-2 text-rose-800 dark:text-rose-200 font-medium';
    msgWrap.innerHTML = '<i data-lucide="alert-circle" class="w-4 h-4 shrink-0"></i><span></span>';
    msgWrap.querySelector('span').textContent = errorMessage;

    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'px-3 py-1 bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-700 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-200 font-semibold rounded-none text-[11px] cursor-pointer shrink-0';
    retryBtn.textContent = 'Retry';
    retryBtn.addEventListener('click', function () {
      if (typeof fetchProfileData === 'function') fetchProfileData();
    });

    banner.appendChild(msgWrap);
    banner.appendChild(retryBtn);
  }

  revealSettingsPanels();
}

function populateProfileUI() {
  if (!userProfile) {
    handleSettingsFetchError();
    return;
  }

  const fullName = userProfile.full_name || [userProfile.first_name, userProfile.last_name].filter(Boolean).join(' ') || '';
  if (!userProfile.full_name && fullName) {
    userProfile.full_name = fullName;
  }

  const displayName = fullName || 'User';
  const defaultAvatar = buildDefaultAvatarUri(displayName);

  const avatarImg = document.getElementById('avatarPreview');
  if (avatarImg) {
    let pic = userProfile.profile_picture || 'default-avatar.png';
    if (pic !== 'default-avatar.png' && !pic.startsWith('http') && !pic.startsWith('data:')) {
      const bPath = window.civentralBasePath || '../../';
      pic = bPath + pic.replace(/^\/+/, '');
    } else if (pic === 'default-avatar.png') {
      pic = defaultAvatar;
    }
    avatarImg.src = pic;
  }

  const sName = document.getElementById('sidebarName');
  if (sName) sName.innerText = fullName || '—';

  const roleDisplay = (userProfile.role_name || userProfile.role || '').trim() || '—';
  const sRole = document.getElementById('sidebarRole');
  if (sRole) sRole.innerText = roleDisplay;

  const sumEmpId = document.getElementById('summaryEmpId');
  if (sumEmpId) sumEmpId.innerText = userProfile.employee_id || userProfile.emp_id || '—';

  const sumRole = document.getElementById('summaryRole');
  if (sumRole) sumRole.innerText = roleDisplay;

  const sumDept = document.getElementById('summaryDept');
  if (sumDept) sumDept.innerText = (userProfile.department_name || userProfile.department || '').trim() || '—';

  const rawMemberSince = userProfile.member_since
    || userProfile.created_date
    || userProfile.created_at
    || userProfile.hire_date
    || userProfile.date_hired
    || userProfile.joined_at
    || userProfile.date_created
    || userProfile.created_on;
  const sumMemberSince = document.getElementById('summaryMemberSince');
  if (sumMemberSince) sumMemberSince.innerText = formatMemberSinceDate(rawMemberSince);

  const fName = document.getElementById('fieldFullName');
  if (fName) {
    fName.value = fullName;
    fName.placeholder = 'Full Name';
  }

  const fPhone = document.getElementById('fieldPhone');
  if (fPhone) {
    fPhone.value = userProfile.mobile_number || userProfile.phone || userProfile.contact_number || '';
    fPhone.placeholder = '+63 9XX XXX XXXX';
  }

  const fEmail = document.getElementById('fieldEmail');
  if (fEmail) {
    fEmail.value = userProfile.email || '';
    fEmail.placeholder = 'name@civentral.gov.ph';
  }

  const fPosition = document.getElementById('fieldPosition');
  if (fPosition) {
    fPosition.value = userProfile.position_name || userProfile.position || '';
    fPosition.placeholder = 'e.g. Department Head, IT Officer';
  }

  const pLastLogin = document.getElementById('profileLastLogin');
  if (pLastLogin) {
    const lastLogin = userProfile.last_login && userProfile.last_login !== 'N/A' ? userProfile.last_login : 'Active Now';
    pLastLogin.innerText = lastLogin;
  }

  const pTotalLogins = document.getElementById('profileTotalLogins');
  if (pTotalLogins) {
    const count = Number(userProfile.total_logins || 0);
    pTotalLogins.innerText = count > 0 ? `${count} ${count === 1 ? 'Login' : 'Logins'}` : '1 Login';
  }

  revealSettingsPanels();
}

function discardChanges() {
  if (userProfile) {
    populateProfileUI();
  }
  currentAvatarBase64 = null;
  const avatarInput = document.getElementById('avatarFileInput');
  if (avatarInput) avatarInput.value = '';
  if (typeof showToast === 'function') {
    showToast('All fields restored to last saved values.', 'info', 'Changes Discarded');
  }
}

function switchSettingsTab(tabName) {
  const tabs = ['account', 'security', 'preferences'];
  if (!tabs.includes(tabName)) tabName = 'account';

  tabs.forEach(function (tab) {
    const pane = document.getElementById('tab-' + tab);
    const navBtn = document.getElementById('navTab' + tab.charAt(0).toUpperCase() + tab.slice(1));

    if (pane) {
      if (tab === tabName) {
        pane.classList.remove('hidden');
      } else {
        pane.classList.add('hidden');
      }
    }

    if (navBtn) {
      if (tab === tabName) {
        navBtn.className = 'settings-nav-item is-active w-full text-left px-4 py-3 flex items-start gap-3 transition cursor-pointer rounded-none border-l-2 bg-[#EFF6FF] dark:bg-[#172554]/40 text-[#1E3A8A] dark:text-[#93C5FD] border-l-[#1E3A8A] dark:border-l-[#93C5FD] font-bold';
      } else {
        navBtn.className = 'settings-nav-item w-full text-left px-4 py-3 flex items-start gap-3 transition cursor-pointer rounded-none border-l-2 border-l-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white';
      }
    }
  });

  if (typeof window.initLucideIcons === 'function') {
    window.initLucideIcons(document);
  }

  try {
    const url = new URL(window.location);
    url.searchParams.set('tab', tabName);
    window.history.replaceState({}, '', url);
  } catch (e) {}
}

function initPasswordChecklistVisibility() {
  const newPwInput = document.getElementById('newPassword');
  const checksBox = document.getElementById('liveValidationChecksBox');
  if (!newPwInput || !checksBox || newPwInput.dataset.checklistBound === '1') return;
  newPwInput.dataset.checklistBound = '1';

  const setExpanded = function (expanded) {
    if (expanded) {
      checksBox.classList.add('is-expanded');
      checksBox.setAttribute('aria-hidden', 'false');
    } else {
      checksBox.classList.remove('is-expanded');
      checksBox.setAttribute('aria-hidden', 'true');
    }
  };

  setExpanded(newPwInput.value.length > 0);

  newPwInput.addEventListener('focus', function () { setExpanded(true); });
  newPwInput.addEventListener('input', function () { setExpanded(true); });
  newPwInput.addEventListener('blur', function () {
    if (newPwInput.value.length === 0) {
      setExpanded(false);
    }
  });
}

function initSettingsTabs() {
  const params = new URLSearchParams(window.location.search);
  const activeTab = params.get('tab') || (window.location.hash ? window.location.hash.replace('#', '') : 'account');
  switchSettingsTab(activeTab);

  if (!window.__settingsTabPopstateBound) {
    window.__settingsTabPopstateBound = true;
    window.addEventListener('popstate', function () {
      const p = new URLSearchParams(window.location.search);
      switchSettingsTab(p.get('tab') || 'account');
    });
  }
}

window.switchSettingsTab = switchSettingsTab;
window.initSettingsTabs = initSettingsTabs;
window.initPasswordChecklistVisibility = initPasswordChecklistVisibility;
