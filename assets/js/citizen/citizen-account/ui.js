// CITIZEN ACCOUNT UI, PORTAL ACTION CONTROLS & PAGINATION

let currentCtrlPage = 1;
const ctrlPageSize = 10;
let activeFilteredCtrl = [];

window.currentCtrlPage = currentCtrlPage;

window.resetControlPage = function () {
  currentCtrlPage = 1;
  window.currentCtrlPage = 1;
};

window.changeControlPage = function (targetPage) {
  currentCtrlPage = targetPage;
  window.currentCtrlPage = targetPage;
  renderControlTable(activeFilteredCtrl);
};

function renderControlTable(list = ctrlCitizens) {
  activeFilteredCtrl = Array.isArray(list) ? list : [];

  if (typeof window.pruneCitizenDropdownMenus === 'function') {
    window.pruneCitizenDropdownMenus();
  }

  const ctrlTbody = document.getElementById('controlTableBody');
  if (!ctrlTbody) return;
  ctrlTbody.innerHTML = '';

  if (typeof window.pruneCitizenDropdownMenus === 'function') {
    window.pruneCitizenDropdownMenus();
  }

  const totalItems = activeFilteredCtrl.length;
  const totalPages = Math.ceil(totalItems / ctrlPageSize) || 1;

  if (currentCtrlPage > totalPages) currentCtrlPage = totalPages;
  if (currentCtrlPage < 1) currentCtrlPage = 1;
  window.currentCtrlPage = currentCtrlPage;

  if (totalItems === 0) {
    ctrlTbody.innerHTML = `
      <tr>
        <td colspan="5" class="px-6 py-12 text-center text-slate-400 dark:text-slate-500 font-medium">
          <i data-lucide="shield-check" stroke-width="1.5" class="w-8 h-8 mx-auto mb-2.5 opacity-55"></i>
          <span class="block text-xs">No records matched the filter criteria.</span>
        </td>
      </tr>
    `;
    const pagText = document.getElementById('ctrlPaginationText');
    if (pagText) {
      pagText.innerHTML = `Showing <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> to <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> of <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> records`;
    }
    renderControlPaginationControls(0, 1, 1);
    if (typeof window.initCitizenLucideIcons === 'function') window.initCitizenLucideIcons(ctrlTbody);
    return;
  }

  const esc = typeof window.escapeCitizenHtml === 'function' ? window.escapeCitizenHtml : (s) => s;
  const norm = typeof window.normalizeCitizenLabel === 'function' ? window.normalizeCitizenLabel : (s) => s;

  const startIndex = (currentCtrlPage - 1) * ctrlPageSize;
  const endIndex = Math.min(startIndex + ctrlPageSize, totalItems);
  const pageItems = activeFilteredCtrl.slice(startIndex, endIndex);
  const rowsHtml = [];

  pageItems.forEach((cit) => {
    let badgeClass = 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700';
    if (cit.status === 'Active') {
      badgeClass = 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60';
    } else if (cit.status === 'Locked') {
      badgeClass = 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60';
    } else if (cit.status === 'Suspended') {
      badgeClass = 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60';
    }

    const violationClass = cit.flagged
      ? 'text-rose-600 dark:text-rose-400 font-semibold'
      : 'text-slate-600 dark:text-slate-300 font-medium';

    const citIdEsc = esc(cit.id || '');
    const citNameEsc = esc(norm(cit.name || '—'));
    const citEmailEsc = esc(cit.email || '—');
    const citStatusEsc = esc(cit.status || 'Active');
    const citViolEsc = esc(cit.violations || '0 failed login attempts');

    rowsHtml.push(`
      <tr class="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition group">
        <td class="py-3 px-4 font-mono text-[11px] font-medium text-slate-600 dark:text-slate-300 tracking-tight select-all tabular-nums border-b border-slate-200/60 dark:border-slate-800/70 align-middle">
          ${citIdEsc}
        </td>

        <td class="py-3 px-4 border-b border-slate-200/60 dark:border-slate-800/70 align-middle">
          <div class="flex flex-col">
            <span class="font-semibold text-slate-900 dark:text-slate-100 text-xs tracking-tight leading-snug">${citNameEsc}</span>
            <span class="text-[11px] font-normal text-slate-500 dark:text-slate-400">${citEmailEsc}</span>
          </div>
        </td>

        <td class="py-3 px-4 border-b border-slate-200/60 dark:border-slate-800/70 align-middle">
          <span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded-none border ${badgeClass} inline-flex items-center tracking-wide">
            ${citStatusEsc}
          </span>
        </td>

        <td class="py-3 px-4 border-b border-slate-200/60 dark:border-slate-800/70 align-middle">
          <span class="text-xs tabular-nums ${violationClass}">${citViolEsc}</span>
        </td>

        <td class="py-3 px-4 text-right whitespace-nowrap border-b border-slate-200/60 dark:border-slate-800/70 align-middle">
          <div class="inline-flex items-center gap-2">
            <button type="button" onclick="openTimelineModal('${citIdEsc}')"
                    aria-label="Security Audit Trail"
                    data-popover-title="Security Audit Trail"
                    data-popover-sub="${citIdEsc}"
                    class="w-7 h-7 flex items-center justify-center border rounded-none transition cursor-pointer border-blue-200 bg-blue-50/80 text-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-white dark:border-blue-800/80 dark:bg-blue-950/40 dark:text-blue-300 dark:hover:bg-blue-900/70 cit-action-btn-navy cit-action-popover-trigger">
              <i data-lucide="history" stroke-width="1.75" class="w-3.5 h-3.5"></i>
            </button>

            <div class="w-[148px] text-left">
              <select onchange="if(typeof triggerStateChange === 'function') triggerStateChange('${citIdEsc}', this)"
                      aria-label="Choose state action for ${citIdEsc}"
                      class="ca-row-action-select w-full">
                <option value="">Choose Action</option>
                <option value="Activate">Activate</option>
                <option value="Deactivate">Deactivate</option>
                <option value="Lock">Lock Account</option>
                <option value="Unlock">Unlock Account</option>
                <option value="Suspend">Suspend Profile</option>
                <option value="Restore">Restore Defaults</option>
              </select>
            </div>
          </div>
        </td>
      </tr>
    `);
  });

  ctrlTbody.innerHTML = rowsHtml.join('');

  if (typeof window.enhanceCitizenSelectEl === 'function') {
    ctrlTbody.querySelectorAll('.ca-row-action-select').forEach((sel) => {
      window.enhanceCitizenSelectEl(sel, {
        compact: true,
        skipEmptyInMenu: true,
        placeholderLabel: 'Choose Action'
      });
    });
  }

  const pagText = document.getElementById('ctrlPaginationText');
  if (pagText) {
    pagText.innerHTML = `Showing <span class="font-semibold text-slate-700 dark:text-slate-200">${startIndex + 1}</span> to <span class="font-semibold text-slate-700 dark:text-slate-200">${endIndex}</span> of <span class="font-semibold text-slate-700 dark:text-slate-200">${totalItems}</span> records`;
  }

  renderControlPaginationControls(totalItems, totalPages, currentCtrlPage);
  if (typeof window.initCitizenLucideIcons === 'function') window.initCitizenLucideIcons(ctrlTbody);
}

