// Department Module Bootstrap
(function () {
  if (window.__departmentDirectScriptsLoaded || !document.getElementById('deptsTableBody')) {
    return;
  }

  window.loadCiventralScript('assets/js/department/utils.js');
  window.loadCiventralScript('assets/js/department/api.js');
  window.loadCiventralScript('assets/js/department/table.js');
  window.loadCiventralScript('assets/js/department/modal.js');
  window.loadCiventralScript('assets/js/department/form.js');
  window.loadCiventralScript('assets/js/department/filters.js');
  window.loadCiventralScript('assets/js/department/events.js', () => {
    if (document.getElementById('deptsTableBody') && typeof fetchDepartments === 'function') {
      fetchDepartments();
    }
  });
})();
