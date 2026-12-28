// TOGGLE DEACTIVATE
async function handleStatusToggle(userId, toggleInput) {
  const user = accountUsers.find(u => u.id === userId);
  if (!user) return;

  if (toggleInput.checked) {
    if (typeof updateUserStatusAPI === 'function') {
        const ok = await updateUserStatusAPI(userId, 'Active', 0);
        if (ok) {
        if (typeof showToast === 'function') showToast(`Operational access re-established for ${user.name}`);
        } else {
        toggleInput.checked = false;
        }
    }
  } else {
    toggleInput.checked = true;
    window.pendingActionUser = userId;
    const msg = document.getElementById('deactivateMessage');
    if (msg) msg.innerText = `Are you sure you want to deactivate ${user.name}'s account? The user will immediately be barred from active session ports.`;
    if (typeof openModal === 'function') openModal('deactivateModal');
  }
}

async function executeDeactivate() {
  const user = accountUsers.find(u => u.id === window.pendingActionUser);
  if (user) {
    if (typeof updateUserStatusAPI === 'function') {
        const ok = await updateUserStatusAPI(window.pendingActionUser, 'Deactivated');
        if (ok && typeof showToast === 'function') {
            showToast(`Operational credentials deactivated for ${user.name}`);
        }
    }
  }
  if (typeof closeModal === 'function') closeModal('deactivateModal');
}

// LOCK/UNLOCK MODAL TRIGGERS
function triggerLockToggle(userId) {
  const user = accountUsers.find(u => u.id === userId);
  if (!user) return;

  if (user.status === 'Archived') {
    if (typeof showToast === 'function') showToast(`Cannot lock/unlock archived staff profile. Please restore profile first.`, true);
    return;
  }

  window.pendingActionUser = userId;
  const mTitle = document.getElementById('lockModalTitle');
  const headerSlot = document.getElementById('lockModalHeaderIconSlot');
  const mHeader = document.getElementById('lockMessageHeader');
  const mMsg = document.getElementById('lockModalMessage');
  const mConfirm = document.getElementById('lockModalConfirmBtn');
  const iconBox = document.getElementById('lockModalStatusIconBox');

  if (user.status === 'Locked') {
    if (mTitle) mTitle.innerText = "Unlock Account";
    if (headerSlot) {
      headerSlot.className = "h-7 w-7 rounded-none bg-[#EFF6FF] dark:bg-[#1E3A8A]/30 border border-[#BFDBFE] dark:border-[#1E3A8A]/60 text-[#1E3A8A] dark:text-[#93C5FD] flex items-center justify-center shrink-0";
      headerSlot.innerHTML = '<i data-lucide="lock-open" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>';
    }
    if (mHeader) mHeader.innerText = `Unlock ${user.name}'s Access?`;
    if (mMsg) mMsg.innerText = "Unlocking this account immediately resets the failed login attempts counter back to 0/5, restoring validation access keycards.";
    if (mConfirm) {
      mConfirm.innerText = "Unlock Access";
      mConfirm.className = "bg-[#1E3A8A] hover:bg-[#1D4ED8] dark:bg-[#1E3A8A] dark:hover:bg-[#1D4ED8] border border-[#1E3A8A] dark:border-[#1E3A8A] text-white px-4 py-2 rounded-none text-xs font-semibold transition cursor-pointer shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/40";
    }
    if (iconBox) {
      iconBox.className = "h-10 w-10 rounded-none bg-[#EFF6FF] dark:bg-[#1E3A8A]/30 border border-[#BFDBFE] dark:border-[#1E3A8A]/60 flex items-center justify-center text-[#1E3A8A] dark:text-[#93C5FD] shrink-0";
      iconBox.innerHTML = '<i data-lucide="shield-check" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>';
    }
  } else {
    if (mTitle) mTitle.innerText = "Lock Account Access";
    if (headerSlot) {
      headerSlot.className = "h-7 w-7 rounded-none bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0";
      headerSlot.innerHTML = '<i data-lucide="lock" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>';
    }
    if (mHeader) mHeader.innerText = `Lock ${user.name}'s Credentials?`;
    if (mMsg) mMsg.innerText = "Suspending this account places an administrative lock. The user will be prohibited from logging in until manually unlocked.";
    if (mConfirm) {
      mConfirm.innerText = "Lock Account";
      mConfirm.className = "bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-none text-xs font-bold transition cursor-pointer shadow-2xs";
    }
    if (iconBox) {
      iconBox.className = "h-10 w-10 rounded-none bg-rose-50 dark:bg-rose-950/50 border border-rose-200/80 dark:border-rose-800/60 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0";
      iconBox.innerHTML = '<i data-lucide="shield-alert" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>';
    }
  }

  const lockModalEl = document.getElementById('lockModal');
  if (lockModalEl && window.initLucideIcons) window.initLucideIcons(lockModalEl);
  if (typeof openModal === 'function') openModal('lockModal');
}

