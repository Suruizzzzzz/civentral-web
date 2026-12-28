<?php
$basePath = '../../';
require_once __DIR__ . '/../../src/bootstrap.php';

\App\Middleware\AuthMiddleware::handle($basePath);
\App\Middleware\PermissionMiddleware::require('permissions.manage', $basePath);

include '../../includes/header.php';
include '../../includes/sidebar.php';

$permCssVer = @filemtime(__DIR__ . '/../../assets/css/rolespermission/permissions.css') ?: time();
$permToastVer = @filemtime(__DIR__ . '/../../assets/js/rolespermission/shared/toast.js') ?: time();
$stateVer = @filemtime(__DIR__ . '/../../assets/js/rolespermission/permissions/state.js') ?: time();
$apiVer = @filemtime(__DIR__ . '/../../assets/js/rolespermission/permissions/api.js') ?: time();
$uiVer = @filemtime(__DIR__ . '/../../assets/js/rolespermission/permissions/ui.js') ?: time();
$eventsVer = @filemtime(__DIR__ . '/../../assets/js/rolespermission/permissions/events.js') ?: time();
$appVer = @filemtime(__DIR__ . '/../../assets/js/rolespermission/permissions/app.js') ?: time();
?>

<link rel="stylesheet" href="<?= $basePath ?>assets/css/rolespermission/permissions.css?v=<?= $permCssVer ?>">

<main class="flex-1 p-6 md:p-8 w-full space-y-5 overflow-y-auto bg-[#F8FAFC] dark:bg-slate-950">

  <!-- Page Header -->
  <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
    <div class="space-y-1">
      <h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        Role Permission Matrix
      </h1>
      <p class="text-xs text-slate-500 dark:text-slate-400 font-normal max-w-2xl leading-relaxed">
        Configure granular module access, operational action privileges, and security boundaries across system roles.
      </p>
    </div>

    <div id="pmHeaderMatrixSummary" class="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
      <span class="inline-block h-3.5 w-48 bg-slate-200 dark:bg-slate-800 animate-pulse rounded-none align-middle"></span>
    </div>
  </div>

  <!-- Search & Department Filter Toolbar -->
  <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
    <div class="relative flex-1 max-w-md">
      <i data-lucide="search" stroke-width="1.75" class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none"></i>
      <input type="text" id="pmSearchInput" oninput="filterPermissionRoles(true)" placeholder="Search role, prefix, or department..."
             class="pl-9 pr-3 py-2 border border-slate-200 dark:border-slate-700 rounded-none text-xs w-full bg-slate-50/60 dark:bg-slate-950/60 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-blue-400 transition">
    </div>

    <div class="flex flex-wrap items-center gap-2.5 min-w-[220px]">
      <select id="pmDepartmentFilter" onchange="filterPermissionRoles(true)" aria-label="Filter by department" class="min-w-[220px]">
        <option value="ALL">All Departments</option>
      </select>
    </div>
  </div>

  <!-- Roles Permission Table -->
  <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none overflow-hidden">
    <div class="overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <th class="py-3 px-4 w-1/3">Role / Security Profile</th>
            <th class="py-3 px-4">Modules Enabled</th>
            <th class="py-3 px-4">Resources Active</th>
            <th class="py-3 px-4">Access Scope</th>
            <th class="py-3 px-4 pr-5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody id="permissionRolesTableBody" class="divide-y divide-slate-200/70 dark:divide-slate-800 text-xs">
          <?php for ($sk = 0; $sk < 4; $sk++): ?>
          <tr class="animate-pulse">
            <td class="py-3.5 px-4 space-y-1.5">
              <div class="flex items-center gap-2"><div class="h-3.5 w-40 bg-slate-200 dark:bg-slate-800 rounded-none"></div><div class="h-3.5 w-10 bg-slate-200 dark:bg-slate-800 rounded-none"></div></div>
              <div class="h-2.5 w-28 bg-slate-100 dark:bg-slate-800/70 rounded-none"></div>
            </td>
            <td class="py-3.5 px-4"><div class="h-5 w-16 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4"><div class="h-3.5 w-14 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4"><div class="h-5 w-28 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4 pr-5 text-right"><div class="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-none ml-auto"></div></td>
          </tr>
          <?php endfor; ?>
        </tbody>
      </table>
    </div>

    <!-- Table Footer / Pagination -->
    <div class="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <div class="flex items-center gap-3 flex-wrap">
        <div class="text-xs text-slate-500 dark:text-slate-400 font-medium tabular-nums" id="pmPaginationText">
          Showing <span class="font-semibold text-slate-700 dark:text-slate-200">0–0</span> of <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> roles
        </div>
        <div class="flex items-center gap-2">
          <label for="pmPageSizeSelect" class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Rows:</label>
          <div class="w-[82px]">
            <select id="pmPageSizeSelect" onchange="changePmPageSize(this.value)" aria-label="Rows per page">
              <option value="10" selected>10</option>
              <option value="25">25</option>
              <option value="50">50</option>
            </select>
          </div>
        </div>
      </div>

      <nav class="inline-flex -space-x-px border border-slate-200 dark:border-slate-700 rounded-none" aria-label="Pagination" id="pmPaginationControls">
        <button type="button" class="px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed" disabled aria-label="Previous Page">
          <i data-lucide="chevron-left" stroke-width="2" class="w-3.5 h-3.5"></i>
        </button>
        <button type="button" class="px-3.5 py-1.5 text-xs font-bold text-[#1E3A8A] dark:text-[#93C5FD] bg-[#EFF6FF] dark:bg-[#172554]/50 border border-[#1E3A8A] dark:border-[#93C5FD] z-10 cursor-default">1</button>
        <button type="button" class="px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed border-l border-slate-200 dark:border-slate-700" disabled aria-label="Next Page">
          <i data-lucide="chevron-right" stroke-width="2" class="w-3.5 h-3.5"></i>
        </button>
      </nav>
    </div>
  </div>

