<?php
$basePath = '../../';
require_once __DIR__ . '/../../src/bootstrap.php';

\App\Middleware\AuthMiddleware::handle($basePath);
\App\Middleware\PermissionMiddleware::require('departments.manage', $basePath);

include '../../includes/header.php';
include '../../includes/sidebar.php';

$deptCssVer = @filemtime(__DIR__ . '/../../assets/css/department/departments.css') ?: time();
$deptUtilsVer = @filemtime(__DIR__ . '/../../assets/js/department/utils.js') ?: time();
$deptApiVer = @filemtime(__DIR__ . '/../../assets/js/department/api.js') ?: time();
$deptTableVer = @filemtime(__DIR__ . '/../../assets/js/department/table.js') ?: time();
$deptModalVer = @filemtime(__DIR__ . '/../../assets/js/department/modal.js') ?: time();
$deptFormVer = @filemtime(__DIR__ . '/../../assets/js/department/form.js') ?: time();
$deptFiltersVer = @filemtime(__DIR__ . '/../../assets/js/department/filters.js') ?: time();
$deptEventsVer = @filemtime(__DIR__ . '/../../assets/js/department/events.js') ?: time();

$canCreateDept = !empty($headerUser['is_superadmin'])
  || !empty($headerUser['is_global_access'])
  || in_array('CREATE', array_map('strtoupper', $headerUser['granted_actions'] ?? []), true);
?>

<link rel="stylesheet" href="<?= $basePath ?>assets/css/department/departments.css?v=<?= $deptCssVer ?>">

