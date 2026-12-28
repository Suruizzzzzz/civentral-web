// CITIZEN DIRECTORY UI & PAGINATION

let currentCitizenPage = 1;
const citizenPageSize = 10;
let activeFilteredCitizens = [];

window.currentCitizenPage = currentCitizenPage;

window.resetCitizenPage = function () {
  currentCitizenPage = 1;
  window.currentCitizenPage = 1;
};

window.changeCitizenPage = function (targetPage) {
  currentCitizenPage = targetPage;
  window.currentCitizenPage = targetPage;
  renderCitizens(activeFilteredCitizens);
};

function updateMetrics(allList = mockCitizens) {
  const metricTotal = document.getElementById('metricTotal');
  const metricActive = document.getElementById('metricActive');
  const metricInactive = document.getElementById('metricInactive');
  const metricLocked = document.getElementById('metricLocked');

  if (metricTotal) metricTotal.innerText = allList.length;
  if (metricActive) metricActive.innerText = allList.filter((c) => c.status === 'Active').length;
  if (metricInactive) metricInactive.innerText = allList.filter((c) => c.status === 'Inactive' || c.status === 'Pending').length;
  if (metricLocked) metricLocked.innerText = allList.filter((c) => c.status === 'Locked').length;
}

function renderCitizens(list = mockCitizens) {
  activeFilteredCitizens = Array.isArray(list) ? list : [];
  updateMetrics();

  const citizenTbody = document.getElementById('citizenTableBody');
  if (!citizenTbody) return;
  citizenTbody.innerHTML = '';

  const totalItems = activeFilteredCitizens.length;
  const totalPages = Math.ceil(totalItems / citizenPageSize) || 1;

  if (currentCitizenPage > totalPages) currentCitizenPage = totalPages;
  if (currentCitizenPage < 1) currentCitizenPage = 1;
  window.currentCitizenPage = currentCitizenPage;

  if (totalItems === 0) {
    citizenTbody.innerHTML = `
      <tr>
        <td colspan="6" class="px-6 py-12 text-center text-slate-400 dark:text-slate-500 font-medium">
          <i data-lucide="users" stroke-width="1.5" class="w-8 h-8 mx-auto mb-2.5 opacity-55"></i>
          <span class="block text-xs">No citizen accounts match the criteria.</span>
        </td>
      </tr>
    `;
    const pagText = document.getElementById('citizenPaginationText');
    if (pagText) {
      pagText.innerHTML = `Showing <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> to <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> of <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> records`;
    }
    renderCitizenPaginationControls(0, 1, 1);
    if (typeof window.initCitizenLucideIcons === 'function') window.initCitizenLucideIcons(citizenTbody);
    return;
  }

  const esc = typeof window.escapeCitizenHtml === 'function' ? window.escapeCitizenHtml : (s) => s;
  const norm = typeof window.normalizeCitizenLabel === 'function' ? window.normalizeCitizenLabel : (s) => s;

  const startIndex = (currentCitizenPage - 1) * citizenPageSize;
  const endIndex = Math.min(startIndex + citizenPageSize, totalItems);
  const pageItems = activeFilteredCitizens.slice(startIndex, endIndex);
  const rowsHtml = [];

  pageItems.forEach((cit) => {
    let statusClass = 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700';
    if (cit.status === 'Active') {
      statusClass = 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60';
    } else if (cit.status === 'Locked') {
      statusClass = 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60';
    }

    const isLocked = cit.status === 'Locked';
    const lockTitle = isLocked ? 'Unlock Account' : 'Place Security Lock';
    const lockIconName = isLocked ? 'lock-open' : 'lock';
    const lockBtnClass = isLocked
      ? 'border-emerald-200 bg-emerald-50/80 text-emerald-700 hover:bg-emerald-600 hover:text-white dark:border-emerald-800/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-900/70 cit-action-btn-emerald'
      : 'border-rose-200 bg-rose-50/80 text-rose-600 hover:bg-rose-600 hover:text-white dark:border-rose-800/80 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-900/70 cit-action-btn-rose';

    const rawDate = cit.regDate ? new Date(cit.regDate) : null;
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    const formattedRegDate = (rawDate && !Number.isNaN(rawDate.getTime())) ? rawDate.toLocaleDateString('en-US', options) : (cit.regDate || '—');

    const citIdEsc = esc(cit.id || '');
    const citNameEsc = esc(norm(cit.name || '—'));
    const citEmailEsc = esc(cit.email || '—');
    const citBrgyEsc = esc(norm(cit.barangay || '—'));
    const citStatusEsc = esc(cit.status || 'Active');
    const citLastEsc = esc(cit.lastLogin || '—');

    rowsHtml.push(`
      <tr class="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition group">
        <td class="py-3 px-4 font-mono text-[11px] font-medium text-slate-600 dark:text-slate-300 select-all tracking-tight tabular-nums border-b border-slate-200/60 dark:border-slate-800/70 align-middle">
          ${citIdEsc}
        </td>

        <td class="py-3 px-4 border-b border-slate-200/60 dark:border-slate-800/70 align-middle">
          <div class="flex flex-col">
            <span class="font-semibold text-slate-900 dark:text-slate-100 text-xs tracking-tight leading-snug">${citNameEsc}</span>
            <span class="text-[11px] font-normal text-slate-500 dark:text-slate-400">${citEmailEsc}</span>
          </div>
        </td>

        <td class="py-3 px-4 text-xs font-normal text-slate-600 dark:text-slate-300 border-b border-slate-200/60 dark:border-slate-800/70 align-middle">
          ${citBrgyEsc}
        </td>

        <td class="py-3 px-4 border-b border-slate-200/60 dark:border-slate-800/70 align-middle">
          <span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded-none border ${statusClass} inline-flex items-center tracking-wide">
            ${citStatusEsc}
          </span>
        </td>

        <td class="py-3 px-4 space-y-1 border-b border-slate-200/60 dark:border-slate-800/70 align-middle">
          <div class="flex items-center gap-1.5">
            <span class="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Registered:</span>
            <span class="font-normal text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">${esc(formattedRegDate)}</span>
          </div>
          <div class="flex items-center gap-1.5">
            <span class="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase">Last Active:</span>
            <span class="font-normal text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">${citLastEsc}</span>
          </div>
        </td>

        <td class="py-3 px-4 text-right whitespace-nowrap border-b border-slate-200/60 dark:border-slate-800/70 align-middle">
          <div class="inline-flex items-center gap-1.5">
            <button type="button" onclick="openViewModal('${citIdEsc}')"
                    aria-label="View Portal Profile"
                    data-popover-title="View Portal Profile"
                    data-popover-sub="${citIdEsc}"
                    class="w-7 h-7 flex items-center justify-center border rounded-none transition cursor-pointer border-blue-200 bg-blue-50/80 text-[#1E3A8A] hover:bg-[#1E3A8A] hover:text-white dark:border-blue-800/80 dark:bg-blue-950/40 dark:text-blue-300 dark:hover:bg-blue-900/70 cit-action-btn-navy cit-action-popover-trigger">
              <i data-lucide="eye" stroke-width="1.75" class="w-3.5 h-3.5"></i>
            </button>

            <button type="button" onclick="openLockModal('${citIdEsc}')"
                    aria-label="${lockTitle}"
                    data-popover-title="${lockTitle}"
                    data-popover-sub="${citIdEsc}"
                    class="w-7 h-7 flex items-center justify-center border rounded-none transition cursor-pointer cit-action-popover-trigger ${lockBtnClass}">
              <i data-lucide="${lockIconName}" stroke-width="1.75" class="w-3.5 h-3.5"></i>
            </button>

            <button type="button" onclick="openResetModal('${citIdEsc}')"
                    aria-label="Reset Password Access"
                    data-popover-title="Reset Password Access"
                    data-popover-sub="${citIdEsc}"
                    class="w-7 h-7 flex items-center justify-center border rounded-none transition cursor-pointer border-amber-200 bg-amber-50/80 text-amber-700 hover:bg-amber-600 hover:text-white dark:border-amber-800/80 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-900/70 cit-action-btn-amber cit-action-popover-trigger">
              <i data-lucide="key-round" stroke-width="1.75" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </td>
      </tr>
    `);
  });

  citizenTbody.innerHTML = rowsHtml.join('');

  const pagText = document.getElementById('citizenPaginationText');
  if (pagText) {
    pagText.innerHTML = `Showing <span class="font-semibold text-slate-700 dark:text-slate-200">${startIndex + 1}</span> to <span class="font-semibold text-slate-700 dark:text-slate-200">${endIndex}</span> of <span class="font-semibold text-slate-700 dark:text-slate-200">${totalItems}</span> records`;
  }

  renderCitizenPaginationControls(totalItems, totalPages, currentCitizenPage);
  if (typeof window.initCitizenLucideIcons === 'function') window.initCitizenLucideIcons(citizenTbody);
}

