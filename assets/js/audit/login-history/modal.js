window.civAudit = window.civAudit || {};
window.civAudit.loginHistory = window.civAudit.loginHistory || {};

function lhOpenModal(modalId = 'sessionInspectorModal', cardId = 'modalCard') {
  if (typeof window.auOpenModal === 'function') window.auOpenModal(modalId, cardId);
}

function lhCloseModal(modalId = 'sessionInspectorModal', cardId = 'modalCard') {
  if (typeof window.auCloseModal === 'function') window.auCloseModal(modalId, cardId);
}

window.lhOpenModal = lhOpenModal;
window.lhCloseModal = lhCloseModal;

window.civAudit.loginHistory.modal = {
  openSessionModal(row) {
    if (!row) return;
    const id = row.getAttribute('data-id');
    const actor = row.getAttribute('data-actor');
    const email = row.getAttribute('data-email');
    const role = row.getAttribute('data-role');
    const department = row.getAttribute('data-department');
    const loginTime = row.getAttribute('data-login-time');
    const logoutTime = row.getAttribute('data-logout-time');
    const lifespan = row.getAttribute('data-lifespan');
    const status = row.getAttribute('data-status');
    const ip = row.getAttribute('data-ip');
    const device = row.getAttribute('data-device');
    const location = row.getAttribute('data-location');
    const details = row.getAttribute('data-details');
    const payloadStr = row.getAttribute('data-payload');

    document.getElementById('modalLogId').innerText = id;
    document.getElementById('modalActorName').innerText = actor;
    document.getElementById('modalActorEmail').innerText = email;
    document.getElementById('modalRoleDept').innerText = `${role} | ${department}`;
    document.getElementById('modalLoginTime').innerText = loginTime;
    document.getElementById('modalLogoutTime').innerText = logoutTime;
    document.getElementById('modalLifespan').innerText = lifespan;
    document.getElementById('modalLogDetails').innerText = details;
    document.getElementById('modalIp').innerText = ip;
    document.getElementById('modalDevice').innerText = device;
    document.getElementById('modalLocation').innerText = location;

    try {
      const parsedPayload = JSON.parse(payloadStr);
      document.getElementById('modalPayloadText').textContent = JSON.stringify(parsedPayload, null, 2);
    } catch (e) {
      document.getElementById('modalPayloadText').textContent = payloadStr;
    }

    const statusBadge = document.getElementById('modalStatusBadge');
    statusBadge.innerText = status;
    let statusBadgeClasses = 'inline-flex items-center px-2 py-0.5 rounded-none text-[10px] font-bold uppercase border ';
    if (status === 'Successful Login') {
      statusBadgeClasses += 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60';
    } else if (status === 'Failed Login') {
      statusBadgeClasses += 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60';
    } else if (status === 'Account Locked') {
      statusBadgeClasses += 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60';
    } else if (status === 'Session Expired') {
      statusBadgeClasses += 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60';
    } else if (status === 'Logout') {
      statusBadgeClasses += 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
    } else {
      statusBadgeClasses += 'bg-blue-50 text-[#1E3A8A] border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800/60';
    }
    statusBadge.className = statusBadgeClasses;

    const statusBanner = document.getElementById('modalStatusBanner');
    const statusIconCont = document.getElementById('modalStatusIconContainer');
    const statusTitle = document.getElementById('modalStatusTitle');
    const statusMsg = document.getElementById('modalStatusMsg');

    if (status === 'Successful Login') {
      statusBanner.className = 'p-4 rounded-none flex items-center gap-3 bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200';
      statusIconCont.className = 'h-8 w-8 rounded-none flex items-center justify-center shrink-0 bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300';
      statusIconCont.innerHTML = '<i data-lucide="check-circle-2" stroke-width="1.75" class="w-4 h-4"></i>';
      statusTitle.innerText = 'Successful Login';
      statusMsg.innerText = 'Auth session established successfully. Security keys verified.';
      statusMsg.className = 'text-[11px] leading-relaxed font-medium text-emerald-700 dark:text-emerald-300 mt-0.5';
    } else if (status === 'Failed Login') {
      statusBanner.className = 'p-4 rounded-none flex items-center gap-3 bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 text-rose-900 dark:text-rose-200';
      statusIconCont.className = 'h-8 w-8 rounded-none flex items-center justify-center shrink-0 bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300';
      statusIconCont.innerHTML = '<i data-lucide="alert-triangle" stroke-width="1.75" class="w-4 h-4"></i>';
      statusTitle.innerText = 'Failed Login Attempt';
      statusMsg.innerText = 'Authorization request rejected due to invalid credential verification keys.';
      statusMsg.className = 'text-[11px] leading-relaxed font-medium text-rose-700 dark:text-rose-300 mt-0.5';
    } else if (status === 'Account Locked') {
      statusBanner.className = 'p-4 rounded-none flex items-center gap-3 bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200';
      statusIconCont.className = 'h-8 w-8 rounded-none flex items-center justify-center shrink-0 bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300';
      statusIconCont.innerHTML = '<i data-lucide="lock" stroke-width="1.75" class="w-4 h-4"></i>';
      statusTitle.innerText = 'Account Locked';
      statusMsg.innerText = 'User account has been locked due to excessive authentication failures.';
      statusMsg.className = 'text-[11px] leading-relaxed font-medium text-amber-700 dark:text-amber-300 mt-0.5';
    } else if (status === 'Session Expired') {
      statusBanner.className = 'p-4 rounded-none flex items-center gap-3 bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200';
      statusIconCont.className = 'h-8 w-8 rounded-none flex items-center justify-center shrink-0 bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300';
      statusIconCont.innerHTML = '<i data-lucide="clock" stroke-width="1.75" class="w-4 h-4"></i>';
      statusTitle.innerText = 'Session Expired';
      statusMsg.innerText = 'Authentication credentials expired due to standard idle inactivity triggers.';
      statusMsg.className = 'text-[11px] leading-relaxed font-medium text-amber-700 dark:text-amber-300 mt-0.5';
    } else {
      statusBanner.className = 'p-4 rounded-none flex items-center gap-3 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100';
      statusIconCont.className = 'h-8 w-8 rounded-none flex items-center justify-center shrink-0 bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300';
      statusIconCont.innerHTML = '<i data-lucide="log-out" stroke-width="1.75" class="w-4 h-4"></i>';
      statusTitle.innerText = status;
      statusMsg.innerText = 'Authentication trace event resolved successfully.';
      statusMsg.className = 'text-[11px] leading-relaxed font-medium text-slate-600 dark:text-slate-300 mt-0.5';
    }

    const modalId = document.getElementById('sessionInspectorModal') ? 'sessionInspectorModal' : 'sessionDetailsModal';
    lhOpenModal(modalId, 'modalCard');
  },

  closeSessionModal() {
    const modalId = document.getElementById('sessionInspectorModal') ? 'sessionInspectorModal' : 'sessionDetailsModal';
    lhCloseModal(modalId, 'modalCard');
  },

  copyModalPayload() {
    const payloadText = document.getElementById('modalPayloadText')?.textContent || '';
    navigator.clipboard.writeText(payloadText).then(() => {
      if (window.showToast) {
        window.showToast('Payload Copied', 'Session JSON payload details copied to clipboard.');
      }
    }).catch((err) => {
      console.error('Copy failed: ', err);
    });
  }
};

window.openSessionModal = function (row) {
  if (window.civAudit.loginHistory.modal) {
    window.civAudit.loginHistory.modal.openSessionModal(row);
  }
};

window.closeSessionModal = function () {
  if (window.civAudit.loginHistory.modal) {
    window.civAudit.loginHistory.modal.closeSessionModal();
  }
};

window.copyModalPayload = function () {
  if (window.civAudit.loginHistory.modal) {
    window.civAudit.loginHistory.modal.copyModalPayload();
  }
};
