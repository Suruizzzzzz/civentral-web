<?php
$basePath = '../../';
require_once __DIR__ . '/../../src/bootstrap.php';

\App\Middleware\AuthMiddleware::handle($basePath);
\App\Middleware\PermissionMiddleware::require('audit.login_history', $basePath);

include '../../includes/header.php';
include '../../includes/sidebar.php';

$auditCssVer = @filemtime(__DIR__ . '/../../assets/css/audit/audit.css') ?: time();
$auditExportVer = @filemtime(__DIR__ . '/../../assets/js/audit/audit-export.js') ?: time();
$auditUtilsVer = @filemtime(__DIR__ . '/../../assets/js/audit/shared/utils.js') ?: time();
$auditToastVer = @filemtime(__DIR__ . '/../../assets/js/audit/shared/toast.js') ?: time();
$auditEnhancersVer = @filemtime(__DIR__ . '/../../assets/js/audit/shared/ui-enhancers.js') ?: time();
$lhApiVer = @filemtime(__DIR__ . '/../../assets/js/audit/login-history/api.js') ?: time();
$lhUiVer = @filemtime(__DIR__ . '/../../assets/js/audit/login-history/ui.js') ?: time();
$lhFiltersVer = @filemtime(__DIR__ . '/../../assets/js/audit/login-history/filters.js') ?: time();
$lhModalVer = @filemtime(__DIR__ . '/../../assets/js/audit/login-history/modal.js') ?: time();
$lhEventsVer = @filemtime(__DIR__ . '/../../assets/js/audit/login-history/events.js') ?: time();
$lhAppVer = @filemtime(__DIR__ . '/../../assets/js/audit/login-history/app.js') ?: time();
?>

<link rel="stylesheet" href="<?= $basePath ?>assets/css/audit/audit.css?v=<?= $auditCssVer ?>">

