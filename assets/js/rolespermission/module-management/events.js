// EVENTS & FORM SUBMISSION

async function handleSaveModule(event) {
  event.preventDefault();
  if (typeof window.closeAllModulesDropdowns === 'function') window.closeAllModulesDropdowns();

  const idVal = document.getElementById('formModuleId').value;
  const name = document.getElementById('moduleName').value.trim();
  const status = document.getElementById('moduleStatus').value;
  const desc = document.getElementById('moduleDesc').value.trim();

  const payload = {
    module_name: name,
    description: desc,
    status: status
  };

  if (idVal !== '') {
    payload.module_id = parseInt(idVal, 10);
  }

  const method = idVal === '' ? 'POST' : 'PUT';

  try {
    const response = await fetch('../../api/employee/modules.php', {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const result = await response.json();

    if (result.status === 'success') {
      if (typeof showToast === 'function') showToast(result.message || 'Module saved successfully.');
      if (typeof closeModuleModal === 'function') closeModuleModal();

      if (idVal === '') {
        const searchInput = document.getElementById('moduleSearchInput');
        const statusFilterSelect = document.getElementById('statusFilterSelect');
        if (searchInput) searchInput.value = '';
        if (statusFilterSelect) {
          statusFilterSelect.value = 'ALL';
          if (typeof window.syncModulesSelect === 'function') window.syncModulesSelect(statusFilterSelect);
        }
        if (typeof window.setActiveModuleMetricCard === 'function') window.setActiveModuleMetricCard('cardTotalModules');
        if (typeof switchModuleTab === 'function') switchModuleTab('active');
      }

      if (typeof fetchModules === 'function') await fetchModules();
      if (window.civNotif && typeof window.civNotif.fetchCount === 'function') {
        window.civNotif.fetchCount();
      }
    } else {
      if (typeof showToast === 'function') showToast(result.message || 'Failed to save module.', true);
    }
  } catch (err) {
    console.error('Error saving module:', err);
    if (typeof showToast === 'function') showToast('Failed to save module TO DATABASE.', true);
  }
}

window.handleSaveModule = handleSaveModule;
