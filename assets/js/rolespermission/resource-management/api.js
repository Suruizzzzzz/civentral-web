// RESOURCE MANAGEMENT API

window.systemResources = [];
window.systemModulesList = [];
window.systemActionVerbsList = [];
window.currentUserScope = null;
window.archiveTargetResourceId = null;
window.selectedArchivedResourceIds = [];
window.singleDeleteTargetResourceId = null;

var systemResources = window.systemResources;
var systemModulesList = window.systemModulesList;
var systemActionVerbsList = window.systemActionVerbsList;
var currentUserScope = window.currentUserScope;
var archiveTargetResourceId = window.archiveTargetResourceId;

function parseResourceCreatedAtMs(value) {
  if (!value) return 0;
  const normalized = String(value).trim().replace(' ', 'T');
  const ms = Date.parse(normalized);
  return Number.isNaN(ms) ? 0 : ms;
}

function sortResourcesMostRecentFirst(resources) {
  if (!Array.isArray(resources)) return [];
  return resources.slice().sort((a, b) => {
    const timeDiff = parseResourceCreatedAtMs(b && b.created_at) - parseResourceCreatedAtMs(a && a.created_at);
    if (timeDiff !== 0) return timeDiff;
    return (Number(b && (b.id ?? b.resource_id)) || 0) - (Number(a && (a.id ?? a.resource_id)) || 0);
  });
}
window.sortResourcesMostRecentFirst = sortResourcesMostRecentFirst;

function normalizeApiResourceStatus(raw) {
  const s = String(raw || 'Active').trim().toLowerCase();
  if (s === 'archived') return 'Archived';
  if (s === 'inactive') return 'Inactive';
  return 'Active';
}

// FETCH RESOURCES AND MODULES FROM Database API
async function fetchResources() {
  try {
    const response = await fetch('../../api/employee/resources.php');
    const result = await response.json();
    if (result.status === 'success') {
      window.currentUserScope = result.current_user || null;
      currentUserScope = window.currentUserScope;

      if (Array.isArray(result.modules)) {
        window.systemModulesList = result.modules;
        systemModulesList = window.systemModulesList;
        populateModuleSelects();
      }

      if (Array.isArray(result.actions)) {
        window.systemActionVerbsList = result.actions;
        systemActionVerbsList = window.systemActionVerbsList;
      } else {
        await fetchActionVerbsList();
      }

      if (Array.isArray(result.data)) {
        const mapped = result.data.map(r => ({
          id: Number(r.resource_id),
          module_id: r.module_id !== null && r.module_id !== undefined ? Number(r.module_id) : '',
          module: r.modules ? r.modules.module_name : (systemModulesList.find(m => Number(m.module_id) === Number(r.module_id))?.module_name || 'Unassigned'),
          name: r.resource_name || '',
          route: r.resource_route || '',
          desc: r.description || '',
          status: normalizeApiResourceStatus(r.status),
          action_ids: Array.isArray(r.action_ids) ? r.action_ids.map(a => Number(a)) : [],
          created_at: r.created_at ? String(r.created_at).replace('T', ' ').substring(0, 19) : '',
          updated_at: r.updated_at ? String(r.updated_at).replace('T', ' ').substring(0, 19) : ''
        }));
        window.systemResources = sortResourcesMostRecentFirst(mapped);
        systemResources = window.systemResources;
        if (typeof window.filterResources === 'function') window.filterResources();
      }
    } else {
      console.warn('Resources fetch notice:', result.message);
      if (typeof window.filterResources === 'function') window.filterResources();
    }
  } catch (err) {
    console.error('Error fetching resources FROM DATABASE:', err);
    if (typeof window.filterResources === 'function') window.filterResources();
    if (typeof showToast === 'function') showToast('Network error connecting to Database.', true);
  }
}

