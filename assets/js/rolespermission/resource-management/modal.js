// MODAL CONTROLS - CREATE / EDIT / ARCHIVE / DELETE
// Collision-safe rsOpenModal / rsCloseModal helpers

function dismissAllResourcePopovers() {
  if (typeof window.hideResourceManagementPopover === 'function') window.hideResourceManagementPopover();
  if (typeof window.hideActionManagementPopover === 'function') window.hideActionManagementPopover();
  if (typeof window.hideModuleManagementPopover === 'function') window.hideModuleManagementPopover();
  if (typeof window.hideRolesManagementPopover === 'function') window.hideRolesManagementPopover();
  if (typeof window.hideUserDirectoryPopover === 'function') window.hideUserDirectoryPopover();
  if (typeof window.hideAccountStatusPopover === 'function') window.hideAccountStatusPopover();
  ['rsActionFloatingPopover', 'amActionFloatingPopover', 'mmActionFloatingPopover', 'rmActionFloatingPopover', 'udActionFloatingPopover', 'asActionFloatingPopover'].forEach((pid) => {
    const popEl = document.getElementById(pid);
    if (popEl && popEl.classList) {
      popEl.classList.remove('opacity-100', 'translate-y-0');
      popEl.classList.add('opacity-0', 'translate-y-1', 'hidden');
    }
  });
}

function resolveResourceCardId(modalId, explicitCardId) {
  if (explicitCardId) return explicitCardId;
  if (modalId === 'resourceModal') return 'resourceModalCard';
  if (modalId === 'archiveModal') return 'archiveModalCard';
  if (modalId === 'deleteConfirmModal') return 'deleteConfirmModalCard';
  return null;
}

