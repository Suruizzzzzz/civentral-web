<?php
$basePath = '../../';
require_once __DIR__ . '/../../src/bootstrap.php';

\App\Middleware\AuthMiddleware::handle($basePath);
\App\Middleware\PermissionMiddleware::require('citizens.view', $basePath);

include '../../includes/header.php';
include '../../includes/sidebar.php';

$citCssVer = @filemtime(__DIR__ . '/../../assets/css/citizen/citizen.css') ?: time();
$citToastVer = @filemtime(__DIR__ . '/../../assets/js/citizen/shared/toast.js') ?: time();
$citEnhancersVer = @filemtime(__DIR__ . '/../../assets/js/citizen/shared/ui-enhancers.js') ?: time();
$cdApiVer = @filemtime(__DIR__ . '/../../assets/js/citizen/citizen-directory/api.js') ?: time();
$cdUiVer = @filemtime(__DIR__ . '/../../assets/js/citizen/citizen-directory/ui.js') ?: time();
$cdFiltersVer = @filemtime(__DIR__ . '/../../assets/js/citizen/citizen-directory/filters.js') ?: time();
$cdModalVer = @filemtime(__DIR__ . '/../../assets/js/citizen/citizen-directory/modal.js') ?: time();
$cdEventsVer = @filemtime(__DIR__ . '/../../assets/js/citizen/citizen-directory/events.js') ?: time();
$cdAppVer = @filemtime(__DIR__ . '/../../assets/js/citizen/citizen-directory/app.js') ?: time();
?>

<link rel="stylesheet" href="<?= $basePath ?>assets/css/citizen/citizen.css?v=<?= $citCssVer ?>">

