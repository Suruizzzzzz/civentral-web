<?php
$basePath = '../../';
require_once __DIR__ . '/../../src/bootstrap.php';

\App\Middleware\AuthMiddleware::handle($basePath);
\App\Middleware\PermissionMiddleware::require('actions.manage', $basePath);

include '../../includes/header.php';
include '../../includes/sidebar.php';

$canCreateAction = !empty($headerUser['is_superadmin'])
  || !empty($headerUser['is_global_access'])
  || in_array('CREATE', array_map('strtoupper', $headerUser['granted_actions'] ?? []), true);
?>

<link rel="stylesheet" href="<?php echo $basePath ?? '../'; ?>assets/css/rolespermission/action-management.css?v=<?php echo filemtime(__DIR__ . '/../../assets/css/rolespermission/action-management.css'); ?>">

<main class="flex-1 p-6 md:p-8 w-full space-y-6 overflow-y-auto relative pb-28 bg-[#F8FAFC] dark:bg-slate-950">

  <!-- Page Header -->
  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
    <div class="space-y-1 min-w-0">
      <h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        System Action Operations Management
      </h1>
      <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 font-normal max-w-2xl leading-relaxed">
        Define reusable operational verbs and system privileges that map onto resources to generate granular role permissions.
      </p>
    </div>

    <!-- Primary Action Button -->
    <?php if ($canCreateAction): ?>
    <div class="am-header-actions shrink-0 flex items-center gap-2.5 self-start sm:self-center">
      <button
        type="button"
        id="btnOpenCreateActionModal"
        onclick="openCreateActionModal()"
        aria-label="Create New Action"
        data-popover-title="Create New System Action"
        data-popover-subtitle="RBAC Operational Verb"
        data-popover-tone="navy"
        data-popover-icon="plus"
        class="am-action-popover-trigger px-4 py-2 bg-[#1E3A8A] hover:bg-[#172554] dark:bg-[#1E3A8A] dark:hover:bg-[#172554] border border-[#1E3A8A] dark:border-[#1E3A8A] text-white text-xs font-semibold tracking-wide rounded-none transition inline-flex items-center gap-2 shadow-2xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/40 dark:focus:ring-[#93C5FD]/40"
      >
        <i data-lucide="plus" stroke-width="2" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>
        <span>Create New Action</span>
      </button>
    </div>
    <?php endif; ?>
  </div>

  <!-- Action Overview Metric Cards (3 Columns) -->
  <div class="grid grid-cols-1 md:grid-cols-3 gap-4">

    <!-- Total Registered Actions -->
    <button
      type="button"
      onclick="filterActionsByCard('ALL')"
      id="cardTotalActions"
      class="action-metric-card is-active text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-none p-5 transition-colors duration-150 group cursor-pointer relative overflow-hidden flex flex-col justify-between"
    >
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-[#1E3A8A] dark:bg-[#93C5FD]"></div>
      <div class="flex items-start justify-between gap-3 w-full">
        <div class="space-y-1">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 group-hover:text-[#1E3A8A] dark:group-hover:text-[#93C5FD] transition-colors block">Total Registered</span>
          <h3 id="metricTotalActions" class="text-3xl font-bold text-slate-900 dark:text-white tracking-tight tabular-nums">—</h3>
        </div>
        <div class="h-10 w-10 rounded-none bg-[#EFF6FF] dark:bg-sky-950/60 border border-[#1E3A8A]/20 dark:border-sky-800/60 flex items-center justify-center text-[#1E3A8A] dark:text-[#93C5FD] shrink-0">
          <i data-lucide="zap" stroke-width="1.75" class="w-4.5 h-4.5" aria-hidden="true"></i>
        </div>
      </div>
      <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between w-full">
        <p class="text-[11px] text-slate-500 dark:text-slate-400 font-medium">System Action Verbs</p>
        <span class="text-[11px] font-bold text-[#1E3A8A] dark:text-[#93C5FD] inline-flex items-center gap-1">
          View All <i data-lucide="arrow-right" stroke-width="2" class="w-3 h-3" aria-hidden="true"></i>
        </span>
      </div>
    </button>

    <!-- Active Actions -->
    <button
      type="button"
      onclick="filterActionsByCard('ACTIVE')"
      id="cardActiveActions"
      class="action-metric-card text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-none p-5 transition-colors duration-150 group cursor-pointer relative overflow-hidden flex flex-col justify-between"
    >
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-emerald-600 dark:bg-emerald-400"></div>
      <div class="flex items-start justify-between gap-3 w-full">
        <div class="space-y-1">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors block">Active Verbs</span>
          <h3 id="metricActiveActions" class="text-3xl font-bold text-emerald-600 dark:text-emerald-400 tracking-tight tabular-nums">—</h3>
        </div>
        <div class="h-10 w-10 rounded-none bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
          <i data-lucide="check-circle-2" stroke-width="1.75" class="w-4.5 h-4.5" aria-hidden="true"></i>
        </div>
      </div>
      <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between w-full">
        <p class="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Active Action Privileges</p>
        <span class="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
          Filter Active <i data-lucide="check" stroke-width="2" class="w-3 h-3" aria-hidden="true"></i>
        </span>
      </div>
    </button>

    <!-- Inactive & Archived Actions -->
    <button
      type="button"
      onclick="filterActionsByCard('INACTIVE')"
      id="cardInactiveActions"
      class="action-metric-card text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-none p-5 transition-colors duration-150 group cursor-pointer relative overflow-hidden flex flex-col justify-between"
    >
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-amber-600 dark:bg-amber-400"></div>
      <div class="flex items-start justify-between gap-3 w-full">
        <div class="space-y-1">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors block">Inactive / Archived</span>
          <h3 id="metricInactiveActions" class="text-3xl font-bold text-amber-600 dark:text-amber-400 tracking-tight tabular-nums">—</h3>
        </div>
        <div class="h-10 w-10 rounded-none bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
          <i data-lucide="archive" stroke-width="1.75" class="w-4.5 h-4.5" aria-hidden="true"></i>
        </div>
      </div>
      <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between w-full">
        <p class="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Disabled or Archived Actions</p>
        <span class="text-[11px] font-bold text-amber-600 dark:text-amber-400 inline-flex items-center gap-1">
          View Archived <i data-lucide="arrow-right" stroke-width="2" class="w-3 h-3" aria-hidden="true"></i>
        </span>
      </div>
    </button>

  </div>

  <!-- Active / Archive Tabs Navigation -->
  <div class="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-0">
    <button
      type="button"
      id="tabActiveActionsBtn"
      onclick="switchActionTab('active')"
      class="action-tab-btn is-active px-4 py-2.5 text-xs font-bold inline-flex items-center gap-2 transition cursor-pointer"
    >
      <i data-lucide="list-checks" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>
      <span>Active Actions</span>
      <span id="tabActiveActionsBadge" class="am-tab-badge px-2 py-0.5 text-[10px] font-bold rounded-none bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 tabular-nums">0</span>
    </button>

    <button
      type="button"
      id="tabArchivedActionsBtn"
      onclick="switchActionTab('archived')"
      class="action-tab-btn px-4 py-2.5 text-xs font-bold inline-flex items-center gap-2 transition cursor-pointer"
    >
      <i data-lucide="archive" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>
      <span>Archived Actions</span>
      <span id="tabArchivedActionsBadge" class="am-tab-badge px-2 py-0.5 text-[10px] font-bold rounded-none bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 tabular-nums">0</span>
    </button>
  </div>

  <!-- Actions Directory Control Panel & Datatable Workspace -->
  <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none shadow-2xs overflow-hidden">

    <!-- Control Panel & Filters -->
    <div class="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-900/60">
      <!-- Search Input -->
      <div class="relative flex-1 max-w-md">
        <i data-lucide="search" stroke-width="1.75" class="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true"></i>
        <input
          type="text"
          id="actionSearchInput"
          oninput="filterActions()"
          placeholder="Search actions by Action Name or Description..."
          class="pl-9 pr-3 py-2 border border-slate-200 dark:border-slate-700 rounded-none text-xs w-full bg-white dark:bg-slate-950/60 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] focus:ring-2 focus:ring-[#1E3A8A]/10 dark:focus:ring-[#93C5FD]/15 transition"
        >
      </div>

      <!-- Filters Group -->
      <div class="am-filter-toolbar flex flex-wrap sm:flex-nowrap items-center gap-3">
        <!-- Status Filter Dropdown -->
        <select
          id="statusFilterSelect"
          onchange="filterActions()"
          aria-label="Filter by Action Status"
          class="px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-none text-xs bg-white dark:bg-slate-950/60 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] transition cursor-pointer font-semibold min-w-[155px]"
        >
          <option value="ALL">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Archived">Archived</option>
        </select>
      </div>
    </div>

    <!-- Structured Action Operations Datatable -->
    <div class="overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="bg-slate-50/80 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <th class="py-3 px-4">Action Name</th>
            <th class="py-3 px-4">Description</th>
            <th class="py-3 px-4 text-center">Status</th>
            <th class="py-3 px-4">Created At</th>
            <th class="py-3 px-4">Updated At</th>
            <th class="py-3 px-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody id="actionTableBody" class="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
          <?php for ($sk = 0; $sk < 4; $sk++): ?>
          <tr class="animate-pulse">
            <td class="py-3.5 px-4"><div class="h-5 w-24 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4"><div class="h-3 w-52 bg-slate-100 dark:bg-slate-800/70 rounded-none"></div></td>
            <td class="py-3.5 px-4 text-center"><div class="h-5 w-16 bg-slate-200 dark:bg-slate-800 rounded-none mx-auto"></div></td>
            <td class="py-3.5 px-4"><div class="h-3 w-24 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4"><div class="h-3 w-24 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4 text-right"><div class="flex justify-end gap-1.5"><div class="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-none"></div><div class="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-none"></div></div></td>
          </tr>
          <?php endfor; ?>
        </tbody>
      </table>
    </div>

    <!-- Empty State -->
    <div id="emptyTableState" class="hidden p-12 text-center space-y-2 bg-white dark:bg-slate-900">
      <div class="inline-flex flex-col items-center gap-2 text-slate-400 dark:text-slate-500">
        <i data-lucide="folder-open" stroke-width="1.5" class="w-8 h-8 opacity-60" aria-hidden="true"></i>
        <p class="text-xs font-semibold text-slate-700 dark:text-slate-200">No action verbs match your search filter</p>
        <p class="text-[11px] text-slate-500 dark:text-slate-400">Try adjusting your search keyword or status dropdown filter.</p>
      </div>
    </div>

    <!-- Pagination Footer Container -->
    <div id="actionPaginationFooter" class="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <div id="actionPaginationInfo" class="text-xs text-slate-500 dark:text-slate-400 font-medium tabular-nums">
        Showing <span id="actionPaginationStart" class="font-semibold text-slate-700 dark:text-slate-200">0</span> to <span id="actionPaginationEnd" class="font-semibold text-slate-700 dark:text-slate-200">0</span> of <span id="actionPaginationTotal" class="font-semibold text-slate-700 dark:text-slate-200">0</span> records
      </div>

      <nav class="inline-flex -space-x-px border border-slate-200 dark:border-slate-700 rounded-none shadow-2xs" aria-label="Pagination" id="actionPaginationControls">
        <button type="button" class="px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed" disabled aria-label="Previous Page">
          <i data-lucide="chevron-left" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
        </button>
        <button type="button" class="px-3.5 py-1.5 text-xs font-bold text-[#1E3A8A] dark:text-[#93C5FD] bg-[#EFF6FF] dark:bg-sky-950/50 border border-[#1E3A8A]/25 dark:border-sky-700/60 z-10 cursor-default" disabled>1</button>
        <button type="button" class="px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed border-l border-slate-200 dark:border-slate-700" disabled aria-label="Next Page">
          <i data-lucide="chevron-right" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
        </button>
      </nav>
    </div>

  </div>

</main>

<!-- MODAL 1: CREATE / EDIT ACTION MODAL -->
<div id="actionModal" class="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto p-4 sm:p-6 bg-slate-900/70 backdrop-blur-sm opacity-0 pointer-events-none transition-all duration-300">
  <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none shadow-xl w-full max-w-lg max-h-[85vh] my-auto overflow-hidden flex flex-col transform scale-95 opacity-0 transition-all duration-300" id="actionModalCard">

    <!-- Flat Light/Dark-Adaptive Modal Header -->
    <div class="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900 shrink-0">
      <div class="flex items-center gap-3 min-w-0">
        <div id="actionModalIconBox" class="h-9 w-9 rounded-none bg-[#EFF6FF] dark:bg-sky-950/60 border border-[#1E3A8A]/20 dark:border-sky-800/60 flex items-center justify-center text-[#1E3A8A] dark:text-[#93C5FD] shrink-0">
          <i id="actionModalIcon" data-lucide="zap" stroke-width="1.75" class="w-4.5 h-4.5" aria-hidden="true"></i>
        </div>
        <div class="min-w-0">
          <h3 id="modalHeaderTitle" class="text-sm font-bold text-slate-900 dark:text-white tracking-tight truncate">Create New System Action</h3>
          <p id="modalHeaderSubtitle" class="text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate">Define operational verbs used for RBAC permission checks.</p>
        </div>
      </div>
      <button
        type="button"
        onclick="closeActionModal()"
        aria-label="Close action modal"
        class="w-7 h-7 flex items-center justify-center rounded-none text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition cursor-pointer shrink-0"
      >
        <i data-lucide="x" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
      </button>
    </div>

    <!-- Modal Form -->
    <form id="actionForm" onsubmit="handleSaveAction(event)" class="p-5 sm:p-6 space-y-4 overflow-y-auto custom-scrollbar flex-1 bg-white dark:bg-slate-900">
      <input type="hidden" id="formActionId" value="">

      <!-- Action Name -->
      <div class="space-y-1.5">
        <label for="actionName" class="text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block">Action Name</label>
        <input
          type="text"
          id="actionName"
          required
          placeholder="e.g. Approve"
          class="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-none text-xs bg-white dark:bg-slate-950/60 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] focus:ring-2 focus:ring-[#1E3A8A]/10 dark:focus:ring-[#93C5FD]/15 transition font-medium"
        >
      </div>

      <!-- Status & Created At Row -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <!-- Status Selector -->
        <div class="space-y-1.5">
          <label for="actionStatus" class="text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block">Status</label>
          <select
            id="actionStatus"
            required
            data-am-variant="modal"
            class="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-none text-xs bg-white dark:bg-slate-950/60 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] transition cursor-pointer font-semibold"
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        <!-- Created At (Non-editable) -->
        <div class="space-y-1.5">
          <label for="actionCreatedAt" class="text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block">Created At</label>
          <input
            type="text"
            id="actionCreatedAt"
            readonly
            disabled
            placeholder="Auto-generated on save"
            class="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-none text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/40 font-mono tabular-nums cursor-not-allowed"
          >
        </div>
      </div>

      <!-- Description -->
      <div class="space-y-1.5">
        <label for="actionDesc" class="text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block">Operational Boundary Description</label>
        <textarea
          id="actionDesc"
          rows="3"
          placeholder="Grants privilege to validate and approve submitted citizen applications..."
          class="w-full p-3.5 border border-slate-200 dark:border-slate-700 rounded-none text-xs bg-white dark:bg-slate-950/60 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] focus:ring-2 focus:ring-[#1E3A8A]/10 dark:focus:ring-[#93C5FD]/15 transition leading-relaxed"
        ></textarea>
      </div>

      <!-- Modal Actions -->
      <div class="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2.5">
        <button
          type="button"
          onclick="closeActionModal()"
          class="px-4 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold rounded-none text-xs transition cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          id="btnSaveActionSubmit"
          class="px-5 py-2 bg-[#1E3A8A] hover:bg-[#1D4ED8] dark:bg-[#1E3A8A] dark:hover:bg-[#1D4ED8] border border-[#1E3A8A] dark:border-[#1E3A8A] text-white font-semibold rounded-none text-xs transition shadow-2xs cursor-pointer inline-flex items-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/40 dark:focus:ring-[#93C5FD]/40"
        >
          <i data-lucide="save" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>
          <span>Save Action</span>
        </button>
      </div>

    </form>

  </div>
</div>

<!-- MODAL 2: CONFIRM ARCHIVE MODAL -->
<div id="archiveModal" class="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto p-4 sm:p-6 bg-slate-900/70 backdrop-blur-sm opacity-0 pointer-events-none transition-all duration-300">
  <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none shadow-xl w-full max-w-md max-h-[85vh] my-auto overflow-hidden flex flex-col transform scale-95 opacity-0 transition-all duration-300" id="archiveModalCard">

    <div class="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 py-4 flex items-center justify-between shrink-0">
      <div class="flex items-center gap-3 min-w-0">
        <div class="h-8 w-8 rounded-none bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
          <i data-lucide="archive" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
        </div>
        <div class="min-w-0">
          <h3 class="font-bold text-sm text-slate-900 dark:text-white tracking-tight truncate">Archive Operational Action</h3>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 truncate">Move action verb to Archived repository</p>
        </div>
      </div>
      <button
        type="button"
        onclick="closeArchiveModal()"
        aria-label="Close archive modal"
        class="w-7 h-7 flex items-center justify-center rounded-none text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition cursor-pointer shrink-0"
      >
        <i data-lucide="x" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
      </button>
    </div>

    <div class="p-6 space-y-4">
      <div class="flex items-start gap-3.5">
        <div class="h-10 w-10 rounded-none bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
          <i data-lucide="alert-triangle" stroke-width="1.75" class="w-4.5 h-4.5" aria-hidden="true"></i>
        </div>
        <div class="space-y-1">
          <h4 class="text-xs font-bold text-slate-900 dark:text-white">Archive this action operation?</h4>
          <p id="archiveTargetName" class="text-xs font-bold text-[#1E3A8A] dark:text-[#93C5FD]">Action: Approve</p>
          <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
            Archiving this action verb strips this privilege from active resource permissions across Civentral roles until restored.
          </p>
        </div>
      </div>
    </div>

    <div class="bg-slate-50/80 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-end gap-2.5">
      <button
        type="button"
        onclick="closeArchiveModal()"
        class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 px-4 py-2 rounded-none text-xs font-semibold transition cursor-pointer"
      >
        Cancel
      </button>
      <button
        type="button"
        onclick="confirmArchiveAction()"
        class="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-none text-xs font-semibold transition shadow-2xs cursor-pointer inline-flex items-center gap-1.5"
      >
        <i data-lucide="archive" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
        <span>Confirm Archive</span>
      </button>
    </div>

  </div>
</div>

<script src="<?php echo $basePath ?? '../'; ?>assets/js/rolespermission/shared/toast.js?v=<?php echo filemtime(__DIR__ . '/../../assets/js/rolespermission/shared/toast.js'); ?>"></script>
<script src="<?php echo $basePath ?? '../'; ?>assets/js/rolespermission/action-management/api.js?v=<?php echo filemtime(__DIR__ . '/../../assets/js/rolespermission/action-management/api.js'); ?>"></script>
<script src="<?php echo $basePath ?? '../'; ?>assets/js/rolespermission/action-management/table.js?v=<?php echo filemtime(__DIR__ . '/../../assets/js/rolespermission/action-management/table.js'); ?>"></script>
<script src="<?php echo $basePath ?? '../'; ?>assets/js/rolespermission/action-management/filters.js?v=<?php echo filemtime(__DIR__ . '/../../assets/js/rolespermission/action-management/filters.js'); ?>"></script>
<script src="<?php echo $basePath ?? '../'; ?>assets/js/rolespermission/action-management/modal.js?v=<?php echo filemtime(__DIR__ . '/../../assets/js/rolespermission/action-management/modal.js'); ?>"></script>
<script src="<?php echo $basePath ?? '../'; ?>assets/js/rolespermission/action-management/events.js?v=<?php echo filemtime(__DIR__ . '/../../assets/js/rolespermission/action-management/events.js'); ?>"></script>
<script src="<?php echo $basePath ?? '../'; ?>assets/js/rolespermission/action-management/app.js?v=<?php echo filemtime(__DIR__ . '/../../assets/js/rolespermission/action-management/app.js'); ?>"></script>

<?php include '../../includes/footer.php'; ?>