function rsOpenModal(modalId, cardId = null) {
  if (!modalId || typeof modalId !== 'string') return;
  dismissAllResourcePopovers();
  if (typeof window.closeAllResourcesDropdowns === 'function') window.closeAllResourcesDropdowns();

  const modal = document.getElementById(modalId);
  if (!modal || !modal.classList) return;
  const resolvedCardId = resolveResourceCardId(modalId, cardId);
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

function rsCloseModal(modalId, cardId = null) {
  if (!modalId || typeof modalId !== 'string') return;
  if (typeof window.closeAllResourcesDropdowns === 'function') window.closeAllResourcesDropdowns();

  const modal = document.getElementById(modalId);
  if (!modal || !modal.classList) return;
  const resolvedCardId = resolveResourceCardId(modalId, cardId);
  const card = resolvedCardId ? document.getElementById(resolvedCardId) : modal.querySelector('.transform');

  modal.classList.remove('opacity-100', 'pointer-events-auto');
  modal.classList.add('opacity-0', 'pointer-events-none');

  if (card && card.classList) {
    card.classList.remove('scale-100', 'opacity-100');
    card.classList.add('scale-95', 'opacity-0');
  }
}

window.rsOpenModal = rsOpenModal;
window.rsCloseModal = rsCloseModal;
window.openModal = rsOpenModal;
window.closeModal = rsCloseModal;

function showModalOverlay(modalId, cardId) {
  rsOpenModal(modalId, cardId);
}

function hideModalOverlay(modalId, cardId) {
  rsCloseModal(modalId, cardId);
}

function setResourceModalIcon(iconName) {
  const iconBox = document.getElementById('resourceModalIconBox');
  if (!iconBox) return;
  iconBox.innerHTML = `<i id="resourceModalIcon" data-lucide="${iconName}" stroke-width="1.75" class="w-4.5 h-4.5" aria-hidden="true"></i>`;
  if (window.initLucideIcons) window.initLucideIcons(iconBox);
  else if (window.lucide?.createIcons) window.lucide.createIcons({ nodes: [iconBox] });
}

function openCreateResourceModal() {
  dismissAllResourcePopovers();
  const isSuperAdmin = currentUserScope ? !!currentUserScope.is_superadmin : false;
  const grantedActions = currentUserScope
    ? (currentUserScope.granted_actions || []).map(a => String(a).toUpperCase())
    : [];
  const canCreate = isSuperAdmin || grantedActions.includes('CREATE');

  if (!canCreate) {
    if (typeof showToast === 'function') showToast('Forbidden. View-only access level cannot create system resources.', true);
    return;
  }

  const formResourceId = document.getElementById('formResourceId');
  const resourceForm = document.getElementById('resourceForm');
  const modalHeaderTitle = document.getElementById('modalHeaderTitle');
  const modalHeaderSubtitle = document.getElementById('modalHeaderSubtitle');
  const resourceParentModule = document.getElementById('resourceParentModule');
  const resourceStatus = document.getElementById('resourceStatus');
  const resourceCreatedAt = document.getElementById('resourceCreatedAt');
  const resourceName = document.getElementById('resourceName');
  const resourceRoute = document.getElementById('resourceRoute');
  const resourceDesc = document.getElementById('resourceDesc');

  if (formResourceId) formResourceId.value = '';
  if (resourceForm) resourceForm.reset();
  if (resourceName) resourceName.value = '';
  if (resourceRoute) resourceRoute.value = '';
  if (resourceDesc) resourceDesc.value = '';
  if (modalHeaderTitle) modalHeaderTitle.textContent = 'Add New System Resource';
  if (modalHeaderSubtitle) modalHeaderSubtitle.textContent = 'Configure resource attributes, parent module mapping, and assigned action privileges.';
  if (resourceParentModule && resourceParentModule.options.length > 0 && typeof window.syncResourcesSelect === 'function') {
    window.syncResourcesSelect(resourceParentModule);
  }
  if (resourceStatus) {
    resourceStatus.value = 'Active';
    if (typeof window.syncResourcesSelect === 'function') window.syncResourcesSelect(resourceStatus);
  }
  if (resourceCreatedAt) resourceCreatedAt.value = 'Auto-generated on save';
  setResourceModalIcon('folder-tree');

  renderActionCheckboxes(null);

  rsOpenModal('resourceModal', 'resourceModalCard');
}

function openEditResourceModal(id) {
  dismissAllResourcePopovers();
  const isSuperAdmin = currentUserScope ? !!currentUserScope.is_superadmin : false;
  const grantedActions = currentUserScope
    ? (currentUserScope.granted_actions || []).map(a => String(a).toUpperCase())
    : [];
  const canEdit = isSuperAdmin || grantedActions.includes('EDIT');

  if (!canEdit) {
    if (typeof showToast === 'function') showToast('Forbidden. View-only access level cannot modify system resources.', true);
    return;
  }

  const res = systemResources.find(r => Number(r.id) === Number(id));
  if (!res) return;

  const formResourceId = document.getElementById('formResourceId');
  const resourceParentModule = document.getElementById('resourceParentModule');
  const resourceName = document.getElementById('resourceName');
  const resourceStatus = document.getElementById('resourceStatus');
  const resourceCreatedAt = document.getElementById('resourceCreatedAt');
  const resourceRoute = document.getElementById('resourceRoute');
  const resourceDesc = document.getElementById('resourceDesc');
  const modalHeaderTitle = document.getElementById('modalHeaderTitle');
  const modalHeaderSubtitle = document.getElementById('modalHeaderSubtitle');

  const normName = typeof window.normalizeResourceLabel === 'function'
    ? window.normalizeResourceLabel(res.name || '')
    : (res.name || '');

  if (formResourceId) formResourceId.value = res.id;
  if (resourceParentModule) {
    resourceParentModule.value = String(res.module_id || '');
    if (typeof window.syncResourcesSelect === 'function') window.syncResourcesSelect(resourceParentModule);
  }
  if (resourceName) resourceName.value = res.name || '';
  if (resourceStatus) {
    const rawStatus = String(res.status || 'Active').trim().toLowerCase();
    resourceStatus.value = rawStatus === 'inactive' ? 'Inactive' : 'Active';
    if (typeof window.syncResourcesSelect === 'function') window.syncResourcesSelect(resourceStatus);
  }
  if (resourceCreatedAt) resourceCreatedAt.value = res.created_at || '';
  if (resourceRoute) resourceRoute.value = res.route || '';
  if (resourceDesc) resourceDesc.value = res.desc || '';

  if (modalHeaderTitle) modalHeaderTitle.textContent = `Edit Resource: ${normName}`;
  if (modalHeaderSubtitle) modalHeaderSubtitle.textContent = 'Update resource routing, module assignment, status, or action verbs.';
  setResourceModalIcon('square-pen');

  renderActionCheckboxes(res.action_ids || []);

  rsOpenModal('resourceModal', 'resourceModalCard');
}

function renderActionCheckboxes(selectedActionIds = null) {
  const container = document.getElementById('actionCheckboxesContainer');
  if (!container) return;

  const actions = window.systemActionVerbsList || [];

  if (actions.length === 0) {
    container.innerHTML = Array.from({ length: 4 }).map(() => `
      <div class="animate-pulse border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-none p-3 flex items-center gap-2.5">
        <div class="h-4 w-4 bg-slate-200 dark:bg-slate-800 rounded-none shrink-0"></div>
        <div class="space-y-1 flex-1">
          <div class="h-3 w-20 bg-slate-200 dark:bg-slate-800 rounded-none"></div>
          <div class="h-2.5 w-32 bg-slate-100 dark:bg-slate-800/70 rounded-none"></div>
        </div>
      </div>
    `).join('');
    return;
  }

  const isDefaultNew = selectedActionIds === null;
  const crudNames = ['VIEW', 'CREATE', 'EDIT', 'DELETE'];
  const esc = typeof window.escapeRsHtml === 'function' ? window.escapeRsHtml : (s) => String(s ?? '');
  const norm = typeof window.normalizeResourceLabel === 'function' ? window.normalizeResourceLabel : (s) => String(s ?? '');

  let html = '';
  actions.forEach(act => {
    const actId = parseInt(act.action_id, 10);
    const actNameUpper = (act.action_name || '').toUpperCase().trim();
    const actLabel = norm(act.action_name || '');
    const actDesc = norm(act.description || '');

    let isChecked = false;
    if (isDefaultNew) {
      isChecked = crudNames.includes(actNameUpper);
    } else if (Array.isArray(selectedActionIds)) {
      isChecked = selectedActionIds.map(v => Number(v)).includes(actId);
    }

    const badgeColorMap = {
      VIEW: 'bg-[#EFF6FF] text-[#1E3A8A] border-[#1E3A8A]/20 dark:bg-sky-950/60 dark:text-[#93C5FD] dark:border-sky-800/70',
      CREATE: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70',
      EDIT: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70',
      DELETE: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/70',
      EXPORT: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800/70',
      APPROVE: 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800/70'
    };

    const badgeStyle = badgeColorMap[actNameUpper] || 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';

    html += `
      <label class="flex items-center justify-between p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-none hover:border-[#1E3A8A]/45 dark:hover:border-[#93C5FD]/45 transition cursor-pointer select-none group">
        <div class="flex items-center gap-2.5 min-w-0 pr-1">
          <input
            type="checkbox"
            value="${actId}"
            data-action-name="${esc(actNameUpper)}"
            ${isChecked ? 'checked' : ''}
            class="resource-action-checkbox h-4 w-4 rounded-none border-slate-300 dark:border-slate-600 text-[#1E3A8A] accent-[#1E3A8A] focus:ring-[#1E3A8A]/25 cursor-pointer shrink-0"
          >
          <div class="min-w-0">
            <span class="text-xs font-bold text-slate-800 dark:text-slate-100 tracking-tight block truncate">${esc(actLabel)}</span>
            ${actDesc ? `<span class="text-[10px] text-slate-500 dark:text-slate-400 font-normal block truncate" title="${esc(actDesc)}">${esc(actDesc)}</span>` : ''}
          </div>
        </div>
        <span class="text-[9px] font-bold uppercase px-2 py-0.5 rounded-none border ${badgeStyle} shrink-0">
          ${esc(actNameUpper)}
        </span>
      </label>
    `;
  });

  container.innerHTML = html;
}

function applyActionHelper(type) {
  const checkboxes = document.querySelectorAll('.resource-action-checkbox');
  if (!checkboxes || checkboxes.length === 0) return;

  const crudNames = ['VIEW', 'CREATE', 'EDIT', 'DELETE'];

  checkboxes.forEach(cb => {
    const nameUpper = (cb.getAttribute('data-action-name') || '').toUpperCase().trim();

    if (type === 'crud') {
      cb.checked = crudNames.includes(nameUpper);
    } else if (type === 'select_all') {
      cb.checked = true;
    } else if (type === 'clear_all') {
      cb.checked = false;
    }
  });
}

function closeResourceModal() {
  rsCloseModal('resourceModal', 'resourceModalCard');
}

function openArchiveResourceModal(id) {
  dismissAllResourcePopovers();
  const res = systemResources.find(r => Number(r.id) === Number(id));
  if (!res) return;

  archiveTargetResourceId = Number(res.id);
  const normName = typeof window.normalizeResourceLabel === 'function'
    ? window.normalizeResourceLabel(res.name || '')
    : (res.name || '');
  const targetNameEl = document.getElementById('archiveTargetName');
  if (targetNameEl) targetNameEl.textContent = `Resource: ${normName}`;

  rsOpenModal('archiveModal', 'archiveModalCard');
}

function closeArchiveModal() {
  archiveTargetResourceId = null;
  rsCloseModal('archiveModal', 'archiveModalCard');
}

async function confirmArchiveResource() {
  if (!archiveTargetResourceId) return;

  const targetId = archiveTargetResourceId;
  closeArchiveModal();
  if (typeof updateResourceStatusInDb === 'function') await updateResourceStatusInDb(targetId, 'Archived');
}

async function toggleResourceStatus(id) {
  const res = systemResources.find(r => Number(r.id) === Number(id));
  if (!res) return;

  const nextStatus = String(res.status || '').trim().toLowerCase() === 'active' ? 'Inactive' : 'Active';
  if (typeof updateResourceStatusInDb === 'function') await updateResourceStatusInDb(id, nextStatus);
}

function openDeleteConfirmModal(id = null) {
  dismissAllResourcePopovers();
  const isSuperAdmin = currentUserScope ? !!currentUserScope.is_superadmin : false;
  const grantedActions = currentUserScope
    ? (currentUserScope.granted_actions || []).map(a => String(a).toUpperCase())
    : [];
  const canDelete = isSuperAdmin || grantedActions.includes('DELETE');

  if (!canDelete) {
    if (typeof showToast === 'function') showToast('Forbidden. View-only access level cannot delete system resources.', true);
    return;
  }

  const targetInfoEl = document.getElementById('deleteTargetInfo');

  if (id) {
    window.singleDeleteTargetResourceId = Number(id);
    const res = (window.systemResources || []).find(r => Number(r.id) === Number(id));
    const normName = res && typeof window.normalizeResourceLabel === 'function'
      ? window.normalizeResourceLabel(res.name || '')
      : (res ? res.name : '');
    if (targetInfoEl) targetInfoEl.textContent = res ? `Resource: ${normName}` : `Resource ID #${id}`;
  } else {
    window.singleDeleteTargetResourceId = null;
    const count = (window.selectedArchivedResourceIds || []).length;
    if (count === 0) {
      if (typeof showToast === 'function') showToast('No archived resources selected.', true);
      return;
    }
    if (targetInfoEl) targetInfoEl.textContent = `${count} selected archived resource(s)`;
  }

  rsOpenModal('deleteConfirmModal', 'deleteConfirmModalCard');
}

function closeDeleteConfirmModal() {
  window.singleDeleteTargetResourceId = null;
  rsCloseModal('deleteConfirmModal', 'deleteConfirmModalCard');
}

async function confirmPermanentDelete() {
  const targetIds = window.singleDeleteTargetResourceId ? [window.singleDeleteTargetResourceId] : (window.selectedArchivedResourceIds || []);

  closeDeleteConfirmModal();

  if (targetIds.length === 0) return;

  if (typeof deleteResourcesPermanently === 'function') {
    await deleteResourcesPermanently(targetIds);
  }
}

window.openCreateResourceModal = openCreateResourceModal;
window.openEditResourceModal = openEditResourceModal;
window.closeResourceModal = closeResourceModal;
window.renderActionCheckboxes = renderActionCheckboxes;
window.applyActionHelper = applyActionHelper;
window.openArchiveResourceModal = openArchiveResourceModal;
window.closeArchiveModal = closeArchiveModal;
window.confirmArchiveResource = confirmArchiveResource;
window.toggleResourceStatus = toggleResourceStatus;
window.openDeleteConfirmModal = openDeleteConfirmModal;
window.closeDeleteConfirmModal = closeDeleteConfirmModal;
window.confirmPermanentDelete = confirmPermanentDelete;
