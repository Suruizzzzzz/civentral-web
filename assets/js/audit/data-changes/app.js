function initDataChangesModule() {
  if (window.__dcModuleInitialized) return;
  window.__dcModuleInitialized = true;

  if (typeof window.enhanceAuditSelect === 'function') {
    window.enhanceAuditSelect('filterModule');
  }

  if (typeof window.initAuditPopovers === 'function') {
    window.initAuditPopovers();
  }

  if (typeof window.initAuditLucideIcons === 'function') {
    window.initAuditLucideIcons();
  }

  if (window.civAudit && window.civAudit.dataChanges) {
    if (window.civAudit.dataChanges.events) {
      window.civAudit.dataChanges.events.registerListeners();
    }
    if (window.civAudit.dataChanges.api) {
      window.civAudit.dataChanges.api.fetchMutationLogs();
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initDataChangesModule);
} else {
  initDataChangesModule();
}
