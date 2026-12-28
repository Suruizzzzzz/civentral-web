window.civAudit = window.civAudit || {};
window.civAudit.dataChanges = window.civAudit.dataChanges || {};

function dcOpenModal(modalId = 'mutationDetailsModal', cardId = 'modalCard') {
  if (typeof window.auOpenModal === 'function') window.auOpenModal(modalId, cardId);
}

function dcCloseModal(modalId = 'mutationDetailsModal', cardId = 'modalCard') {
  if (typeof window.auCloseModal === 'function') window.auCloseModal(modalId, cardId);
}

window.dcOpenModal = dcOpenModal;
window.dcCloseModal = dcCloseModal;

window.civAudit.dataChanges.modal = {
  openMutationModal(row) {
    if (!row) return;

    const id = row.getAttribute('data-id');
    const actor = row.getAttribute('data-actor');
    const time = row.getAttribute('data-time');
    const mod = row.getAttribute('data-module');
    const record = row.getAttribute('data-record');
    const field = row.getAttribute('data-field');
    const oldVal = row.getAttribute('data-old');
    const newVal = row.getAttribute('data-new');
    const reason = row.getAttribute('data-reason');
    const ip = row.getAttribute('data-ip') || '127.0.0.1';
    const method = row.getAttribute('data-method') || 'POST';
    const uri = row.getAttribute('data-uri') || '/api';
    const browser = row.getAttribute('data-browser') || 'Browser';
    const oldJson = row.getAttribute('data-old-json');
    const newJson = row.getAttribute('data-new-json');

    const elId = document.getElementById('modalMutId');
    const elActor = document.getElementById('modalActor');
    const elTime = document.getElementById('modalTime');
    const elMod = document.getElementById('modalModule');
    const elRec = document.getElementById('modalRecord');
    const elFldOld = document.getElementById('modalFieldOldLabel');
    const elFldNew = document.getElementById('modalFieldNewLabel');
    const elOldV = document.getElementById('modalOldValue');
    const elNewV = document.getElementById('modalNewValue');
    const elReason = document.getElementById('modalReason');
    const elIp = document.getElementById('modalIp');
    const elMethod = document.getElementById('modalMethod');
    const elUri = document.getElementById('modalUri');
    const elBrowser = document.getElementById('modalBrowser');
    const elOldJ = document.getElementById('modalOldJson');
    const elNewJ = document.getElementById('modalNewJson');

    if (elId) elId.innerText = id;
    if (elActor) elActor.innerText = actor;
    if (elTime) elTime.innerText = time;
    if (elMod) elMod.innerText = mod;
    if (elRec) elRec.innerText = record;

    if (elIp) elIp.innerText = ip;
    if (elMethod) elMethod.innerText = method;
    if (elUri) {
      elUri.innerText = uri;
      elUri.title = uri;
    }
    if (elBrowser) {
      elBrowser.innerText = browser;
      elBrowser.title = browser;
    }

    if (elFldOld) elFldOld.innerText = `${field} (Pre):`;
    if (elFldNew) elFldNew.innerText = `${field} (Post):`;

    if (elOldV) elOldV.innerText = oldVal;
    if (elNewV) {
      elNewV.innerText = newVal;
      if (newVal === 'Failed' || newVal === 'Archived' || newVal === 'Deleted') {
        elNewV.className = 'text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 px-2 py-0.5 rounded-none';
      } else {
        elNewV.className = 'text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 px-2 py-0.5 rounded-none';
      }
    }

    if (elReason) elReason.innerText = reason;
    if (elOldJ) elOldJ.textContent = oldJson;
    if (elNewJ) elNewJ.textContent = newJson;

    dcOpenModal('mutationDetailsModal', 'modalCard');
  },

  closeMutationModal() {
    dcCloseModal('mutationDetailsModal', 'modalCard');
  }
};

window.openMutationModal = function (row) {
  if (window.civAudit && window.civAudit.dataChanges && window.civAudit.dataChanges.modal) {
    window.civAudit.dataChanges.modal.openMutationModal(row);
  }
};

window.closeMutationModal = function () {
  if (window.civAudit && window.civAudit.dataChanges && window.civAudit.dataChanges.modal) {
    window.civAudit.dataChanges.modal.closeMutationModal();
  }
};
