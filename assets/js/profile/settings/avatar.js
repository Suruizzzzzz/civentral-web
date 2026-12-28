// Settings Avatar
// Responsible for handling profile picture uploads, previews, and removals

function previewAvatar(event) {
  const file = event.target && event.target.files && event.target.files[0];
  if (!file) return;

  if (file.size > 2 * 1024 * 1024) {
    if (typeof showToast === 'function') {
      showToast('File too large! Maximum size is 2MB.', 'error');
    }
    event.target.value = '';
    return;
  }

  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedMimeTypes.includes(file.type)) {
    if (typeof showToast === 'function') {
      showToast('Invalid format. Only JPG, PNG, and WebP files are allowed.', 'error');
    }
    event.target.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = function (e) {
    currentAvatarBase64 = e.target.result;
    const avatarImg = document.getElementById('avatarPreview');
    if (avatarImg) avatarImg.src = currentAvatarBase64;
    if (typeof showToast === 'function') {
      showToast('Avatar preview updated! Click Save Settings to apply.', 'info');
    }
  };
  reader.readAsDataURL(file);
}

function buildLocalAvatarDataUri(name, bg = '#1E3A8A', fg = '#ffffff') {
  const parts = String(name || 'User').trim().split(/\s+/).filter(Boolean);
  const initials = (parts.length >= 2 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0] || 'U').slice(0, 2)).toUpperCase();
  const safe = initials.replace(/[^A-Z0-9]/g, '') || 'U';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" fill="${bg}"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="${fg}" font-family="Inter,sans-serif" font-size="52" font-weight="700">${safe}</text></svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

function removePhoto() {
  currentAvatarBase64 = 'default-avatar.png';
  const name = (typeof userProfile !== 'undefined' && userProfile && userProfile.full_name) ? userProfile.full_name : 'User';
  const defaultAvatar = buildLocalAvatarDataUri(name);
  const avatarImg = document.getElementById('avatarPreview');
  if (avatarImg) avatarImg.src = defaultAvatar;
  const fileInput = document.getElementById('avatarFileInput');
  if (fileInput) fileInput.value = '';
  if (typeof showToast === 'function') {
    showToast('Profile photo set to default. Click Save Settings to apply.', 'info');
  }
}
