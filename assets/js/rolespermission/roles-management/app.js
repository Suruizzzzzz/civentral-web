// Roles Management Bootstrap
// Marks direct-script loading so legacy loader remains idempotent
window.__rolesManagementDirectScriptsLoaded = true;

(function () {
  function initRolesManagementModule() {
    if (window.__rolesManagementInitialized) return;
    window.__rolesManagementInitialized = true;

    // Enhance filter and modal dropdowns with smooth portal menus
    if (typeof window.enhanceRolesSelect === 'function') {
      window.enhanceRolesSelect('globalAccessFilterSelect');
      window.enhanceRolesSelect('statusFilterSelect');
      window.enhanceRolesSelect('roleStatus');
    }

    // Initialize floating popovers and Lucide icons
    if (typeof window.initRolesManagementPopovers === 'function') {
      window.initRolesManagementPopovers();
    }
    if (window.initLucideIcons) {
      window.initLucideIcons();
    } else if (window.lucide?.createIcons) {
      window.lucide.createIcons();
    }

    // Fetch initial data
    if (typeof fetchRoles === 'function') {
      fetchRoles();
    }

    // Register role prefix auto-generation override detection
    const rolePrefixInput = document.getElementById('rolePrefix');
    if (rolePrefixInput) {
      rolePrefixInput.addEventListener('input', () => {
        rolePrefixInput.dataset.manual = 'true';
      });
    }

    // Backdrop click & Escape key dismiss for all Roles Management modals
    ['roleModal', 'statusConfirmModal', 'archiveRoleModal'].forEach((modalId) => {
      const modalEl = document.getElementById(modalId);
      if (modalEl) {
        modalEl.addEventListener('mousedown', function (e) {
          if (e.target === this && typeof closeModal === 'function') {
            closeModal(modalId);
          }
        });
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && typeof closeModal === 'function') {
        closeModal('roleModal');
        closeModal('statusConfirmModal');
        closeModal('archiveRoleModal');
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initRolesManagementModule);
  } else {
    initRolesManagementModule();
  }
})();
