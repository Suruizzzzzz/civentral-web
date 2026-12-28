// DEPARTMENT MODAL & PORTAL DROPDOWN CONTROLS
const deptDropdownRegistry = new Map();
let activeDeptDropdownState = null;

function dismissDeptPopovers() {
  if (typeof window.hideDepartmentPopover === 'function') window.hideDepartmentPopover();
  if (typeof window.hidePmActionPopover === 'function') window.hidePmActionPopover(true);
  ['dmActionFloatingPopover', 'udActionFloatingPopover', 'asActionFloatingPopover', 'rmActionFloatingPopover', 'mmActionFloatingPopover', 'rsActionFloatingPopover', 'amActionFloatingPopover', 'pmActionFloatingPopover'].forEach((pid) => {
    const el = document.getElementById(pid);
    if (el && el.classList) {
      el.classList.remove('opacity-100', 'translate-y-0');
      el.classList.add('opacity-0', 'translate-y-1', 'hidden');
    }
  });
}

function resolveDeptCardId(id) {
  if (id === 'deptModal') return 'deptModalCard';
  if (id === 'viewDeptModal') return 'viewDeptModalCard';
  return null;
}

function dmOpenModal(id) {
  if (!id || typeof id !== 'string') return;
  dismissDeptPopovers();
  closeAllDeptDropdowns();

  const modal = document.getElementById(id);
  if (!modal || !modal.classList) return;
  const cardId = resolveDeptCardId(id);
  const card = cardId ? document.getElementById(cardId) : (typeof modal.querySelector === 'function' ? modal.querySelector('.transform') : null);

  modal.classList.remove('opacity-0', 'pointer-events-none');
  modal.classList.add('opacity-100', 'pointer-events-auto');

  if (card && card.classList) {
    card.classList.remove('scale-95', 'opacity-0');
    card.classList.add('scale-100', 'opacity-100');
  }

  if (typeof initDeptLucideIcons === 'function') initDeptLucideIcons(modal);
}

function dmCloseModal(id) {
  if (!id || typeof id !== 'string') return;
  closeAllDeptDropdowns();

  const modal = document.getElementById(id);
  if (!modal || !modal.classList) return;
  const cardId = resolveDeptCardId(id);
  const card = cardId ? document.getElementById(cardId) : (typeof modal.querySelector === 'function' ? modal.querySelector('.transform') : null);

  modal.classList.remove('opacity-100', 'pointer-events-auto');
  modal.classList.add('opacity-0', 'pointer-events-none');

  if (card && card.classList) {
    card.classList.remove('scale-100', 'opacity-100');
    card.classList.add('scale-95', 'opacity-0');
  }
}

const activePageOpen = window.udOpenModal
  || window.asOpenModal
  || window.rmOpenModal
  || window.mmOpenModal
  || window.rsOpenModal
  || window.amOpenModal
  || window.acOpenModal
  || window.pmOpenModal
  || window.cdOpenModal
  || window.caOpenModal
  || window.uaOpenModal
  || window.lhOpenModal
  || window.dcOpenModal
  || (document.getElementById('deptsTableBody') ? dmOpenModal : null);

const activePageClose = window.udCloseModal
  || window.asCloseModal
  || window.rmCloseModal
  || window.mmCloseModal
  || window.rsCloseModal
  || window.amCloseModal
  || window.acCloseModal
  || window.pmCloseModal
  || window.cdCloseModal
  || window.caCloseModal
  || window.uaCloseModal
  || window.lhCloseModal
  || window.dcCloseModal
  || (document.getElementById('deptsTableBody') ? dmCloseModal : null);

window.dmOpenModal = dmOpenModal;
window.dmCloseModal = dmCloseModal;
if (typeof activePageOpen === 'function') {
  window.openModal = activePageOpen;
} else if (typeof window.openModal !== 'function') {
  window.openModal = dmOpenModal;
}
if (typeof activePageClose === 'function') {
  window.closeModal = activePageClose;
} else if (typeof window.closeModal !== 'function') {
  window.closeModal = dmCloseModal;
}

function closeDeptDropdownMenu(state, immediate = false) {
  if (!state) return;
  const { wrapper, trigger, menu, searchInput: sInput } = state;
  wrapper.classList.remove('is-open');
  trigger.setAttribute('aria-expanded', 'false');
  if (activeDeptDropdownState === state) activeDeptDropdownState = null;
  if (sInput) sInput.value = '';
  if (menu.classList.contains('hidden')) return;

  menu.classList.remove('is-opening');
  if (immediate) {
    menu.classList.remove('is-closing');
    menu.classList.add('hidden');
    return;
  }

  menu.classList.add('is-closing');
  setTimeout(() => {
    if (!wrapper.classList.contains('is-open')) {
      menu.classList.add('hidden');
      menu.classList.remove('is-closing');
    }
  }, 180);
}

