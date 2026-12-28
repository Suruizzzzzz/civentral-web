<?php
$basePath = '../../';
require_once __DIR__ . '/../../src/bootstrap.php';

\App\Middleware\AuthMiddleware::handle($basePath);
\App\Middleware\PermissionMiddleware::require('role.permission.matrix', $basePath);

include '../../includes/header.php';
include '../../includes/sidebar.php';

$acCssVer = @filemtime(__DIR__ . '/../../assets/css/rolespermission/access-control.css') ?: time();
$acToastVer = @filemtime(__DIR__ . '/../../assets/js/rolespermission/shared/toast.js') ?: time();
$acApiVer = @filemtime(__DIR__ . '/../../assets/js/rolespermission/access-control/api.js') ?: time();
$acUiVer = @filemtime(__DIR__ . '/../../assets/js/rolespermission/access-control/ui.js') ?: time();
$acEventsVer = @filemtime(__DIR__ . '/../../assets/js/rolespermission/access-control/events.js') ?: time();
$acAppVer = @filemtime(__DIR__ . '/../../assets/js/rolespermission/access-control/app.js') ?: time();
?>

<link rel="stylesheet" href="<?= $basePath ?>assets/css/rolespermission/access-control.css?v=<?= $acCssVer ?>">

<main class="flex-1 p-6 md:p-8 w-full space-y-6 overflow-y-auto">

  <!-- Page Header -->
  <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
    <div class="space-y-1">
      <h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        Resource Access Control Mapping
      </h1>
      <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 font-normal max-w-2xl leading-relaxed">
        Configure organizational boundaries, department restrictions, and resource scopes for system roles.
      </p>
    </div>
  </div>

  <!-- Interactive KPI Cards -->
  <div class="grid grid-cols-1 sm:grid-cols-3 gap-5">
    <div id="cardAcTotal" onclick="filterAccessCard('ALL')"
         class="ac-metric-card is-active cursor-pointer bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none p-5 flex items-center justify-between group relative overflow-hidden transition-colors hover:border-[#1E3A8A] dark:hover:border-blue-400">
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-[#1E3A8A] dark:bg-blue-400"></div>
      <div class="space-y-1">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Security Profiles</span>
        <h3 id="statAcTotalRoles" class="text-2xl font-bold text-slate-900 dark:text-white tracking-tight tabular-nums">0 Profiles</h3>
      </div>
      <div class="h-10 w-10 rounded-none bg-blue-50/70 dark:bg-blue-950/35 border border-blue-200/70 dark:border-blue-800/50 flex items-center justify-center text-[#1E3A8A] dark:text-blue-300 transition">
        <i data-lucide="shield" stroke-width="1.75" class="w-4.5 h-4.5"></i>
      </div>
    </div>

    <div id="cardAcGlobal" onclick="filterAccessCard('GLOBAL')"
         class="ac-metric-card cursor-pointer bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none p-5 flex items-center justify-between group relative overflow-hidden transition-colors hover:border-emerald-600 dark:hover:border-emerald-400">
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-emerald-500"></div>
      <div class="space-y-1">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Global Access Profiles</span>
        <h3 id="statAcGlobalRoles" class="text-2xl font-bold text-slate-900 dark:text-white tracking-tight tabular-nums">0 Global</h3>
      </div>
      <div class="h-10 w-10 rounded-none bg-emerald-50/70 dark:bg-emerald-950/35 border border-emerald-200/70 dark:border-emerald-800/50 flex items-center justify-center text-emerald-700 dark:text-emerald-300 transition">
        <i data-lucide="globe" stroke-width="1.75" class="w-4.5 h-4.5"></i>
      </div>
    </div>

    <div id="cardAcScoped" onclick="filterAccessCard('SCOPED')"
         class="ac-metric-card cursor-pointer bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none p-5 flex items-center justify-between group relative overflow-hidden transition-colors hover:border-amber-600 dark:hover:border-amber-400">
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-amber-500"></div>
      <div class="space-y-1">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Department Scoped</span>
        <h3 id="statAcScopedRoles" class="text-2xl font-bold text-slate-900 dark:text-white tracking-tight tabular-nums">0 Scoped</h3>
      </div>
      <div class="h-10 w-10 rounded-none bg-amber-50/70 dark:bg-amber-950/35 border border-amber-200/70 dark:border-amber-800/50 flex items-center justify-center text-amber-700 dark:text-amber-300 transition">
        <i data-lucide="building-2" stroke-width="1.75" class="w-4.5 h-4.5"></i>
      </div>
    </div>
  </div>

  <!-- Search & Scope Filter Toolbar -->
  <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
    <div class="relative flex-1 max-w-md">
      <i data-lucide="search" stroke-width="1.75" class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none"></i>
      <input type="text" id="acSearchInput" oninput="filterSecurityProfiles()" placeholder="Search security profile, prefix, or description..."
             class="pl-9 pr-3 py-2 border border-slate-200 dark:border-slate-700 rounded-none text-xs w-full bg-slate-50/60 dark:bg-slate-950/60 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-blue-400 transition">
    </div>

    <div class="flex flex-wrap items-center gap-2.5">
      <select id="acScopeFilter" onchange="filterSecurityProfiles()" aria-label="Filter by access scope" class="min-w-[180px]">
        <option value="ALL">All Access Scopes</option>
        <option value="GLOBAL">Global Access Mode</option>
        <option value="LOCKIN">Department Lockin</option>
        <option value="CUSTOM">Custom Scope</option>
        <option value="RESTRICTED">Restricted Scope</option>
      </select>
    </div>
  </div>

  <!-- Security Profiles Table -->
  <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none overflow-hidden">
    <div class="overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <th class="py-3 px-4 w-1/3">Security Profile</th>
            <th class="py-3 px-4">Access Scope</th>
            <th class="py-3 px-4">Authorized Departments</th>
            <th class="py-3 px-4">Assigned Users</th>
            <th class="py-3 px-4 pr-5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody id="securityProfilesTableBody" class="divide-y divide-slate-200/70 dark:divide-slate-800 text-xs">
          <?php for ($sk = 0; $sk < 4; $sk++): ?>
          <tr class="animate-pulse">
            <td class="py-3.5 px-4 space-y-1.5">
              <div class="h-3.5 w-44 bg-slate-200 dark:bg-slate-800 rounded-none"></div>
              <div class="h-2.5 w-32 bg-slate-100 dark:bg-slate-800/70 rounded-none"></div>
            </td>
            <td class="py-3.5 px-4"><div class="h-5 w-28 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4"><div class="h-3.5 w-36 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4"><div class="h-3.5 w-16 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4 pr-5 text-right"><div class="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-none ml-auto"></div></td>
          </tr>
          <?php endfor; ?>
        </tbody>
      </table>
    </div>

    <!-- Table Footer / Pagination -->
    <div class="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <div class="flex items-center gap-3 flex-wrap">
        <div class="text-xs text-slate-500 dark:text-slate-400 font-medium tabular-nums" id="acPaginationText">
          Showing <span class="font-semibold text-slate-700 dark:text-slate-200">0–0</span> of <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> profiles
        </div>
        <div class="flex items-center gap-2">
          <label for="acPageSizeSelect" class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Rows:</label>
          <div class="w-[82px]">
            <select id="acPageSizeSelect" onchange="changeAcPageSize(this.value)" aria-label="Rows per page">
              <option value="10" selected>10</option>
              <option value="25">25</option>
              <option value="50">50</option>
            </select>
          </div>
        </div>
      </div>

      <nav class="inline-flex -space-x-px border border-slate-200 dark:border-slate-700 rounded-none" aria-label="Pagination" id="acPaginationControls">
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

<!-- BOUNDARY MAPPING MODAL -->
<div id="boundaryMappingModal" class="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto p-4 sm:p-6 opacity-0 pointer-events-none transition-all duration-200 bg-slate-950/65 backdrop-blur-xs">
  <div id="boundaryMappingModalCard" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none shadow-2xl w-full max-w-2xl max-h-[88vh] my-auto overflow-hidden flex flex-col transform scale-95 opacity-0 transition-all duration-200">

    <!-- Modal Header -->
    <div class="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5 sm:px-6 sm:py-4 flex items-center justify-between gap-4 shrink-0">
      <div class="flex items-center gap-3 min-w-0">
        <div class="h-8 w-8 rounded-none bg-blue-50 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/60 flex items-center justify-center text-[#1E3A8A] dark:text-blue-300 shrink-0">
          <i data-lucide="sliders-horizontal" stroke-width="1.75" class="w-4 h-4"></i>
        </div>
        <div class="min-w-0">
          <div class="flex items-center gap-2 flex-wrap">
            <h3 id="boundaryModalRoleTitle" class="font-bold text-sm tracking-tight text-slate-900 dark:text-white truncate">Configure Access Boundaries</h3>
            <span id="boundaryModalRolePrefix" class="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-none border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">—</span>
            <span id="scopeModeBadge" class="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-none border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">Restricted Scope</span>
          </div>
          <p class="text-[11px] text-slate-500 dark:text-slate-400">Define organizational boundary isolation and authorized departments</p>
        </div>
      </div>

      <button type="button" onclick="closeBoundaryModal()" aria-label="Close modal"
              class="h-8 w-8 rounded-none flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer shrink-0">
        <i data-lucide="x" stroke-width="1.75" class="w-4 h-4"></i>
      </button>
    </div>

    <!-- Modal Body -->
    <div class="p-4 sm:p-6 space-y-5 flex-1 overflow-y-auto custom-scrollbar">
      <!-- Scope Toggles -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50/70 dark:bg-slate-950/60 p-4 border border-slate-200 dark:border-slate-800 rounded-none">
        <div class="flex items-start justify-between gap-3">
          <div class="space-y-0.5">
            <span class="text-xs font-semibold text-slate-900 dark:text-white block">Global Access Mode</span>
            <p class="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">Overrides all restriction rules, granting clearance to every department.</p>
          </div>
          <label class="relative inline-flex items-center cursor-pointer select-none ac-popover-trigger shrink-0 mt-0.5"
                 data-popover-title="Global Access Mode"
                 data-popover-sub="Bypass department isolation">
            <input type="checkbox" id="toggleGlobalAccess" onchange="handleGlobalToggle(this)" class="sr-only peer" aria-label="Toggle Global Access Mode">
            <div class="w-8 h-4.5 bg-slate-200 dark:bg-slate-700 rounded-full peer peer-focus:ring-2 peer-focus:ring-[#1E3A8A]/25 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-[#1E3A8A]"></div>
          </label>
        </div>

        <div class="flex items-start justify-between gap-3">
          <div class="space-y-0.5">
            <span class="text-xs font-semibold text-slate-900 dark:text-white block">Department Lockin</span>
            <p class="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">Locks access exclusively to a single primary department unit.</p>
          </div>
          <label id="toggleDeptLockinWrapper" class="relative inline-flex items-center cursor-pointer select-none ac-popover-trigger shrink-0 mt-0.5"
                 data-popover-title="Department Lockin"
                 data-popover-sub="Single department clearance">
            <input type="checkbox" id="toggleDeptLockin" onchange="handleLockinToggle(this)" class="sr-only peer" aria-label="Toggle Department Lockin">
            <div class="w-8 h-4.5 bg-slate-200 dark:bg-slate-700 rounded-full peer peer-focus:ring-2 peer-focus:ring-[#1E3A8A]/25 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-[#1E3A8A]"></div>
          </label>
        </div>
      </div>

      <!-- Department Scope Controls -->
      <div class="space-y-3">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div class="flex items-center gap-2">
            <label for="modalDeptSearchInput" class="text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Authorized Scope Departments</label>
            <span id="scopeAssignedSummary" class="text-[11px] font-semibold text-[#1E3A8A] dark:text-blue-300 tabular-nums">0 of 0 selected</span>
          </div>

          <div class="flex items-center gap-2">
            <button type="button" id="btnSelectAllDepts" onclick="selectAllDeptCards()"
                    class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 px-2.5 py-1 rounded-none text-[11px] font-semibold transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed">
              Select All
            </button>
            <button type="button" id="btnClearDepts" onclick="clearDeptCards()"
                    class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 px-2.5 py-1 rounded-none text-[11px] font-semibold transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed">
              Clear
            </button>
          </div>
        </div>

        <div class="relative">
          <i data-lucide="search" stroke-width="1.75" class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none"></i>
          <input type="text" id="modalDeptSearchInput" oninput="renderDeptCards()" placeholder="Filter departments by name or code..."
                 class="pl-9 pr-3 py-2 border border-slate-200 dark:border-slate-700 rounded-none text-xs w-full bg-slate-50/60 dark:bg-slate-950/60 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-blue-400 transition">
        </div>

        <div id="deptCardsGrid" class="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[260px] overflow-y-auto custom-scrollbar pr-1">
          <?php for ($sk = 0; $sk < 4; $sk++): ?>
          <div class="animate-pulse border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-none p-3 flex items-center gap-3">
            <div class="h-7 w-7 bg-slate-200 dark:bg-slate-800 rounded-none shrink-0"></div>
            <div class="space-y-1.5 flex-1">
              <div class="h-3 w-32 bg-slate-200 dark:bg-slate-800 rounded-none"></div>
              <div class="h-2.5 w-20 bg-slate-100 dark:bg-slate-800/70 rounded-none"></div>
            </div>
          </div>
          <?php endfor; ?>
        </div>
      </div>

      <!-- Compact Token Preview Disclosure -->
      <details class="border border-slate-200 dark:border-slate-800 rounded-none bg-slate-50/50 dark:bg-slate-950/40">
        <summary class="px-3.5 py-2.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider cursor-pointer select-none flex items-center gap-2">
          <i data-lucide="code-2" stroke-width="1.75" class="w-3.5 h-3.5 text-slate-400"></i>
          <span>Core API SSO Authorization Token Preview</span>
        </summary>
        <div class="border-t border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-200 p-3.5 font-mono text-[11px] leading-relaxed overflow-x-auto select-all custom-scrollbar">
          <pre><code id="tokenJsonCode">{}</code></pre>
        </div>
      </details>
    </div>

    <!-- Modal Footer -->
    <div class="bg-slate-50/80 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-end gap-2 shrink-0">
      <button type="button" onclick="closeBoundaryModal()"
              class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-none text-xs font-semibold cursor-pointer transition">
        Cancel
      </button>
      <button type="button" id="btnSaveAccessChanges" onclick="saveScopeChanges()"
              class="bg-[#1E3A8A] hover:bg-[#1D4ED8] border border-[#1E3A8A] text-white font-semibold px-4 py-2 rounded-none text-xs cursor-pointer transition inline-flex items-center gap-1.5">
        <i data-lucide="save" stroke-width="1.75" class="w-3.5 h-3.5"></i>
        <span>Save Boundaries</span>
      </button>
    </div>

  </div>
</div>

<script>window.__acDirectScriptsLoaded = true;</script>
<script src="<?= $basePath ?>assets/js/rolespermission/shared/toast.js?v=<?= $acToastVer ?>"></script>
<script src="<?= $basePath ?>assets/js/rolespermission/access-control/api.js?v=<?= $acApiVer ?>"></script>
<script src="<?= $basePath ?>assets/js/rolespermission/access-control/ui.js?v=<?= $acUiVer ?>"></script>
<script src="<?= $basePath ?>assets/js/rolespermission/access-control/events.js?v=<?= $acEventsVer ?>"></script>
<script src="<?= $basePath ?>assets/js/rolespermission/access-control/app.js?v=<?= $acAppVer ?>"></script>

<?php include '../../includes/footer.php'; ?>
