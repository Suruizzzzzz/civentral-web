// MODULE MANAGEMENT API

window.systemModules = [];
window.currentUserScope = null;
window.archiveTargetId = null;
window.selectedArchivedIds = [];
window.singleDeleteTargetId = null;

var systemModules = window.systemModules;
var currentUserScope = window.currentUserScope;
var archiveTargetId = window.archiveTargetId;

function parseModuleCreatedAtMs(value) {
  if (!value) return 0;
  const normalized = String(value).trim().replace(' ', 'T');
  const ms = Date.parse(normalized);
  return Number.isNaN(ms) ? 0 : ms;
}

function sortModulesMostRecentFirst(modules) {
  if (!Array.isArray(modules)) return [];
  return modules.slice().sort((a, b) => {
    const timeDiff = parseModuleCreatedAtMs(b && b.created_at) - parseModuleCreatedAtMs(a && a.created_at);
    if (timeDiff !== 0) return timeDiff;
    return (Number(b && (b.id ?? b.module_id)) || 0) - (Number(a && (a.id ?? a.module_id)) || 0);
  });
}
window.sortModulesMostRecentFirst = sortModulesMostRecentFirst;

function normalizeApiModuleStatus(raw) {
  const s = String(raw || 'Active').trim().toLowerCase();
  if (s === 'archived') return 'Archived';
  if (s === 'inactive') return 'Inactive';
  return 'Active';
}

// FETCH MODULES FROM Database REST API
async function fetchModules() {
  try {
    const response = await fetch('../../api/employee/modules.php');
    const result = await response.json();
    if (result.status === 'success' && Array.isArray(result.data)) {
      const mapped = result.data.map(m => ({
        id: Number(m.module_id),
        name: m.module_name || '',
        desc: m.description || '',
        status: normalizeApiModuleStatus(m.status),
        created_at: m.created_at ? String(m.created_at).replace('T', ' ').substring(0, 19) : '',
        updated_at: m.updated_at ? String(m.updated_at).replace('T', ' ').substring(0, 19) : ''
      }));
      window.systemModules = sortModulesMostRecentFirst(mapped);
      systemModules = window.systemModules;
      window.currentUserScope = result.current_user || null;
      currentUserScope = window.currentUserScope;
      if (typeof window.filterModules === 'function') window.filterModules();
    } else {
      console.warn('Modules fetch notice:', result.message);
      if (typeof window.filterModules === 'function') window.filterModules();
    }
  } catch (err) {
    console.error('Error fetching modules FROM DATABASE:', err);
    if (typeof window.filterModules === 'function') window.filterModules();
    if (typeof showToast === 'function') showToast('Network error connecting to Database.', true);
  }
}

// UPDATE MODULE STATUS IN DATABASE
async function updateModuleStatusInDb(moduleId, newStatus) {
  try {
    const response = await fetch('../../api/employee/modules.php', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ module_id: Number(moduleId), status: newStatus })
    });
    const result = await response.json();
    if (result.status === 'success') {
      if (typeof showToast === 'function') showToast(`Module status updated to ${newStatus}.`);
      await fetchModules();
      if (window.civNotif && typeof window.civNotif.fetchCount === 'function') {
        window.civNotif.fetchCount();
      }
    } else {
      if (typeof showToast === 'function') showToast(result.message || 'Failed to update module status.', true);
    }
  } catch (err) {
    console.error('Error updating module status:', err);
    if (typeof showToast === 'function') showToast('Error updating status IN DATABASE.', true);
  }
}

// PERMANENTLY DELETE MODULE(S) FROM DATABASE
async function deleteModulesPermanently(moduleIds) {
  try {
    const ids = (Array.isArray(moduleIds) ? moduleIds : [moduleIds]).map(id => Number(id));
    const response = await fetch('../../api/employee/modules.php?permanent=true', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ module_ids: ids, permanent: true })
    });
    const result = await response.json();
    if (result.status === 'success') {
      if (typeof showToast === 'function') showToast(result.message || 'Module(s) permanently deleted.');
      window.selectedArchivedIds = [];
      await fetchModules();
      if (window.civNotif && typeof window.civNotif.fetchCount === 'function') {
        window.civNotif.fetchCount();
      }
    } else {
      if (typeof showToast === 'function') showToast(result.message || 'Failed to delete module(s).', true);
    }
  } catch (err) {
    console.error('Error permanently deleting modules:', err);
    if (typeof showToast === 'function') showToast('Error deleting module(s) FROM DATABASE.', true);
  }
}

window.fetchModules = fetchModules;
window.updateModuleStatusInDb = updateModuleStatusInDb;
window.deleteModulesPermanently = deleteModulesPermanently;
