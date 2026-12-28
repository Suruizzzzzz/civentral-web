// ACTION MANAGEMENT BOOTSTRAP
window.__actionManagementDirectScriptsLoaded = true;

(function () {
  function initActionManagement() {
    if (window.__actionManagementInitialized) return;
    window.__actionManagementInitialized = true;

    // Enhance filter and modal dropdowns with fixed-portal menus
    if (typeof window.enhanceActionsSelect === 'function') {
      window.enhanceActionsSelect('statusFilterSelect');
      window.enhanceActionsSelect('actionStatus');
    }

    // Initialize floating popovers & Lucide icons
    if (typeof window.initActionManagementPopovers === 'function') {
      window.initActionManagementPopovers();
    }
    if (window.initLucideIcons) {
      window.initLucideIcons();
    } else if (window.lucide?.createIcons) {
      window.lucide.createIcons();
    }

    // Fetch initial actions list
    if (typeof fetchActions === 'function') {
      fetchActions();
    }

    // Backdrop & Escape dismiss
    const modalClosers = {
      actionModal: () => typeof closeActionModal === 'function' && closeActionModal(),
      archiveModal: () => typeof closeArchiveModal === 'function' && closeArchiveModal()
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
        modalClosers.actionModal();
        modalClosers.archiveModal();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initActionManagement);
  } else {
    initActionManagement();
  }
})();
