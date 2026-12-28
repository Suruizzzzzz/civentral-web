// CITIZEN ACCOUNT EVENTS

function triggerStateChange(citId, selectEl) {
  const action = selectEl ? selectEl.value : '';
  if (!action) return;

  const cit = ctrlCitizens.find((c) => c.id === citId);
  if (!cit) return;

  const norm = typeof window.normalizeCitizenLabel === 'function' ? window.normalizeCitizenLabel : (s) => s;
  const mTargetId = document.getElementById('stateTargetId');
  const mTargetAction = document.getElementById('stateTargetAction');
  const mReason = document.getElementById('stateReason');

  if (mTargetId) mTargetId.value = citId;
  if (mTargetAction) mTargetAction.value = action;
  if (mReason) mReason.value = '';

  const mTitle = document.getElementById('stateModalTitle');
  const mHeader = document.getElementById('stateHeader');
  const mText = document.getElementById('stateText');
  const confirmBtn = document.getElementById('stateConfirmBtn');
  const headerIconBox = document.getElementById('stateHeaderIconBox');
  const iconBox = document.getElementById('stateIconBox');

  if (mTitle) mTitle.innerText = `${action} Citizen Credentials`;
  if (mHeader) mHeader.innerText = `${action} ${norm(cit.name)}'s Profile?`;

  if (action === 'Activate' || action === 'Unlock' || action === 'Restore') {
    if (confirmBtn) {
      confirmBtn.innerText = 'Confirm Action';
      confirmBtn.className = 'cit-modal-submit-navy bg-[#1E3A8A] hover:bg-[#1D4ED8] border border-[#1E3A8A] text-white font-semibold px-4 py-2 rounded-none text-xs transition cursor-pointer';
    }
    if (headerIconBox) {
      headerIconBox.className = 'h-8 w-8 rounded-none bg-blue-50 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/60 flex items-center justify-center text-[#1E3A8A] dark:text-blue-300 shrink-0';
      headerIconBox.innerHTML = '<i id="stateModalIcon" data-lucide="shield-check" stroke-width="1.75" class="w-4 h-4"></i>';
    }
    if (iconBox) {
      iconBox.className = 'h-10 w-10 rounded-none bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 flex items-center justify-center text-[#1E3A8A] dark:text-blue-300 shrink-0';
      iconBox.innerHTML = '<i data-lucide="check-circle-2" stroke-width="1.75" class="w-4.5 h-4.5"></i>';
    }
    if (mText) mText.innerText = 'Confirm releasing lockouts. This grants immediate Civentral portal access credentials.';
  } else if (action === 'Deactivate') {
    if (confirmBtn) {
      confirmBtn.innerText = 'Deactivate Account';
      confirmBtn.className = 'bg-slate-700 hover:bg-slate-800 border border-slate-700 text-white font-semibold px-4 py-2 rounded-none text-xs transition cursor-pointer';
    }
    if (headerIconBox) {
      headerIconBox.className = 'h-8 w-8 rounded-none bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0';
      headerIconBox.innerHTML = '<i id="stateModalIcon" data-lucide="minus-circle" stroke-width="1.75" class="w-4 h-4"></i>';
    }
    if (iconBox) {
      iconBox.className = 'h-10 w-10 rounded-none bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0';
      iconBox.innerHTML = '<i data-lucide="minus-circle" stroke-width="1.75" class="w-4.5 h-4.5"></i>';
    }
    if (mText) mText.innerText = 'Confirm deactivating profile. Access remains blocked until reactivated manually.';
  } else if (action === 'Lock' || action === 'Suspend') {
    if (confirmBtn) {
      confirmBtn.innerText = action === 'Lock' ? 'Lock Account' : 'Suspend Profile';
      confirmBtn.className = 'bg-rose-600 hover:bg-rose-700 border border-rose-600 text-white font-semibold px-4 py-2 rounded-none text-xs transition cursor-pointer';
    }
    if (headerIconBox) {
      headerIconBox.className = 'h-8 w-8 rounded-none bg-rose-50 dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-800/60 flex items-center justify-center text-rose-600 dark:text-rose-300 shrink-0';
      headerIconBox.innerHTML = `<i id="stateModalIcon" data-lucide="${action === 'Lock' ? 'lock' : 'alert-triangle'}" stroke-width="1.75" class="w-4 h-4"></i>`;
    }
    if (iconBox) {
      iconBox.className = 'h-10 w-10 rounded-none bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 flex items-center justify-center text-rose-600 dark:text-rose-300 shrink-0';
      iconBox.innerHTML = `<i data-lucide="${action === 'Lock' ? 'lock' : 'alert-triangle'}" stroke-width="1.75" class="w-4.5 h-4.5"></i>`;
    }
    if (mText) mText.innerText = 'Confirm placing security holds on this account. All logins will fail validation tests immediately.';
  }

  if (typeof caOpenModal === 'function') caOpenModal('stateChangeModal');
  if (selectEl) {
    selectEl.value = '';
  }
}

async function handleConfirmStateChange(e) {
  e.preventDefault();

  const mTargetId = document.getElementById('stateTargetId');
  const mTargetAction = document.getElementById('stateTargetAction');
  const mReason = document.getElementById('stateReason');

  const citId = mTargetId ? mTargetId.value : '';
  const action = mTargetAction ? mTargetAction.value : '';
  const reason = mReason ? mReason.value.trim() : '';

  const cit = ctrlCitizens.find((c) => c.id === citId);
  if (!cit) return;

  let nextStatus = cit.status;
  let nextViolations = cit.violations;
  let nextFlagged = cit.flagged;

  if (action === 'Activate' || action === 'Unlock' || action === 'Restore') {
    nextStatus = 'Active';
    nextViolations = '0 failed login attempts';
    nextFlagged = false;
  } else if (action === 'Deactivate') {
    nextStatus = 'Inactive';
    nextViolations = 'Deactivated by administrator';
    nextFlagged = false;
  } else if (action === 'Lock') {
    nextStatus = 'Locked';
    nextViolations = 'Locked by administrator';
    nextFlagged = true;
  } else if (action === 'Suspend') {
    nextStatus = 'Suspended';
    nextViolations = 'Flagged: Security Investigation Hold';
    nextFlagged = true;
  }

  try {
    const endpoints = [
      '/api/citizen/update-status.php',
      '/civentral/api/citizen/update-status.php',
      '../../api/citizen/update-status.php'
    ];
    for (const ep of endpoints) {
      try {
        const res = await fetch(ep, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            db_id: cit.db_id,
            citizen_id: cit.id,
            action: action,
            reason: reason
          })
        });
        if (res.ok) break;
      } catch (err) {}
    }
  } catch (err) {
    console.error('Error updating status on server:', err);
  }

  cit.status = nextStatus;
  cit.violations = nextViolations;
  cit.flagged = nextFlagged;

  if (!Array.isArray(cit.timeline)) cit.timeline = [];
  cit.timeline.unshift({
    action: `Status updated to ${nextStatus}`,
    admin: 'Superadmin',
    date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    reason: reason
  });

  if (typeof caCloseModal === 'function') caCloseModal('stateChangeModal');
  if (typeof filterControlTable === 'function') filterControlTable(false);
  if (typeof updateControlStats === 'function') updateControlStats();
  if (typeof showToast === 'function') showToast(`Security parameters successfully updated for "${cit.name}".`);
}

window.triggerStateChange = triggerStateChange;
window.handleConfirmStateChange = handleConfirmStateChange;
