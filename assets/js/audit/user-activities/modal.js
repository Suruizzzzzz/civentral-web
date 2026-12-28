window.civAudit = window.civAudit || {};
window.civAudit.userActivities = window.civAudit.userActivities || {};

function uaOpenModal(modalId = 'logDetailsModal', cardId = 'modalCard') {
  if (typeof window.auOpenModal === 'function') window.auOpenModal(modalId, cardId);
}

function uaCloseModal(modalId = 'logDetailsModal', cardId = 'modalCard') {
  if (typeof window.auCloseModal === 'function') window.auCloseModal(modalId, cardId);
}

window.uaOpenModal = uaOpenModal;
window.uaCloseModal = uaCloseModal;

window.civAudit.userActivities.modal = {
  openLogDetailsModal(row) {
    if (!row) return;
    const esc = typeof window.escapeAuditHtml === 'function' ? window.escapeAuditHtml : (s) => s;

    const id = row.getAttribute('data-id');
    const dateTime = row.getAttribute('data-date-time');
    const actor = row.getAttribute('data-actor');
    const role = row.getAttribute('data-role');
    const roleColor = row.getAttribute('data-role-color');
    const department = row.getAttribute('data-department');
    const moduleName = row.getAttribute('data-module');
    const action = row.getAttribute('data-action');
    const desc = row.getAttribute('data-desc');
    const ip = row.getAttribute('data-ip');
    const device = row.getAttribute('data-device');
    const status = row.getAttribute('data-status');
    const payloadStr = row.getAttribute('data-payload');

    const elId = document.getElementById('modalActId');
    const elActor = document.getElementById('modalActorName');
    const elDT = document.getElementById('modalDateTime');
    const elDept = document.getElementById('modalDepartment');
    const elMod = document.getElementById('modalModule');
    const elDesc = document.getElementById('modalActionDesc');
    const elIp = document.getElementById('modalIp');
    const elDev = document.getElementById('modalDevice');

    if (elId) elId.innerText = id;
    if (elActor) elActor.innerText = actor;
    if (elDT) elDT.innerText = dateTime;
    if (elDept) elDept.innerText = department;
    if (elMod) elMod.innerText = moduleName;
    if (elDesc) elDesc.innerText = desc;
    if (elIp) elIp.innerText = ip;
    if (elDev) elDev.innerText = device;

    const payloadText = document.getElementById('modalPayloadText');
    if (payloadText) {
      try {
        const parsedPayload = JSON.parse(payloadStr);
        payloadText.textContent = JSON.stringify(parsedPayload, null, 2);
      } catch (e) {
        payloadText.textContent = payloadStr;
      }
    }

    const actorRoleDiv = document.getElementById('modalActorRole');
    if (actorRoleDiv) {
      let actorBadgeClasses = 'inline-flex items-center px-1.5 py-0.5 rounded-none text-[10px] font-bold uppercase border ';
      if (roleColor === 'purple') {
        actorBadgeClasses += 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800/60';
      } else if (roleColor === 'blue') {
        actorBadgeClasses += 'bg-blue-50 text-[#1E3A8A] border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800/60';
      } else {
        actorBadgeClasses += 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
      }
      actorRoleDiv.innerHTML = `<span class="${actorBadgeClasses}">${esc(role)}</span>`;
    }

    const actionBadge = document.getElementById('modalActionBadge');
    if (actionBadge) {
      actionBadge.innerText = action;
      actionBadge.className = 'inline-flex items-center px-2 py-0.5 rounded-none text-[10px] font-bold uppercase border ';
      if (action === 'Approve') {
        actionBadge.className += 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60';
      } else if (action === 'Create') {
        actionBadge.className += 'bg-blue-50 text-[#1E3A8A] border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800/60';
      } else if (action === 'Update' || action === 'Edit') {
        actionBadge.className += 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60';
      } else if (action === 'Reject' || action === 'Delete') {
        actionBadge.className += 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60';
      } else {
        actionBadge.className += 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
      }
    }

    const statusBanner = document.getElementById('modalStatusBanner');
    const statusIconCont = document.getElementById('modalStatusIconContainer');
    const statusTitle = document.getElementById('modalStatusTitle');
    const statusMsg = document.getElementById('modalStatusMsg');

    if (statusBanner && statusIconCont && statusTitle && statusMsg) {
      if (status === 'Success') {
        statusBanner.className = 'p-4 rounded-none flex items-center gap-3 bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200';
        statusIconCont.className = 'h-8 w-8 rounded-none flex items-center justify-center shrink-0 bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300';
        statusIconCont.innerHTML = '<i data-lucide="check-circle-2" stroke-width="1.75" class="w-4 h-4"></i>';
        statusTitle.innerText = 'Transaction Success';
        statusMsg.innerText = 'The operations were processed, audited, and committed successfully within Civentral LGU security layers.';
        statusMsg.className = 'text-[11px] leading-relaxed font-medium text-emerald-700 dark:text-emerald-300 mt-0.5';
      } else {
        statusBanner.className = 'p-4 rounded-none flex items-center gap-3 bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 text-rose-900 dark:text-rose-200';
        statusIconCont.className = 'h-8 w-8 rounded-none flex items-center justify-center shrink-0 bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300';
        statusIconCont.innerHTML = '<i data-lucide="alert-triangle" stroke-width="1.75" class="w-4 h-4"></i>';
        statusTitle.innerText = 'Transaction Blocked / Failed';
        statusMsg.innerText = 'The request failed validation checks, permission triggers, or policy locks and was blocked.';
        statusMsg.className = 'text-[11px] leading-relaxed font-medium text-rose-700 dark:text-rose-300 mt-0.5';
      }
    }

    uaOpenModal('logDetailsModal', 'modalCard');
  },

  closeLogDetailsModal() {
    uaCloseModal('logDetailsModal', 'modalCard');
  }
};
