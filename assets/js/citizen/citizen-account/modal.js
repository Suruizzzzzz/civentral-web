// CITIZEN ACCOUNT MODALS (collision-safe caOpenModal / caCloseModal)

function resolveCitizenAccountCardId(id) {
  if (id === 'stateChangeModal') return 'stateChangeModalCard';
  if (id === 'timelineModal') return 'timelineModalCard';
  return null;
}

function caOpenModal(id) {
  if (!id || typeof id !== 'string') return;
  if (typeof window.hideCitizenPopovers === 'function') window.hideCitizenPopovers();
  if (typeof window.closeAllCitizenDropdowns === 'function') window.closeAllCitizenDropdowns();

  const modal = document.getElementById(id);
  if (!modal || !modal.classList) return;
  const cardId = resolveCitizenAccountCardId(id);
  const card = cardId ? document.getElementById(cardId) : modal.querySelector('.transform');

  modal.classList.remove('opacity-0', 'pointer-events-none');
  modal.classList.add('opacity-100', 'pointer-events-auto');
  if (card && card.classList) {
    card.classList.remove('scale-95', 'opacity-0');
    card.classList.add('scale-100', 'opacity-100');
  }

  if (typeof window.initCitizenLucideIcons === 'function') window.initCitizenLucideIcons(modal);
}

function caCloseModal(id) {
  if (!id || typeof id !== 'string') return;
  if (typeof window.closeAllCitizenDropdowns === 'function') window.closeAllCitizenDropdowns();

  const modal = document.getElementById(id);
  if (!modal || !modal.classList) return;
  const cardId = resolveCitizenAccountCardId(id);
  const card = cardId ? document.getElementById(cardId) : modal.querySelector('.transform');

  modal.classList.remove('opacity-100', 'pointer-events-auto');
  modal.classList.add('opacity-0', 'pointer-events-none');
  if (card && card.classList) {
    card.classList.remove('scale-100', 'opacity-100');
    card.classList.add('scale-95', 'opacity-0');
  }
}

window.caOpenModal = caOpenModal;
window.caCloseModal = caCloseModal;
window.openModal = caOpenModal;
window.closeModal = caCloseModal;

function openTimelineModal(citId) {
  const cit = ctrlCitizens.find((c) => c.id === citId);
  if (!cit) return;

  const esc = typeof window.escapeCitizenHtml === 'function' ? window.escapeCitizenHtml : (s) => s;
  const norm = typeof window.normalizeCitizenLabel === 'function' ? window.normalizeCitizenLabel : (s) => s;

  const mName = document.getElementById('timelineCitizenName');
  const mId = document.getElementById('timelineCitizenId');
  if (mName) mName.innerText = norm(cit.name || 'Citizen Account');
  if (mId) mId.innerText = cit.id || '—';

  const tContainer = document.getElementById('timelineContainer');
  if (tContainer) {
    if (cit.timeline && cit.timeline.length > 0) {
      tContainer.innerHTML = cit.timeline.map((log) => `
        <div class="relative pl-5 pb-3.5">
          <div class="absolute -left-[21px] top-1.5 h-3 w-3 rounded-none border bg-white dark:bg-slate-900 border-[#1E3A8A]/50 dark:border-blue-400/60 flex items-center justify-center">
            <span class="h-1 w-1 bg-[#1E3A8A] dark:bg-blue-400"></span>
          </div>
          <div class="font-semibold text-slate-900 dark:text-slate-100 tracking-tight text-xs">${esc(norm(log.action || 'Event Logged'))}</div>
          <div class="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-0.5 tabular-nums">${esc(log.date || '—')} by <span class="text-slate-700 dark:text-slate-200 font-semibold">${esc(norm(log.admin || 'System Admin'))}</span></div>
          <p class="text-[11.5px] text-slate-600 dark:text-slate-300 mt-1.5 bg-slate-50 dark:bg-slate-950/60 p-2.5 rounded-none border border-slate-200 dark:border-slate-800">Reason: &ldquo;${esc(log.reason || 'Standard operational verification')}&rdquo;</p>
        </div>
      `).join('');
    } else {
      tContainer.innerHTML = '<p class="text-xs text-slate-400 dark:text-slate-500 py-3">No security audit trail records found.</p>';
    }
  }

  caOpenModal('timelineModal');
}

window.openTimelineModal = openTimelineModal;
