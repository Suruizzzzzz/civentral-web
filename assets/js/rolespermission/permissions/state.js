// PERMISSIONS STATE, DOMAIN & ACTION SCOPE CLASSIFIERS, ARCHIVE FILTER & DIRTY TRACKING

window.pmCurrentPage = 1;
window.pmPageSize = 10;
window.pmFilteredRoles = [];

window.pmModuleGroupFilter = 'ALL';
window.pmActionScopeFilter = 'ALL';  // ALL | CORE | DRRM
window.pmModuleStatusFilter = 'ALL'; // ALL | ENABLED | PARTIAL | DISABLED | MODIFIED
window.pmExpandedModules = {};       // module_id -> boolean (collapsed by default)

window.selectedRoleId = null;
window.savedPermissions = {};
window.currentPermissions = {};
window.isDirty = false;

const PM_STANDARD_ACTIONS = new Set([
  'VIEW', 'CREATE', 'EDIT', 'DELETE', 'EXPORT', 'APPROVE', 'ARCHIVE', 'RESTORE', 'REJECT'
]);

const PM_MODULE_GROUP_BY_ID = {
  4: 'Core Platform & IAM',
  5: 'Core Platform & IAM',
  6: 'Core Platform & IAM',
  7: 'Core Platform & IAM',
  8: 'Core Platform & IAM',

  12: 'Education & Scholarship',
  14: 'Education & Scholarship',
  29: 'Education & Scholarship',
  117: 'Education & Scholarship',
  118: 'Education & Scholarship',
  119: 'Education & Scholarship',
  121: 'Education & Scholarship',

  65: 'Social Services & Welfare',
  66: 'Social Services & Welfare',
  67: 'Social Services & Welfare',
  68: 'Social Services & Welfare',
  69: 'Social Services & Welfare',
  96: 'Social Services & Welfare',

  64: 'Housing, Urban Planning & Residents',
  70: 'Housing, Urban Planning & Residents',
  74: 'Housing, Urban Planning & Residents',
  98: 'Housing, Urban Planning & Residents',
  99: 'Housing, Urban Planning & Residents',
  100: 'Housing, Urban Planning & Residents',
  101: 'Housing, Urban Planning & Residents',
  102: 'Housing, Urban Planning & Residents',
  111: 'Housing, Urban Planning & Residents',

  115: 'DRRM & Emergency',

  15: 'Transport & Mobility',
  16: 'Transport & Mobility',
  17: 'Transport & Mobility',
  18: 'Transport & Mobility',
  19: 'Transport & Mobility',

  103: 'Public Assets, Facilities & Cemetery',
  104: 'Public Assets, Facilities & Cemetery',
  105: 'Public Assets, Facilities & Cemetery',
  106: 'Public Assets, Facilities & Cemetery',
  114: 'Public Assets, Facilities & Cemetery',
  116: 'Public Assets, Facilities & Cemetery',

  107: 'Barangay & Citizen Services',
  108: 'Barangay & Citizen Services',
  110: 'Barangay & Citizen Services',
  120: 'Barangay & Citizen Services'
};

function normalizePmLabel(str) {
  return String(str || '')
    .replace(/^[\s?]+/, '')
    .replace(/\bAdminmistrator\b/gi, 'Administrator')
    .replace(/\bAdiministrator\b/gi, 'Administrator')
    .replace(/\bEuducation\b/gi, 'Education')
    .replace(/\bEudcation\b/gi, 'Education')
    .replace(/\bSchoolarship\b/gi, 'Scholarship')
    .trim();
}

function escapePmHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isPmItemArchived(item) {
  if (!item) return false;
  return String(item.status || '').trim().toLowerCase() === 'archived';
}

function isPmActionArchived(act) {
  if (!act) return false;
  if (isPmItemArchived(act)) return true;
  const actName = String(act.action_name || '').trim().toUpperCase();
  return Number(act.action_id) === 20 || actName === 'TEST';
}

function isCoreCrudAction(act) {
  if (!act) return false;
  const id = Number(act.action_id);
  const name = String(act.action_name || '').trim().toUpperCase();
  if (id >= 1 && id <= 9) return true;
  return PM_STANDARD_ACTIONS.has(name);
}

function isDrrmWorkflowAction(act) {
  if (!act) return false;
  const id = Number(act.action_id);
  if (id >= 10 && id <= 19) return true;
  return !isCoreCrudAction(act) && !isPmActionArchived(act);
}

function humanizePmActionName(actName) {
  const upper = String(actName || '').trim().toUpperCase();
  if (!upper) return '';
  return upper
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());
}

