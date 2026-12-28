// CITIZEN DIRECTORY MODALS (collision-safe cdOpenModal / cdCloseModal)

function resolveCitizenDirCardId(id) {
  if (id === 'viewCitizenModal') return 'viewCitizenModalCard';
  if (id === 'resetCitizenModal') return 'resetCitizenModalCard';
  if (id === 'lockCitizenModal') return 'lockCitizenModalCard';
  return null;
}

function cdOpenModal(id) {
  if (!id || typeof id !== 'string') return;
  if (typeof window.hideCitizenPopovers === 'function') window.hideCitizenPopovers();
  if (typeof window.closeAllCitizenDropdowns === 'function') window.closeAllCitizenDropdowns();

  const modal = document.getElementById(id);
  if (!modal || !modal.classList) return;
  const cardId = resolveCitizenDirCardId(id);
  const card = cardId ? document.getElementById(cardId) : modal.querySelector('.transform');

  modal.classList.remove('opacity-0', 'pointer-events-none');
  modal.classList.add('opacity-100', 'pointer-events-auto');
  if (card && card.classList) {
    card.classList.remove('scale-95', 'opacity-0');
    card.classList.add('scale-100', 'opacity-100');
  }

  if (typeof window.initCitizenLucideIcons === 'function') window.initCitizenLucideIcons(modal);
}

function cdCloseModal(id) {
  if (!id || typeof id !== 'string') return;
  if (typeof window.closeAllCitizenDropdowns === 'function') window.closeAllCitizenDropdowns();

  const modal = document.getElementById(id);
  if (!modal || !modal.classList) return;
  const cardId = resolveCitizenDirCardId(id);
  const card = cardId ? document.getElementById(cardId) : modal.querySelector('.transform');

  modal.classList.remove('opacity-100', 'pointer-events-auto');
  modal.classList.add('opacity-0', 'pointer-events-none');
  if (card && card.classList) {
    card.classList.remove('scale-100', 'opacity-100');
    card.classList.add('scale-95', 'opacity-0');
  }
}

window.cdOpenModal = cdOpenModal;
window.cdCloseModal = cdCloseModal;
window.openModal = cdOpenModal;
window.closeModal = cdCloseModal;

function openViewModal(citId) {
  const cit = mockCitizens.find((c) => c.id === citId);
  if (!cit) return;

  const norm = typeof window.normalizeCitizenLabel === 'function' ? window.normalizeCitizenLabel : (s) => s;
  const viewName = document.getElementById('viewName');
  const viewId = document.getElementById('viewId');
  if (viewName) viewName.innerText = norm(cit.name || '—');
  if (viewId) viewId.innerText = cit.id || '—';

  const rawDate = cit.regDate ? new Date(cit.regDate) : null;
  const options = { month: 'short', day: 'numeric', year: 'numeric' };

  const viewRegDate = document.getElementById('viewRegDate');
  const viewLastLogin = document.getElementById('viewLastLogin');
  if (viewRegDate) viewRegDate.innerText = (rawDate && !Number.isNaN(rawDate.getTime())) ? rawDate.toLocaleDateString('en-US', options) : (cit.regDate || '—');
  if (viewLastLogin) viewLastLogin.innerText = cit.lastLogin || '—';

  const sBadge = document.getElementById('viewStatusBadge');
  if (sBadge) {
    sBadge.innerText = cit.status || 'Active';
    if (cit.status === 'Active') {
      sBadge.className = 'text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-none border bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60';
    } else if (cit.status === 'Inactive') {
      sBadge.className = 'text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-none border bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700';
    } else {
      sBadge.className = 'text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-none border bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60';
    }
  }

  const styleService = (statusStr) => {
    if (statusStr === 'Active') return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60';
    if (statusStr === 'Pending') return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60';
    if (statusStr === 'Expired') return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60';
    return 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700';
  };

  const services = cit.services || {};
  const cardScholarship = document.getElementById('serviceScholarship');
  const cardPermit = document.getElementById('servicePermit');
  const cardWelfare = document.getElementById('serviceWelfare');

  if (cardScholarship) {
    cardScholarship.innerText = services.scholarship || 'No App';
    cardScholarship.className = `text-[10px] font-bold tracking-wide px-2 py-0.5 rounded-none border self-start ${styleService(services.scholarship)}`;
  }
  if (cardPermit) {
    cardPermit.innerText = services.permit || 'No App';
    cardPermit.className = `text-[10px] font-bold tracking-wide px-2 py-0.5 rounded-none border self-start ${styleService(services.permit)}`;
  }
  if (cardWelfare) {
    cardWelfare.innerText = services.welfare || 'No App';
    cardWelfare.className = `text-[10px] font-bold tracking-wide px-2 py-0.5 rounded-none border self-start ${styleService(services.welfare)}`;
  }

  cdOpenModal('viewCitizenModal');
}

