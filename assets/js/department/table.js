// DEPARTMENT TABLE UI, FLOATING POPOVERS & PAGINATION

let currentDeptPage = 1;
const deptPageSize = 10;
let activeFilteredDepts = [];

window.currentDeptPage = currentDeptPage;

window.resetDeptPage = function () {
  currentDeptPage = 1;
  window.currentDeptPage = 1;
};

window.changeDeptPage = function (targetPage) {
  currentDeptPage = targetPage;
  window.currentDeptPage = targetPage;
  renderDepts(activeFilteredDepts);
};

// Render Table Rows
function renderDepts(deptsList = departmentsData) {
  if (!deptsTbody) return;
  activeFilteredDepts = Array.isArray(deptsList) ? deptsList : [];
  deptsTbody.innerHTML = '';

  const totalItems = activeFilteredDepts.length;
  const totalPages = Math.ceil(totalItems / deptPageSize) || 1;

  if (currentDeptPage > totalPages) currentDeptPage = totalPages;
  if (currentDeptPage < 1) currentDeptPage = 1;
  window.currentDeptPage = currentDeptPage;

  if (totalItems === 0) {
    deptsTbody.innerHTML = `
      <tr>
        <td colspan="5" class="px-6 py-12 text-center text-slate-400 dark:text-slate-500 font-medium">
          <i data-lucide="building-2" stroke-width="1.5" class="w-8 h-8 mx-auto mb-2.5 opacity-55"></i>
          <span class="block text-xs">No departments matched your query.</span>
        </td>
      </tr>
    `;
    const paginationEl = document.getElementById('deptsPaginationText');
    if (paginationEl) {
      paginationEl.classList.add('tabular-nums');
      paginationEl.innerHTML = `Showing <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> to <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> of <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> records`;
    }
    renderDeptsPaginationControls(0, 1, 1);
    if (typeof initDeptLucideIcons === 'function') initDeptLucideIcons(deptsTbody);
    return;
  }

  const startIndex = (currentDeptPage - 1) * deptPageSize;
  const endIndex = Math.min(startIndex + deptPageSize, totalItems);
  const pageItems = activeFilteredDepts.slice(startIndex, endIndex);

  const isSuperAdmin = currentUserScope ? !!currentUserScope.is_superadmin : false;
  const isGlobalAccess = currentUserScope ? !!currentUserScope.is_global_access : false;
  const grantedActions = currentUserScope ? (currentUserScope.granted_actions || []).map((a) => String(a).toUpperCase()) : [];
  const canEdit = isSuperAdmin || isGlobalAccess || grantedActions.includes('EDIT');

  const rowsHtml = [];

  pageItems.forEach((dept) => {
    const isActive = dept.status === 'Active';
    const statusClass = isActive
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60'
      : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700';

    const deptNameRaw = typeof normalizeDeptLabel === 'function'
      ? normalizeDeptLabel(dept.department_name || '')
      : (dept.department_name || '');
    const deptName = typeof escapeDeptHtml === 'function' ? escapeDeptHtml(deptNameRaw) : deptNameRaw;
    const deptCode = typeof escapeDeptHtml === 'function' ? escapeDeptHtml(dept.department_code || '') : (dept.department_code || '');
    const scopeSlug = typeof escapeDeptHtml === 'function'
      ? escapeDeptHtml(`${(dept.department_code || 'dept').toLowerCase()}_core`)
      : `${(dept.department_code || 'dept').toLowerCase()}_core`;

    const adminObj = dept.users || null;
    const adminNameRaw = adminObj
      ? (typeof normalizeDeptLabel === 'function'
          ? normalizeDeptLabel(`${adminObj.first_name || ''} ${adminObj.last_name || ''}`.trim())
          : `${adminObj.first_name || ''} ${adminObj.last_name || ''}`.trim())
      : null;
    const hasAdmin = !!adminNameRaw;
    const adminNameEsc = hasAdmin && typeof escapeDeptHtml === 'function' ? escapeDeptHtml(adminNameRaw) : adminNameRaw;

    const adminDisplay = hasAdmin
      ? `<span class="font-semibold text-slate-700 dark:text-slate-200">${adminNameEsc}</span>`
      : `<span class="bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 px-2 py-0.5 rounded-none text-[11px] font-semibold border border-amber-200/80 dark:border-amber-800/60 inline-flex items-center gap-1"><i data-lucide="user-x" stroke-width="1.75" class="w-3 h-3"></i><span>Unassigned</span></span>`;

    const isChecked = isActive ? 'checked' : '';
    const togglePopoverTitle = isActive ? 'Deactivate Department' : 'Activate Department';

    const warningBanner = !hasAdmin ? `
      <tr class="bg-amber-50/40 dark:bg-amber-950/20 border-b border-slate-200/60 dark:border-slate-800">
        <td colspan="5" class="px-6 py-2">
          <div class="flex items-center gap-2 text-[11px] text-amber-800 dark:text-amber-300 font-medium">
            <i data-lucide="alert-triangle" stroke-width="1.75" class="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0"></i>
            <span>Attention required: This department currently has no assigned Department Head. System routing may default to global admin.</span>
          </div>
        </td>
      </tr>
    ` : '';

    rowsHtml.push(`
      <tr class="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition group">
        <td class="py-3 px-4 border-b border-slate-200/60 dark:border-slate-800/70 align-middle">
          <div class="flex items-center gap-3">
            <div class="h-9 w-9 rounded-none bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#1E3A8A] dark:text-blue-300 shrink-0">
              <i data-lucide="building-2" stroke-width="1.75" class="w-4 h-4"></i>
            </div>
            <div>
              <span class="font-semibold text-slate-900 dark:text-slate-100 tracking-tight text-xs block">${deptName}</span>
              <span class="text-[11px] font-medium text-slate-500 dark:text-slate-400 font-mono tabular-nums uppercase tracking-wider">${deptCode}</span>
            </div>
          </div>
        </td>

        <td class="py-3 px-4 text-xs text-slate-600 dark:text-slate-300 border-b border-slate-200/60 dark:border-slate-800/70 align-middle">
          ${adminDisplay}
        </td>

        <td class="py-3 px-4 border-b border-slate-200/60 dark:border-slate-800/70 align-middle">
          <span class="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-none px-2 py-0.5 text-[11px] text-slate-600 dark:text-slate-300 font-medium font-mono tabular-nums tracking-tight">${scopeSlug}</span>
        </td>

        <td class="py-3 px-4 border-b border-slate-200/60 dark:border-slate-800/70 align-middle">
          <span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded-none border ${statusClass} inline-flex items-center tracking-wide">${typeof escapeDeptHtml === 'function' ? escapeDeptHtml(dept.status || 'Inactive') : (dept.status || 'Inactive')}</span>
        </td>

        <td class="py-3 px-4 text-right whitespace-nowrap border-b border-slate-200/60 dark:border-slate-800/70 align-middle">
          <div class="inline-flex items-center gap-2.5">
            ${canEdit ? `
            <label class="relative inline-flex items-center cursor-pointer select-none dm-action-popover-trigger"
                   data-popover-title="${togglePopoverTitle}"
                   data-popover-sub="${deptCode}">
              <input type="checkbox" ${isChecked} onchange="handleDeptToggle(${dept.department_id}, this)" class="sr-only peer" aria-label="${togglePopoverTitle}">
              <div class="w-8 h-4.5 bg-slate-200 dark:bg-slate-700 rounded-full peer peer-focus:ring-2 peer-focus:ring-[#1E3A8A]/25 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-emerald-600"></div>
            </label>` : ''}

            <button type="button" onclick="openViewModal(${dept.department_id})"
                    aria-label="View Summary Details"
                    data-popover-title="View Summary Details"
                    data-popover-sub="${deptCode}"
                    class="w-7 h-7 flex items-center justify-center border rounded-none transition cursor-pointer border-blue-200 bg-blue-50/80 text-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-white dark:border-blue-800/80 dark:bg-blue-950/40 dark:text-blue-300 dark:hover:bg-blue-900/70 dm-action-btn-navy dm-action-popover-trigger">
              <i data-lucide="eye" stroke-width="1.75" class="w-3.5 h-3.5"></i>
            </button>

            ${canEdit ? `
            <button type="button" onclick="openEditModal(${dept.department_id})"
                    aria-label="Edit Parameters"
                    data-popover-title="Modify Department"
                    data-popover-sub="${deptCode}"
                    class="w-7 h-7 flex items-center justify-center border rounded-none transition cursor-pointer border-amber-200 bg-amber-50/80 text-amber-700 hover:bg-amber-600 hover:text-white dark:border-amber-800/80 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-900/70 dm-action-btn-amber dm-action-popover-trigger">
              <i data-lucide="pencil" stroke-width="1.75" class="w-3.5 h-3.5"></i>
            </button>` : ''}
          </div>
        </td>
      </tr>
      ${warningBanner}
    `);
  });

  deptsTbody.innerHTML = rowsHtml.join('');

  const paginationEl = document.getElementById('deptsPaginationText');
  if (paginationEl) {
    paginationEl.classList.add('tabular-nums');
    paginationEl.innerHTML = `Showing <span class="font-semibold text-slate-700 dark:text-slate-200">${startIndex + 1}</span> to <span class="font-semibold text-slate-700 dark:text-slate-200">${endIndex}</span> of <span class="font-semibold text-slate-700 dark:text-slate-200">${totalItems}</span> records`;
  }

  renderDeptsPaginationControls(totalItems, totalPages, currentDeptPage);
  if (typeof initDeptLucideIcons === 'function') initDeptLucideIcons(deptsTbody);
}