function renderControlPaginationControls(totalItems, totalPages, currentPage) {
  const container = document.getElementById('ctrlPaginationControls');
  if (!container) return;

  const isPrevDisabled = currentPage <= 1 || totalItems === 0;
  const isNextDisabled = currentPage >= totalPages || totalItems === 0;

  let html = `
    <button type="button" class="${isPrevDisabled ? 'px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed' : 'px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 transition cursor-pointer'}"
            ${isPrevDisabled ? 'disabled' : ''} onclick="window.changeControlPage(${currentPage - 1})" aria-label="Previous Page">
      <i data-lucide="chevron-left" stroke-width="2" class="w-3.5 h-3.5"></i>
    </button>
  `;

  if (totalItems === 0) {
    html += `
      <button type="button" class="px-3.5 py-1.5 text-xs font-bold text-[#1E3A8A] dark:text-blue-300 bg-blue-50/80 dark:bg-blue-950/40 border border-[#1E3A8A]/30 dark:border-blue-500/40 z-10 cursor-default" disabled>1</button>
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
        html += `<button type="button" class="px-3.5 py-1.5 text-xs font-bold text-[#1E3A8A] dark:text-blue-300 bg-blue-50/80 dark:bg-blue-950/40 border border-[#1E3A8A]/30 dark:border-blue-500/40 z-10 cursor-default" aria-current="page">${p}</button>`;
      } else {
        html += `<button type="button" class="px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 border-l border-slate-200 dark:border-slate-700 transition cursor-pointer" onclick="window.changeControlPage(${p})">${p}</button>`;
      }
    });
  }

  html += `
    <button type="button" class="${isNextDisabled ? 'px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed border-l border-slate-200 dark:border-slate-700' : 'px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 border-l border-slate-200 dark:border-slate-700 transition cursor-pointer'}"
            ${isNextDisabled ? 'disabled' : ''} onclick="window.changeControlPage(${currentPage + 1})" aria-label="Next Page">
      <i data-lucide="chevron-right" stroke-width="2" class="w-3.5 h-3.5"></i>
    </button>
  `;

  container.innerHTML = html;
  if (typeof window.initCitizenLucideIcons === 'function') window.initCitizenLucideIcons(container);
}

function updateControlStats() {
  const activeCount = ctrlCitizens.filter((c) => c.status === 'Active').length;
  const inactiveCount = ctrlCitizens.filter((c) => c.status === 'Inactive').length;
  const lockedCount = ctrlCitizens.filter((c) => c.status === 'Locked').length;
  const suspendedCount = ctrlCitizens.filter((c) => c.status === 'Suspended').length;

  const stActive = document.getElementById('statActiveCount');
  const stInactive = document.getElementById('statInactiveCount');
  const stLocked = document.getElementById('statLockedCount');
  const stSuspended = document.getElementById('statSuspendedCount');

  if (stActive) stActive.innerText = `${activeCount} Accounts`;
  if (stInactive) stInactive.innerText = `${inactiveCount} Accounts`;
  if (stLocked) stLocked.innerText = `${lockedCount} Accounts`;
  if (stSuspended) stSuspended.innerText = `${suspendedCount} Accounts`;
}