</main>

<!-- ROLE PERMISSIONS CONFIGURATION MODAL -->
<div id="rolePermissionsModal" class="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto p-4 sm:p-6 opacity-0 pointer-events-none transition-all duration-200 bg-slate-950/65 backdrop-blur-xs">
  <div id="rolePermissionsModalCard" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none shadow-2xl w-full max-w-6xl max-h-[90vh] my-auto overflow-hidden flex flex-col transform scale-95 opacity-0 transition-all duration-200">

    <!-- Flat Light/Dark Modal Header -->
    <div class="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 py-4 sm:px-6 flex items-start justify-between gap-4 shrink-0">
      <div class="flex items-start gap-3 min-w-0">
        <div class="h-9 w-9 rounded-none bg-blue-50 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/60 flex items-center justify-center text-[#1E3A8A] dark:text-blue-300 shrink-0 mt-0.5">
          <i data-lucide="sliders-horizontal" stroke-width="1.75" class="w-4 h-4"></i>
        </div>
        <div class="min-w-0 space-y-1">
          <div class="flex items-center gap-2 flex-wrap">
            <h3 id="rpmModalRoleName" class="font-bold text-base tracking-tight text-slate-900 dark:text-white truncate">Configure Role Permissions</h3>
            <span id="rpmModalPrefixBadge" class="pm-guard-hidden hidden font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-none border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"></span>
            <span id="rpmModalScopeBadge" class="pm-guard-hidden hidden text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-none border border-blue-200 dark:border-blue-800/70 bg-blue-50 dark:bg-blue-950/50 text-[#1E3A8A] dark:text-blue-300"></span>
          </div>
          <div class="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
            <span id="rpmModalSummaryCount" class="font-semibold text-slate-700 dark:text-slate-200 tabular-nums">0 of 0 modules enabled • 0 of 0 resources active</span>
            <span id="rpmModalUnsavedBadge" class="pm-guard-hidden hidden inline-flex items-center px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/80 rounded-none tabular-nums"></span>
          </div>
        </div>
      </div>

      <button type="button" onclick="requestCloseRolePermissionsModal()" aria-label="Close modal"
              class="h-8 w-8 rounded-none flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer shrink-0">
        <i data-lucide="x" stroke-width="1.75" class="w-4 h-4"></i>
      </button>
    </div>

    <!-- Scrollable Modal Content Area -->
    <div id="pmModalScrollBody" class="flex-1 min-h-0 overflow-y-auto custom-scrollbar bg-[#F8FAFC] dark:bg-slate-950">

      <!-- Sticky Opaque Modal Filter Bar -->
      <div id="pmModalStickyFilterBar" class="border-b border-slate-200 dark:border-slate-800 px-5 sm:px-6 py-3.5 space-y-2.5 shadow-xs">
        <div class="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
          <div class="relative md:col-span-5 min-w-0">
            <i data-lucide="search" class="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"></i>
            <input
              type="text"
              id="moduleSearchInput"
              placeholder="Search module, resource, route, or action..."
              class="w-full pl-9 pr-3 py-2 text-xs font-medium bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-none text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-blue-400">
          </div>

          <div class="md:col-span-4 min-w-0">
            <label for="moduleGroupFilter" class="sr-only">Filter modules by domain or group</label>
            <select id="moduleGroupFilter" onchange="onModuleGroupFilterChange()" class="w-full">
              <option value="ALL">All Domains / Groups</option>
            </select>
          </div>

          <div class="md:col-span-3 min-w-0">
            <label for="moduleActionScopeFilter" class="sr-only">Filter by action scope</label>
            <select id="moduleActionScopeFilter" onchange="onModuleActionScopeChange()" class="w-full">
              <option value="ALL">All Actions</option>
              <option value="CORE">Core CRUD (1–9)</option>
              <option value="DRRM">DRRM Workflow (10–19)</option>
            </select>
          </div>
        </div>

        <!-- Single-Row Aligned State Pills, Toggles & Accordion Controls -->
        <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div class="flex flex-wrap items-center gap-1.5" id="moduleStatusFilterBar" role="tablist" aria-label="Filter modules by permission state">
            <button type="button" data-pm-status="ALL" onclick="setModuleStatusFilter('ALL')" class="pm-filter-pill is-active px-2.5 py-1 text-[11px] font-semibold rounded-none cursor-pointer tabular-nums">
              All <span class="pm-pill-count opacity-75 ml-0.5" data-count-for="ALL">0</span>
            </button>
            <button type="button" data-pm-status="ENABLED" onclick="setModuleStatusFilter('ENABLED')" class="pm-filter-pill px-2.5 py-1 text-[11px] font-semibold rounded-none cursor-pointer tabular-nums">
              Enabled <span class="pm-pill-count opacity-75 ml-0.5" data-count-for="ENABLED">0</span>
            </button>
            <button type="button" data-pm-status="PARTIAL" onclick="setModuleStatusFilter('PARTIAL')" class="pm-filter-pill px-2.5 py-1 text-[11px] font-semibold rounded-none cursor-pointer tabular-nums">
              Partial <span class="pm-pill-count opacity-75 ml-0.5" data-count-for="PARTIAL">0</span>
            </button>
            <button type="button" data-pm-status="DISABLED" onclick="setModuleStatusFilter('DISABLED')" class="pm-filter-pill px-2.5 py-1 text-[11px] font-semibold rounded-none cursor-pointer tabular-nums">
              Disabled <span class="pm-pill-count opacity-75 ml-0.5" data-count-for="DISABLED">0</span>
            </button>
            <button type="button" data-pm-status="MODIFIED" onclick="setModuleStatusFilter('MODIFIED')" class="pm-filter-pill px-2.5 py-1 text-[11px] font-semibold rounded-none cursor-pointer tabular-nums">
              Modified <span class="pm-pill-count opacity-75 ml-0.5" data-count-for="MODIFIED">0</span>
            </button>
          </div>

          <div class="flex items-center gap-1.5 ml-auto shrink-0">
            <span id="matrixFilterCount" class="text-[11px] font-semibold text-slate-600 dark:text-slate-300 tabular-nums mr-1.5"></span>
            <button
              id="btnExpandAllModalModules"
              type="button"
              onclick="expandAllModalModules()"
              class="pm-secondary-btn inline-flex items-center gap-1 px-2.5 py-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-semibold rounded-none transition-colors cursor-pointer whitespace-nowrap">
              <i data-lucide="chevrons-down" class="w-3 h-3"></i>
              <span>Expand All</span>
            </button>
            <button
              id="btnCollapseAllModalModules"
              type="button"
              onclick="collapseAllModalModules()"
              class="pm-secondary-btn inline-flex items-center gap-1 px-2.5 py-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-[11px] font-semibold rounded-none transition-colors cursor-pointer whitespace-nowrap">
              <i data-lucide="chevrons-up" class="w-3 h-3"></i>
              <span>Collapse All</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Inner Modal Content -->
      <div class="p-5 sm:p-6 space-y-3">
        <!-- View-Only Own Role Banner -->
        <div id="viewOnlyRoleNoticeContainer"></div>

        <!-- Collapsible Module Accordions -->
        <div id="moduleCardsContainer" class="space-y-2.5">
          <?php for ($sk = 0; $sk < 3; $sk++): ?>
          <div class="animate-pulse bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3">
            <div class="flex items-center gap-3 flex-1 min-w-0">
              <div class="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-none shrink-0"></div>
              <div class="space-y-1.5 flex-1">
                <div class="h-3.5 w-44 bg-slate-200 dark:bg-slate-800 rounded-none"></div>
                <div class="h-2.5 w-64 bg-slate-100 dark:bg-slate-800/70 rounded-none"></div>
              </div>
            </div>
            <div class="h-6 w-24 bg-slate-200 dark:bg-slate-800 rounded-none shrink-0"></div>
          </div>
          <?php endfor; ?>
        </div>
      </div>
    </div>

    <!-- Modal Footer -->
    <div class="bg-slate-50/80 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 shrink-0">
      <button
        id="btnResetPermissions"
        type="button"
        onclick="resetToDefaults()"
        class="pm-secondary-btn inline-flex items-center gap-1.5 px-3.5 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-none transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed">
        <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
        <span>Reset to Defaults</span>
      </button>

      <div class="flex items-center gap-2 ml-auto">
        <button
          type="button"
          onclick="requestCloseRolePermissionsModal()"
          class="pm-secondary-btn border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-none text-xs font-semibold cursor-pointer transition">
          Cancel
        </button>
        <button
          id="btnSavePermissions"
          type="button"
          onclick="saveChanges()"
          class="pm-navy-btn font-semibold px-4 py-2 rounded-none text-xs cursor-pointer transition inline-flex items-center gap-1.5">
          <i data-lucide="save" stroke-width="1.75" class="w-3.5 h-3.5"></i>
          <span>Save Changes</span>
        </button>
      </div>
    </div>

  </div>