// Render Department Pagination Controls
function renderDeptsPaginationControls(totalItems, totalPages, currentPage) {
  const container = document.getElementById('deptsPaginationControls');
  if (!container) return;

  const isPrevDisabled = currentPage <= 1 || totalItems === 0;
  const isNextDisabled = currentPage >= totalPages || totalItems === 0;

  let html = `
    <button type="button" class="${isPrevDisabled ? 'px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed' : 'px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 transition cursor-pointer'}"
            ${isPrevDisabled ? 'disabled' : ''} onclick="window.changeDeptPage(${currentPage - 1})" aria-label="Previous Page">
      <i data-lucide="chevron-left" stroke-width="2" class="w-3.5 h-3.5"></i>
    </button>
  `;

  if (totalItems === 0) {
    html += `
      <button type="button" class="px-3.5 py-1.5 text-xs font-bold tabular-nums text-[#1E3A8A] dark:text-blue-300 bg-blue-50/80 dark:bg-blue-950/40 border border-[#1E3A8A]/30 dark:border-blue-500/40 z-10 cursor-default" disabled>1</button>
    `;
  } else {
    let pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else if (currentPage <= 4) {
      pages = [1, 2, 3, 4, 5, '...', totalPages];
    } else if (currentPage >= totalPages - 3) {
      pages = [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    } else {
      pages = [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
    }

    pages.forEach((p) => {
      if (p === '...') {
        html += `<span class="px-3.5 py-1.5 text-xs font-medium text-slate-400 dark:text-slate-500 border-l border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 select-none">...</span>`;
      } else if (p === currentPage) {
        html += `<button type="button" class="px-3.5 py-1.5 text-xs font-bold tabular-nums text-[#1E3A8A] dark:text-blue-300 bg-blue-50/80 dark:bg-blue-950/40 border border-[#1E3A8A]/30 dark:border-blue-500/40 z-10 cursor-default" aria-current="page">${p}</button>`;
      } else {
        html += `<button type="button" class="px-3.5 py-1.5 text-xs font-medium tabular-nums text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 border-l border-slate-200 dark:border-slate-700 transition cursor-pointer" onclick="window.changeDeptPage(${p})">${p}</button>`;
      }
    });
  }

  html += `
    <button type="button" class="${isNextDisabled ? 'px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed border-l border-slate-200 dark:border-slate-700' : 'px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 border-l border-slate-200 dark:border-slate-700 transition cursor-pointer'}"
            ${isNextDisabled ? 'disabled' : ''} onclick="window.changeDeptPage(${currentPage + 1})" aria-label="Next Page">
      <i data-lucide="chevron-right" stroke-width="2" class="w-3.5 h-3.5"></i>
    </button>
  `;

  container.innerHTML = html;
  if (typeof initDeptLucideIcons === 'function') initDeptLucideIcons(container);
}

// Update Statistics Cards
function updateSummary() {
  const total = departmentsData.length;
  const activeCount = departmentsData.filter((d) => d.status === 'Active').length;
  const assignedAdmins = departmentsData.filter((d) => d.department_head_user_id).length;

  const totalEl = document.getElementById('statTotalDepts');
  const activeEl = document.getElementById('statIntegrations');
  const adminsEl = document.getElementById('statAssignedAdmins');

  if (totalEl) totalEl.innerText = `${total} Defined`;
  if (activeEl) activeEl.innerText = `${activeCount} Active`;
  if (adminsEl) adminsEl.innerText = `${assignedAdmins} Assigned`;
}