function classifyModuleGroup(modObj) {
  if (!modObj) return 'Barangay & Citizen Services';
  const modId = Number(modObj.id);
  if (PM_MODULE_GROUP_BY_ID[modId]) {
    return PM_MODULE_GROUP_BY_ID[modId];
  }

  const text = `${modObj.name || ''} ${modObj.desc || ''} ${(modObj.resources || []).map(r => r.name || '').join(' ')}`.toLowerCase();

  if (/\b(user|users|role|roles|permission|permissions|module|resource|action|audit|iam|security|login|activity|data changes|department|matrix|builder)\b/i.test(text)) {
    return 'Core Platform & IAM';
  }
  if (/\b(education|scholar|scholarship|school|tuition|grant|renewal|student|academic|enrollment|payroll)\b/i.test(text)) {
    return 'Education & Scholarship';
  }
  if (/\b(social|welfare|senior|pwd|indigent|beneficiary|aid|relief|nutrition|dswd)\b/i.test(text)) {
    return 'Social Services & Welfare';
  }
  if (/\b(housing|urban|zoning|land|resident|relocation|settlement|subdivision|lot)\b/i.test(text)) {
    return 'Housing, Urban Planning & Residents';
  }
  if (/\b(drrm|disaster|emergency|warning|incident|evacuation|rescue|calamity|hazard)\b/i.test(text)) {
    return 'DRRM & Emergency';
  }
  if (/\b(transport|mobility|puv|traffic|tricycle|franchise|parking|terminal|route|vehicle)\b/i.test(text)) {
    return 'Transport & Mobility';
  }
  if (/\b(asset|assets|facility|facilities|cemetery|burial|market|stall|park|fleet|building|property)\b/i.test(text)) {
    return 'Public Assets, Facilities & Cemetery';
  }
  if (/\b(barangay|citizen|civil|registry|clearance|certificate|community|complaint|service)\b/i.test(text)) {
    return 'Barangay & Citizen Services';
  }

  return 'General Operations';
}

function getVisibleResourcesForModule(modObj) {
  const all = Array.isArray(modObj && modObj.resources) ? modObj.resources : [];
  return all.filter(r => !r.isArchived);
}

function getVisibleModulesList() {
  const all = Array.isArray(modulesData) ? modulesData : [];
  return all.filter(m => !m.isArchived);
}

function getVisibleActionsList() {
  const all = Array.isArray(actionsData) ? actionsData : [];
  return all.filter(a => !a.isArchived);
}

function doesResourceMatchDeepQuery(resObj, query, visibleActions) {
  if (!query) return true;
  const q = query.toLowerCase();
  if ((resObj.name || '').toLowerCase().includes(q)) return true;
  if ((resObj.route || '').toLowerCase().includes(q)) return true;
  if ((resObj.desc || '').toLowerCase().includes(q)) return true;

  // Deep action-name matching on supported actions of this resource
  if (Array.isArray(visibleActions)) {
    for (let i = 0; i < visibleActions.length; i++) {
      const act = visibleActions[i];
      if (typeof isActionSupportedForResource === 'function' && !isActionSupportedForResource(resObj, act)) {
        continue;
      }
      const rawName = (act.action_name || '').toLowerCase();
      const humanName = humanizePmActionName(act.action_name || '').toLowerCase();
      if (rawName.includes(q) || humanName.includes(q)) return true;
    }
  }
  return false;
}

function doesResourceMatchActionScope(resObj, actionScope, visibleActions) {
  if (!actionScope || actionScope === 'ALL') return true;
  if (!Array.isArray(visibleActions)) return true;

  if (actionScope === 'DRRM') {
    return visibleActions.some(act =>
      isDrrmWorkflowAction(act) &&
      typeof isActionSupportedForResource === 'function' &&
      isActionSupportedForResource(resObj, act)
    );
  }
  if (actionScope === 'CORE') {
    return visibleActions.some(act =>
      isCoreCrudAction(act) &&
      typeof isActionSupportedForResource === 'function' &&
      isActionSupportedForResource(resObj, act)
    );
  }
  return true;
}

