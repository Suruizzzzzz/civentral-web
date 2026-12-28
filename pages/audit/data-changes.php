<?php
$basePath = '../../';
require_once __DIR__ . '/../../src/bootstrap.php';

\App\Middleware\AuthMiddleware::handle($basePath);
\App\Middleware\PermissionMiddleware::require('audit.data_changes', $basePath);

include '../../includes/header.php';
include '../../includes/sidebar.php';

$auditCssVer = @filemtime(__DIR__ . '/../../assets/css/audit/audit.css') ?: time();
$auditExportVer = @filemtime(__DIR__ . '/../../assets/js/audit/audit-export.js') ?: time();
$auditUtilsVer = @filemtime(__DIR__ . '/../../assets/js/audit/shared/utils.js') ?: time();
$auditToastVer = @filemtime(__DIR__ . '/../../assets/js/audit/shared/toast.js') ?: time();
$auditEnhancersVer = @filemtime(__DIR__ . '/../../assets/js/audit/shared/ui-enhancers.js') ?: time();
$dcApiVer = @filemtime(__DIR__ . '/../../assets/js/audit/data-changes/api.js') ?: time();
$dcUiVer = @filemtime(__DIR__ . '/../../assets/js/audit/data-changes/ui.js') ?: time();
$dcFiltersVer = @filemtime(__DIR__ . '/../../assets/js/audit/data-changes/filters.js') ?: time();
$dcModalVer = @filemtime(__DIR__ . '/../../assets/js/audit/data-changes/modal.js') ?: time();
$dcEventsVer = @filemtime(__DIR__ . '/../../assets/js/audit/data-changes/events.js') ?: time();
$dcAppVer = @filemtime(__DIR__ . '/../../assets/js/audit/data-changes/app.js') ?: time();
?>

<link rel="stylesheet" href="<?= $basePath ?>assets/css/audit/audit.css?v=<?= $auditCssVer ?>">

