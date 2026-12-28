<?php
$basePath = '../../';
require_once __DIR__ . '/../../src/bootstrap.php';

\App\Middleware\AuthMiddleware::handle($basePath);
\App\Middleware\PermissionMiddleware::require('users.status', $basePath);

include '../../includes/header.php';
include '../../includes/sidebar.php';

$asCssPath = __DIR__ . '/../../assets/css/usermanagement/account-status.css';
$asJsRoot = __DIR__ . '/../../assets/js/usermanagement';
$asBase = $basePath ?? '../../';
?>
<link rel="stylesheet" href="<?php echo $asBase; ?>assets/css/usermanagement/account-status.css?v=<?php echo filemtime($asCssPath); ?>">

<main class="flex-1 p-6 md:p-8 w-full space-y-6 overflow-y-auto min-w-0">

  <!-- Page Header -->
  <div class="as-page-header flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-5">
    <div class="space-y-1 min-w-0">
      <h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        Account Status Control Center
      </h1>
      <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 font-normal max-w-2xl leading-relaxed">
        Monitor operational status, manage account access locks, and archive or restore LGU staff credentials.
      </p>
    </div>

    <!-- Header Action Buttons -->
    <div class="as-header-actions flex items-center gap-2.5 shrink-0 flex-wrap sm:justify-end">
      <button type="button" onclick="if(typeof exportStatusList === 'function') exportStatusList()" aria-label="Export Account Status CSV" data-popover-title="Export Status Roster" data-popover-subtitle="Download filtered status CSV" data-popover-tone="navy" data-popover-icon="arrow-down-to-line" class="as-action-popover-trigger as-action-btn-navy rounded-none bg-[#1E3A8A]/5 dark:bg-sky-950/50 border border-[#1E3A8A]/30 dark:border-sky-700/60 text-[#1E3A8A] dark:text-sky-300 hover:bg-[#1E3A8A] hover:text-white hover:border-[#1E3A8A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40 font-semibold px-4 py-2 text-xs inline-flex items-center gap-2 cursor-pointer transition shadow-2xs">
        <i data-lucide="arrow-down-to-line" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>
        <span>Export</span>
      </button>
    </div>
  </div>

  <!-- Status KPI Filter Cards -->
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5" role="tablist" aria-label="Account status filters">
    <!-- KPI Card 1: Total Accounts -->
    <button
      type="button"
      onclick="switchTab(this, 'all')"
      id="cardStatusAll"
      data-status-tab="all"
      class="status-tab-card text-left bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 ring-2 ring-[#1E3A8A] dark:ring-[#93C5FD] rounded-none p-5 hover:border-[#1E3A8A]/45 dark:hover:border-[#93C5FD]/45 hover:shadow-sm transition-all duration-200 group cursor-pointer relative overflow-hidden flex flex-col justify-between"
    >
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-[#1E3A8A] dark:bg-[#60A5FA] opacity-85"></div>
      <div class="flex items-start justify-between w-full">
        <div class="space-y-1">
          <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 group-hover:text-[#1E3A8A] dark:group-hover:text-[#93C5FD] transition-colors block">All Accounts</span>
          <h3 id="tabCountAll" class="text-3xl font-bold text-slate-900 dark:text-white tracking-tight tabular-nums">0</h3>
        </div>
        <div class="h-11 w-11 rounded-none bg-[#EFF6FF] dark:bg-[#1E3A8A]/25 border border-[#BFDBFE] dark:border-[#1E3A8A]/50 flex items-center justify-center text-[#1E3A8A] dark:text-[#93C5FD] transition-colors shrink-0">
          <i data-lucide="users" stroke-width="1.75" class="w-5 h-5" aria-hidden="true"></i>
        </div>
      </div>
      <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between w-full">
        <p class="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Total staff credentials</p>
        <span class="text-[11px] font-bold text-[#1E3A8A] dark:text-[#93C5FD] inline-flex items-center gap-1 opacity-85 group-hover:opacity-100 transition-all group-hover:translate-x-0.5">
          View All <i data-lucide="arrow-right" stroke-width="2" class="w-3 h-3" aria-hidden="true"></i>
        </span>
      </div>
    </button>

    <!-- KPI Card 2: Active Accounts -->
    <button
      type="button"
      onclick="switchTab(this, 'Active')"
      id="cardStatusActive"
      data-status-tab="Active"
      class="status-tab-card text-left bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-none p-5 hover:border-emerald-500/45 dark:hover:border-emerald-400/45 hover:shadow-sm transition-all duration-200 group cursor-pointer relative overflow-hidden flex flex-col justify-between"
    >
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-emerald-600 dark:bg-emerald-400 opacity-85"></div>
      <div class="flex items-start justify-between w-full">
        <div class="space-y-1">
          <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors block">Active</span>
          <h3 id="tabCountActive" class="text-3xl font-bold text-emerald-600 dark:text-emerald-400 tracking-tight tabular-nums">0</h3>
        </div>
        <div class="h-11 w-11 rounded-none bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/50 flex items-center justify-center text-emerald-700 dark:text-emerald-300 transition-colors shrink-0">
          <i data-lucide="user-check" stroke-width="1.75" class="w-5 h-5" aria-hidden="true"></i>
        </div>
      </div>
      <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between w-full">
        <p class="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Operational portal access</p>
        <span class="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1 opacity-85 group-hover:opacity-100 transition-all group-hover:translate-x-0.5">
          Filter Active <i data-lucide="sliders-horizontal" stroke-width="2" class="w-3 h-3" aria-hidden="true"></i>
        </span>
      </div>
    </button>

    <!-- KPI Card 3: Locked Accounts -->
    <button
      type="button"
      onclick="switchTab(this, 'Locked')"
      id="cardStatusLocked"
      data-status-tab="Locked"
      class="status-tab-card text-left bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-none p-5 hover:border-rose-500/45 dark:hover:border-rose-400/45 hover:shadow-sm transition-all duration-200 group cursor-pointer relative overflow-hidden flex flex-col justify-between"
    >
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-rose-600 dark:bg-rose-400 opacity-85"></div>
      <div class="flex items-start justify-between w-full">
        <div class="space-y-1">
          <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 group-hover:text-rose-700 dark:group-hover:text-rose-300 transition-colors block">Locked</span>
          <h3 id="tabCountLocked" class="text-3xl font-bold text-rose-600 dark:text-rose-400 tracking-tight tabular-nums">0</h3>
        </div>
        <div class="h-11 w-11 rounded-none bg-rose-50 dark:bg-rose-950/50 border border-rose-200/80 dark:border-rose-800/50 flex items-center justify-center text-rose-700 dark:text-rose-300 transition-colors shrink-0">
          <i data-lucide="lock" stroke-width="1.75" class="w-5 h-5" aria-hidden="true"></i>
        </div>
      </div>
      <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between w-full">
        <p class="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Suspended auth barriers</p>
        <span class="text-[11px] font-bold text-rose-700 dark:text-rose-300 inline-flex items-center gap-1 opacity-85 group-hover:opacity-100 transition-all group-hover:translate-x-0.5">
          Filter Locked <i data-lucide="sliders-horizontal" stroke-width="2" class="w-3 h-3" aria-hidden="true"></i>
        </span>
      </div>
    </button>

    <!-- KPI Card 4: Archived Accounts -->
    <button
      type="button"
      onclick="switchTab(this, 'Archived')"
      id="cardStatusArchived"
      data-status-tab="Archived"
      class="status-tab-card text-left bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-none p-5 hover:border-amber-500/45 dark:hover:border-amber-400/45 hover:shadow-sm transition-all duration-200 group cursor-pointer relative overflow-hidden flex flex-col justify-between"
    >
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-amber-600 dark:bg-amber-400 opacity-85"></div>
      <div class="flex items-start justify-between w-full">
        <div class="space-y-1">
          <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 group-hover:text-amber-700 dark:group-hover:text-amber-300 transition-colors block">Archived</span>
          <h3 id="tabCountArchived" class="text-3xl font-bold text-amber-600 dark:text-amber-400 tracking-tight tabular-nums">0</h3>
        </div>
        <div class="h-11 w-11 rounded-none bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800/50 flex items-center justify-center text-amber-700 dark:text-amber-300 transition-colors shrink-0">
          <i data-lucide="archive" stroke-width="1.75" class="w-5 h-5" aria-hidden="true"></i>
        </div>
      </div>
      <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between w-full">
        <p class="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Soft-deleted staff records</p>
        <span class="text-[11px] font-bold text-amber-700 dark:text-amber-300 inline-flex items-center gap-1 opacity-85 group-hover:opacity-100 transition-all group-hover:translate-x-0.5">
          Filter Archived <i data-lucide="sliders-horizontal" stroke-width="2" class="w-3 h-3" aria-hidden="true"></i>
        </span>
      </div>
    </button>
  </div>

  <!-- Search Toolbar -->
  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-none border border-slate-200/80 dark:border-slate-800 shadow-2xs">
    <div class="relative flex-1 sm:max-w-md">
      <i data-lucide="search" stroke-width="1.75" class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" aria-hidden="true"></i>
      <input type="text" id="statusSearchInput" placeholder="Search by name, email, employee ID, department..." class="pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-700 rounded-none text-xs w-full bg-slate-50/70 dark:bg-slate-950/60 text-slate-800 dark:text-slate-200 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] transition placeholder:text-slate-400">
    </div>
    <div class="flex items-center gap-2.5 flex-wrap sm:justify-end">
      <button type="button" id="btnTabDeactivated" onclick="switchTab(this, 'Deactivated')" data-status-tab="Deactivated" class="status-tab-pill rounded-none border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition">
        <i data-lucide="user-minus" stroke-width="1.75" class="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true"></i>
        <span>Inactive</span>
        <span id="tabCountDeactivated" class="bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 px-1.5 py-0.5 rounded-none text-[10px] font-bold border border-slate-200 dark:border-slate-700 tabular-nums">0</span>
      </button>
    </div>
  </div>

  <!-- Account Status Datatable -->
  <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-none shadow-2xs overflow-hidden">
    <div class="overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-200/80 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <th class="py-3 px-4">User Details</th>
            <th class="py-3 px-4">Current Status</th>
            <th class="py-3 px-4">Security Health</th>
            <th class="py-3 px-4 text-right">Action Controls</th>
          </tr>
        </thead>
        <tbody id="statusTableBody" class="divide-y divide-slate-100/80 dark:divide-slate-800/60 text-xs">
          <?php for ($sk = 0; $sk < 4; $sk++): ?>
          <tr class="animate-pulse">
            <td class="py-3.5 px-4 flex items-center gap-3"><div class="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-none shrink-0"></div><div class="space-y-1.5"><div class="h-3.5 w-36 bg-slate-200 dark:bg-slate-800 rounded-none"></div><div class="h-2.5 w-28 bg-slate-100 dark:bg-slate-800/70 rounded-none"></div></div></td>
            <td class="py-3.5 px-4"><div class="h-5 w-20 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4 space-y-1"><div class="h-3 w-28 bg-slate-200 dark:bg-slate-800 rounded-none"></div><div class="h-2.5 w-16 bg-slate-100 dark:bg-slate-800/70 rounded-none"></div></td>
            <td class="py-3.5 px-4 text-right"><div class="flex justify-end gap-1.5"><div class="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-none"></div><div class="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-none"></div></div></td>
          </tr>
          <?php endfor; ?>
        </tbody>
      </table>
    </div>

    <!-- Table Footer / Pagination -->
    <div class="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <!-- Left Side: Record Counter -->
      <div class="text-xs text-slate-500 dark:text-slate-400 font-medium" id="statusPaginationText">
        Showing <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> to <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> of <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> records
      </div>

      <!-- Right Side: Segmented Numbered Pagination Bar -->
      <nav class="inline-flex -space-x-px border border-slate-200 dark:border-slate-700 rounded-none shadow-2xs" aria-label="Pagination" id="statusPaginationControls">
        <!-- Previous Button -->
        <button type="button" class="px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed inline-flex items-center justify-center" disabled aria-label="Previous Page">
          <i data-lucide="chevron-left" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
        </button>

        <!-- Page Number Sequence -->
        <button type="button" class="px-3.5 py-1.5 text-xs font-bold text-[#1E3A8A] dark:text-[#93C5FD] bg-[#EFF6FF] dark:bg-sky-950/50 border border-[#1E3A8A]/35 dark:border-[#93C5FD]/40 z-10 cursor-default" disabled>1</button>

        <!-- Next Button -->
        <button type="button" class="px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed border-l border-slate-200 dark:border-slate-700 inline-flex items-center justify-center" disabled aria-label="Next Page">
          <i data-lucide="chevron-right" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
        </button>
      </nav>
    </div>
  </div>

</main>

<!-- MODALS SECTION -->

<!-- 1. DEACTIVATION CONFIRMATION MODAL -->
<div id="deactivateModal" class="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto p-4 sm:p-6 opacity-0 pointer-events-none transition-all duration-300 bg-slate-900/70 backdrop-blur-sm">
  <div class="bg-white dark:bg-slate-900 rounded-none shadow-xl w-full max-w-md max-h-[85vh] my-auto overflow-hidden flex flex-col transform scale-95 transition-all duration-300 border border-slate-200 dark:border-slate-800">
    <div class="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5 sm:px-6 sm:py-4 flex items-center justify-between shrink-0">
      <div class="flex items-center space-x-2.5">
        <span class="h-7 w-7 rounded-none bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
          <i data-lucide="user-x" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
        </span>
        <h3 class="font-bold text-sm tracking-tight text-slate-900 dark:text-slate-100 uppercase">Confirm Deactivation</h3>
      </div>
      <button type="button" onclick="closeModal('deactivateModal')" class="p-1.5 rounded-none text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40 dark:focus-visible:ring-[#93C5FD]/40" aria-label="Close modal">
        <i data-lucide="x" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
      </button>
    </div>
    <div class="p-5 sm:p-6 space-y-4 overflow-y-auto custom-scrollbar">
      <div class="flex items-start gap-3">
        <div class="h-10 w-10 rounded-none bg-rose-50 dark:bg-rose-950/50 border border-rose-200/80 dark:border-rose-800/60 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
          <i data-lucide="triangle-alert" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
        </div>
        <div class="space-y-1">
          <h4 class="font-bold text-slate-900 dark:text-slate-100 text-xs">Revoke Operational Access?</h4>
          <p id="deactivateMessage" class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">Are you sure you want to deactivate this account? The user will immediately be barred from authentication hubs.</p>
        </div>
      </div>
    </div>
    <div class="bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 px-6 py-4 flex items-center justify-end space-x-2 shrink-0">
      <button type="button" onclick="closeModal('deactivateModal')" class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 px-4 py-2 rounded-none text-xs font-bold transition cursor-pointer">Cancel</button>
      <button type="button" onclick="executeDeactivate()" class="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-none text-xs font-bold transition cursor-pointer shadow-2xs">Confirm Deactivate</button>
    </div>
  </div>
</div>

<!-- 2. LOCK/UNLOCK SUSPENSION MODAL -->
<div id="lockModal" class="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto p-4 sm:p-6 opacity-0 pointer-events-none transition-all duration-300 bg-slate-900/70 backdrop-blur-sm">
  <div class="bg-white dark:bg-slate-900 rounded-none shadow-xl w-full max-w-md max-h-[85vh] my-auto overflow-hidden flex flex-col transform scale-95 transition-all duration-300 border border-slate-200 dark:border-slate-800">
    <div class="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5 sm:px-6 sm:py-4 flex items-center justify-between shrink-0">
      <div class="flex items-center space-x-2.5">
        <span id="lockModalHeaderIconSlot" class="h-7 w-7 rounded-none bg-[#EFF6FF] dark:bg-[#1E3A8A]/30 border border-[#BFDBFE] dark:border-[#1E3A8A]/60 text-[#1E3A8A] dark:text-[#93C5FD] flex items-center justify-center shrink-0">
          <i data-lucide="lock-open" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
        </span>
        <h3 id="lockModalTitle" class="font-bold text-sm tracking-tight text-slate-900 dark:text-slate-100 uppercase">Modify Access Lock</h3>
      </div>
      <button type="button" onclick="closeModal('lockModal')" class="p-1.5 rounded-none text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40 dark:focus-visible:ring-[#93C5FD]/40" aria-label="Close modal">
        <i data-lucide="x" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
      </button>
    </div>
    <div class="p-5 sm:p-6 space-y-4 overflow-y-auto custom-scrollbar">
      <div class="flex items-start gap-3">
        <div id="lockModalStatusIconBox" class="h-10 w-10 rounded-none bg-[#EFF6FF] dark:bg-[#1E3A8A]/30 border border-[#BFDBFE] dark:border-[#1E3A8A]/60 flex items-center justify-center text-[#1E3A8A] dark:text-[#93C5FD] shrink-0">
          <i data-lucide="shield-check" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
        </div>
        <div class="space-y-1">
          <h4 id="lockMessageHeader" class="font-bold text-slate-900 dark:text-slate-100 text-xs">Unlock Account Access?</h4>
          <p id="lockModalMessage" class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">Unlocking this account will immediately reset the failed login counter to 0, clearing all authentication barriers.</p>
        </div>
      </div>
    </div>
    <div class="bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 px-6 py-4 flex items-center justify-end space-x-2 shrink-0">
      <button type="button" onclick="closeModal('lockModal')" class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 px-4 py-2 rounded-none text-xs font-bold transition cursor-pointer">Cancel</button>
      <button type="button" id="lockModalConfirmBtn" onclick="executeLockToggle()" class="bg-[#1E3A8A] hover:bg-[#1D4ED8] dark:bg-[#1E3A8A] dark:hover:bg-[#1D4ED8] border border-[#1E3A8A] dark:border-[#1E3A8A] text-white px-4 py-2 rounded-none text-xs font-semibold transition cursor-pointer shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/40">Unlock Access</button>
    </div>
  </div>
</div>

<!-- 3. ARCHIVE/RESTORE CONFIRMATION MODAL -->
<div id="archiveModal" class="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto p-4 sm:p-6 opacity-0 pointer-events-none transition-all duration-300 bg-slate-900/70 backdrop-blur-sm">
  <div class="bg-white dark:bg-slate-900 rounded-none shadow-xl w-full max-w-md max-h-[85vh] my-auto overflow-hidden flex flex-col transform scale-95 transition-all duration-300 border border-slate-200 dark:border-slate-800">
    <div class="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5 sm:px-6 sm:py-4 flex items-center justify-between shrink-0">
      <div class="flex items-center space-x-2.5">
        <span id="archiveModalHeaderIconSlot" class="h-7 w-7 rounded-none bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
          <i data-lucide="archive" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
        </span>
        <h3 id="archiveModalTitle" class="font-bold text-sm tracking-tight text-slate-900 dark:text-slate-100 uppercase">Archive Staff Profile</h3>
      </div>
      <button type="button" onclick="closeModal('archiveModal')" class="p-1.5 rounded-none text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40 dark:focus-visible:ring-[#93C5FD]/40" aria-label="Close modal">
        <i data-lucide="x" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
      </button>
    </div>
    <div class="p-5 sm:p-6 space-y-4 overflow-y-auto custom-scrollbar">
      <div class="flex items-start gap-3">
        <div id="archiveModalIconBox" class="h-10 w-10 rounded-none bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800/60 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
          <i data-lucide="info" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
        </div>
        <div class="space-y-1">
          <h4 id="archiveMessageHeader" class="font-bold text-slate-900 dark:text-slate-100 text-xs">Soft-Delete User Profile?</h4>
          <p id="archiveModalMessage" class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">Archiving soft-deletes the user from active lists. All active sessions will end immediately. Data is retained for audit logging.</p>
        </div>
      </div>
    </div>
    <div class="bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 px-6 py-4 flex items-center justify-end space-x-2 shrink-0">
      <button type="button" onclick="closeModal('archiveModal')" class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 px-4 py-2 rounded-none text-xs font-bold transition cursor-pointer">Cancel</button>
      <button type="button" id="archiveModalConfirmBtn" onclick="executeArchiveToggle()" class="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-none text-xs font-bold transition cursor-pointer shadow-2xs">Confirm Archive</button>
    </div>
  </div>
</div>

<script src="<?php echo $asBase; ?>assets/js/usermanagement/shared/toast.js?v=<?php echo filemtime($asJsRoot . '/shared/toast.js'); ?>"></script>
<script src="<?php echo $asBase; ?>assets/js/usermanagement/account-status/api.js?v=<?php echo filemtime($asJsRoot . '/account-status/api.js'); ?>"></script>
<script src="<?php echo $asBase; ?>assets/js/usermanagement/account-status/ui.js?v=<?php echo filemtime($asJsRoot . '/account-status/ui.js'); ?>"></script>
<script src="<?php echo $asBase; ?>assets/js/usermanagement/account-status/filters.js?v=<?php echo filemtime($asJsRoot . '/account-status/filters.js'); ?>"></script>
<script src="<?php echo $asBase; ?>assets/js/usermanagement/account-status/modal.js?v=<?php echo filemtime($asJsRoot . '/account-status/modal.js'); ?>"></script>
<script src="<?php echo $asBase; ?>assets/js/usermanagement/account-status/events.js?v=<?php echo filemtime($asJsRoot . '/account-status/events.js'); ?>"></script>
<script src="<?php echo $asBase; ?>assets/js/usermanagement/account-status/app.js?v=<?php echo filemtime($asJsRoot . '/account-status/app.js'); ?>"></script>

<?php include '../../includes/footer.php'; ?>
