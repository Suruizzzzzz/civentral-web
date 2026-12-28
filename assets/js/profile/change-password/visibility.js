// Change Password Visibility
// Responsible for toggling the show/hide password text fields using Lucide icons

function toggleVisibility(inputId, iconId) {
  const input = document.getElementById(inputId);
  const currentIcon = document.getElementById(iconId);
  if (!input || !currentIcon) return;

  const parentBtn = currentIcon.parentElement;
  const showingPassword = input.type === 'password';
  input.type = showingPassword ? 'text' : 'password';

  if (parentBtn) {
    const nextIconName = showingPassword ? 'eye-off' : 'eye';
    const nextEl = document.createElement('i');
    nextEl.id = iconId;
    nextEl.setAttribute('data-lucide', nextIconName);
    nextEl.setAttribute('stroke-width', '1.75');
    nextEl.setAttribute('aria-hidden', 'true');
    nextEl.className = 'w-4 h-4';
    parentBtn.replaceChildren(nextEl);

    if (typeof window.initLucideIcons === 'function') {
      window.initLucideIcons(parentBtn);
    }
  }
}