function renderCitizenPaginationControls(totalItems, totalPages, currentPage) {
  const container = document.getElementById('citizenPaginationControls');
  if (!container) return;

  const isPrevDisabled = currentPage <= 1 || totalItems === 0;
  const isNextDisabled = currentPage >= totalPages || totalItems === 0;

  let html = `
    <button type="button" class="${isPrevDisabled ? 'px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed' : 'px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 transition cursor-pointer'}"
            ${isPrevDisabled ? 'disabled' : ''} onclick="window.changeCitizenPage(${currentPage - 1})" aria-label="Previous Page">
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
        html += `<button type="button" class="px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 border-l border-slate-200 dark:border-slate-700 transition cursor-pointer" onclick="window.changeCitizenPage(${p})">${p}</button>`;
      }
    });
  }

  html += `
    <button type="button" class="${isNextDisabled ? 'px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed border-l border-slate-200 dark:border-slate-700' : 'px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/60 border-l border-slate-200 dark:border-slate-700 transition cursor-pointer'}"
            ${isNextDisabled ? 'disabled' : ''} onclick="window.changeCitizenPage(${currentPage + 1})" aria-label="Next Page">
      <i data-lucide="chevron-right" stroke-width="2" class="w-3.5 h-3.5"></i>
    </button>
  `;

  container.innerHTML = html;
  if (typeof window.initCitizenLucideIcons === 'function') window.initCitizenLucideIcons(container);
}
