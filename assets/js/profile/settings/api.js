// Settings API
// Responsible for all AJAX/fetch requests related to user settings

let userProfile = null;
let currentAvatarBase64 = null;

async function fetchProfileData() {
  try {
    const result = await civentralFetchProfile('../../api/employee/get-profile.php');
    if (result && result.status === 'success' && result.data) {
      userProfile = result.data;
      const errBanner = document.getElementById('settingsFetchErrorBanner');
      if (errBanner) errBanner.classList.add('hidden');
      if (typeof populateProfileUI === 'function') {
        populateProfileUI();
      }
    } else {
      if (typeof handleSettingsFetchError === 'function') {
        handleSettingsFetchError((result && result.message) || 'Error loading account settings.');
      }
      if (typeof showToast === 'function') {
        showToast((result && result.message) || 'Error loading account settings.', 'error');
      }
    }
  } catch (err) {
    console.error('Error fetching profile settings:', err);
    if (typeof handleSettingsFetchError === 'function') {
      handleSettingsFetchError('Error loading account settings.');
    }
    if (typeof showToast === 'function') {
      showToast('Error loading account settings.', 'error');
    }
  } finally {
    if (typeof revealSettingsPanels === 'function') {
      revealSettingsPanels();
    }
  }
}

function setSaveSettingsBtnState(btn, isSaving) {
  if (!btn) return;
  btn.disabled = isSaving;
  if (isSaving) {
    btn.innerHTML =
      '<i data-lucide="loader-2" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0 animate-spin" aria-hidden="true"></i>' +
      '<span>Saving...</span>';
  } else {
    btn.innerHTML =
      '<i data-lucide="save" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>' +
      '<span>Save Settings</span>';
  }
  if (typeof window.initLucideIcons === 'function') {
    window.initLucideIcons(btn);
  }
}

async function saveSettings() {
  const btn = document.getElementById('saveSettingsBtn');
  const phoneVal = document.getElementById('fieldPhone') ? document.getElementById('fieldPhone').value.trim() : '';
  const emailVal = document.getElementById('fieldEmail') ? document.getElementById('fieldEmail').value.trim() : '';
  const posVal = document.getElementById('fieldPosition') ? document.getElementById('fieldPosition').value.trim() : '';

  if (!emailVal) {
    if (typeof showToast === 'function') {
      showToast('Email address is required.', 'error');
    }
    return;
  }

  setSaveSettingsBtnState(btn, true);

  let firstName = userProfile ? (userProfile.first_name || '') : '';
  let lastName = userProfile ? (userProfile.last_name || '') : '';
  if (!firstName && !lastName && userProfile && userProfile.full_name) {
    const parts = userProfile.full_name.trim().split(/\s+/);
    firstName = parts[0] || '';
    lastName = parts.slice(1).join(' ') || '';
  }

  const payload = {
    first_name: firstName,
    last_name: lastName,
    mobile_number: phoneVal,
    email: emailVal,
    position_name: posVal
  };

  if (currentAvatarBase64) {
    payload.profile_picture = currentAvatarBase64;
  }

  try {
    const response = await fetch('../../api/employee/profile.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const result = await response.json();
    setSaveSettingsBtnState(btn, false);

    if (result && result.status === 'success') {
      currentAvatarBase64 = null;
      if (typeof showToast === 'function') {
        showToast('Your profile changes have been saved.', 'success', 'Settings Updated');
      }
      fetchProfileData();
    } else {
      if (typeof showToast === 'function') {
        showToast((result && result.message) || 'Error updating settings.', 'error');
      }
    }
  } catch (err) {
    console.error('Error saving settings:', err);
    setSaveSettingsBtnState(btn, false);
    if (typeof showToast === 'function') {
      showToast('Network error saving settings.', 'error');
    }
  }
}
