// EVENTS & FORM SUBMISSION

async function handleSaveResource(event) {
  event.preventDefault();
  if (typeof window.closeAllResourcesDropdowns === 'function') window.closeAllResourcesDropdowns();

  const idVal = document.getElementById('formResourceId').value;
  const moduleId = document.getElementById('resourceParentModule').value;
  const name = document.getElementById('resourceName').value.trim();
  const status = document.getElementById('resourceStatus').value;
  const route = document.getElementById('resourceRoute').value.trim();
  const desc = document.getElementById('resourceDesc').value.trim();

  const actionCheckboxes = document.querySelectorAll('.resource-action-checkbox:checked');
  const selectedActionIds = Array.from(actionCheckboxes).map(cb => parseInt(cb.value, 10)).filter(val => !Number.isNaN(val));

  const payload = {
    module_id: parseInt(moduleId, 10),
    resource_name: name,
    resource_route: route,
    description: desc,
    status: status,
    selected_action_ids: selectedActionIds
  };

  if (idVal !== '') {
    payload.resource_id = parseInt(idVal, 10);
  }

  const method = idVal === '' ? 'POST' : 'PUT';

  try {
    const response = await fetch('../../api/employee/resources.php', {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const result = await response.json();

    if (result.status === 'success') {
      if (typeof showToast === 'function') showToast(result.message || 'Resource saved successfully.');
      if (typeof closeResourceModal === 'function') closeResourceModal();

      if (idVal === '') {
        const searchInput = document.getElementById('resourceSearchInput');
        const parentModuleFilter = document.getElementById('parentModuleFilter');
        const statusFilterSelect = document.getElementById('statusFilterSelect');
        if (searchInput) searchInput.value = '';
        if (parentModuleFilter) {
          parentModuleFilter.value = 'ALL';
          if (typeof window.syncResourcesSelect === 'function') window.syncResourcesSelect(parentModuleFilter);
        }
        if (statusFilterSelect) {
          statusFilterSelect.value = 'ALL';
          if (typeof window.syncResourcesSelect === 'function') window.syncResourcesSelect(statusFilterSelect);
        }
        if (typeof window.setActiveResourceMetricCard === 'function') window.setActiveResourceMetricCard('cardTotalResources');
        if (typeof switchResourceTab === 'function') switchResourceTab('active');
      }

      if (typeof fetchResources === 'function') await fetchResources();
      if (window.civNotif && typeof window.civNotif.fetchCount === 'function') {
        window.civNotif.fetchCount();
      }
    } else {
      if (typeof showToast === 'function') showToast(result.message || 'Failed to save resource.', true);
    }
  } catch (err) {
    console.error('Error saving resource:', err);
    if (typeof showToast === 'function') showToast('Failed to save resource TO DATABASE.', true);
  }
}

window.handleSaveResource = handleSaveResource;