async function executeLockToggle() {
  const user = accountUsers.find(u => u.id === window.pendingActionUser);
  if (user && typeof updateUserStatusAPI === 'function') {
    if (user.status === 'Locked') {
      const ok = await updateUserStatusAPI(window.pendingActionUser, 'Active', 0);
      if (ok && typeof showToast === 'function') showToast(`Credential security locks cleared. Access restored for ${user.name}`);
    } else {
      const ok = await updateUserStatusAPI(window.pendingActionUser, 'Locked', 5);
      if (ok && typeof showToast === 'function') showToast(`Administrative credential suspension lock applied to ${user.name}`);
    }
  }
  if (typeof closeModal === 'function') closeModal('lockModal');
}

// ARCHIVE/RESTORE MODAL TRIGGERS
function triggerArchiveToggle(userId) {
  const user = accountUsers.find(u => u.id === userId);
  if (!user) return;

  window.pendingActionUser = userId;
  const mTitle = document.getElementById('archiveModalTitle');
  const headerSlot = document.getElementById('archiveModalHeaderIconSlot');
  const mHeader = document.getElementById('archiveMessageHeader');
  const mMsg = document.getElementById('archiveModalMessage');
  const mConfirm = document.getElementById('archiveModalConfirmBtn');
  const iconBox = document.getElementById('archiveModalIconBox');

  if (user.status === 'Archived') {
    if (mTitle) mTitle.innerText = "Restore Profile";
    if (headerSlot) {
      headerSlot.className = "h-7 w-7 rounded-none bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0";
      headerSlot.innerHTML = '<i data-lucide="rotate-ccw" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>';
    }
    if (mHeader) mHeader.innerText = `Restore ${user.name}'s Profile?`;
    if (mMsg) mMsg.innerText = `Are you sure you want to restore this profile from archives? This will return the staff directory record to active status.`;
    if (mConfirm) {
      mConfirm.innerText = "Confirm Restore";
      mConfirm.className = "bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-none text-xs font-medium transition cursor-pointer shadow-2xs focus:outline-none focus:ring-2 focus:ring-emerald-500/40";
    }
    if (iconBox) {
      iconBox.className = "h-10 w-10 rounded-none bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0";
      iconBox.innerHTML = '<i data-lucide="check-circle-2" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>';
    }
  } else {
    if (mTitle) mTitle.innerText = "Archive Staff Profile";
    if (headerSlot) {
      headerSlot.className = "h-7 w-7 rounded-none bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0";
      headerSlot.innerHTML = '<i data-lucide="archive" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>';
    }
    if (mHeader) mHeader.innerText = `Archive ${user.name}'s Profile?`;
    if (mMsg) mMsg.innerText = `Warning: Archiving soft-deletes this user from main roster indexes. All active terminal sessions terminate instantly. Records remain logged.`;
    if (mConfirm) {
      mConfirm.innerText = "Confirm Archive";
      mConfirm.className = "bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-none text-xs font-bold transition cursor-pointer shadow-2xs";
    }
    if (iconBox) {
      iconBox.className = "h-10 w-10 rounded-none bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800/60 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0";
      iconBox.innerHTML = '<i data-lucide="info" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>';
    }
  }

  const archiveModalEl = document.getElementById('archiveModal');
  if (archiveModalEl && window.initLucideIcons) window.initLucideIcons(archiveModalEl);
  if (typeof openModal === 'function') openModal('archiveModal');
}

async function executeArchiveToggle() {
  const user = accountUsers.find(u => u.id === window.pendingActionUser);
  if (user && typeof updateUserStatusAPI === 'function') {
    if (user.status === 'Archived') {
      const ok = await updateUserStatusAPI(window.pendingActionUser, 'Active');
      if (ok && typeof showToast === 'function') showToast(`Staff profile index restored successfully for ${user.name}`);
    } else {
      const ok = await updateUserStatusAPI(window.pendingActionUser, 'Archived');
      if (ok && typeof showToast === 'function') showToast(`Operational staff roster archived for ${user.name}`);
    }
  }
  if (typeof closeModal === 'function') closeModal('archiveModal');
}
