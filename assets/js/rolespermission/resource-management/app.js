// RESOURCE MANAGEMENT BOOTSTRAP
window.__resourceManagementDirectScriptsLoaded = true;

(function () {
  function initResourceManagement() {
    if (window.__resourceManagementInitialized) return;
    window.__resourceManagementInitialized = true;

    // Enhance filter and modal dropdowns with fixed-portal menus
    if (typeof window.enhanceResourcesSelect === 'function') {
      window.enhanceResourcesSelect('parentModuleFilter');
      window.enhanceResourcesSelect('statusFilterSelect');
      window.enhanceResourcesSelect('resourceParentModule');
      window.enhanceResourcesSelect('resourceStatus');
    }

    // Initialize floating popovers & Lucide icons
    if (typeof window.initResourceManagementPopovers === 'function') {
      window.initResourceManagementPopovers();
    }
    if (window.initLucideIcons) {
      window.initLucideIcons();
    } else if (window.lucide?.createIcons) {
      window.lucide.createIcons();
    }

    // Fetch resources + parent modules
    if (typeof fetchResources === 'function') {
      fetchResources();
    }

    // Backdrop & Escape dismiss
    const modalClosers = {
      resourceModal: () => typeof closeResourceModal === 'function' && closeResourceModal(),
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
        modalClosers.resourceModal();
        modalClosers.archiveModal();
        modalClosers.deleteConfirmModal();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initResourceManagement);
  } else {
    initResourceManagement();
  }
})();
