<?php
$basePath = '../../';
require_once __DIR__ . '/../../src/bootstrap.php';

\App\Middleware\AuthMiddleware::handle($basePath);
\App\Middleware\PermissionMiddleware::require('citizens.account', $basePath);

include '../../includes/header.php';
include '../../includes/sidebar.php';

$citCssVer = @filemtime(__DIR__ . '/../../assets/css/citizen/citizen.css') ?: time();
$citToastVer = @filemtime(__DIR__ . '/../../assets/js/citizen/shared/toast.js') ?: time();
$citEnhancersVer = @filemtime(__DIR__ . '/../../assets/js/citizen/shared/ui-enhancers.js') ?: time();
$caApiVer = @filemtime(__DIR__ . '/../../assets/js/citizen/citizen-account/api.js') ?: time();
$caUiVer = @filemtime(__DIR__ . '/../../assets/js/citizen/citizen-account/ui.js') ?: time();
$caFiltersVer = @filemtime(__DIR__ . '/../../assets/js/citizen/citizen-account/filters.js') ?: time();
$caModalVer = @filemtime(__DIR__ . '/../../assets/js/citizen/citizen-account/modal.js') ?: time();
$caEventsVer = @filemtime(__DIR__ . '/../../assets/js/citizen/citizen-account/events.js') ?: time();
$caAppVer = @filemtime(__DIR__ . '/../../assets/js/citizen/citizen-account/app.js') ?: time();
?>

<link rel="stylesheet" href="<?= $basePath ?>assets/css/citizen/citizen.css?v=<?= $citCssVer ?>">