<main class="flex-1 p-6 md:p-8 w-full space-y-6 overflow-y-auto">

  <!-- Page Header -->
  <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
    <div class="space-y-1">
      <h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        Data Mutation &amp; Records Audit
      </h1>
      <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 font-normal max-w-3xl leading-relaxed">
        Track structural row edits, history changes, and delta record mutations to maximize data accountability.
      </p>
    </div>

    <!-- Non-Destructive Action Controls -->
    <div class="flex items-center gap-2.5 shrink-0 flex-wrap">
      <button type="button" onclick="refreshLogs()"
              data-popover-title="Refresh Mutation Logs"
              data-popover-sub="Fetch latest deltas"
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

  <!-- Policy Information Banner -->
  <div class="bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800/60 rounded-none p-4 flex items-start gap-3.5 text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
    <div class="h-7 w-7 rounded-none bg-blue-100/80 dark:bg-blue-900/50 border border-blue-200 dark:border-blue-800/60 flex items-center justify-center shrink-0 text-[#1E3A8A] dark:text-blue-300 mt-0.5">
      <i data-lucide="info" stroke-width="1.75" class="w-4 h-4"></i>
    </div>
    <div>
      <h4 class="font-bold text-slate-900 dark:text-white">Read-Only Immutable Mutation Trail</h4>
      <p class="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
        To maintain absolute municipal portal compliance and trust parameters, the log record database is permanently protected against administrative deletes, structural updates, or edits.
      </p>
    </div>
  </div>

  <!-- Search & Filter Controls -->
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

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div class="space-y-1.5">
        <label class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block" for="filterSearch">Search Query</label>
        <div class="relative">
          <i data-lucide="search" stroke-width="1.75" class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none"></i>
          <input type="text" id="filterSearch" oninput="applyFilters()" placeholder="e.g. Record ID, User, Action, Description..."
                 class="w-full bg-slate-50/60 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 font-medium text-xs rounded-none pl-9 pr-3 py-2 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-blue-400 transition">
        </div>
      </div>

      <div class="space-y-1.5">
        <label class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block" for="filterDate">Date Picker</label>
        <div class="relative">
          <i data-lucide="calendar" stroke-width="1.75" class="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none"></i>
          <input type="date" id="filterDate" onchange="applyFilters()"
                 class="w-full bg-white dark:bg-slate-950/60 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs rounded-none pl-9 pr-3 py-2 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-blue-400 transition tabular-nums">
        </div>
      </div>

      <div class="space-y-1.5">
        <label class="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block" for="filterModule">Affected Module</label>
        <select id="filterModule" onchange="applyFilters()" class="w-full">
          <option value="All">All Modules</option>
        </select>
      </div>
    </div>
  </div>

  <!-- Data Mutation Trail Table Card -->
  <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none overflow-hidden flex flex-col">
    <div class="au-table-scroll overflow-x-auto overflow-y-auto max-h-[600px] w-full custom-scrollbar">
      <table class="w-full text-left border-collapse">
        <thead class="sticky top-0 z-20 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <tr class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900">
            <th class="py-3 px-3.5 bg-white dark:bg-slate-900 sticky top-0 z-20 whitespace-nowrap">Change ID</th>
            <th class="py-3 px-3.5 bg-white dark:bg-slate-900 sticky top-0 z-20 whitespace-nowrap">Timestamp</th>
            <th class="py-3 px-3.5 bg-white dark:bg-slate-900 sticky top-0 z-20 whitespace-nowrap">Actor</th>
            <th class="py-3 px-3.5 bg-white dark:bg-slate-900 sticky top-0 z-20 whitespace-nowrap">Coordinates</th>
            <th class="py-3 px-3.5 bg-white dark:bg-slate-900 sticky top-0 z-20 whitespace-nowrap">Action / Field</th>
            <th class="py-3 px-3.5 bg-white dark:bg-slate-900 sticky top-0 z-20 whitespace-nowrap">Target Entity</th>
            <th class="py-3 px-3.5 bg-white dark:bg-slate-900 sticky top-0 z-20 whitespace-nowrap">Result Status</th>
            <th class="py-3 px-3.5 bg-white dark:bg-slate-900 sticky top-0 z-20">Description / Justification</th>
            <th class="py-3 px-4 pr-5 bg-white dark:bg-slate-900 sticky top-0 z-20 text-right whitespace-nowrap">Actions</th>
          </tr>
        </thead>
        <tbody id="mutationTableBody" class="divide-y divide-slate-200/70 dark:divide-slate-800 text-xs">
          <?php for ($sk = 0; $sk < 4; $sk++): ?>
          <tr class="animate-pulse">
            <td class="py-3.5 px-3.5"><div class="h-3.5 w-14 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-3.5"><div class="h-3 w-24 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-3.5"><div class="h-3.5 w-28 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-3.5"><div class="h-3 w-24 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-3.5"><div class="h-5 w-16 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-3.5"><div class="h-3 w-20 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-3.5"><div class="h-5 w-16 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-3.5"><div class="h-3 w-36 bg-slate-100 dark:bg-slate-800/70 rounded-none"></div></td>
            <td class="py-3.5 px-4 pr-5 text-right"><div class="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-none ml-auto"></div></td>
          </tr>
          <?php endfor; ?>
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

  <!-- Snapshot Inspection Modal -->
  <div id="mutationDetailsModal" class="hidden fixed inset-0 bg-slate-950/65 backdrop-blur-xs z-[9999] overflow-y-auto p-4 sm:p-6 flex items-center justify-center transition-all duration-200">
    <div id="modalCard" class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-none w-full max-w-3xl max-h-[85vh] my-auto overflow-hidden flex flex-col transform scale-95 opacity-0 transition-all duration-200">

      <!-- Modal Header -->
      <div class="px-5 py-3.5 sm:px-6 sm:py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between shrink-0">
        <div class="flex items-center gap-3">
          <div class="h-8 w-8 rounded-none bg-blue-50 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/60 flex items-center justify-center text-[#1E3A8A] dark:text-blue-300 shrink-0">
            <i data-lucide="git-compare" stroke-width="1.75" class="w-4 h-4"></i>
          </div>
          <div>
            <h3 class="text-sm font-bold text-slate-900 dark:text-white tracking-tight">Record Delta Visualizer</h3>
            <span id="modalMutId" class="font-mono text-[11px] font-medium text-slate-500 dark:text-slate-400 uppercase tabular-nums">—</span>
          </div>
        </div>
        <button type="button" onclick="closeMutationModal()" aria-label="Close modal"
                class="h-8 w-8 rounded-none flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer">
          <i data-lucide="x" stroke-width="1.75" class="w-4 h-4"></i>
        </button>
      </div>

      <!-- Modal Body -->
      <div class="p-4 sm:p-6 space-y-4 overflow-y-auto custom-scrollbar text-xs flex-1">
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-4 rounded-none">
          <div>
            <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-0.5">Audit Actor</span>
            <span id="modalActor" class="font-semibold text-slate-900 dark:text-white">—</span>
          </div>
          <div>
            <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-0.5">Timestamp (Asia/Manila)</span>
            <span id="modalTime" class="font-semibold text-slate-900 dark:text-white font-mono tabular-nums">—</span>
          </div>
          <div>
            <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-0.5">Affected Module</span>
            <span id="modalModule" class="font-semibold text-slate-900 dark:text-white">—</span>
          </div>
          <div>
            <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-0.5">Record Identifier</span>
            <span id="modalRecord" class="font-semibold text-slate-900 dark:text-white font-mono tabular-nums">—</span>
          </div>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-3.5 rounded-none font-mono text-[11px]">
          <div>
            <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-0.5 font-sans">Client IP Address</span>
            <span id="modalIp" class="font-semibold text-slate-700 dark:text-slate-200 tabular-nums">—</span>
          </div>
          <div>
            <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-0.5 font-sans">Request Method</span>
            <span id="modalMethod" class="font-semibold text-slate-700 dark:text-slate-200">—</span>
          </div>
          <div>
            <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-0.5 font-sans">API Endpoint</span>
            <span id="modalUri" class="font-semibold text-slate-700 dark:text-slate-200 truncate block" title="—">—</span>
          </div>
          <div>
            <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-0.5 font-sans">User Agent / OS</span>
            <span id="modalBrowser" class="font-semibold text-slate-700 dark:text-slate-200 truncate block font-sans" title="—">—</span>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="bg-rose-50/60 dark:bg-rose-950/25 border border-rose-200/80 dark:border-rose-800/60 rounded-none p-4 space-y-1.5">
            <span class="text-[10px] font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-300 block">Original Parameter State</span>
            <div class="flex items-baseline gap-2 flex-wrap">
              <span id="modalFieldOldLabel" class="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Action:</span>
              <span id="modalOldValue" class="text-xs font-semibold text-rose-700 dark:text-rose-300 line-through bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 px-2 py-0.5 rounded-none">—</span>
            </div>
          </div>

          <div class="bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-200/80 dark:border-emerald-800/60 rounded-none p-4 space-y-1.5">
            <span class="text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 block">Committed Mutation State</span>
            <div class="flex items-baseline gap-2 flex-wrap">
              <span id="modalFieldNewLabel" class="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Action:</span>
              <span id="modalNewValue" class="text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 px-2 py-0.5 rounded-none">—</span>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="space-y-1.5">
            <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">Original Record Snapshot</span>
            <pre class="bg-slate-950 text-slate-200 p-4 rounded-none text-[11px] font-mono overflow-x-auto border border-slate-800 max-h-48 custom-scrollbar"><code id="modalOldJson">{}</code></pre>
          </div>

          <div class="space-y-1.5">
            <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">Committed Audit Context Snapshot</span>
            <pre class="bg-slate-950 text-slate-200 p-4 rounded-none text-[11px] font-mono overflow-x-auto border border-slate-800 max-h-48 custom-scrollbar"><code id="modalNewJson">{}</code></pre>
          </div>
        </div>

        <div class="bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-4 rounded-none space-y-1">
          <span class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">Mutation Justification</span>
          <p id="modalReason" class="text-xs font-medium text-slate-700 dark:text-slate-200 leading-relaxed">—</p>
        </div>
      </div>

      <!-- Modal Footer -->
      <div class="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 flex items-center justify-end gap-2 shrink-0">
        <button type="button" onclick="closeMutationModal()"
                class="px-4 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold rounded-none text-xs transition cursor-pointer">
          Close Details
        </button>
      </div>
    </div>
  </div>

