function initUserActivitiesModule() {
  if (window.__uaModuleInitialized) return;
  window.__uaModuleInitialized = true;

  if (typeof window.enhanceAuditSelect === 'function') {
    window.enhanceAuditSelect('filterDepartment');
    window.enhanceAuditSelect('filterModule');
    window.enhanceAuditSelect('filterAction');
    window.enhanceAuditSelect('filterStatus');
  }

  if (typeof window.initAuditPopovers === 'function') {
    window.initAuditPopovers();
  }

  if (typeof window.initAuditLucideIcons === 'function') {
    window.initAuditLucideIcons();
  }

  if (window.civAudit && window.civAudit.userActivities) {
    if (window.civAudit.userActivities.events) {
      window.civAudit.userActivities.events.registerListeners();
    }
    if (window.civAudit.userActivities.api) {
      window.civAudit.userActivities.api.fetchAuditLogs();
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initUserActivitiesModule);
} else {
  initUserActivitiesModule();
}