<main class="flex-1 p-6 md:p-8 w-full space-y-6 overflow-y-auto">

  <!-- Page Header -->
  <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
    <div class="space-y-1">
      <h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        Citizen Account Status Control
      </h1>
      <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 font-normal max-w-2xl leading-relaxed">
        Manage operational status, suspend access under investigation, release security locks, and restore deactivated portal credentials.
      </p>
    </div>

    <div class="shrink-0">
      <button type="button" id="btnExportCtrlCsv" onclick="exportControlCsv()"
              data-popover-title="Export Security Audit Log"
              data-popover-sub="CSV Spreadsheet"
              class="cit-navy-btn cit-action-popover-trigger bg-[#1E3A8A] hover:bg-[#172554] border border-[#1E3A8A] text-white font-semibold px-4 py-2 rounded-none text-xs flex items-center gap-2 cursor-pointer transition">
        <i data-lucide="download" stroke-width="1.75" class="w-3.5 h-3.5"></i>
        <span>Export Log</span>
      </button>
    </div>
  </div>

  <!-- Interactive Metric KPI Cards -->
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
    <div id="cardCtrlActive" onclick="filterControlCard('Active')"
         class="cit-metric-card cursor-pointer bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none p-5 flex items-center justify-between group relative overflow-hidden transition-colors hover:border-emerald-600 dark:hover:border-emerald-400">
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-emerald-500"></div>
      <div class="space-y-1">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Active Status</span>
        <h3 id="statActiveCount" class="text-2xl font-bold text-slate-900 dark:text-white tracking-tight tabular-nums">0 Accounts</h3>
      </div>
      <div class="h-10 w-10 rounded-none bg-emerald-50/70 dark:bg-emerald-950/35 border border-emerald-200/70 dark:border-emerald-800/50 flex items-center justify-center text-emerald-700 dark:text-emerald-300 transition">
        <i data-lucide="check-circle-2" stroke-width="1.75" class="w-4.5 h-4.5"></i>
      </div>
    </div>

    <div id="cardCtrlInactive" onclick="filterControlCard('Inactive')"
         class="cit-metric-card cursor-pointer bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none p-5 flex items-center justify-between group relative overflow-hidden transition-colors hover:border-slate-500 dark:hover:border-slate-400">
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-slate-400 dark:bg-slate-500"></div>
      <div class="space-y-1">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Inactive Status</span>
        <h3 id="statInactiveCount" class="text-2xl font-bold text-slate-900 dark:text-white tracking-tight tabular-nums">0 Accounts</h3>
      </div>
      <div class="h-10 w-10 rounded-none bg-slate-100/80 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 transition">
        <i data-lucide="minus-circle" stroke-width="1.75" class="w-4.5 h-4.5"></i>
      </div>
    </div>

    <div id="cardCtrlLocked" onclick="filterControlCard('Locked')"
         class="cit-metric-card cursor-pointer bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none p-5 flex items-center justify-between group relative overflow-hidden transition-colors hover:border-rose-600 dark:hover:border-rose-400">
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-rose-500"></div>
      <div class="space-y-1">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Locked Status</span>
        <h3 id="statLockedCount" class="text-2xl font-bold text-slate-900 dark:text-white tracking-tight tabular-nums">0 Accounts</h3>
      </div>
      <div class="h-10 w-10 rounded-none bg-rose-50/70 dark:bg-rose-950/35 border border-rose-200/70 dark:border-rose-800/50 flex items-center justify-center text-rose-600 dark:text-rose-300 transition">
        <i data-lucide="lock" stroke-width="1.75" class="w-4.5 h-4.5"></i>
      </div>
    </div>

    <div id="cardCtrlSuspended" onclick="filterControlCard('Suspended')"
         class="cit-metric-card cursor-pointer bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none p-5 flex items-center justify-between group relative overflow-hidden transition-colors hover:border-amber-600 dark:hover:border-amber-400">
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-amber-500"></div>
      <div class="space-y-1">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Suspended Status</span>
        <h3 id="statSuspendedCount" class="text-2xl font-bold text-slate-900 dark:text-white tracking-tight tabular-nums">0 Accounts</h3>
      </div>
      <div class="h-10 w-10 rounded-none bg-amber-50/70 dark:bg-amber-950/35 border border-amber-200/70 dark:border-amber-800/50 flex items-center justify-center text-amber-700 dark:text-amber-300 transition">
        <i data-lucide="alert-triangle" stroke-width="1.75" class="w-4.5 h-4.5"></i>
      </div>
    </div>
  </div>

  <!-- Security Control Filters -->
  <div class="bg-white dark:bg-slate-900 p-5 rounded-none border border-slate-200 dark:border-slate-800 space-y-4">
    <div class="flex items-center justify-between border-b border-slate-200/70 dark:border-slate-800 pb-3">
      <div class="flex items-center gap-2">
        <i data-lucide="sliders-horizontal" stroke-width="1.75" class="w-3.5 h-3.5 text-[#1E3A8A] dark:text-blue-300"></i>
        <h3 class="text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">Security Control Filters</h3>
      </div>
      <button type="button" onclick="resetControlFilters()"
              class="text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer">
        <i data-lucide="rotate-ccw" stroke-width="1.75" class="w-3.5 h-3.5"></i>
        <span>Clear Filters</span>
      </button>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-center">
      <div class="relative">
        <i data-lucide="search" stroke-width="1.75" class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none"></i>
        <input type="text" id="ctrlSearchInput" oninput="filterControlTable()" placeholder="Search ID, name, or email..."
               class="pl-9 pr-3 py-2 border border-slate-200 dark:border-slate-700 rounded-none text-xs w-full bg-slate-50/60 dark:bg-slate-950/60 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-blue-400 transition">
      </div>

      <select id="ctrlStatusFilter" onchange="filterControlTable()" aria-label="Filter by status" class="w-full">
        <option value="All">All Statuses</option>
        <option value="Active">Active</option>
        <option value="Inactive">Inactive</option>
        <option value="Locked">Locked</option>
        <option value="Suspended">Suspended</option>
      </select>

      <label for="flaggedFilter" class="flex items-center gap-2.5 px-3 py-2 border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-950/60 cursor-pointer select-none">
        <input type="checkbox" id="flaggedFilter" onchange="filterControlTable()" class="rounded-none border-slate-300 dark:border-slate-600 text-[#1E3A8A] focus:ring-[#1E3A8A]/25 h-4 w-4 cursor-pointer">
        <span class="text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5">
          <i data-lucide="flag" stroke-width="1.75" class="w-3.5 h-3.5 text-rose-500"></i>
          <span>Show Flagged Warnings Only</span>
        </span>
      </label>
    </div>
  </div>

  <!-- STATUS CONTROL TABLE -->
  <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none overflow-hidden">
    <div class="overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <th class="py-3 px-4">Citizen ID</th>
            <th class="py-3 px-4">Citizen User</th>
            <th class="py-3 px-4">Current Security Status</th>
            <th class="py-3 px-4">Access Violations / Security Log</th>
            <th class="py-3 px-4 text-right">State Controller Actions</th>
          </tr>
        </thead>
        <tbody id="controlTableBody" class="divide-y divide-slate-200/70 dark:divide-slate-800 text-xs">
          <?php for ($sk = 0; $sk < 4; $sk++): ?>
          <tr class="animate-pulse">
            <td class="py-3.5 px-4 space-y-1.5"><div class="h-3.5 w-36 bg-slate-200 dark:bg-slate-800 rounded-none"></div><div class="h-2.5 w-28 bg-slate-100 dark:bg-slate-800/70 rounded-none"></div></td>
            <td class="py-3.5 px-4"><div class="h-5 w-20 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4"><div class="h-3 w-24 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4"><div class="h-3 w-28 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4 pr-5 text-right"><div class="flex justify-end gap-1.5"><div class="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-none"></div><div class="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-none"></div></div></td>
          </tr>
          <?php endfor; ?>
        </tbody>
      </table>
    </div>

    <!-- Table Footer / Pagination -->
    <div class="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <div class="text-xs text-slate-500 dark:text-slate-400 font-medium tabular-nums" id="ctrlPaginationText">
        Showing <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> to <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> of <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> records
      </div>

      <nav class="inline-flex -space-x-px border border-slate-200 dark:border-slate-700 rounded-none" aria-label="Pagination" id="ctrlPaginationControls">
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

