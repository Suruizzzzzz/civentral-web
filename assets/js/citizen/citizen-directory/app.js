// Citizen Directory Bootstrap Module
(function () {
  function initCitizenDirectoryModule() {
    if (window.__citizenDirectoryInitialized) return;
    window.__citizenDirectoryInitialized = true;

    if (typeof window.enhanceCitizenSelect === 'function') {
      window.enhanceCitizenSelect('statusFilter');
      window.enhanceCitizenSelect('barangayFilter');
      window.enhanceCitizenSelect('lockReason');
    }

    if (typeof window.initCitizenPopovers === 'function') {
      window.initCitizenPopovers();
    }

    if (typeof window.initCitizenLucideIcons === 'function') {
      window.initCitizenLucideIcons();
    }

    if (typeof fetchCitizens === 'function') {
      fetchCitizens();
    } else if (typeof renderCitizens === 'function') {
      renderCitizens();
    }

    document.querySelectorAll('#viewCitizenModal, #resetCitizenModal, #lockCitizenModal').forEach((modal) => {
      modal.addEventListener('mousedown', function (e) {
        if (e.target === this && typeof cdCloseModal === 'function') {
          cdCloseModal(this.id);
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && typeof cdCloseModal === 'function') {
        cdCloseModal('viewCitizenModal');
        cdCloseModal('resetCitizenModal');
        cdCloseModal('lockCitizenModal');
      }
    });
  }

  if (window.__citizenDirectoryDirectScriptsLoaded) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initCitizenDirectoryModule);
    } else {
      initCitizenDirectoryModule();
    }
  } else if (typeof window.loadCiventralScript === 'function') {
    window.loadCiventralScript('assets/js/citizen/shared/toast.js');
    window.loadCiventralScript('assets/js/citizen/shared/ui-enhancers.js');
    window.loadCiventralScript('assets/js/citizen/citizen-directory/api.js');
    window.loadCiventralScript('assets/js/citizen/citizen-directory/ui.js');
    window.loadCiventralScript('assets/js/citizen/citizen-directory/filters.js');
    window.loadCiventralScript('assets/js/citizen/citizen-directory/modal.js');
    window.loadCiventralScript('assets/js/citizen/citizen-directory/events.js', () => {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initCitizenDirectoryModule);
      } else {
        initCitizenDirectoryModule();
      }
    });
  }
})();