// FETCH ACTION VERBS FROM ACTION MANAGEMENT API (FALLBACK)
async function fetchActionVerbsList() {
  try {
    const res = await fetch('../../api/employee/actions.php');
    const resData = await res.json();
    if (resData.status === 'success' && Array.isArray(resData.data)) {
      window.systemActionVerbsList = resData.data.filter(a => String(a.status || '').trim().toLowerCase() !== 'archived');
      systemActionVerbsList = window.systemActionVerbsList;
    }
  } catch (err) {
    console.error('Error fetching action verbs:', err);
  }
}

// DYNAMICALLY POPULATE PARENT MODULE SELECT DROPDOWNS
function populateModuleSelects() {
  const filterSelect = document.getElementById('parentModuleFilter');
  const modalSelect = document.getElementById('resourceParentModule');

  const normLabel = (text) => typeof window.normalizeResourceLabel === 'function'
    ? window.normalizeResourceLabel(text)
    : String(text || '');

  if (filterSelect) {
    const curVal = filterSelect.value || 'ALL';
    filterSelect.innerHTML = '';
    const allOpt = document.createElement('option');
    allOpt.value = 'ALL';
    allOpt.textContent = 'All Parent Modules';
    filterSelect.appendChild(allOpt);

    systemModulesList.forEach(m => {
      const opt = document.createElement('option');
      opt.value = String(m.module_id);
      opt.textContent = normLabel(m.module_name);
      filterSelect.appendChild(opt);
    });
    filterSelect.value = curVal;
    if (filterSelect.selectedIndex === -1) filterSelect.value = 'ALL';
    if (typeof window.syncResourcesSelect === 'function') window.syncResourcesSelect(filterSelect);
  }

  if (modalSelect) {
    const curVal = modalSelect.value;
    modalSelect.innerHTML = '';
    systemModulesList.forEach(m => {
      const opt = document.createElement('option');
      opt.value = String(m.module_id);
      opt.textContent = normLabel(m.module_name);
      modalSelect.appendChild(opt);
    });
    if (curVal) modalSelect.value = curVal;
    if (typeof window.syncResourcesSelect === 'function') window.syncResourcesSelect(modalSelect);
  }
}

// UPDATE RESOURCE STATUS IN DATABASE
async function updateResourceStatusInDb(resourceId, newStatus) {
  try {
    const response = await fetch('../../api/employee/resources.php', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resource_id: Number(resourceId), status: newStatus })
    });
    const result = await response.json();
    if (result.status === 'success') {
      if (typeof showToast === 'function') showToast(`Resource status updated to ${newStatus}.`);
      await fetchResources();
      if (window.civNotif && typeof window.civNotif.fetchCount === 'function') {
        window.civNotif.fetchCount();
      }
    } else {
      if (typeof showToast === 'function') showToast(result.message || 'Failed to update resource status.', true);
    }
  } catch (err) {
    console.error('Error updating status:', err);
    if (typeof showToast === 'function') showToast('Error updating status IN DATABASE.', true);
  }
}

// PERMANENTLY DELETE RESOURCE(S) FROM DATABASE
async function deleteResourcesPermanently(resourceIds) {
  try {
    const ids = (Array.isArray(resourceIds) ? resourceIds : [resourceIds]).map(id => Number(id));
    const response = await fetch('../../api/employee/resources.php?permanent=true', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resource_ids: ids, permanent: true })
    });
    const result = await response.json();
    if (result.status === 'success') {
      if (typeof showToast === 'function') showToast(result.message || 'Resource(s) permanently deleted.');
      window.selectedArchivedResourceIds = [];
      await fetchResources();
      if (window.civNotif && typeof window.civNotif.fetchCount === 'function') {
        window.civNotif.fetchCount();
      }
    } else {
      if (typeof showToast === 'function') showToast(result.message || 'Failed to delete resource(s).', true);
    }
  } catch (err) {
    console.error('Error permanently deleting resources:', err);
    if (typeof showToast === 'function') showToast('Error deleting resource(s) FROM DATABASE.');
  }
}

window.fetchResources = fetchResources;
window.updateResourceStatusInDb = updateResourceStatusInDb;
window.deleteResourcesPermanently = deleteResourcesPermanently;