<!-- CHANGE ACCOUNT STATE MODAL -->
<div id="stateChangeModal" class="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto p-4 sm:p-6 opacity-0 pointer-events-none transition-all duration-200 bg-slate-950/65 backdrop-blur-xs">
  <div id="stateChangeModalCard" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none shadow-xl w-full max-w-md max-h-[85vh] my-auto overflow-hidden flex flex-col transform scale-95 transition-all duration-200">
    <div class="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5 sm:px-6 sm:py-4 flex items-center justify-between shrink-0">
      <div class="flex items-center gap-3">
        <div id="stateHeaderIconBox" class="h-8 w-8 rounded-none bg-blue-50 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/60 flex items-center justify-center text-[#1E3A8A] dark:text-blue-300 shrink-0">
          <i id="stateModalIcon" data-lucide="shield-check" stroke-width="1.75" class="w-4 h-4"></i>
        </div>
        <div>
          <h3 id="stateModalTitle" class="font-bold text-sm tracking-tight text-slate-900 dark:text-white">Update Security State</h3>
          <p class="text-[11px] text-slate-500 dark:text-slate-400">Record audit justification for credential state transition</p>
        </div>
      </div>
      <button type="button" onclick="caCloseModal('stateChangeModal')" aria-label="Close modal"
              class="h-8 w-8 rounded-none flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer">
        <i data-lucide="x" stroke-width="1.75" class="w-4 h-4"></i>
      </button>
    </div>

    <form id="stateForm" onsubmit="handleConfirmStateChange(event)" class="flex flex-col flex-1 overflow-hidden">
      <input type="hidden" id="stateTargetId">
      <input type="hidden" id="stateTargetAction">

      <div class="p-6 space-y-4 flex-1 overflow-y-auto custom-scrollbar">
        <div class="flex items-start gap-3">
          <div id="stateIconBox" class="h-10 w-10 rounded-none bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 flex items-center justify-center text-[#1E3A8A] dark:text-blue-300 shrink-0">
            <i data-lucide="info" stroke-width="1.75" class="w-4.5 h-4.5"></i>
          </div>
          <div class="space-y-1">
            <h4 id="stateHeader" class="font-bold text-slate-900 dark:text-white text-xs">Execute Action?</h4>
            <p id="stateText" class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">Confirm changing security access state.</p>
          </div>
        </div>

        <div class="space-y-1.5">
          <label for="stateReason" class="text-[11px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider block">Administrative Reason / Justification</label>
          <textarea id="stateReason" required placeholder="Write detailed log justification for this security audit database update..." rows="3"
                    class="border border-slate-200 dark:border-slate-700 rounded-none px-3 py-2.5 text-xs w-full bg-white dark:bg-slate-950/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-blue-400 transition resize-none"></textarea>
        </div>
      </div>

      <div class="bg-slate-50/80 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-end gap-2 shrink-0">
        <button type="button" onclick="caCloseModal('stateChangeModal')"
                class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold px-4 py-2 rounded-none text-xs transition cursor-pointer">
          Cancel
        </button>
        <button type="submit" id="stateConfirmBtn"
                class="cit-modal-submit-navy bg-[#1E3A8A] hover:bg-[#1D4ED8] border border-[#1E3A8A] text-white font-semibold px-4 py-2 rounded-none text-xs transition cursor-pointer">
          Confirm Action
        </button>
      </div>
    </form>
  </div>
