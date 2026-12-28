// Account Status Bootstrap Module
(function() {
    window.__asModulesLoaded = true;

    function initAccountStatusModule() {
        if (window.__asStatusInitialized) return;
        window.__asStatusInitialized = true;

        if (typeof window.asOpenModal === 'function') window.openModal = window.asOpenModal;
        if (typeof window.asCloseModal === 'function') window.closeModal = window.asCloseModal;

        if (typeof window.initAccountStatusPopovers === 'function') {
            window.initAccountStatusPopovers();
        }
        if (typeof fetchAccountStatusUsers === 'function') {
            fetchAccountStatusUsers();
        }

        // Register Global Event Listeners
        const searchInput = document.getElementById('statusSearchInput');
        if (searchInput) {
            searchInput.addEventListener('input', () => {
                if (typeof filterAndSearch === 'function') filterAndSearch();
            });
        }

        // Backdrop click for Account Status modals only
        const asModalIds = ['deactivateModal', 'lockModal', 'archiveModal'];
        asModalIds.forEach(modalId => {
            const modal = document.getElementById(modalId);
            if (!modal) return;
            modal.addEventListener('mousedown', function(e) {
                if (e.target === this) {
                    const closeFn = window.asCloseModal || window.closeModal;
                    if (typeof closeFn === 'function') closeFn(this.id);
                }
            });
        });
    }

    function startModule() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initAccountStatusModule);
        } else {
            initAccountStatusModule();
        }
    }

    const alreadyLoaded = (
        typeof fetchAccountStatusUsers === 'function' &&
        typeof renderTable === 'function' &&
        typeof filterAndSearch === 'function' &&
        typeof triggerLockToggle === 'function'
    );

    if (alreadyLoaded) {
        startModule();
    } else if (typeof window.loadCiventralScript === 'function') {
        window.loadCiventralScript('assets/js/usermanagement/shared/toast.js');
        window.loadCiventralScript('assets/js/usermanagement/account-status/api.js');
        window.loadCiventralScript('assets/js/usermanagement/account-status/ui.js');
        window.loadCiventralScript('assets/js/usermanagement/account-status/filters.js');
        window.loadCiventralScript('assets/js/usermanagement/account-status/modal.js');
        window.loadCiventralScript('assets/js/usermanagement/account-status/events.js', startModule);
    }
})();