</main>

<script>window.__dcDirectScriptsLoaded = true;</script>
<script src="<?= $basePath ?>assets/js/audit/audit-export.js?v=<?= $auditExportVer ?>"></script>
<script src="<?= $basePath ?>assets/js/audit/shared/utils.js?v=<?= $auditUtilsVer ?>"></script>
<script src="<?= $basePath ?>assets/js/audit/shared/toast.js?v=<?= $auditToastVer ?>"></script>
<script src="<?= $basePath ?>assets/js/audit/shared/ui-enhancers.js?v=<?= $auditEnhancersVer ?>"></script>
<script src="<?= $basePath ?>assets/js/audit/data-changes/api.js?v=<?= $dcApiVer ?>"></script>
<script src="<?= $basePath ?>assets/js/audit/data-changes/ui.js?v=<?= $dcUiVer ?>"></script>
<script src="<?= $basePath ?>assets/js/audit/data-changes/filters.js?v=<?= $dcFiltersVer ?>"></script>
<script src="<?= $basePath ?>assets/js/audit/data-changes/modal.js?v=<?= $dcModalVer ?>"></script>
<script src="<?= $basePath ?>assets/js/audit/data-changes/events.js?v=<?= $dcEventsVer ?>"></script>
<script src="<?= $basePath ?>assets/js/audit/data-changes/app.js?v=<?= $dcAppVer ?>"></script>

<?php include '../../includes/footer.php'; ?>
