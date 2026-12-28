// User Directory Bootstrap Module
(function() {
    window.__udModulesLoaded = true;

    function initUserDirectoryModule() {
        if (window.__udDirectoryInitialized) return;
        window.__udDirectoryInitialized = true;

        // Re-assert null-safe User Directory modal helpers in case shared modules load after
        if (typeof window.udOpenModal === 'function') window.openModal = window.udOpenModal;
        if (typeof window.udCloseModal === 'function') window.closeModal = window.udCloseModal;
        if (typeof window.initUserDirectoryDropdowns === 'function') {
            window.initUserDirectoryDropdowns();
        }
        if (typeof window.initUserDirectoryPopovers === 'function') {
            window.initUserDirectoryPopovers();
        }

        const params = new URLSearchParams(window.location.search);
        const shouldAutoOpenCreate = params.get('create') === '1';

        const dataPromise = typeof fetchUsersData === 'function' ? fetchUsersData() : Promise.resolve();
        Promise.resolve(dataPromise).then(() => {
            if (shouldAutoOpenCreate && typeof openCreateUserModal === 'function') {
                openCreateUserModal();
                params.delete('create');
                const nextQuery = params.toString();
                const cleanUrl = window.location.pathname + (nextQuery ? `?${nextQuery}` : '') + window.location.hash;
                if (window.history && typeof window.history.replaceState === 'function') {
                    window.history.replaceState({}, '', cleanUrl);
                }
            }
        });

        const createFieldIds = ['createFirstName', 'createLastName', 'createEmail', 'createMobileNumber', 'createDepartment', 'createPosition', 'createRole'];
        createFieldIds.forEach(id => {
            const el = document.getElementById(id);
            if (!el) return;
            el.addEventListener('input', () => {
                if (typeof checkCreateFormCompletion === 'function') checkCreateFormCompletion(false);
            });
            el.addEventListener('change', () => {
                if (typeof checkCreateFormCompletion === 'function') checkCreateFormCompletion(id === 'createRole' || id === 'createDepartment');
            });
        });

        const createRoleEl = document.getElementById('createRole');
        if (createRoleEl) {
            createRoleEl.addEventListener('change', () => {
                if (typeof handleCreateRoleChange === 'function') handleCreateRoleChange();
            });
        }

        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', () => {
                if (typeof filterAndSearch === 'function') filterAndSearch();
            });
        }

        const roleFilter = document.getElementById('roleFilter');
        if (roleFilter) {
            roleFilter.addEventListener('change', () => {
                if (typeof filterAndSearch === 'function') filterAndSearch();
            });
        }

        const deptFilter = document.getElementById('deptFilter');
        if (deptFilter) {
            deptFilter.addEventListener('change', () => {
                if (typeof filterAndSearch === 'function') filterAndSearch();
            });
        }

        // Edit Form Submit
        const editStaffForm = document.getElementById('editStaffForm');
        if (editStaffForm) {
            editStaffForm.addEventListener('submit', (e) => {
                if (typeof handleEditStaff === 'function') handleEditStaff(e);
            });
        }

        // Backdrop click for User Directory modals (exclude global #logoutModal / #sessionTimeoutModal)
        const udModalIds = ['createUserModal', 'viewModal', 'editModal', 'archiveModal', 'historyModal'];
        udModalIds.forEach(modalId => {
            const modal = document.getElementById(modalId);
            if (!modal) return;
            modal.addEventListener('mousedown', function(e) {
                if (e.target === this) {
                    const closeFn = window.udCloseModal || window.closeModal;
                    if (typeof closeFn === 'function') closeFn(this.id);
                }
            });
        });
    }

    function startModule() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initUserDirectoryModule);
        } else {
            initUserDirectoryModule();
        }
    }

    const alreadyLoaded = (
        typeof fetchUsersData === 'function' &&
        typeof renderTable === 'function' &&
        typeof filterUserCard === 'function' &&
        typeof openCreateUserModal === 'function'
    );

    if (alreadyLoaded) {
        startModule();
    } else if (typeof window.loadCiventralScript === 'function') {
        window.loadCiventralScript('assets/js/usermanagement/shared/toast.js');
        window.loadCiventralScript('assets/js/usermanagement/user-directory/api.js');
        window.loadCiventralScript('assets/js/usermanagement/user-directory/ui.js');
        window.loadCiventralScript('assets/js/usermanagement/user-directory/filters.js');
        window.loadCiventralScript('assets/js/usermanagement/user-directory/modal.js', startModule);
    }
})();