function closeAllDeptDropdowns(exceptState = null) {
  deptDropdownRegistry.forEach((state) => {
    if (state !== exceptState) closeDeptDropdownMenu(state, true);
  });
}

function positionDeptDropdownMenu(state) {
  const { trigger, menu } = state;
  const rect = trigger.getBoundingClientRect();
  const margin = 8;
  const menuMaxH = 240;
  const width = Math.max(rect.width, 190);
  const clampedWidth = Math.min(width, window.innerWidth - margin * 2);

  let left = rect.left;
  if (left + clampedWidth > window.innerWidth - margin) {
    left = Math.max(margin, window.innerWidth - clampedWidth - margin);
  }
  left = Math.max(margin, left);

  const spaceBelow = window.innerHeight - rect.bottom - margin;
  const spaceAbove = rect.top - margin;
  const measuredH = Math.min(menu.scrollHeight || menuMaxH, menuMaxH);
  const flipUp = spaceBelow < Math.min(measuredH, 160) && spaceAbove > spaceBelow;

  menu.style.width = `${clampedWidth}px`;
  menu.style.left = `${Math.round(left)}px`;
  menu.classList.toggle('is-flip-up', flipUp);

  if (flipUp) {
    const maxH = Math.max(120, Math.min(menuMaxH, spaceAbove));
    menu.style.maxHeight = `${maxH}px`;
    menu.style.top = 'auto';
    menu.style.bottom = `${Math.round(window.innerHeight - rect.top + 4)}px`;
  } else {
    const maxH = Math.max(120, Math.min(menuMaxH, spaceBelow));
    menu.style.maxHeight = `${maxH}px`;
    menu.style.bottom = 'auto';
    menu.style.top = `${Math.round(rect.bottom + 4)}px`;
  }
}

function buildDeptDropdownOptions(state) {
  const { select, optionsContainer, searchWrap, searchInput: sInput, triggerLabel } = state;
  const allOpts = Array.from(select.options);
  const query = sInput ? sInput.value.toLowerCase().trim() : '';

  if (searchWrap) {
    searchWrap.classList.toggle('hidden', allOpts.length <= 6);
  }

  optionsContainer.innerHTML = '';
  const matched = allOpts.filter((opt) => !query || opt.textContent.toLowerCase().includes(query));

  if (matched.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'dm-select-empty';
    empty.textContent = 'No matching option found';
    optionsContainer.appendChild(empty);
  } else {
    matched.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dm-select-option' + (opt.value === select.value ? ' is-selected' : '');
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', opt.value === select.value ? 'true' : 'false');
      btn.title = opt.textContent;
      btn.innerHTML = `<span class="truncate">${typeof escapeDeptHtml === 'function' ? escapeDeptHtml(opt.textContent) : opt.textContent}</span>`;
      if (opt.value === select.value) {
        btn.innerHTML += '<i data-lucide="check" stroke-width="2" class="w-3.5 h-3.5 shrink-0 text-[#1E3A8A] dark:text-blue-300"></i>';
      }
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        select.value = opt.value;
        triggerLabel.textContent = opt.textContent;
        select.dispatchEvent(new Event('change', { bubbles: true }));
        buildDeptDropdownOptions(state);
        closeDeptDropdownMenu(state);
      });
      optionsContainer.appendChild(btn);
    });
  }

  const selectedOpt = select.options[select.selectedIndex];
  triggerLabel.textContent = selectedOpt ? selectedOpt.textContent : 'Select option';
  if (typeof initDeptLucideIcons === 'function') initDeptLucideIcons(optionsContainer);
}