function openResetModal(citId) {
  const cit = mockCitizens.find((c) => c.id === citId);
  if (!cit) return;

  window.pendingCitizenId = citId;
  const resetConfirmText = document.getElementById('resetConfirmText');
  const tempCitizenPass = document.getElementById('tempCitizenPass');

  const norm = typeof window.normalizeCitizenLabel === 'function' ? window.normalizeCitizenLabel : (s) => s;
  const citizenName = norm(cit.name || 'this citizen');
  const citizenId = cit.id || citId;
  if (resetConfirmText) resetConfirmText.innerText = `Are you sure you want to reset credentials for ${citizenName} (${citizenId})?`;
  if (tempCitizenPass) tempCitizenPass.value = '';

  cdOpenModal('resetCitizenModal');
}

function generateCitizenPassword() {
  const code = Math.floor(1000 + Math.random() * 9000);
  const newPass = `CiventralCiv#${code}`;
  const tempCitizenPass = document.getElementById('tempCitizenPass');
  if (tempCitizenPass) tempCitizenPass.value = newPass;
  if (typeof showToast === 'function') showToast('Temporary security password successfully generated.');
}

function copyCitizenPass() {
  const passEl = document.getElementById('tempCitizenPass');
  if (!passEl) return;
  if (passEl.value === '') {
    if (typeof showToast === 'function') showToast('Please generate a password first.', true);
    return;
  }
  passEl.select();
  navigator.clipboard.writeText(passEl.value);
  if (typeof showToast === 'function') showToast('Temporary password copied to clipboard.');
}

function openLockModal(citId) {
  const cit = mockCitizens.find((c) => c.id === citId);
  if (!cit) return;

  window.pendingCitizenId = citId;
  const lockCitizenIdRef = document.getElementById('lockCitizenIdRef');
  if (lockCitizenIdRef) lockCitizenIdRef.value = citId;

  const mTitle = document.getElementById('lockModalTitle');
  const mHeader = document.getElementById('lockModalHeader');
  const mText = document.getElementById('lockModalText');
  const mConfirm = document.getElementById('lockModalSubmitBtn');
  const headerIconBox = document.getElementById('lockModalHeaderIconBox');
  const iconBox = document.getElementById('lockIconBox');
  const reasonContainer = document.getElementById('lockReasonContainer');

  const norm = typeof window.normalizeCitizenLabel === 'function' ? window.normalizeCitizenLabel : (s) => s;
  const citizenName = norm(cit.name || 'this citizen');
  const citizenId = cit.id || citId;

  if (cit.status === 'Locked') {
    if (mTitle) mTitle.innerText = 'Unlock Citizen Credentials';
    if (mHeader) mHeader.innerText = 'Place Access Clearance?';
    if (mText) mText.innerText = `Confirm unlocking ${citizenName} (${citizenId})'s profile. This immediately clears verification blocks.`;
    if (mConfirm) {
      mConfirm.innerText = 'Unlock Account';
      mConfirm.className = 'cit-modal-submit-navy bg-[#1E3A8A] hover:bg-[#1D4ED8] border border-[#1E3A8A] text-white px-4 py-2 rounded-none text-xs font-semibold transition cursor-pointer';
    }
    if (headerIconBox) {
      headerIconBox.className = 'h-8 w-8 rounded-none bg-blue-50 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/60 flex items-center justify-center text-[#1E3A8A] dark:text-blue-300 shrink-0';
      headerIconBox.innerHTML = '<i id="lockModalIcon" data-lucide="lock-open" stroke-width="1.75" class="w-4 h-4"></i>';
    }
    if (iconBox) {
      iconBox.className = 'h-10 w-10 rounded-none bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 flex items-center justify-center text-[#1E3A8A] dark:text-blue-300 shrink-0';
      iconBox.innerHTML = '<i data-lucide="lock-open" stroke-width="1.75" class="w-4.5 h-4.5"></i>';
    }
    if (reasonContainer) reasonContainer.classList.add('hidden');
  } else {
    if (mTitle) mTitle.innerText = 'Lock Citizen Credentials';
    if (mHeader) mHeader.innerText = 'Place Security Access Block?';
    if (mText) mText.innerText = `Confirm locking ${citizenName} (${citizenId})'s profile. This prevents verification logins immediately.`;
    if (mConfirm) {
      mConfirm.innerText = 'Lock Account';
      mConfirm.className = 'bg-rose-600 hover:bg-rose-700 border border-rose-600 text-white px-4 py-2 rounded-none text-xs font-semibold transition cursor-pointer';
    }
    if (headerIconBox) {
      headerIconBox.className = 'h-8 w-8 rounded-none bg-rose-50 dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-800/60 flex items-center justify-center text-rose-600 dark:text-rose-300 shrink-0';
      headerIconBox.innerHTML = '<i id="lockModalIcon" data-lucide="lock" stroke-width="1.75" class="w-4 h-4"></i>';
    }
    if (iconBox) {
      iconBox.className = 'h-10 w-10 rounded-none bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 flex items-center justify-center text-rose-600 dark:text-rose-300 shrink-0';
      iconBox.innerHTML = '<i data-lucide="lock" stroke-width="1.75" class="w-4.5 h-4.5"></i>';
    }
    if (reasonContainer) reasonContainer.classList.remove('hidden');
  }

  cdOpenModal('lockCitizenModal');
}

window.openViewModal = openViewModal;
window.openResetModal = openResetModal;
window.generateCitizenPassword = generateCitizenPassword;
window.copyCitizenPass = copyCitizenPass;
window.openLockModal = openLockModal;