</div>

<!-- Viewport-Clamped Action & Restriction Popover -->
<div id="pmActionFloatingPopover" role="tooltip" class="pm-guard-hidden hidden fixed z-[100080] max-w-[260px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg px-3 py-2 rounded-none pointer-events-none opacity-0 transition-opacity duration-150">
  <div id="pmPopoverTitle" class="text-[11px] font-semibold text-slate-900 dark:text-slate-100 leading-tight"></div>
  <div id="pmPopoverSubtitle" class="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug"></div>
</div>

<script>window.__pmDirectScriptsLoaded = true;</script>
<script src="<?= $basePath ?>assets/js/rolespermission/shared/toast.js?v=<?= $permToastVer ?>"></script>
<script src="<?= $basePath ?>assets/js/rolespermission/permissions/state.js?v=<?= $stateVer ?>"></script>
<script src="<?= $basePath ?>assets/js/rolespermission/permissions/api.js?v=<?= $apiVer ?>"></script>
<script src="<?= $basePath ?>assets/js/rolespermission/permissions/ui.js?v=<?= $uiVer ?>"></script>
<script src="<?= $basePath ?>assets/js/rolespermission/permissions/events.js?v=<?= $eventsVer ?>"></script>
<script src="<?= $basePath ?>assets/js/rolespermission/permissions/app.js?v=<?= $appVer ?>"></script>

<?php include '../../includes/footer.php'; ?>
