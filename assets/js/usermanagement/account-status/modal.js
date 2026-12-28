// MODAL CONTROLS
function openModal(id) {
  if (!id || typeof id !== 'string') return;
  const modal = document.getElementById(id);
  if (!modal || !modal.classList) return;
  modal.classList.remove('opacity-0', 'pointer-events-none');
  modal.classList.add('opacity-100', 'pointer-events-auto');
  const card = typeof modal.querySelector === 'function' ? modal.querySelector('.transform') : null;
  if (card && card.classList) {
    card.classList.remove('scale-95');
    card.classList.add('scale-100');
  }
  if (window.initLucideIcons) window.initLucideIcons(modal);
}

function closeModal(id) {
  if (!id || typeof id !== 'string') return;
  const modal = document.getElementById(id);
  if (!modal || !modal.classList) return;
  modal.classList.remove('opacity-100', 'pointer-events-auto');
  modal.classList.add('opacity-0', 'pointer-events-none');
  const card = typeof modal.querySelector === 'function' ? modal.querySelector('.transform') : null;
  if (card && card.classList) {
    card.classList.remove('scale-100');
    card.classList.add('scale-95');
  }
}

window.asOpenModal = openModal;
window.asCloseModal = closeModal;
window.openModal = openModal;
window.closeModal = closeModal;
