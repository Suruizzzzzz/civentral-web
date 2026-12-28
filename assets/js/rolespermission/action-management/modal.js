// MODAL CONTROLS - CREATE / EDIT / ARCHIVE ACTION
// Collision-safe amOpenModal / amCloseModal helpers

function dismissAllActionPopovers() {
  if (typeof window.hideActionManagementPopover === 'function') window.hideActionManagementPopover();
  if (typeof window.hideResourceManagementPopover === 'function') window.hideResourceManagementPopover();
  if (typeof window.hideModuleManagementPopover === 'function') window.hideModuleManagementPopover();
  if (typeof window.hideRolesManagementPopover === 'function') window.hideRolesManagementPopover();
  if (typeof window.hideUserDirectoryPopover === 'function') window.hideUserDirectoryPopover();
  if (typeof window.hideAccountStatusPopover === 'function') window.hideAccountStatusPopover();
  ['amActionFloatingPopover', 'rsActionFloatingPopover', 'mmActionFloatingPopover', 'rmActionFloatingPopover', 'udActionFloatingPopover', 'asActionFloatingPopover'].forEach((pid) => {
    const popEl = document.getElementById(pid);
    if (popEl && popEl.classList) {
      popEl.classList.remove('opacity-100', 'translate-y-0');
      popEl.classList.add('opacity-0', 'translate-y-1', 'hidden');
    }
  });
}

function resolveActionCardId(modalId, explicitCardId) {
  if (explicitCardId) return explicitCardId;
  if (modalId === 'actionModal') return 'actionModalCard';
  if (modalId === 'archiveModal') return 'archiveModalCard';
  return null;
}

function amOpenModal(modalId, cardId = null) {
  if (!modalId || typeof modalId !== 'string') return;
  dismissAllActionPopovers();
  if (typeof window.closeAllActionsDropdowns === 'function') window.closeAllActionsDropdowns();

  const modal = document.getElementById(modalId);
  if (!modal || !modal.classList) return;
  const resolvedCardId = resolveActionCardId(modalId, cardId);
  const card = resolvedCardId ? document.getElementById(resolvedCardId) : modal.querySelector('.transform');

  modal.classList.remove('opacity-0', 'pointer-events-none');
  modal.classList.add('opacity-100', 'pointer-events-auto');

  if (card && card.classList) {
    card.classList.remove('scale-95', 'opacity-0');
    card.classList.add('scale-100', 'opacity-100');
  }

  if (window.initLucideIcons) window.initLucideIcons(modal);
  else if (window.lucide?.createIcons) window.lucide.createIcons({ nodes: [modal] });
}

function amCloseModal(modalId, cardId = null) {
  if (!modalId || typeof modalId !== 'string') return;
  if (typeof window.closeAllActionsDropdowns === 'function') window.closeAllActionsDropdowns();

  const modal = document.getElementById(modalId);
  if (!modal || !modal.classList) return;
  const resolvedCardId = resolveActionCardId(modalId, cardId);
  const card = resolvedCardId ? document.getElementById(resolvedCardId) : modal.querySelector('.transform');

  modal.classList.remove('opacity-100', 'pointer-events-auto');
  modal.classList.add('opacity-0', 'pointer-events-none');

  if (card && card.classList) {
    card.classList.remove('scale-100', 'opacity-100');
    card.classList.add('scale-95', 'opacity-0');
  }
}

window.amOpenModal = amOpenModal;
window.amCloseModal = amCloseModal;
window.openModal = amOpenModal;
window.closeModal = amCloseModal;

function showModalOverlay(modalId, cardId) {
  amOpenModal(modalId, cardId);
}

function hideModalOverlay(modalId, cardId) {
  amCloseModal(modalId, cardId);
}

function setActionModalIcon(iconName) {
  const iconBox = document.getElementById('actionModalIconBox');
  if (!iconBox) return;
  iconBox.innerHTML = `<i id="actionModalIcon" data-lucide="${iconName}" stroke-width="1.75" class="w-4.5 h-4.5" aria-hidden="true"></i>`;
  if (window.initLucideIcons) window.initLucideIcons(iconBox);
  else if (window.lucide?.createIcons) window.lucide.createIcons({ nodes: [iconBox] });
}