<main class="flex-1 p-6 md:p-8 w-full space-y-6 overflow-y-auto">

  <!-- Page Header -->
  <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
    <div class="space-y-1">
      <h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        Department Directory
      </h1>
      <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 font-normal max-w-2xl leading-relaxed">
        Manage, configure, and monitor all municipal departments integrated into the Civentral portal network.
      </p>
    </div>

    <!-- Header Action Cluster -->
    <div class="flex flex-wrap items-center gap-2.5 shrink-0 dm-header-actions">
      <button type="button" onclick="exportDeptsCsv()"
              class="px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-none transition flex items-center gap-2 cursor-pointer dm-action-popover-trigger"
              data-popover-title="Export Directory"
              data-popover-sub="CSV Snapshot">
        <i data-lucide="download" stroke-width="1.75" class="w-3.5 h-3.5 text-slate-500 dark:text-slate-400"></i>
        <span>Export Directory</span>
      </button>

      <?php if ($canCreateDept): ?>
      <button type="button" id="btnOpenCreateDeptModal" onclick="openCreateModal()"
              class="px-4 py-2 bg-[#1E3A8A] hover:bg-[#172554] border border-[#1E3A8A] text-white text-xs font-semibold tracking-wide rounded-none transition flex items-center gap-2 cursor-pointer">
        <i data-lucide="plus" stroke-width="2" class="w-3.5 h-3.5"></i>
        <span>Create Department</span>
      </button>
      <?php endif; ?>
    </div>
  </div>

  <!-- Summary KPI Cards -->
  <div class="grid grid-cols-1 sm:grid-cols-3 gap-5">
    <!-- Total Departments Card -->
    <div id="cardTotalDepts" onclick="filterDeptCard('ALL')"
         class="dept-metric-card is-active cursor-pointer bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none p-5 flex items-center justify-between group relative overflow-hidden transition-colors hover:border-[#1E3A8A] dark:hover:border-blue-400">
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-[#1E3A8A] dark:bg-blue-400"></div>
      <div class="space-y-1">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Total Departments</span>
        <h3 id="statTotalDepts" class="text-2xl font-bold text-slate-900 dark:text-white tracking-tight tabular-nums">0 Defined</h3>
      </div>
      <div class="h-10 w-10 rounded-none bg-blue-50/70 dark:bg-blue-950/35 border border-blue-200/70 dark:border-blue-800/50 flex items-center justify-center text-[#1E3A8A] dark:text-blue-300 transition">
        <i data-lucide="network" stroke-width="1.75" class="w-4.5 h-4.5"></i>
      </div>
    </div>

    <!-- Integrations / Active Card -->
    <div id="cardActiveDepts" onclick="filterDeptCard('ACTIVE')"
         class="dept-metric-card cursor-pointer bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none p-5 flex items-center justify-between group relative overflow-hidden transition-colors hover:border-emerald-600 dark:hover:border-emerald-400">
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-emerald-500"></div>
      <div class="space-y-1">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">System Integrations</span>
        <h3 id="statIntegrations" class="text-2xl font-bold text-slate-900 dark:text-white tracking-tight tabular-nums">0 Active</h3>
      </div>
      <div class="h-10 w-10 rounded-none bg-emerald-50/70 dark:bg-emerald-950/35 border border-emerald-200/70 dark:border-emerald-800/50 flex items-center justify-center text-emerald-700 dark:text-emerald-300 transition">
        <i data-lucide="link-2" stroke-width="1.75" class="w-4.5 h-4.5"></i>
      </div>
    </div>

    <!-- Assigned Admins Card -->
    <div id="cardAssignedAdmins" onclick="filterDeptCard('ADMIN_ASSIGNED')"
         class="dept-metric-card cursor-pointer bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none p-5 flex items-center justify-between group relative overflow-hidden transition-colors hover:border-amber-600 dark:hover:border-amber-400">
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-amber-500"></div>
      <div class="space-y-1">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Assigned Administrators</span>
        <h3 id="statAssignedAdmins" class="text-2xl font-bold text-slate-900 dark:text-white tracking-tight tabular-nums">0 Assigned</h3>
      </div>
      <div class="h-10 w-10 rounded-none bg-amber-50/70 dark:bg-amber-950/35 border border-amber-200/70 dark:border-amber-800/50 flex items-center justify-center text-amber-700 dark:text-amber-300 transition">
        <i data-lucide="user-check" stroke-width="1.75" class="w-4.5 h-4.5"></i>
      </div>
    </div>
  </div>

  <!-- Search and Filter Toolbar -->
  <div class="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-none border border-slate-200 dark:border-slate-800 dm-filter-toolbar">
    <div class="relative flex-1 max-w-md">
      <i data-lucide="search" stroke-width="1.75" class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none"></i>
      <input type="text" id="deptSearchInput" placeholder="Search by department name, code, or administrator..."
             class="pl-9 pr-4 py-2 border border-slate-200 dark:border-slate-700 rounded-none text-xs w-full bg-slate-50/60 dark:bg-slate-950/60 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-blue-400 transition">
    </div>

    <div class="flex flex-wrap items-center gap-2.5">
      <select id="deptStatusFilter" onchange="filterDepts()" aria-label="Filter by status" class="min-w-[140px]">
        <option value="ALL">All Statuses</option>
        <option value="Active">Active</option>
        <option value="Inactive">Inactive</option>
      </select>
    </div>
  </div>

  <!-- Datatable Container -->
  <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none overflow-hidden">
    <div class="overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <th class="py-3 px-4 w-1/3">Department Details</th>
            <th class="py-3 px-4">Department Administrator</th>
            <th class="py-3 px-4">Access Scope Modules</th>
            <th class="py-3 px-4">Status</th>
            <th class="py-3 px-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody id="deptsTableBody" class="divide-y divide-slate-200/70 dark:divide-slate-800 text-xs">
          <?php for ($sk = 0; $sk < 4; $sk++): ?>
          <tr class="animate-pulse">
            <td class="py-3.5 px-4 space-y-1.5"><div class="h-3.5 w-40 bg-slate-200 dark:bg-slate-800 rounded-none"></div><div class="h-2.5 w-28 bg-slate-100 dark:bg-slate-800/70 rounded-none"></div></td>
            <td class="py-3.5 px-4"><div class="h-5 w-16 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4"><div class="h-3.5 w-32 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4"><div class="h-5 w-16 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4 pr-5 text-right"><div class="flex justify-end gap-1.5"><div class="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-none"></div><div class="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-none"></div></div></td>
          </tr>
          <?php endfor; ?>
        </tbody>
      </table>
    </div>

    <!-- Table Footer / Pagination -->
    <div class="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <div class="text-xs text-slate-500 dark:text-slate-400 font-medium tabular-nums" id="deptsPaginationText">
        Showing <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> to <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> of <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> records
      </div>

      <nav class="inline-flex -space-x-px border border-slate-200 dark:border-slate-700 rounded-none" aria-label="Pagination" id="deptsPaginationControls">
        <button type="button" class="px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed" disabled aria-label="Previous Page">
          <i data-lucide="chevron-left" stroke-width="2" class="w-3.5 h-3.5"></i>
        </button>
        <button type="button" class="px-3.5 py-1.5 text-xs font-bold text-[#1E3A8A] dark:text-blue-300 bg-blue-50/80 dark:bg-blue-950/40 border border-[#1E3A8A]/30 dark:border-blue-500/40 z-10 cursor-default">1</button>
        <button type="button" class="px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed border-l border-slate-200 dark:border-slate-700" disabled aria-label="Next Page">
          <i data-lucide="chevron-right" stroke-width="2" class="w-3.5 h-3.5"></i>
        </button>
      </nav>
    </div>
  </div>

</main>


<!-- 1. CREATE / EDIT DEPARTMENT MODAL -->
<div id="deptModal" class="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto p-4 sm:p-6 opacity-0 pointer-events-none transition-all duration-200 bg-slate-950/65 backdrop-blur-xs">
  <div id="deptModalCard" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none shadow-xl w-full max-w-md max-h-[85vh] my-auto overflow-hidden flex flex-col transform scale-95 transition-all duration-200">
    <div class="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5 sm:px-6 sm:py-4 flex items-center justify-between shrink-0">
      <div class="flex items-center gap-3">
        <div id="deptModalIconBox" class="h-8 w-8 rounded-none bg-blue-50 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/60 flex items-center justify-center text-[#1E3A8A] dark:text-blue-300 shrink-0">
          <i id="deptModalIcon" data-lucide="building-2" stroke-width="1.75" class="w-4 h-4"></i>
        </div>
        <div>
          <h3 id="deptModalTitle" class="font-bold text-sm tracking-tight text-slate-900 dark:text-white">Create Department</h3>
          <p class="text-[11px] text-slate-500 dark:text-slate-400">Configure department identity and assigned administrator</p>
        </div>
      </div>
      <button type="button" onclick="dmCloseModal('deptModal')" aria-label="Close modal"
              class="h-8 w-8 rounded-none flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer">
        <i data-lucide="x" stroke-width="1.75" class="w-4 h-4"></i>
      </button>
    </div>

    <form id="deptForm" onsubmit="handleSaveDept(event)" class="flex flex-col flex-1 overflow-hidden">
      <input type="hidden" id="deptIdRef">
      <div class="p-4 sm:p-6 space-y-4 flex-1 overflow-y-auto custom-scrollbar">
        <div class="space-y-1.5">
          <label for="deptName" class="text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider block">Department Name</label>
          <input type="text" id="deptName" required placeholder="e.g. Business Permits & Licensing Office"
                 class="border border-slate-200 dark:border-slate-700 rounded-none px-3 py-2.5 text-xs w-full bg-white dark:bg-slate-950/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-blue-400 transition">
        </div>

        <div class="space-y-1.5">
          <label for="deptCode" class="text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider block">Department System Code</label>
          <input type="text" id="deptCode" required placeholder="e.g. BPLO"
                 class="border border-slate-200 dark:border-slate-700 rounded-none px-3 py-2.5 text-xs w-full bg-white dark:bg-slate-950/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-blue-400 transition uppercase font-mono font-bold tracking-wider">
        </div>

        <div class="space-y-1.5">
          <label for="deptAdmin" class="text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider block">Department Administrator</label>
          <select id="deptAdmin" class="w-full">
            <option value="">Unassigned</option>
          </select>
        </div>

        <div class="space-y-1.5">
          <label for="deptDesc" class="text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider block">Operational Description</label>
          <textarea id="deptDesc" rows="3" placeholder="Describe the municipal operations handled by this department unit..."
                    class="border border-slate-200 dark:border-slate-700 rounded-none px-3 py-2.5 text-xs w-full bg-white dark:bg-slate-950/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-blue-400 transition resize-none"></textarea>
        </div>
      </div>

      <div class="bg-slate-50/80 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-end gap-2 shrink-0">
        <button type="button" onclick="dmCloseModal('deptModal')"
                class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold px-4 py-2 rounded-none text-xs cursor-pointer transition">
          Cancel
        </button>
        <button type="submit" id="btnSaveDeptSubmit"
                class="bg-[#1E3A8A] hover:bg-[#1D4ED8] border border-[#1E3A8A] text-white px-4 py-2 rounded-none text-xs font-semibold cursor-pointer transition inline-flex items-center gap-1.5">
          <i data-lucide="save" stroke-width="1.75" class="w-3.5 h-3.5"></i>
          <span>Save Department</span>
        </button>
      </div>
    </form>
  </div>
</div>

<!-- 2. VIEW DETAILS INFO MODAL -->
<div id="viewDeptModal" class="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto p-4 sm:p-6 opacity-0 pointer-events-none transition-all duration-200 bg-slate-950/65 backdrop-blur-xs">
  <div id="viewDeptModalCard" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none shadow-xl w-full max-w-lg max-h-[85vh] my-auto overflow-hidden flex flex-col transform scale-95 transition-all duration-200">
    <div class="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5 sm:px-6 sm:py-4 flex items-center justify-between shrink-0">
      <div class="flex items-center gap-3">
        <div class="h-8 w-8 rounded-none bg-blue-50 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/60 flex items-center justify-center text-[#1E3A8A] dark:text-blue-300 shrink-0">
          <i data-lucide="info" stroke-width="1.75" class="w-4 h-4"></i>
        </div>
        <div>
          <h3 class="font-bold text-sm tracking-tight text-slate-900 dark:text-white">Department Parameters Summary</h3>
          <p class="text-[11px] text-slate-500 dark:text-slate-400">Integration scopes, leadership assignment, and staff count</p>
        </div>
      </div>
      <button type="button" onclick="dmCloseModal('viewDeptModal')" aria-label="Close modal"
              class="h-8 w-8 rounded-none flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer">
        <i data-lucide="x" stroke-width="1.75" class="w-4 h-4"></i>
      </button>
    </div>

    <div class="p-4 sm:p-6 space-y-5 flex-1 overflow-y-auto custom-scrollbar">
      <!-- Primary Title Header -->
      <div class="border-b border-slate-200 dark:border-slate-800 pb-4 space-y-1.5">
        <div class="flex items-center gap-2">
          <span id="viewDeptCodeBadge" class="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-2 py-0.5 rounded-none text-[10px] font-bold font-mono border border-slate-200 dark:border-slate-700">—</span>
          <h4 id="viewDeptName" class="font-bold text-sm text-slate-900 dark:text-white">—</h4>
        </div>
        <p id="viewDeptAdminName" class="text-xs font-semibold text-[#1E3A8A] dark:text-blue-300">Head: Unassigned</p>
        <p id="viewDeptDesc" class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">—</p>
      </div>

      <!-- Quick Metadata Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-none p-3.5 space-y-1">
          <span class="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Connected Staff</span>
          <p id="viewDeptStaffCount" class="text-sm font-bold text-slate-800 dark:text-slate-100 tabular-nums">0 registered staff</p>
        </div>
        <div class="bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-none p-3.5 space-y-1">
          <span class="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Integration Port</span>
          <p class="text-sm font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
            <i data-lucide="check-circle-2" stroke-width="1.75" class="w-4 h-4"></i>
            <span>Active REST SSO</span>
          </p>
        </div>
      </div>

      <!-- Recent Admin Logs -->
      <div class="space-y-2.5">
        <h5 class="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Recent Admin Logs</h5>
        <div class="border border-slate-200 dark:border-slate-800 rounded-none overflow-hidden text-xs">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 font-semibold text-slate-500 dark:text-slate-400 text-[11px]">
                <th class="px-4 py-2.5">Action Taken</th>
                <th class="px-4 py-2.5 text-right">Date &amp; Time</th>
              </tr>
            </thead>
            <tbody id="recentAdminLogsBody" class="divide-y divide-slate-200/70 dark:divide-slate-800 text-slate-600 dark:text-slate-300">
              <tr>
                <td colspan="3" class="text-center py-4 text-slate-400 dark:text-slate-500 text-xs">No recent admin actions recorded.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Module Scopes -->
      <div class="space-y-2">
        <h5 class="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Core Module Scopes Authorized</h5>
        <div id="viewDeptScopesContainer" class="flex flex-wrap gap-1.5">
          <!-- JS Badges -->
        </div>
      </div>
    </div>

    <div class="bg-slate-50/80 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-end shrink-0">
      <button type="button" onclick="dmCloseModal('viewDeptModal')"
              class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-none text-xs font-semibold cursor-pointer transition">
        Close Summary
      </button>
    </div>
  </div>
</div>

<script>window.__departmentDirectScriptsLoaded = true;</script>
<script src="<?= $basePath ?>assets/js/department/utils.js?v=<?= $deptUtilsVer ?>"></script>
<script src="<?= $basePath ?>assets/js/department/api.js?v=<?= $deptApiVer ?>"></script>
<script src="<?= $basePath ?>assets/js/department/table.js?v=<?= $deptTableVer ?>"></script>
<script src="<?= $basePath ?>assets/js/department/modal.js?v=<?= $deptModalVer ?>"></script>
<script src="<?= $basePath ?>assets/js/department/form.js?v=<?= $deptFormVer ?>"></script>
<script src="<?= $basePath ?>assets/js/department/filters.js?v=<?= $deptFiltersVer ?>"></script>
<script src="<?= $basePath ?>assets/js/department/events.js?v=<?= $deptEventsVer ?>"></script>

<?php include '../../includes/footer.php'; ?>
