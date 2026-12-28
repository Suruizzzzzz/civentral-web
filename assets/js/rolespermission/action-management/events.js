// EVENTS & FORM SUBMISSION

async function handleSaveAction(event) {
  event.preventDefault();
  if (typeof window.closeAllActionsDropdowns === 'function') window.closeAllActionsDropdowns();

  const idVal = document.getElementById('formActionId').value;
  const name = document.getElementById('actionName').value.trim();
  const status = document.getElementById('actionStatus').value;
  const desc = document.getElementById('actionDesc').value.trim();

  const payload = {
    action_name: name,
    description: desc,
    status: status
  };

  if (idVal !== '') {
    payload.action_id = parseInt(idVal, 10);
  }

  const method = idVal === '' ? 'POST' : 'PUT';

  try {
    const response = await fetch('../../api/employee/actions.php', {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const result = await response.json();

    if (result.status === 'success') {
      if (typeof showToast === 'function') showToast(result.message || 'Action saved successfully.');
      if (typeof closeActionModal === 'function') closeActionModal();

      if (idVal === '') {
        const searchInput = document.getElementById('actionSearchInput');
        const statusFilterSelect = document.getElementById('statusFilterSelect');
        if (searchInput) searchInput.value = '';
        if (statusFilterSelect) {
          statusFilterSelect.value = 'ALL';
          if (typeof window.syncActionsSelect === 'function') window.syncActionsSelect(statusFilterSelect);
        }
        if (typeof window.setActiveActionMetricCard === 'function') window.setActiveActionMetricCard('cardTotalActions');
        if (typeof switchActionTab === 'function') switchActionTab('active');
      }

      if (typeof fetchActions === 'function') await fetchActions();
      if (window.civNotif && typeof window.civNotif.fetchCount === 'function') {
        window.civNotif.fetchCount();
      }
    } else {
      if (typeof showToast === 'function') showToast(result.message || 'Failed to save action.', true);
    }
  } catch (err) {
    console.error('Error saving action:', err);
    if (typeof showToast === 'function') showToast('Failed to save action TO DATABASE.', true);
  }
}

window.handleSaveAction = handleSaveAction;
