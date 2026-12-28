// Module Management Bootstrap
// Marks direct-script loading so legacy loader remains idempotent
window.__moduleManagementDirectScriptsLoaded = true;

(function () {
  function initModuleManagement() {
    if (window.__moduleManagementInitialized) return;
    window.__moduleManagementInitialized = true;

    // Enhance filter and modal dropdowns with smooth fixed-portal menus
    if (typeof window.enhanceModulesSelect === 'function') {
      window.enhanceModulesSelect('statusFilterSelect');
      window.enhanceModulesSelect('moduleStatus');
    }

    // Initialize floating action popovers and Lucide icons
    if (typeof window.initModuleManagementPopovers === 'function') {
      window.initModuleManagementPopovers();
    }
    if (window.initLucideIcons) {
      window.initLucideIcons();
    } else if (window.lucide?.createIcons) {
      window.lucide.createIcons();
    }

    // Fetch initial modules list
    if (typeof fetchModules === 'function') {
      fetchModules();
    }

    // Backdrop clicks & Escape dismiss for all Module Management modals
    const modalClosers = {
      moduleModal: () => typeof closeModuleModal === 'function' && closeModuleModal(),
      archiveModal: () => typeof closeArchiveModal === 'function' && closeArchiveModal(),
      deleteConfirmModal: () => typeof closeDeleteConfirmModal === 'function' && closeDeleteConfirmModal()
    };

    Object.keys(modalClosers).forEach((modalId) => {
      const modalEl = document.getElementById(modalId);
      if (modalEl) {
        modalEl.addEventListener('mousedown', (e) => {
          if (e.target === modalEl) modalClosers[modalId]();
        });
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        modalClosers.moduleModal();
        modalClosers.archiveModal();
        modalClosers.deleteConfirmModal();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initModuleManagement);
  } else {
    initModuleManagement();
  }
})();
