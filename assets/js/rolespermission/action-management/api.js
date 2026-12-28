// ACTION MANAGEMENT API

window.systemActions = [];
window.currentUserScope = null;
window.archiveTargetActionId = null;

var systemActions = window.systemActions;
var currentUserScope = window.currentUserScope;
var archiveTargetActionId = window.archiveTargetActionId;

function parseActionCreatedAtMs(value) {
  if (!value) return 0;
  const normalized = String(value).trim().replace(' ', 'T');
  const ms = Date.parse(normalized);
  return Number.isNaN(ms) ? 0 : ms;
}

function sortActionsMostRecentFirst(actions) {
  if (!Array.isArray(actions)) return [];
  return actions.slice().sort((a, b) => {
    const timeDiff = parseActionCreatedAtMs(b && b.created_at) - parseActionCreatedAtMs(a && a.created_at);
    if (timeDiff !== 0) return timeDiff;
    return (Number(b && (b.id ?? b.action_id)) || 0) - (Number(a && (a.id ?? a.action_id)) || 0);
  });
}
window.sortActionsMostRecentFirst = sortActionsMostRecentFirst;

function normalizeApiActionStatus(raw) {
  const s = String(raw || 'Active').trim().toLowerCase();
  if (s === 'archived') return 'Archived';
  if (s === 'inactive') return 'Inactive';
  return 'Active';
}

// FETCH ACTIONS FROM Database API
async function fetchActions() {
  try {
    const response = await fetch('../../api/employee/actions.php');
    const result = await response.json();
    if (result.status === 'success' && Array.isArray(result.data)) {
      const mapped = result.data.map(a => ({
        id: Number(a.action_id),
        name: a.action_name || '',
        desc: a.description || '',
        status: normalizeApiActionStatus(a.status),
        created_at: a.created_at ? String(a.created_at).replace('T', ' ').substring(0, 19) : '',
        updated_at: a.updated_at ? String(a.updated_at).replace('T', ' ').substring(0, 19) : ''
      }));
      window.systemActions = sortActionsMostRecentFirst(mapped);
      systemActions = window.systemActions;
      window.currentUserScope = result.current_user || null;
      currentUserScope = window.currentUserScope;
      if (typeof window.filterActions === 'function') window.filterActions();
    } else {
      console.warn('Actions fetch notice:', result.message);
      if (typeof window.filterActions === 'function') window.filterActions();
    }
  } catch (err) {
    console.error('Error fetching actions FROM DATABASE:', err);
    if (typeof window.filterActions === 'function') window.filterActions();
    if (typeof showToast === 'function') showToast('Network error connecting to Database.', true);
  }
}

// UPDATE ACTION STATUS IN DATABASE
async function updateActionStatusInDb(actionId, newStatus) {
  try {
    const response = await fetch('../../api/employee/actions.php', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action_id: Number(actionId), status: newStatus })
    });
    const result = await response.json();
    if (result.status === 'success') {
      if (typeof showToast === 'function') showToast(`Action status updated to ${newStatus}.`);
      await fetchActions();
      if (window.civNotif && typeof window.civNotif.fetchCount === 'function') {
        window.civNotif.fetchCount();
      }
    } else {
      if (typeof showToast === 'function') showToast(result.message || 'Failed to update action status.', true);
    }
  } catch (err) {
    console.error('Error updating action status:', err);
    if (typeof showToast === 'function') showToast('Error updating status IN DATABASE.', true);
  }
}

window.fetchActions = fetchActions;
window.updateActionStatusInDb = updateActionStatusInDb;