function openCreateActionModal() {
  dismissAllActionPopovers();
  const isSuperAdmin = currentUserScope ? !!currentUserScope.is_superadmin : false;
  const grantedActions = currentUserScope
    ? (currentUserScope.granted_actions || []).map(a => String(a).toUpperCase())
    : [];
  const canCreate = isSuperAdmin || grantedActions.includes('CREATE');

  if (!canCreate) {
    if (typeof showToast === 'function') showToast('Forbidden. View-only access level cannot create system action verbs.', true);
    return;
  }

  const formActionId = document.getElementById('formActionId');
  const actionForm = document.getElementById('actionForm');
  const modalHeaderTitle = document.getElementById('modalHeaderTitle');
  const modalHeaderSubtitle = document.getElementById('modalHeaderSubtitle');
  const actionStatus = document.getElementById('actionStatus');
  const actionCreatedAt = document.getElementById('actionCreatedAt');
  const actionName = document.getElementById('actionName');
  const actionDesc = document.getElementById('actionDesc');

  if (formActionId) formActionId.value = '';
  if (actionForm) actionForm.reset();
  if (actionName) actionName.value = '';
  if (actionDesc) actionDesc.value = '';
  if (modalHeaderTitle) modalHeaderTitle.textContent = 'Create New System Action';
  if (modalHeaderSubtitle) modalHeaderSubtitle.textContent = 'Define operational verbs used for RBAC permission checks.';
  if (actionStatus) {
    actionStatus.value = 'Active';
    if (typeof window.syncActionsSelect === 'function') window.syncActionsSelect(actionStatus);
  }
  if (actionCreatedAt) actionCreatedAt.value = 'Auto-generated on save';
  setActionModalIcon('zap');

  amOpenModal('actionModal', 'actionModalCard');
}

function openEditActionModal(id) {
  dismissAllActionPopovers();
  const isSuperAdmin = currentUserScope ? !!currentUserScope.is_superadmin : false;
  const grantedActions = currentUserScope
    ? (currentUserScope.granted_actions || []).map(a => String(a).toUpperCase())
    : [];
  const canEdit = isSuperAdmin || grantedActions.includes('EDIT');

  if (!canEdit) {
    if (typeof showToast === 'function') showToast('Forbidden. View-only access level cannot modify system action verbs.', true);
    return;
  }

  const act = systemActions.find(a => Number(a.id) === Number(id));
  if (!act) return;

  const formActionId = document.getElementById('formActionId');
  const actionName = document.getElementById('actionName');
  const actionStatus = document.getElementById('actionStatus');
  const actionCreatedAt = document.getElementById('actionCreatedAt');
  const actionDesc = document.getElementById('actionDesc');
  const modalHeaderTitle = document.getElementById('modalHeaderTitle');
  const modalHeaderSubtitle = document.getElementById('modalHeaderSubtitle');

  const normName = typeof window.normalizeActionLabel === 'function'
    ? window.normalizeActionLabel(act.name || '')
    : (act.name || '');

  if (formActionId) formActionId.value = act.id;
  if (actionName) actionName.value = act.name || '';
  if (actionStatus) {
    const rawStatus = String(act.status || 'Active').trim().toLowerCase();
    actionStatus.value = rawStatus === 'inactive' ? 'Inactive' : 'Active';
    if (typeof window.syncActionsSelect === 'function') window.syncActionsSelect(actionStatus);
  }
  if (actionCreatedAt) actionCreatedAt.value = act.created_at || '';
  if (actionDesc) actionDesc.value = act.desc || '';
  if (modalHeaderTitle) modalHeaderTitle.textContent = `Edit Action: ${normName}`;
  if (modalHeaderSubtitle) modalHeaderSubtitle.textContent = 'Update operational action verb name, description, or active status.';
  setActionModalIcon('square-pen');

  amOpenModal('actionModal', 'actionModalCard');
}

function closeActionModal() {
  amCloseModal('actionModal', 'actionModalCard');
}

function openArchiveActionModal(id) {
  dismissAllActionPopovers();
  const act = systemActions.find(a => Number(a.id) === Number(id));
  if (!act) return;

  archiveTargetActionId = Number(act.id);
  const normName = typeof window.normalizeActionLabel === 'function'
    ? window.normalizeActionLabel(act.name || '')
    : (act.name || '');
  const targetNameEl = document.getElementById('archiveTargetName');
  if (targetNameEl) targetNameEl.textContent = `Action: ${normName}`;

  amOpenModal('archiveModal', 'archiveModalCard');
}

function closeArchiveModal() {
  archiveTargetActionId = null;
  amCloseModal('archiveModal', 'archiveModalCard');
}

async function confirmArchiveAction() {
  if (!archiveTargetActionId) return;

  const targetId = archiveTargetActionId;
  closeArchiveModal();
  if (typeof updateActionStatusInDb === 'function') await updateActionStatusInDb(targetId, 'Archived');
}

async function toggleActionStatus(id) {
  const act = systemActions.find(a => Number(a.id) === Number(id));
  if (!act) return;

  const nextStatus = String(act.status || '').trim().toLowerCase() === 'active' ? 'Inactive' : 'Active';
  if (typeof updateActionStatusInDb === 'function') await updateActionStatusInDb(id, nextStatus);
}

window.openCreateActionModal = openCreateActionModal;
window.openEditActionModal = openEditActionModal;
window.closeActionModal = closeActionModal;
window.openArchiveActionModal = openArchiveActionModal;
window.closeArchiveModal = closeArchiveModal;
window.confirmArchiveAction = confirmArchiveAction;
window.toggleActionStatus = toggleActionStatus;
