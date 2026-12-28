window.civAudit = window.civAudit || {};
window.civAudit.loginHistory = window.civAudit.loginHistory || {};

function initLoginHistoryModule() {
  if (window.__lhModuleInitialized) return;
  window.__lhModuleInitialized = true;

  if (typeof window.enhanceAuditSelect === 'function') {
    window.enhanceAuditSelect('filterStatus');
    window.enhanceAuditSelect('filterDepartment');
  }

  if (typeof window.initAuditPopovers === 'function') {
    window.initAuditPopovers();
  }

  if (typeof window.initAuditLucideIcons === 'function') {
    window.initAuditLucideIcons();
  }

  if (window.civAudit && window.civAudit.loginHistory) {
    if (window.civAudit.loginHistory.events) {
      window.civAudit.loginHistory.events.bindEvents();
    }
    if (window.civAudit.loginHistory.api) {
      window.civAudit.loginHistory.api.fetchLoginHistory();
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLoginHistoryModule);
} else {
  initLoginHistoryModule();
}