function enhanceDeptSelect(selectId) {
  const select = document.getElementById(selectId);
  if (!select) return;
  if (deptDropdownRegistry.has(selectId)) {
    buildDeptDropdownOptions(deptDropdownRegistry.get(selectId));
    return;
  }

  const wrapper = document.createElement('div');
  wrapper.className = 'dm-select-wrapper w-full';
  select.parentNode.insertBefore(wrapper, select);
  wrapper.appendChild(select);
  select.classList.add('dm-select-native-hidden');
  select.tabIndex = -1;

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'dm-select-trigger rounded-none';
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');

  const triggerLabel = document.createElement('span');
  triggerLabel.className = 'truncate text-left flex-1';

  const chevron = document.createElement('span');
  chevron.className = 'dm-select-chevron shrink-0 text-slate-400 dark:text-slate-500 flex items-center';
  chevron.innerHTML = '<i data-lucide="chevron-down" stroke-width="1.75" class="w-3.5 h-3.5"></i>';

  trigger.appendChild(triggerLabel);
  trigger.appendChild(chevron);
  wrapper.appendChild(trigger);

  const menu = document.createElement('div');
  menu.className = 'dm-select-menu rounded-none hidden';
  menu.setAttribute('role', 'listbox');

  const searchWrap = document.createElement('div');
  searchWrap.className = 'dm-select-search-wrap hidden';
  searchWrap.innerHTML = '<i data-lucide="search" stroke-width="1.75" class="w-3.5 h-3.5 text-slate-400 shrink-0"></i>';
  const sInput = document.createElement('input');
  sInput.type = 'text';
  sInput.className = 'dm-select-search-input';
  sInput.placeholder = 'Filter options...';
  searchWrap.appendChild(sInput);

  const optionsContainer = document.createElement('div');
  optionsContainer.className = 'dm-select-options custom-scrollbar';

  menu.appendChild(searchWrap);
  menu.appendChild(optionsContainer);
  document.body.appendChild(menu);

  const state = { select, wrapper, trigger, triggerLabel, menu, searchWrap, searchInput: sInput, optionsContainer };
  deptDropdownRegistry.set(selectId, state);

  sInput.addEventListener('input', () => buildDeptDropdownOptions(state));
  sInput.addEventListener('click', (e) => e.stopPropagation());

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    dismissDeptPopovers();
    const isOpen = wrapper.classList.contains('is-open');
    closeAllDeptDropdowns(state);
    if (isOpen) {
      closeDeptDropdownMenu(state);
    } else {
      buildDeptDropdownOptions(state);
      wrapper.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      menu.classList.remove('hidden', 'is-closing');
      positionDeptDropdownMenu(state);
      menu.classList.add('is-opening');
      activeDeptDropdownState = state;
      if (!searchWrap.classList.contains('hidden')) {
        setTimeout(() => sInput.focus(), 40);
      }
    }
  });

  select.addEventListener('change', () => buildDeptDropdownOptions(state));
  buildDeptDropdownOptions(state);
  if (typeof initDeptLucideIcons === 'function') initDeptLucideIcons(wrapper);
  if (typeof initDeptLucideIcons === 'function') initDeptLucideIcons(searchWrap);
}

function syncDeptSelectUI(selectId) {
  const state = deptDropdownRegistry.get(selectId);
  if (state) buildDeptDropdownOptions(state);
}

window.enhanceDeptSelect = enhanceDeptSelect;
window.syncDeptSelectUI = syncDeptSelectUI;
window.closeAllDeptDropdowns = closeAllDeptDropdowns;

function setDeptModalIcon(iconName) {
  const box = document.getElementById('deptModalIconBox');
  if (!box) return;
  box.innerHTML = `<i id="deptModalIcon" data-lucide="${iconName}" stroke-width="1.75" class="w-4 h-4"></i>`;
  if (typeof initDeptLucideIcons === 'function') initDeptLucideIcons(box);
}

// Populate Admin Select
function populateAdminDropdown(selectedUserId = null) {
  const adminSelect = document.getElementById('deptAdmin');
  if (!adminSelect) return;

  adminSelect.innerHTML = '<option value="">Unassigned</option>';
  usersData.forEach((u) => {
    const rawName = `${u.first_name || ''} ${u.last_name || ''}`.trim();
    const fullName = typeof normalizeDeptLabel === 'function' ? normalizeDeptLabel(rawName) : rawName;
    const opt = document.createElement('option');
    opt.value = u.user_id;
    opt.textContent = fullName;
    if (selectedUserId && parseInt(selectedUserId, 10) === Number(u.user_id)) {
      opt.selected = true;
    }
    adminSelect.appendChild(opt);
  });

  syncDeptSelectUI('deptAdmin');
}