</div>

<!-- SECURITY AUDIT TIMELINE MODAL -->
<div id="timelineModal" class="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto p-4 sm:p-6 opacity-0 pointer-events-none transition-all duration-200 bg-slate-950/65 backdrop-blur-xs">
  <div id="timelineModalCard" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none shadow-xl w-full max-w-md max-h-[85vh] my-auto overflow-hidden flex flex-col transform scale-95 transition-all duration-200">
    <div class="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5 sm:px-6 sm:py-4 flex items-center justify-between shrink-0">
      <div class="flex items-center gap-3">
        <div class="h-8 w-8 rounded-none bg-blue-50 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/60 flex items-center justify-center text-[#1E3A8A] dark:text-blue-300 shrink-0">
          <i data-lucide="history" stroke-width="1.75" class="w-4 h-4"></i>
        </div>
        <div>
          <h3 class="font-bold text-sm tracking-tight text-slate-900 dark:text-white">Security Audit Trails</h3>
          <p class="text-[11px] text-slate-500 dark:text-slate-400">Chronological security state events and administrative notes</p>
        </div>
      </div>
      <button type="button" onclick="caCloseModal('timelineModal')" aria-label="Close modal"
              class="h-8 w-8 rounded-none flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer">
        <i data-lucide="x" stroke-width="1.75" class="w-4 h-4"></i>
      </button>
    </div>

    <div class="p-4 sm:p-6 space-y-4 flex-1 overflow-y-auto custom-scrollbar">
      <div class="border-b border-slate-200 dark:border-slate-800 pb-3">
        <h4 id="timelineCitizenName" class="font-bold text-sm text-slate-900 dark:text-white">—</h4>
        <span id="timelineCitizenId" class="text-[11px] font-medium text-slate-500 dark:text-slate-400 font-mono">—</span>
      </div>

      <div class="relative border-l-2 border-slate-200 dark:border-slate-700 pl-4 ml-2 space-y-4 text-xs text-slate-600 dark:text-slate-300" id="timelineContainer">
        <?php for ($sk = 0; $sk < 3; $sk++): ?>
        <div class="animate-pulse space-y-1.5 pb-2">
          <div class="h-3.5 w-36 bg-slate-200 dark:bg-slate-800 rounded-none"></div>
          <div class="h-2.5 w-44 bg-slate-100 dark:bg-slate-800/70 rounded-none"></div>
          <div class="h-8 w-full bg-slate-100 dark:bg-slate-800/60 rounded-none"></div>
        </div>
        <?php endfor; ?>
      </div>
    </div>

    <div class="bg-slate-50/80 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-end shrink-0">
      <button type="button" onclick="caCloseModal('timelineModal')"
              class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-none text-xs font-semibold transition cursor-pointer">
        Close Log Trails
      </button>
    </div>
  </div>
</div>

<script>window.__citizenAccountDirectScriptsLoaded = true;</script>
<script src="<?= $basePath ?>assets/js/citizen/shared/toast.js?v=<?= $citToastVer ?>"></script>
<script src="<?= $basePath ?>assets/js/citizen/shared/ui-enhancers.js?v=<?= $citEnhancersVer ?>"></script>
<script src="<?= $basePath ?>assets/js/citizen/citizen-account/api.js?v=<?= $caApiVer ?>"></script>
<script src="<?= $basePath ?>assets/js/citizen/citizen-account/ui.js?v=<?= $caUiVer ?>"></script>
<script src="<?= $basePath ?>assets/js/citizen/citizen-account/filters.js?v=<?= $caFiltersVer ?>"></script>
<script src="<?= $basePath ?>assets/js/citizen/citizen-account/modal.js?v=<?= $caModalVer ?>"></script>
<script src="<?= $basePath ?>assets/js/citizen/citizen-account/events.js?v=<?= $caEventsVer ?>"></script>
<script src="<?= $basePath ?>assets/js/citizen/citizen-account/app.js?v=<?= $caAppVer ?>"></script>

<?php include '../../includes/footer.php'; ?>
