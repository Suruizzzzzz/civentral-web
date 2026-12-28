// Department Utilities, Label Normalization, Ordering & CSV Export
const deptsTbody = document.getElementById('deptsTableBody');
const searchInput = document.getElementById('deptSearchInput');

function escapeDeptHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeDeptLabel(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/\bEuducation\b/gi, 'Education')
    .replace(/\bEudcation\b/gi, 'Education')
    .replace(/\bSchoolarship\b/gi, 'Scholarship')
    .replace(/\bAdminmistrator\b/gi, 'Administrator')
    .replace(/\bAdiministrator\b/gi, 'Administrator');
}

function sortDeptsNewestFirst(list) {
  if (!Array.isArray(list)) return [];
  return [...list].sort((a, b) => {
    const timeA = a && a.created_at ? Date.parse(String(a.created_at).replace(' ', 'T')) : NaN;
    const timeB = b && b.created_at ? Date.parse(String(b.created_at).replace(' ', 'T')) : NaN;
    const hasA = !Number.isNaN(timeA);
    const hasB = !Number.isNaN(timeB);
    if (hasA && hasB && timeA !== timeB) return timeB - timeA;
    if (hasB !== hasA) return hasB ? 1 : -1;
    return (Number(b?.department_id) || 0) - (Number(a?.department_id) || 0);
  });
}

function initDeptLucideIcons(root) {
  const target = root || document;
  if (typeof window.initLucideIcons === 'function') {
    window.initLucideIcons(target);
  } else if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons(root ? { nodes: [root] } : undefined);
  }
}

window.escapeDeptHtml = escapeDeptHtml;
window.normalizeDeptLabel = normalizeDeptLabel;
window.sortDeptsNewestFirst = sortDeptsNewestFirst;
window.initDeptLucideIcons = initDeptLucideIcons;

// Toast Delegate — Preserve unified window.ToastUtils without clobbering
if (typeof window.showToast !== 'function') {
  window.showToast = function (msg) {
    if (window.ToastUtils && typeof window.ToastUtils.showToast === 'function') {
      return window.ToastUtils.showToast.apply(window.ToastUtils, arguments);
    }
    console.warn('[CiventralToast]', msg);
    return null;
  };
}

// Export CSV
function exportDeptsCsv() {
  if (typeof window.hideDepartmentPopover === 'function') window.hideDepartmentPopover();

  const list = typeof window.getFilteredDepts === 'function'
    ? window.getFilteredDepts()
    : (Array.isArray(departmentsData) ? departmentsData : []);

  let csvContent = 'data:text/csv;charset=utf-8,';
  csvContent += 'Dept Code,Department Name,Department Administrator,Status,Created At\r\n';

  list.forEach((dept) => {
    const adminObj = dept.users || null;
    const adminName = adminObj
      ? normalizeDeptLabel(`${adminObj.first_name || ''} ${adminObj.last_name || ''}`.trim())
      : 'Unassigned';
    const deptName = normalizeDeptLabel(dept.department_name || '');
    const deptCode = dept.department_code || '';
    const status = dept.status || 'Inactive';
    const createdAt = dept.created_at ? String(dept.created_at).replace('T', ' ').substring(0, 19) : '';
    const row = [deptCode, deptName, adminName, status, createdAt]
      .map((val) => `"${String(val).replace(/"/g, '""')}"`)
      .join(',');
    csvContent += row + '\r\n';
  });

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `Civentral_Department_Directory_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  try {
    fetch('../../api/employee/audit-logs.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      keepalive: true,
      body: JSON.stringify({
        action: 'CSV Report Exported',
        target_table: 'departments',
        description: `Exported ${list.length} department directory record(s) to CSV.`,
        status: 'Success',
        context_json: { event_type: 'activity', no_change: true, format: 'CSV', record_count: list.length }
      })
    }).catch(() => {});
  } catch (_) {}

  showToast(`Successfully exported ${list.length} department records.`);
}
window.exportDeptsCsv = exportDeptsCsv;