// Create Modal
function openCreateModal() {
  dismissDeptPopovers();
  const isSuperAdmin = currentUserScope ? !!currentUserScope.is_superadmin : false;
  const isGlobalAccess = currentUserScope ? !!currentUserScope.is_global_access : false;
  const grantedActions = currentUserScope ? (currentUserScope.granted_actions || []).map((a) => String(a).toUpperCase()) : [];
  const canCreate = isSuperAdmin || isGlobalAccess || grantedActions.includes('CREATE');

  if (!canCreate) {
    if (typeof showToast === 'function') showToast('Forbidden. View-only access level cannot create departments.', true);
    return;
  }

  const deptForm = document.getElementById('deptForm');
  if (deptForm) deptForm.reset();
  const deptIdRef = document.getElementById('deptIdRef');
  if (deptIdRef) deptIdRef.value = '';
  const modalTitle = document.getElementById('deptModalTitle');
  if (modalTitle) modalTitle.innerText = 'Create Department';
  setDeptModalIcon('building-2');
  if (typeof populateAdminDropdown === 'function') populateAdminDropdown();
  dmOpenModal('deptModal');
}

// Edit Modal
function openEditModal(deptId) {
  dismissDeptPopovers();
  const isSuperAdmin = currentUserScope ? !!currentUserScope.is_superadmin : false;
  const isGlobalAccess = currentUserScope ? !!currentUserScope.is_global_access : false;
  const grantedActions = currentUserScope ? (currentUserScope.granted_actions || []).map((a) => String(a).toUpperCase()) : [];
  const canEdit = isSuperAdmin || isGlobalAccess || grantedActions.includes('EDIT');

  if (!canEdit) {
    if (typeof showToast === 'function') showToast('Forbidden. View-only access level cannot modify departments.', true);
    return;
  }

  const dept = departmentsData.find((d) => d.department_id === deptId);
  if (!dept) return;

  document.getElementById('deptIdRef').value = dept.department_id;
  document.getElementById('deptName').value = typeof normalizeDeptLabel === 'function' ? normalizeDeptLabel(dept.department_name || '') : (dept.department_name || '');
  document.getElementById('deptCode').value = dept.department_code || '';
  document.getElementById('deptDesc').value = dept.description || '';

  populateAdminDropdown(dept.department_head_user_id);

  document.getElementById('deptModalTitle').innerText = 'Modify Department Parameters';
  setDeptModalIcon('pencil');
  dmOpenModal('deptModal');
}

// View Details Modal
function openViewModal(deptId) {
  dismissDeptPopovers();
  const dept = departmentsData.find((d) => d.department_id === deptId);
  if (!dept) return;

  const adminObj = dept.users || null;
  const rawAdminName = adminObj ? `${adminObj.first_name || ''} ${adminObj.last_name || ''}`.trim() : 'Unassigned';
  const adminName = typeof normalizeDeptLabel === 'function' ? normalizeDeptLabel(rawAdminName) : rawAdminName;
  const deptName = typeof normalizeDeptLabel === 'function' ? normalizeDeptLabel(dept.department_name || '—') : (dept.department_name || '—');

  const codeEl = document.getElementById('viewDeptCodeBadge');
  const nameEl = document.getElementById('viewDeptName');
  const descEl = document.getElementById('viewDeptDesc');
  const staffCountEl = document.getElementById('viewDeptStaffCount');
  const adminNameEl = document.getElementById('viewDeptAdminName');

  if (codeEl) codeEl.innerText = dept.department_code || '—';
  if (nameEl) nameEl.innerText = deptName;
  if (descEl) descEl.innerText = dept.description || 'No description provided.';

  const staffCount = dept.staff_count !== undefined ? dept.staff_count : (dept.users_count !== undefined ? dept.users_count : 0);
  if (staffCountEl) staffCountEl.innerText = `${staffCount} registered staff`;
  if (adminNameEl) adminNameEl.innerText = `Head: ${adminName}`;

  const scopesContainer = document.getElementById('viewDeptScopesContainer');
  if (scopesContainer) {
    const scopeSlug = (dept.department_code || 'dept').toLowerCase() + '_core';
    scopesContainer.innerHTML = `<span class="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-2.5 py-1 rounded-none text-[11px] font-semibold border border-slate-200 dark:border-slate-700 font-mono tracking-tight">${typeof escapeDeptHtml === 'function' ? escapeDeptHtml(scopeSlug) : scopeSlug}</span>`;
  }

  const logsBody = document.getElementById('recentAdminLogsBody');
  if (logsBody) {
    logsBody.innerHTML = `
      <tr>
        <td colspan="3" class="text-center py-4 text-slate-400 dark:text-slate-500 text-xs">No recent admin actions recorded.</td>
      </tr>
    `;
  }

  dmOpenModal('viewDeptModal');
}

window.openCreateModal = openCreateModal;
window.openEditModal = openEditModal;
window.openViewModal = openViewModal;