function getModuleResourcesMapStats(modObj, rolePermissions, savedRolePermissions) {
  const resources = getVisibleResourcesForModule(modObj);
  const totalResources = resources.length;
  let enabledResources = 0;
  let modifiedCount = 0;

  resources.forEach(res => {
    const curArr = Array.isArray(rolePermissions[res.id]) ? rolePermissions[res.id] : [];
    const savArr = Array.isArray(savedRolePermissions[res.id]) ? savedRolePermissions[res.id] : [];
    if (curArr.length > 0) enabledResources += 1;

    const curSet = new Set(curArr.map(String));
    const savSet = new Set(savArr.map(String));
    curSet.forEach(a => { if (!savSet.has(a)) modifiedCount += 1; });
    savSet.forEach(a => { if (!curSet.has(a)) modifiedCount += 1; });
  });

  const masterChecked = isModuleMasterChecked(modObj, rolePermissions);
  let statusCategory = 'DISABLED';
  if (totalResources > 0 && enabledResources === totalResources) {
    statusCategory = 'ENABLED';
  } else if (enabledResources > 0) {
    statusCategory = 'PARTIAL';
  }

  return {
    totalResources,
    enabledResources,
    modifiedCount,
    masterChecked,
    statusCategory
  };
}

function isModuleMasterChecked(moduleObj, rolePermissions) {
  const resources = getVisibleResourcesForModule(moduleObj);
  if (resources.length === 0) return false;
  const visibleActions = getVisibleActionsList();
  let hasAnySupported = false;

  for (let i = 0; i < resources.length; i++) {
    const res = resources[i];
    const perms = (rolePermissions && rolePermissions[res.id]) ? rolePermissions[res.id] : [];
    const supportedActions = visibleActions.filter(a =>
      typeof isActionSupportedForResource === 'function' ? isActionSupportedForResource(res, a) : false
    );
    if (supportedActions.length === 0) continue;
    hasAnySupported = true;
    const permStrSet = new Set(perms.map(String));
    const allPresent = supportedActions.every(a => permStrSet.has(String(a.action_id)));
    if (!allPresent) return false;
  }
  return hasAnySupported;
}

function countChangedPermissions(roleId) {
  const targetRoleId = roleId || window.selectedRoleId;
  if (!targetRoleId) return 0;

  const savedMap = (window.savedPermissions && window.savedPermissions[targetRoleId]) || {};
  const currentMap = (window.currentPermissions && window.currentPermissions[targetRoleId]) || {};

  const toPairSet = (map) => {
    const set = new Set();
    Object.keys(map).forEach(resId => {
      const arr = Array.isArray(map[resId]) ? map[resId] : [];
      arr.forEach(aId => set.add(String(resId) + '_' + String(aId)));
    });
    return set;
  };

  const savedSet = toPairSet(savedMap);
  const currentSet = toPairSet(currentMap);
  let delta = 0;

  savedSet.forEach(key => { if (!currentSet.has(key)) delta += 1; });
  currentSet.forEach(key => { if (!savedSet.has(key)) delta += 1; });

  return delta;
}

function countEnabledModulesAndResources(roleId, useSaved = false) {
  const targetRoleId = roleId || window.selectedRoleId;
  const source = useSaved ? window.savedPermissions : window.currentPermissions;
  const rolePermissions = (source && source[targetRoleId]) || {};
  const activeModules = (Array.isArray(modulesData) ? modulesData : []).filter(m => !m.isArchived);

  const totalModules = activeModules.length;
  let enabledModules = 0;
  let totalResources = 0;
  let enabledResources = 0;

  activeModules.forEach(mod => {
    const activeResources = (Array.isArray(mod.resources) ? mod.resources : []).filter(r => !r.isArchived);
    totalResources += activeResources.length;
    let modHasEnabled = false;
    activeResources.forEach(res => {
      const perms = rolePermissions[res.id] || [];
      if (perms.length > 0) {
        enabledResources += 1;
        modHasEnabled = true;
      }
    });
    if (modHasEnabled) enabledModules += 1;
  });

  return { enabledModules, totalModules, enabledResources, totalResources };
}

function checkDirtyState() {
  const changeCount = countChangedPermissions(window.selectedRoleId);
  setDirtyState(changeCount > 0, changeCount);
}

function setDirtyState(isDirty, changeCount = null) {
  window.isDirty = !!isDirty;
  const resolvedCount = isDirty ? (changeCount !== null ? changeCount : countChangedPermissions(window.selectedRoleId)) : 0;

  const badgeEl = document.getElementById('rpmModalUnsavedBadge');
  if (badgeEl) {
    if (isDirty && resolvedCount > 0) {
      badgeEl.textContent = `${resolvedCount} unsaved ${resolvedCount === 1 ? 'change' : 'changes'}`;
      badgeEl.classList.remove('hidden');
    } else {
      badgeEl.textContent = '';
      badgeEl.classList.add('hidden');
    }
  }
}
