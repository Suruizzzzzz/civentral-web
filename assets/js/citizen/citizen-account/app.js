// Citizen Account Bootstrap Module
(function () {
  function initCitizenAccountModule() {
    if (window.__citizenAccountInitialized) return;
    window.__citizenAccountInitialized = true;

    if (typeof window.enhanceCitizenSelect === 'function') {
      window.enhanceCitizenSelect('ctrlStatusFilter');
    }

    if (typeof window.initCitizenPopovers === 'function') {
      window.initCitizenPopovers();
    }

    if (typeof window.initCitizenLucideIcons === 'function') {
      window.initCitizenLucideIcons();
    }

    if (typeof fetchControlCitizens === 'function') {
      fetchControlCitizens();
    } else if (typeof renderControlTable === 'function') {
      renderControlTable();
    }
    if (typeof updateControlStats === 'function') {
      updateControlStats();
    }

    document.querySelectorAll('#stateChangeModal, #timelineModal').forEach((modal) => {
      modal.addEventListener('mousedown', function (e) {
        if (e.target === this && typeof caCloseModal === 'function') {
          caCloseModal(this.id);
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && typeof caCloseModal === 'function') {
        caCloseModal('stateChangeModal');
        caCloseModal('timelineModal');
      }
    });
  }

  if (window.__citizenAccountDirectScriptsLoaded) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initCitizenAccountModule);
    } else {
      initCitizenAccountModule();
    }
  } else if (typeof window.loadCiventralScript === 'function') {
    window.loadCiventralScript('assets/js/citizen/shared/toast.js');
    window.loadCiventralScript('assets/js/citizen/shared/ui-enhancers.js');
    window.loadCiventralScript('assets/js/citizen/citizen-account/api.js');
    window.loadCiventralScript('assets/js/citizen/citizen-account/ui.js');
    window.loadCiventralScript('assets/js/citizen/citizen-account/filters.js');
    window.loadCiventralScript('assets/js/citizen/citizen-account/modal.js');
    window.loadCiventralScript('assets/js/citizen/citizen-account/events.js', () => {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initCitizenAccountModule);
      } else {
        initCitizenAccountModule();
      }
    });
  }
})();