<main class="flex-1 p-6 md:p-8 w-full space-y-6 overflow-y-auto">

  <!-- Page Header -->
  <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
    <div class="space-y-1">
      <h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        Citizen Account Directory
      </h1>
      <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 font-normal max-w-2xl leading-relaxed">
        Administer registered citizen portal accounts, monitor active sessions, manage security locks, and reset credentials.
      </p>
    </div>

    <!-- Header Action -->
    <div class="shrink-0">
      <button type="button" id="btnExportCitizensCsv" onclick="exportCitizensCsv()"
              data-popover-title="Export Citizen Directory"
              data-popover-sub="CSV Spreadsheet"
              class="cit-navy-btn cit-action-popover-trigger bg-[#1E3A8A] hover:bg-[#172554] border border-[#1E3A8A] text-white font-semibold px-4 py-2 rounded-none text-xs flex items-center gap-2 cursor-pointer transition">
        <i data-lucide="download" stroke-width="1.75" class="w-3.5 h-3.5"></i>
        <span>Export Directory</span>
      </button>
    </div>
  </div>

  <!-- Interactive Metric KPI Cards -->
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
    <div id="cardCitTotal" onclick="filterCitizenCard('All')"
         class="cit-metric-card is-active cursor-pointer bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none p-5 flex items-center justify-between group relative overflow-hidden transition-colors hover:border-[#1E3A8A] dark:hover:border-blue-400">
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-[#1E3A8A] dark:bg-blue-400"></div>
      <div class="space-y-1">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Total Citizens</span>
        <h3 class="text-2xl font-bold text-slate-900 dark:text-white tracking-tight tabular-nums" id="metricTotal">0</h3>
      </div>
      <div class="h-10 w-10 rounded-none bg-blue-50/70 dark:bg-blue-950/35 border border-blue-200/70 dark:border-blue-800/50 flex items-center justify-center text-[#1E3A8A] dark:text-blue-300 transition">
        <i data-lucide="users" stroke-width="1.75" class="w-4.5 h-4.5"></i>
      </div>
    </div>

    <div id="cardCitActive" onclick="filterCitizenCard('Active')"
         class="cit-metric-card cursor-pointer bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none p-5 flex items-center justify-between group relative overflow-hidden transition-colors hover:border-emerald-600 dark:hover:border-emerald-400">
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-emerald-500"></div>
      <div class="space-y-1">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Active Accounts</span>
        <h3 class="text-2xl font-bold text-slate-900 dark:text-white tracking-tight tabular-nums" id="metricActive">0</h3>
      </div>
      <div class="h-10 w-10 rounded-none bg-emerald-50/70 dark:bg-emerald-950/35 border border-emerald-200/70 dark:border-emerald-800/50 flex items-center justify-center text-emerald-700 dark:text-emerald-300 transition">
        <i data-lucide="user-check" stroke-width="1.75" class="w-4.5 h-4.5"></i>
      </div>
    </div>

    <div id="cardCitInactive" onclick="filterCitizenCard('Inactive')"
         class="cit-metric-card cursor-pointer bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none p-5 flex items-center justify-between group relative overflow-hidden transition-colors hover:border-slate-500 dark:hover:border-slate-400">
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-slate-400 dark:bg-slate-500"></div>
      <div class="space-y-1">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Inactive Accounts</span>
        <h3 class="text-2xl font-bold text-slate-900 dark:text-white tracking-tight tabular-nums" id="metricInactive">0</h3>
      </div>
      <div class="h-10 w-10 rounded-none bg-slate-100/80 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 transition">
        <i data-lucide="user-x" stroke-width="1.75" class="w-4.5 h-4.5"></i>
      </div>
    </div>

    <div id="cardCitLocked" onclick="filterCitizenCard('Locked')"
         class="cit-metric-card cursor-pointer bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none p-5 flex items-center justify-between group relative overflow-hidden transition-colors hover:border-rose-600 dark:hover:border-rose-400">
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-rose-500"></div>
      <div class="space-y-1">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Locked Accounts</span>
        <h3 class="text-2xl font-bold text-slate-900 dark:text-white tracking-tight tabular-nums" id="metricLocked">0</h3>
      </div>
      <div class="h-10 w-10 rounded-none bg-rose-50/70 dark:bg-rose-950/35 border border-rose-200/70 dark:border-rose-800/50 flex items-center justify-center text-rose-600 dark:text-rose-300 transition">
        <i data-lucide="lock" stroke-width="1.75" class="w-4.5 h-4.5"></i>
      </div>
    </div>
  </div>

  <!-- Advanced Control Filters -->
  <div class="bg-white dark:bg-slate-900 p-5 rounded-none border border-slate-200 dark:border-slate-800 space-y-4">
    <div class="flex items-center justify-between border-b border-slate-200/70 dark:border-slate-800 pb-3">
      <div class="flex items-center gap-2">
        <i data-lucide="sliders-horizontal" stroke-width="1.75" class="w-3.5 h-3.5 text-[#1E3A8A] dark:text-blue-300"></i>
        <h3 class="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">Advanced Filter Controls</h3>
      </div>
      <button type="button" onclick="resetFilters()"
              class="text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer">
        <i data-lucide="rotate-ccw" stroke-width="1.75" class="w-3.5 h-3.5"></i>
        <span>Reset Filters</span>
      </button>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
      <div class="relative">
        <i data-lucide="search" stroke-width="1.75" class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none"></i>
        <input type="text" id="citizenSearch" oninput="filterCitizenTable()" placeholder="Search ID, name, email..."
               class="pl-9 pr-3 py-2 border border-slate-200 dark:border-slate-700 rounded-none text-xs w-full bg-slate-50/60 dark:bg-slate-950/60 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-blue-400 transition">
      </div>

      <select id="statusFilter" onchange="filterCitizenTable()" aria-label="Filter by status" class="w-full">
        <option value="All">All Statuses</option>
        <option value="Active">Active</option>
        <option value="Inactive">Inactive</option>
        <option value="Locked">Locked</option>
      </select>

      <select id="barangayFilter" onchange="filterCitizenTable()" aria-label="Filter by barangay" class="w-full">
        <option value="All">All Barangays</option>
        <option value="Barangay 171 (Bagumbong)">Barangay 171 (Bagumbong)</option>
        <option value="Barangay 178 (Camarin)">Barangay 178 (Camarin)</option>
        <option value="Barangay 8 (Tondo Border Area)">Barangay 8 (Tondo Border Area)</option>
      </select>

      <input type="date" id="dateFilter" onchange="filterCitizenTable()" aria-label="Filter by registration date"
             class="border border-slate-200 dark:border-slate-700 rounded-none px-3 py-2 text-xs w-full bg-white dark:bg-slate-950/60 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-blue-400 transition cursor-pointer font-semibold tabular-nums">
    </div>
  </div>

  <!-- Citizen Roster -->
  <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none overflow-hidden">
    <div class="overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <th class="py-3 px-4">Citizen ID</th>
            <th class="py-3 px-4">Full Name &amp; Contact</th>
            <th class="py-3 px-4">Barangay</th>
            <th class="py-3 px-4">Account Status</th>
            <th class="py-3 px-4">Activity Logs</th>
            <th class="py-3 px-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody id="citizenTableBody" class="divide-y divide-slate-200/70 dark:divide-slate-800 text-xs">
          <?php for ($sk = 0; $sk < 4; $sk++): ?>
          <tr class="animate-pulse">
            <td class="py-3.5 px-4 space-y-1.5"><div class="h-3.5 w-36 bg-slate-200 dark:bg-slate-800 rounded-none"></div><div class="h-2.5 w-28 bg-slate-100 dark:bg-slate-800/70 rounded-none"></div></td>
            <td class="py-3.5 px-4"><div class="h-3.5 w-28 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4"><div class="h-5 w-16 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4"><div class="h-3 w-24 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4"><div class="h-3 w-24 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4 pr-5 text-right"><div class="flex justify-end gap-1.5"><div class="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-none"></div><div class="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-none"></div></div></td>
          </tr>
          <?php endfor; ?>
        </tbody>
      </table>
    </div>

    <!-- Table Footer / Pagination -->
    <div class="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <div class="text-xs text-slate-500 dark:text-slate-400 font-medium tabular-nums" id="citizenPaginationText">
        Showing <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> to <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> of <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> records
      </div>

      <nav class="inline-flex -space-x-px border border-slate-200 dark:border-slate-700 rounded-none" aria-label="Pagination" id="citizenPaginationControls">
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

<!-- VIEW PROFILE MODAL -->
<div id="viewCitizenModal" class="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto p-4 sm:p-6 opacity-0 pointer-events-none transition-all duration-200 bg-slate-950/65 backdrop-blur-xs">
  <div id="viewCitizenModalCard" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none shadow-xl w-full max-w-lg max-h-[85vh] my-auto overflow-hidden flex flex-col transform scale-95 transition-all duration-200">
    <div class="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5 sm:px-6 sm:py-4 flex items-center justify-between shrink-0">
      <div class="flex items-center gap-3">
        <div class="h-8 w-8 rounded-none bg-blue-50 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/60 flex items-center justify-center text-[#1E3A8A] dark:text-blue-300 shrink-0">
          <i data-lucide="id-card" stroke-width="1.75" class="w-4 h-4"></i>
        </div>
        <div>
          <h3 class="font-bold text-sm tracking-tight text-slate-900 dark:text-white">Citizen Profile Details</h3>
          <p class="text-[11px] text-slate-500 dark:text-slate-400">Account registration metadata and municipal portal status</p>
        </div>
      </div>
      <button type="button" onclick="cdCloseModal('viewCitizenModal')" aria-label="Close modal"
              class="h-8 w-8 rounded-none flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer">
        <i data-lucide="x" stroke-width="1.75" class="w-4 h-4"></i>
      </button>
    </div>

    <div class="p-4 sm:p-6 space-y-5 flex-1 overflow-y-auto custom-scrollbar">
      <div class="border-b border-slate-200 dark:border-slate-800 pb-3.5 flex items-center justify-between gap-4">
        <div class="space-y-1">
          <h4 id="viewName" class="font-bold text-sm text-slate-900 dark:text-white">—</h4>
          <span id="viewId" class="text-[11px] font-medium text-slate-500 dark:text-slate-400 font-mono">—</span>
        </div>
        <span id="viewStatusBadge" class="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-none border">—</span>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-none p-3.5 space-y-1">
          <span class="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Registration Date</span>
          <p id="viewRegDate" class="text-xs font-bold text-slate-800 dark:text-slate-100 tabular-nums">—</p>
        </div>
        <div class="bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-none p-3.5 space-y-1">
          <span class="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Last Active Hub</span>
          <p id="viewLastLogin" class="text-xs font-bold text-slate-800 dark:text-slate-100 tabular-nums">—</p>
        </div>
      </div>

      <div class="space-y-3">
        <h5 class="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
          <i data-lucide="network" stroke-width="1.75" class="w-3.5 h-3.5 text-slate-400"></i>
          <span>Connected Municipal Services</span>
        </h5>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div class="border border-slate-200 dark:border-slate-800 rounded-none p-3 space-y-2 bg-slate-50/40 dark:bg-slate-950/40 flex flex-col justify-between">
            <span class="text-[11px] font-semibold text-slate-700 dark:text-slate-200 leading-tight">Scholarship Portal</span>
            <span id="serviceScholarship" class="text-[10px] font-bold tracking-wide px-2 py-0.5 rounded-none border self-start">—</span>
          </div>

          <div class="border border-slate-200 dark:border-slate-800 rounded-none p-3 space-y-2 bg-slate-50/40 dark:bg-slate-950/40 flex flex-col justify-between">
            <span class="text-[11px] font-semibold text-slate-700 dark:text-slate-200 leading-tight">Business Permit</span>
            <span id="servicePermit" class="text-[10px] font-bold tracking-wide px-2 py-0.5 rounded-none border self-start">—</span>
          </div>

          <div class="border border-slate-200 dark:border-slate-800 rounded-none p-3 space-y-2 bg-slate-50/40 dark:bg-slate-950/40 flex flex-col justify-between">
            <span class="text-[11px] font-semibold text-slate-700 dark:text-slate-200 leading-tight">Social Services Aid</span>
            <span id="serviceWelfare" class="text-[10px] font-bold tracking-wide px-2 py-0.5 rounded-none border self-start">—</span>
          </div>
        </div>
      </div>
    </div>

    <div class="bg-slate-50/80 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-end shrink-0">
      <button type="button" onclick="cdCloseModal('viewCitizenModal')"
              class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-none text-xs font-semibold cursor-pointer transition">
        Close Directory Profile
      </button>
    </div>
  </div>
</div>

<!-- RESET PASSWORD MODAL -->
<div id="resetCitizenModal" class="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto p-4 sm:p-6 opacity-0 pointer-events-none transition-all duration-200 bg-slate-950/65 backdrop-blur-xs">
  <div id="resetCitizenModalCard" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none shadow-xl w-full max-w-md max-h-[85vh] my-auto overflow-hidden flex flex-col transform scale-95 transition-all duration-200">
    <div class="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5 sm:px-6 sm:py-4 flex items-center justify-between shrink-0">
      <div class="flex items-center gap-3">
        <div class="h-8 w-8 rounded-none bg-blue-50 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/60 flex items-center justify-center text-[#1E3A8A] dark:text-blue-300 shrink-0">
          <i data-lucide="key-round" stroke-width="1.75" class="w-4 h-4"></i>
        </div>
        <div>
          <h3 class="font-bold text-sm tracking-tight text-slate-900 dark:text-white">Reset Citizen Password</h3>
          <p class="text-[11px] text-slate-500 dark:text-slate-400">Issue temporary recovery credentials for citizen sign-in</p>
        </div>
      </div>
      <button type="button" onclick="cdCloseModal('resetCitizenModal')" aria-label="Close modal"
              class="h-8 w-8 rounded-none flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer">
        <i data-lucide="x" stroke-width="1.75" class="w-4 h-4"></i>
      </button>
    </div>

    <div class="p-6 space-y-4 flex-1 overflow-y-auto custom-scrollbar">
      <div class="flex items-start gap-3">
        <div class="h-10 w-10 rounded-none bg-blue-50 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/60 flex items-center justify-center text-[#1E3A8A] dark:text-blue-300 shrink-0">
          <i data-lucide="help-circle" stroke-width="1.75" class="w-4.5 h-4.5"></i>
        </div>
        <div class="space-y-1">
          <h4 class="font-bold text-slate-900 dark:text-white text-xs">Generate Recovery Key?</h4>
          <p id="resetConfirmText" class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">Are you sure you want to reset credentials for this citizen?</p>
        </div>
      </div>

      <div id="resetPasswordContainer" class="bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-none p-4 space-y-3">
        <p class="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Temporary Reset Credentials</p>
        <div class="flex items-stretch gap-2">
          <input type="text" id="tempCitizenPass" readonly value="" placeholder="Click generate to create credentials"
                 class="border border-slate-200 dark:border-slate-700 rounded-none px-3 py-2 text-xs w-full bg-white dark:bg-slate-900 focus:outline-none font-mono font-bold text-slate-800 dark:text-slate-100 tracking-wide">
          <button type="button" onclick="copyCitizenPass()"
                  class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold px-3.5 py-2 rounded-none text-xs flex items-center gap-1.5 transition cursor-pointer shrink-0">
            <i data-lucide="copy" stroke-width="1.75" class="w-3.5 h-3.5"></i>
            <span>Copy</span>
          </button>
        </div>
        <p class="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">Provide this temporary security key to the citizen. They will be prompted to set a new password upon sign-in.</p>
      </div>
    </div>

    <div class="bg-slate-50/80 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-end gap-2 shrink-0">
      <button type="button" onclick="cdCloseModal('resetCitizenModal')"
              class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-none text-xs font-semibold transition cursor-pointer">
        Cancel
      </button>
      <button type="button" id="btnGenerateTempPass" onclick="generateCitizenPassword()"
              class="cit-modal-submit-navy bg-[#1E3A8A] hover:bg-[#1D4ED8] border border-[#1E3A8A] text-white font-semibold px-4 py-2 rounded-none text-xs transition cursor-pointer inline-flex items-center gap-1.5">
        <i data-lucide="refresh-cw" stroke-width="1.75" class="w-3.5 h-3.5"></i>
        <span>Generate Temporary Password</span>
      </button>
    </div>
  </div>
</div>

<!-- LOCK/UNLOCK STATUS MODAL -->
<div id="lockCitizenModal" class="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto p-4 sm:p-6 opacity-0 pointer-events-none transition-all duration-200 bg-slate-950/65 backdrop-blur-xs">
  <div id="lockCitizenModalCard" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none shadow-xl w-full max-w-md max-h-[85vh] my-auto overflow-hidden flex flex-col transform scale-95 transition-all duration-200">
    <div class="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5 sm:px-6 sm:py-4 flex items-center justify-between shrink-0">
      <div class="flex items-center gap-3">
        <div id="lockModalHeaderIconBox" class="h-8 w-8 rounded-none bg-rose-50 dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-800/60 flex items-center justify-center text-rose-600 dark:text-rose-300 shrink-0">
          <i id="lockModalIcon" data-lucide="lock" stroke-width="1.75" class="w-4 h-4"></i>
        </div>
        <div>
          <h3 id="lockModalTitle" class="font-bold text-sm tracking-tight text-slate-900 dark:text-white">Lock Citizen Credentials</h3>
          <p class="text-[11px] text-slate-500 dark:text-slate-400">Confirm credential access restriction or clearance</p>
        </div>
      </div>
      <button type="button" onclick="cdCloseModal('lockCitizenModal')" aria-label="Close modal"
              class="h-8 w-8 rounded-none flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer">
        <i data-lucide="x" stroke-width="1.75" class="w-4 h-4"></i>
      </button>
    </div>

    <form id="lockCitizenForm" onsubmit="handleExecuteLock(event)" class="flex flex-col flex-1 overflow-hidden">
      <input type="hidden" id="lockCitizenIdRef">
      <div class="p-6 space-y-4 flex-1 overflow-y-auto custom-scrollbar">
        <div class="flex items-start gap-3">
          <div id="lockIconBox" class="h-10 w-10 rounded-none bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 flex items-center justify-center text-rose-600 dark:text-rose-300 shrink-0">
            <i data-lucide="lock" stroke-width="1.75" class="w-4.5 h-4.5"></i>
          </div>
          <div class="space-y-1">
            <h4 id="lockModalHeader" class="font-bold text-slate-900 dark:text-white text-xs">Place Security Access Block?</h4>
            <p id="lockModalText" class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">Confirm modifying security access status for this citizen account.</p>
          </div>
        </div>

        <div class="space-y-1.5" id="lockReasonContainer">
          <label for="lockReason" class="text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider block">Security Action Reason</label>
          <select id="lockReason" class="w-full">
            <option value="Suspicious Activity Detected">Suspicious Activity Detected (SSO Flag)</option>
            <option value="Administrative Hold">Administrative Hold (Review Pending)</option>
            <option value="Multiple Failed Login Attempts">Multiple Failed Login Attempts (Brute Lock)</option>
            <option value="Compliance Hold">Compliance Hold (Municipal Hold)</option>
          </select>
        </div>
      </div>

      <div class="bg-slate-50/80 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-end gap-2 shrink-0">
        <button type="button" onclick="cdCloseModal('lockCitizenModal')"
                class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold px-4 py-2 rounded-none text-xs transition cursor-pointer">
          Cancel
        </button>
        <button type="submit" id="lockModalSubmitBtn"
                class="bg-rose-600 hover:bg-rose-700 border border-rose-600 text-white px-4 py-2 rounded-none text-xs font-semibold transition cursor-pointer">
          Lock Account
        </button>
      </div>
    </form>
  </div>
</div>

<script>window.__citizenDirectoryDirectScriptsLoaded = true;</script>
<script src="<?= $basePath ?>assets/js/citizen/shared/toast.js?v=<?= $citToastVer ?>"></script>
<script src="<?= $basePath ?>assets/js/citizen/shared/ui-enhancers.js?v=<?= $citEnhancersVer ?>"></script>
<script src="<?= $basePath ?>assets/js/citizen/citizen-directory/api.js?v=<?= $cdApiVer ?>"></script>
<script src="<?= $basePath ?>assets/js/citizen/citizen-directory/ui.js?v=<?= $cdUiVer ?>"></script>
<script src="<?= $basePath ?>assets/js/citizen/citizen-directory/filters.js?v=<?= $cdFiltersVer ?>"></script>
<script src="<?= $basePath ?>assets/js/citizen/citizen-directory/modal.js?v=<?= $cdModalVer ?>"></script>
<script src="<?= $basePath ?>assets/js/citizen/citizen-directory/events.js?v=<?= $cdEventsVer ?>"></script>
<script src="<?= $basePath ?>assets/js/citizen/citizen-directory/app.js?v=<?= $cdAppVer ?>"></script>

<?php include '../../includes/footer.php'; ?>