<main class="flex-1 p-6 md:p-8 w-full space-y-6 overflow-y-auto">

  <!-- Page Header -->
  <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
    <div class="space-y-1">
      <h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        Login History &amp; Authentication Audit
      </h1>
      <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 font-normal max-w-3xl leading-relaxed">
        Track real-time system entries, monitor session lifetimes, and catch unauthorized authentication compromises.
      </p>
    </div>

    <!-- Action Controls -->
    <div class="flex items-center gap-2.5 shrink-0 flex-wrap">
      <button type="button" onclick="refreshLogs()"
              data-popover-title="Refresh Login History"
              data-popover-sub="Fetch latest sessions"
              class="au-action-popover-trigger inline-flex items-center justify-center gap-2 px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold rounded-none text-xs tracking-wide transition cursor-pointer">
        <i data-lucide="refresh-cw" stroke-width="1.75" class="w-3.5 h-3.5 text-slate-500 dark:text-slate-400"></i>
        <span>Refresh Log</span>
      </button>

      <div class="relative inline-block text-left" id="exportDropdownContainer">
        <button type="button" id="exportDropdownBtn" onclick="toggleExportDropdown(event)"
                aria-haspopup="true" aria-expanded="false"
                class="au-navy-btn inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#1E3A8A] hover:bg-[#172554] border border-[#1E3A8A] text-white font-semibold rounded-none text-xs tracking-wide transition cursor-pointer">
          <i data-lucide="download" stroke-width="1.75" class="w-3.5 h-3.5"></i>
          <span>Export Logs</span>
          <i data-lucide="chevron-down" stroke-width="2" class="w-3.5 h-3.5 au-export-chevron opacity-85"></i>
        </button>

        <div id="exportDropdownMenu" class="hidden absolute right-0 mt-1.5 w-52 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-none shadow-xl py-1.5 z-50 text-xs text-slate-700 dark:text-slate-200 transition-all duration-150 transform scale-95 opacity-0 origin-top-right">
          <a href="#" onclick="exportLogs('PDF', event)" class="flex items-center gap-2.5 px-3.5 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 transition font-semibold">
            <i data-lucide="file-text" stroke-width="1.75" class="w-4 h-4 text-rose-600 dark:text-rose-400"></i>
            <span>Export to PDF</span>
          </a>
          <a href="#" onclick="exportLogs('Excel', event)" class="flex items-center gap-2.5 px-3.5 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 transition font-semibold">
            <i data-lucide="file-spreadsheet" stroke-width="1.75" class="w-4 h-4 text-emerald-600 dark:text-emerald-400"></i>
            <span>Export to Excel</span>
          </a>
          <a href="#" onclick="exportLogs('CSV', event)" class="flex items-center gap-2.5 px-3.5 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 transition font-semibold">
            <i data-lucide="file-down" stroke-width="1.75" class="w-4 h-4 text-[#1E3A8A] dark:text-blue-300"></i>
            <span>Download CSV</span>
          </a>
        </div>
      </div>
    </div>
  </div>

  <!-- Interactive Security Metrics KPI Grid -->
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
    <div id="cardLhSuccess" onclick="filterLoginCard('Successful Login')"
         class="au-metric-card cursor-pointer bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none p-5 flex items-center justify-between group relative overflow-hidden transition-colors hover:border-emerald-600 dark:hover:border-emerald-400">
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-emerald-500"></div>
      <div class="space-y-1.5">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Successful Logins</span>
        <div class="flex items-baseline gap-2">
          <h3 class="text-2xl font-bold text-slate-900 dark:text-white tracking-tight tabular-nums"><span id="successfulCount">0</span></h3>
          <span class="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 px-1.5 py-0.5 rounded-none">Verified</span>
        </div>
      </div>
      <div class="h-10 w-10 rounded-none bg-emerald-50/70 dark:bg-emerald-950/35 border border-emerald-200/70 dark:border-emerald-800/50 flex items-center justify-center text-emerald-700 dark:text-emerald-300 transition">
        <i data-lucide="check-circle-2" stroke-width="1.75" class="w-4.5 h-4.5"></i>
      </div>
    </div>

    <div id="cardLhFailed" onclick="filterLoginCard('Failed Login')"
         class="au-metric-card cursor-pointer bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none p-5 flex items-center justify-between group relative overflow-hidden transition-colors hover:border-rose-600 dark:hover:border-rose-400">
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-rose-500"></div>
      <div class="space-y-1.5">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Failed Attempts</span>
        <div class="flex items-baseline gap-2">
          <h3 class="text-2xl font-bold text-slate-900 dark:text-white tracking-tight tabular-nums"><span id="failedCount">0</span></h3>
          <span class="text-[10px] font-bold uppercase text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 px-1.5 py-0.5 rounded-none">Failed</span>
        </div>
      </div>
      <div class="h-10 w-10 rounded-none bg-rose-50/70 dark:bg-rose-950/35 border border-rose-200/70 dark:border-rose-800/50 flex items-center justify-center text-rose-600 dark:text-rose-300 transition">
        <i data-lucide="alert-triangle" stroke-width="1.75" class="w-4.5 h-4.5"></i>
      </div>
    </div>

    <div id="cardLhActive" onclick="filterLoginCard('ACTIVE_SESSION')"
         class="au-metric-card cursor-pointer bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none p-5 flex items-center justify-between group relative overflow-hidden transition-colors hover:border-[#1E3A8A] dark:hover:border-blue-400">
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-[#1E3A8A] dark:bg-blue-400"></div>
      <div class="space-y-1.5">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Active Sessions</span>
        <div class="flex items-baseline gap-2">
          <h3 class="text-2xl font-bold text-slate-900 dark:text-white tracking-tight tabular-nums"><span id="activeCount">0</span></h3>
          <span class="text-[10px] font-bold uppercase text-[#1E3A8A] dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 px-1.5 py-0.5 rounded-none">Online</span>
        </div>
      </div>
      <div class="h-10 w-10 rounded-none bg-blue-50/70 dark:bg-blue-950/35 border border-blue-200/70 dark:border-blue-800/50 flex items-center justify-center text-[#1E3A8A] dark:text-blue-300 transition">
        <i data-lucide="activity" stroke-width="1.75" class="w-4.5 h-4.5"></i>
      </div>
    </div>

    <div id="cardLhLocked" onclick="filterLoginCard('Account Locked')"
         class="au-metric-card cursor-pointer bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none p-5 flex items-center justify-between group relative overflow-hidden transition-colors hover:border-amber-600 dark:hover:border-amber-400">
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-amber-500"></div>
      <div class="space-y-1.5">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Account Locks</span>
        <div class="flex items-baseline gap-2">
          <h3 class="text-2xl font-bold text-slate-900 dark:text-white tracking-tight tabular-nums"><span id="lockCount">0</span></h3>
          <span class="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 px-1.5 py-0.5 rounded-none">Locked</span>
        </div>
      </div>
      <div class="h-10 w-10 rounded-none bg-amber-50/70 dark:bg-amber-950/35 border border-amber-200/70 dark:border-amber-800/50 flex items-center justify-center text-amber-700 dark:text-amber-300 transition">
        <i data-lucide="lock" stroke-width="1.75" class="w-4.5 h-4.5"></i>
      </div>
    </div>
  </div>

  <!-- Audit Filtering Controls -->
  <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none p-5 md:p-6 space-y-4">
    <div class="flex items-center justify-between border-b border-slate-200/70 dark:border-slate-800 pb-3">
      <div class="flex items-center gap-2">
        <i data-lucide="sliders-horizontal" stroke-width="1.75" class="w-3.5 h-3.5 text-[#1E3A8A] dark:text-blue-300"></i>
        <h3 class="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">Search &amp; Filter Controls</h3>
      </div>
      <button type="button" onclick="resetFilters()"
              class="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition flex items-center gap-1.5 cursor-pointer">
        <i data-lucide="rotate-ccw" stroke-width="1.75" class="w-3.5 h-3.5"></i>
        <span>Reset Filters</span>
      </button>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
      <!-- Search Username/Email -->
      <div class="space-y-1.5">
        <label class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block" for="filterSearch">Search User / Email</label>
        <div class="relative">
          <i data-lucide="search" stroke-width="1.75" class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none"></i>
          <input type="text" id="filterSearch" oninput="applyFilters()" placeholder="e.g. name or email..."
                 class="w-full bg-slate-50/60 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 font-medium text-xs rounded-none pl-9 pr-3 py-2 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-blue-400 transition">
        </div>
      </div>

      <!-- Date Picker -->
      <div class="space-y-1.5">
        <label class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block" for="filterDate">Date Picker</label>
        <div class="relative">
          <i data-lucide="calendar" stroke-width="1.75" class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none"></i>
          <input type="date" id="filterDate" onchange="applyFilters()"
                 class="w-full bg-white dark:bg-slate-950/60 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs rounded-none pl-9 pr-3 py-2 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-blue-400 transition tabular-nums">
        </div>
      </div>

      <!-- Status Filter -->
      <div class="space-y-1.5">
        <label class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block" for="filterStatus">Login Status Filter</label>
        <select id="filterStatus" onchange="applyFilters()" class="w-full">
          <option value="All">All Attempt Types</option>
          <option value="Successful Login">Successful Login</option>
          <option value="Failed Login">Failed Login</option>
          <option value="Logout">Logout</option>
          <option value="Password Changed">Password Changed</option>
          <option value="Session Expired">Session Expired</option>
          <option value="Account Locked">Account Locked</option>
        </select>
      </div>

      <!-- Department Selector -->
      <div class="space-y-1.5">
        <label class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block" for="filterDepartment">Department Selector</label>
        <select id="filterDepartment" onchange="applyFilters()" class="w-full">
          <option value="All">All Departments</option>
          <option value="Central IT">Central IT</option>
          <option value="Education">Education</option>
          <option value="Health">Health</option>
          <option value="Treasury">Treasury</option>
        </select>
      </div>
    </div>
  </div>

  <!-- Authentication Audit Trail Table Card -->
  <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none overflow-hidden flex flex-col">
    <div class="au-table-scroll overflow-x-auto overflow-y-auto max-h-[600px] w-full custom-scrollbar">
      <table class="w-full text-left border-collapse">
        <thead class="sticky top-0 z-20 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <tr class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900">
            <th class="py-3 px-4 bg-white dark:bg-slate-900 sticky top-0 z-20 whitespace-nowrap">Login ID</th>
            <th class="py-3 px-4 bg-white dark:bg-slate-900 sticky top-0 z-20 whitespace-nowrap">Identity Details</th>
            <th class="py-3 px-4 bg-white dark:bg-slate-900 sticky top-0 z-20 whitespace-nowrap">Timeline Triggers</th>
            <th class="py-3 px-4 bg-white dark:bg-slate-900 sticky top-0 z-20 text-center whitespace-nowrap">Session Lifespan</th>
            <th class="py-3 px-4 bg-white dark:bg-slate-900 sticky top-0 z-20 whitespace-nowrap">Authentication Status</th>
            <th class="py-3 px-4 pr-5 bg-white dark:bg-slate-900 sticky top-0 z-20 whitespace-nowrap">Network &amp; Footprint</th>
          </tr>
        </thead>
        <tbody id="loginTableBody" class="divide-y divide-slate-200/70 dark:divide-slate-800 text-xs">
          <?php for ($sk = 0; $sk < 4; $sk++): ?>
          <tr class="animate-pulse">
            <td class="py-3.5 px-4"><div class="h-3.5 w-16 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4"><div class="h-3.5 w-32 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4"><div class="h-3 w-28 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4 text-center"><div class="h-3 w-16 bg-slate-200 dark:bg-slate-800 rounded-none mx-auto"></div></td>
            <td class="py-3.5 px-4"><div class="h-5 w-24 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4 pr-5"><div class="h-3 w-28 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
          </tr>
          <?php endfor; ?>
          <tr id="noResultsRow" class="hidden">
            <td colspan="6" class="py-12 text-center text-slate-400 dark:text-slate-500">
              <div class="flex flex-col items-center justify-center space-y-2">
                <i data-lucide="user-x" stroke-width="1.5" class="w-8 h-8 opacity-55"></i>
                <p class="text-xs font-semibold">No matching authentication logs found</p>
                <p class="text-[11px] text-slate-400 dark:text-slate-500">Try adjusting your filters or resetting them to defaults.</p>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination Footer -->
    <div id="paginationFooter" class="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <div id="paginationInfo" class="text-xs text-slate-500 dark:text-slate-400 font-medium tabular-nums">
        Showing <span id="paginationStart" class="font-semibold text-slate-700 dark:text-slate-200">0</span> to <span id="paginationEnd" class="font-semibold text-slate-700 dark:text-slate-200">0</span> of <span id="paginationTotal" class="font-semibold text-slate-700 dark:text-slate-200">0</span> records
      </div>

      <nav class="inline-flex -space-x-px border border-slate-200 dark:border-slate-700 rounded-none" aria-label="Pagination" id="paginationControls">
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

  <!-- Session Inspector Modal -->
  <div id="sessionInspectorModal" class="hidden fixed inset-0 bg-slate-950/65 backdrop-blur-xs z-[9999] overflow-y-auto p-4 sm:p-6 flex items-center justify-center transition-all duration-200">
    <div id="modalCard" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-none w-full max-w-xl max-h-[85vh] my-auto overflow-hidden flex flex-col transform scale-95 opacity-0 transition-all duration-200">

      <!-- Modal Header -->
      <div class="px-5 py-3.5 sm:px-6 sm:py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between shrink-0">
        <div class="flex items-center gap-3">
          <div class="h-8 w-8 rounded-none bg-blue-50 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/60 flex items-center justify-center text-[#1E3A8A] dark:text-blue-300 shrink-0">
            <i data-lucide="key-round" stroke-width="1.75" class="w-4 h-4"></i>
          </div>
          <div>
            <h3 class="text-sm font-bold text-slate-900 dark:text-white tracking-tight">Session Profile Inspector</h3>
            <span id="modalLogId" class="font-mono text-[11px] font-medium text-slate-500 dark:text-slate-400 uppercase tabular-nums">—</span>
          </div>
        </div>
        <button type="button" onclick="closeSessionModal()" aria-label="Close modal"
                class="h-8 w-8 rounded-none flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer">
          <i data-lucide="x" stroke-width="1.75" class="w-4 h-4"></i>
        </button>
      </div>

      <!-- Modal Body -->
      <div class="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1 custom-scrollbar">
        <div id="modalStatusBanner" class="p-4 rounded-none flex items-center gap-3">
          <div id="modalStatusIconContainer" class="h-8 w-8 rounded-none flex items-center justify-center shrink-0"></div>
          <div>
            <h4 id="modalStatusTitle" class="text-xs font-bold">—</h4>
            <p id="modalStatusMsg" class="text-[11px] leading-relaxed font-medium mt-0.5">—</p>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 border-b border-slate-200 dark:border-slate-800 pb-5 text-xs">
          <div>
            <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-1">Actor Account</span>
            <div id="modalActorName" class="font-semibold text-slate-900 dark:text-white">—</div>
            <div id="modalActorEmail" class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">—</div>
          </div>

          <div>
            <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-1">Role / Department</span>
            <div id="modalRoleDept" class="font-semibold text-slate-900 dark:text-white">—</div>
          </div>

          <div>
            <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-1">Login Time</span>
            <div id="modalLoginTime" class="font-semibold text-slate-900 dark:text-white tabular-nums">—</div>
          </div>

          <div>
            <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-1">Logout / Expire Time</span>
            <div id="modalLogoutTime" class="font-semibold text-slate-900 dark:text-white tabular-nums">—</div>
          </div>

          <div>
            <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-1">Session Lifespan</span>
            <div id="modalLifespan" class="font-semibold text-slate-900 dark:text-white tabular-nums">—</div>
          </div>

          <div>
            <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-1">Authentication State</span>
            <div id="modalStatusBadge" class="mt-1"></div>
          </div>

          <div class="sm:col-span-2 bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-3.5 rounded-none space-y-1">
            <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">Access Log Details</span>
            <p id="modalLogDetails" class="text-xs font-medium text-slate-700 dark:text-slate-200 leading-relaxed">—</p>
          </div>

          <div class="sm:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-3.5 rounded-none font-mono text-[11px]">
            <div>
              <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-0.5 font-sans">IP Address</span>
              <span id="modalIp" class="font-semibold text-slate-700 dark:text-slate-200 tabular-nums">—</span>
            </div>
            <div>
              <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-0.5 font-sans">Device Platform</span>
              <span id="modalDevice" class="font-semibold text-slate-700 dark:text-slate-200 font-sans">—</span>
            </div>
            <div>
              <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-0.5 font-sans">Approx. Location</span>
              <span id="modalLocation" class="font-semibold text-slate-700 dark:text-slate-200 font-sans">—</span>
            </div>
          </div>
        </div>

        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Technical Context Payload</span>
            <button type="button" onclick="copyModalPayload()"
                    class="text-[11px] font-semibold text-[#1E3A8A] dark:text-blue-300 hover:underline transition flex items-center gap-1.5 cursor-pointer">
              <i data-lucide="copy" stroke-width="1.75" class="w-3.5 h-3.5"></i>
              <span>Copy JSON</span>
            </button>
          </div>
          <pre class="bg-slate-950 text-slate-200 p-4 rounded-none text-[11px] font-mono overflow-x-auto leading-relaxed border border-slate-800 max-h-48 custom-scrollbar"><code id="modalPayloadText">{}</code></pre>
        </div>
      </div>

      <!-- Modal Footer -->
      <div class="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 flex items-center justify-end gap-2 shrink-0">
        <button type="button" onclick="closeSessionModal()"
                class="px-4 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold rounded-none text-xs transition cursor-pointer">
          Close Inspector
        </button>
      </div>
    </div>
  </div>

</main>

<script>window.__lhDirectScriptsLoaded = true;</script>
<script src="<?= $basePath ?>assets/js/audit/audit-export.js?v=<?= $auditExportVer ?>"></script>
<script src="<?= $basePath ?>assets/js/audit/shared/utils.js?v=<?= $auditUtilsVer ?>"></script>
<script src="<?= $basePath ?>assets/js/audit/shared/toast.js?v=<?= $auditToastVer ?>"></script>
<script src="<?= $basePath ?>assets/js/audit/shared/ui-enhancers.js?v=<?= $auditEnhancersVer ?>"></script>
<script src="<?= $basePath ?>assets/js/audit/login-history/api.js?v=<?= $lhApiVer ?>"></script>
<script src="<?= $basePath ?>assets/js/audit/login-history/ui.js?v=<?= $lhUiVer ?>"></script>
<script src="<?= $basePath ?>assets/js/audit/login-history/filters.js?v=<?= $lhFiltersVer ?>"></script>
<script src="<?= $basePath ?>assets/js/audit/login-history/modal.js?v=<?= $lhModalVer ?>"></script>
<script src="<?= $basePath ?>assets/js/audit/login-history/events.js?v=<?= $lhEventsVer ?>"></script>
<script src="<?= $basePath ?>assets/js/audit/login-history/app.js?v=<?= $lhAppVer ?>"></script>

<?php include '../../includes/footer.php'; ?>
