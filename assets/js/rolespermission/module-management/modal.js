// MODAL CONTROLS - CREATE / EDIT / ARCHIVE / DELETE
// Uses collision-safe mmOpenModal / mmCloseModal helpers

function resolveModuleCardId(modalId, explicitCardId) {
  if (explicitCardId) return explicitCardId;
  if (modalId === 'moduleModal') return 'moduleModalCard';
  if (modalId === 'archiveModal') return 'archiveModalCard';
  if (modalId === 'deleteConfirmModal') return 'deleteConfirmModalCard';
  return null;
}

function dismissAllModulePopovers() {
  if (typeof window.hideModuleManagementPopover === 'function') window.hideModuleManagementPopover();
  if (typeof window.hideRolesManagementPopover === 'function') window.hideRolesManagementPopover();
  if (typeof window.hideUserDirectoryPopover === 'function') window.hideUserDirectoryPopover();
  if (typeof window.hideAccountStatusPopover === 'function') window.hideAccountStatusPopover();
  ['mmActionFloatingPopover', 'rmActionFloatingPopover', 'udActionFloatingPopover', 'asActionFloatingPopover'].forEach((pid) => {
    const popEl = document.getElementById(pid);
    if (popEl && popEl.classList) {
      popEl.classList.remove('opacity-100', 'translate-y-0');
      popEl.classList.add('opacity-0', 'translate-y-1', 'hidden');
    }
  });
}

function mmOpenModal(modalId, cardId = null) {
  if (!modalId || typeof modalId !== 'string') return;
  dismissAllModulePopovers();
  if (typeof window.closeAllModulesDropdowns === 'function') window.closeAllModulesDropdowns();

  const modal = document.getElementById(modalId);
  if (!modal || !modal.classList) return;
  const resolvedCardId = resolveModuleCardId(modalId, cardId);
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

function mmCloseModal(modalId, cardId = null) {
  if (!modalId || typeof modalId !== 'string') return;
  if (typeof window.closeAllModulesDropdowns === 'function') window.closeAllModulesDropdowns();

  const modal = document.getElementById(modalId);
  if (!modal || !modal.classList) return;
  const resolvedCardId = resolveModuleCardId(modalId, cardId);
  const card = resolvedCardId ? document.getElementById(resolvedCardId) : modal.querySelector('.transform');

  modal.classList.remove('opacity-100', 'pointer-events-auto');
  modal.classList.add('opacity-0', 'pointer-events-none');

  if (card && card.classList) {
    card.classList.remove('scale-100', 'opacity-100');
    card.classList.add('scale-95', 'opacity-0');
  }
}

window.mmOpenModal = mmOpenModal;
window.mmCloseModal = mmCloseModal;
window.openModal = mmOpenModal;
window.closeModal = mmCloseModal;

function showModalOverlay(modalId, cardId) {
  mmOpenModal(modalId, cardId);
}

function hideModalOverlay(modalId, cardId) {
  mmCloseModal(modalId, cardId);
}

function setModuleModalIcon(iconName) {
  const iconBox = document.getElementById('moduleModalIconBox');
  if (!iconBox) return;
  iconBox.innerHTML = `<i id="moduleModalIcon" data-lucide="${iconName}" stroke-width="1.75" class="w-4.5 h-4.5" aria-hidden="true"></i>`;
  if (window.initLucideIcons) window.initLucideIcons(iconBox);
  else if (window.lucide?.createIcons) window.lucide.createIcons({ nodes: [iconBox] });
}

function openCreateModuleModal() {
  dismissAllModulePopovers();
  const isSuperAdmin = currentUserScope ? !!currentUserScope.is_superadmin : false;
  const grantedActions = currentUserScope
    ? (currentUserScope.granted_actions || []).map(a => String(a).toUpperCase())
    : [];
  const canCreate = isSuperAdmin || grantedActions.includes('CREATE');

  if (!canCreate) {
    if (typeof showToast === 'function') showToast('Forbidden. View-only access level cannot create system modules.', true);
    return;
  }

  const formModuleId = document.getElementById('formModuleId');
  const moduleForm = document.getElementById('moduleForm');
  const modalHeaderTitle = document.getElementById('modalHeaderTitle');
  const modalHeaderSubtitle = document.getElementById('modalHeaderSubtitle');
  const moduleStatus = document.getElementById('moduleStatus');
  const moduleCreatedAt = document.getElementById('moduleCreatedAt');
  const moduleName = document.getElementById('moduleName');
  const moduleDesc = document.getElementById('moduleDesc');

  if (formModuleId) formModuleId.value = '';
  if (moduleForm) moduleForm.reset();
  if (moduleName) moduleName.value = '';
  if (moduleDesc) moduleDesc.value = '';
  if (modalHeaderTitle) modalHeaderTitle.textContent = 'Create New System Module';
  if (modalHeaderSubtitle) modalHeaderSubtitle.textContent = 'Configure module parameters and operational status.';
  if (moduleStatus) {
    moduleStatus.value = 'Active';
    if (typeof window.syncModulesSelect === 'function') window.syncModulesSelect(moduleStatus);
  }
  if (moduleCreatedAt) moduleCreatedAt.value = 'Auto-generated on save';
  setModuleModalIcon('boxes');

  mmOpenModal('moduleModal', 'moduleModalCard');
}

function openEditModal(id) {
  const isSuperAdmin = currentUserScope ? !!currentUserScope.is_superadmin : false;
  const grantedActions = currentUserScope
    ? (currentUserScope.granted_actions || []).map(a => String(a).toUpperCase())
    : [];
  const canEdit = isSuperAdmin || grantedActions.includes('EDIT');

  if (!canEdit) {
    if (typeof showToast === 'function') showToast('Forbidden. View-only access level cannot modify system modules.', true);
    return;
  }

  const mod = systemModules.find(m => Number(m.id) === Number(id));
  if (!mod) return;

  const formModuleId = document.getElementById('formModuleId');
  const moduleName = document.getElementById('moduleName');
  const moduleStatus = document.getElementById('moduleStatus');
  const moduleCreatedAt = document.getElementById('moduleCreatedAt');
  const moduleDesc = document.getElementById('moduleDesc');
  const modalHeaderTitle = document.getElementById('modalHeaderTitle');
  const modalHeaderSubtitle = document.getElementById('modalHeaderSubtitle');

  const normName = typeof window.normalizeModuleLabel === 'function'
    ? window.normalizeModuleLabel(mod.name || '')
    : (mod.name || '');

  if (formModuleId) formModuleId.value = mod.id;
  if (moduleName) moduleName.value = mod.name || '';
  if (moduleStatus) {
    const rawStatus = String(mod.status || 'Active').trim().toLowerCase();
    moduleStatus.value = rawStatus === 'inactive' ? 'Inactive' : 'Active';
    if (typeof window.syncModulesSelect === 'function') window.syncModulesSelect(moduleStatus);
  }
  if (moduleCreatedAt) moduleCreatedAt.value = mod.created_at || '';
  if (moduleDesc) moduleDesc.value = mod.desc || '';
  if (modalHeaderTitle) modalHeaderTitle.textContent = `Edit Module: ${normName}`;
  if (modalHeaderSubtitle) modalHeaderSubtitle.textContent = 'Update module designation, functional description, or operational status.';
  setModuleModalIcon('square-pen');

  mmOpenModal('moduleModal', 'moduleModalCard');
}

function closeModuleModal() {
  mmCloseModal('moduleModal', 'moduleModalCard');
}

function openArchiveModal(id) {
  const mod = systemModules.find(m => Number(m.id) === Number(id));
  if (!mod) return;

  archiveTargetId = Number(mod.id);
  const normName = typeof window.normalizeModuleLabel === 'function'
    ? window.normalizeModuleLabel(mod.name || '')
    : (mod.name || '');
  const targetNameEl = document.getElementById('archiveTargetName');
  if (targetNameEl) targetNameEl.textContent = `Module: ${normName}`;

  mmOpenModal('archiveModal', 'archiveModalCard');
}

function closeArchiveModal() {
  archiveTargetId = null;
  mmCloseModal('archiveModal', 'archiveModalCard');
}

async function confirmArchiveModule() {
  if (!archiveTargetId) return;

  const targetId = archiveTargetId;
  closeArchiveModal();
  if (typeof updateModuleStatusInDb === 'function') await updateModuleStatusInDb(targetId, 'Archived');
}

async function toggleModuleStatus(id) {
  const mod = systemModules.find(m => Number(m.id) === Number(id));
  if (!mod) return;

  const nextStatus = String(mod.status || '').trim().toLowerCase() === 'active' ? 'Inactive' : 'Active';
  if (typeof updateModuleStatusInDb === 'function') await updateModuleStatusInDb(id, nextStatus);
}

function openDeleteConfirmModal(id = null) {
  const isSuperAdmin = currentUserScope ? !!currentUserScope.is_superadmin : false;
  const grantedActions = currentUserScope
    ? (currentUserScope.granted_actions || []).map(a => String(a).toUpperCase())
    : [];
  const canDelete = isSuperAdmin || grantedActions.includes('DELETE');

  if (!canDelete) {
    if (typeof showToast === 'function') showToast('Forbidden. View-only access level cannot delete system modules.', true);
    return;
  }

  const targetInfoEl = document.getElementById('deleteTargetInfo');

  if (id) {
    window.singleDeleteTargetId = Number(id);
    const mod = (window.systemModules || []).find(m => Number(m.id) === Number(id));
    const normName = mod && typeof window.normalizeModuleLabel === 'function'
      ? window.normalizeModuleLabel(mod.name || '')
      : (mod ? mod.name : '');
    if (targetInfoEl) targetInfoEl.textContent = mod ? `Module: ${normName}` : `Module ID #${id}`;
  } else {
    window.singleDeleteTargetId = null;
    const count = (window.selectedArchivedIds || []).length;
    if (count === 0) {
      if (typeof showToast === 'function') showToast('No archived modules selected.', true);
      return;
    }
    if (targetInfoEl) targetInfoEl.textContent = `${count} selected archived module(s)`;
  }

  mmOpenModal('deleteConfirmModal', 'deleteConfirmModalCard');
}

function closeDeleteConfirmModal() {
  window.singleDeleteTargetId = null;
  mmCloseModal('deleteConfirmModal', 'deleteConfirmModalCard');
}

async function confirmPermanentDelete() {
  const targetIds = window.singleDeleteTargetId ? [window.singleDeleteTargetId] : (window.selectedArchivedIds || []);

  closeDeleteConfirmModal();

  if (targetIds.length === 0) return;

  if (typeof deleteModulesPermanently === 'function') {
    await deleteModulesPermanently(targetIds);
  }
}

window.openCreateModuleModal = openCreateModuleModal;
window.openCreateModal = openCreateModuleModal;
window.openEditModal = openEditModal;
window.closeModuleModal = closeModuleModal;
window.openArchiveModal = openArchiveModal;
window.closeArchiveModal = closeArchiveModal;
window.confirmArchiveModule = confirmArchiveModule;
window.toggleModuleStatus = toggleModuleStatus;
window.openDeleteConfirmModal = openDeleteConfirmModal;
window.closeDeleteConfirmModal = closeDeleteConfirmModal;
window.confirmPermanentDelete = confirmPermanentDelete;
