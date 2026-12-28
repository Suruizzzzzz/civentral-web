<?php
$basePath = '../../';
require_once __DIR__ . '/../../src/bootstrap.php';

\App\Middleware\AuthMiddleware::handle($basePath);
\App\Middleware\PermissionMiddleware::require('resources.manage', $basePath);

include '../../includes/header.php';
include '../../includes/sidebar.php';

$canCreateResource = !empty($headerUser['is_superadmin'])
  || !empty($headerUser['is_global_access'])
  || in_array('CREATE', array_map('strtoupper', $headerUser['granted_actions'] ?? []), true);
?>

<link rel="stylesheet" href="<?php echo $basePath ?? '../'; ?>assets/css/rolespermission/resource-management.css?v=<?php echo filemtime(__DIR__ . '/../../assets/css/rolespermission/resource-management.css'); ?>">

<main class="flex-1 p-6 md:p-8 w-full space-y-6 overflow-y-auto relative pb-28 bg-[#F8FAFC] dark:bg-slate-950">

  <!-- Page Header -->
  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
    <div class="space-y-1 min-w-0">
      <h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        Resource Management
      </h1>
      <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 font-normal max-w-2xl leading-relaxed">
        Define, structure, and organize individual system features, sub-pages, and data entities within parent modules.
      </p>
    </div>

    <!-- Primary Action Button -->
    <?php if ($canCreateResource): ?>
    <div class="rs-header-actions shrink-0 flex items-center gap-2.5 self-start sm:self-center">
      <button
        type="button"
        id="btnOpenCreateResourceModal"
        onclick="openCreateResourceModal()"
        aria-label="Add New Resource"
        data-popover-title="Add New System Resource"
        data-popover-subtitle="RBAC Endpoint &amp; Action Scope"
        data-popover-tone="navy"
        data-popover-icon="plus"
        class="rs-action-popover-trigger px-4 py-2 bg-[#1E3A8A] hover:bg-[#172554] dark:bg-[#1E3A8A] dark:hover:bg-[#172554] border border-[#1E3A8A] dark:border-[#1E3A8A] text-white text-xs font-semibold tracking-wide rounded-none transition inline-flex items-center gap-2 shadow-2xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/40 dark:focus:ring-[#93C5FD]/40"
      >
        <i data-lucide="plus" stroke-width="2" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>
        <span>Add New Resource</span>
      </button>
    </div>
    <?php endif; ?>
  </div>

  <!-- Resource Overview Metric Cards (3 Columns) -->
  <div class="grid grid-cols-1 md:grid-cols-3 gap-4">

    <!-- Total Registered Resources -->
    <button
      type="button"
      onclick="filterResourcesByCard('ALL')"
      id="cardTotalResources"
      class="resource-metric-card is-active text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-none p-5 transition-colors duration-150 group cursor-pointer relative overflow-hidden flex flex-col justify-between"
    >
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-[#1E3A8A] dark:bg-[#93C5FD]"></div>
      <div class="flex items-start justify-between gap-3 w-full">
        <div class="space-y-1">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 group-hover:text-[#1E3A8A] dark:group-hover:text-[#93C5FD] transition-colors block">Total Registered</span>
          <h3 id="metricTotalResources" class="text-3xl font-bold text-slate-900 dark:text-white tracking-tight tabular-nums">—</h3>
        </div>
        <div class="h-10 w-10 rounded-none bg-[#EFF6FF] dark:bg-sky-950/60 border border-[#1E3A8A]/20 dark:border-sky-800/60 flex items-center justify-center text-[#1E3A8A] dark:text-[#93C5FD] shrink-0">
          <i data-lucide="folder-tree" stroke-width="1.75" class="w-4.5 h-4.5" aria-hidden="true"></i>
        </div>
      </div>
      <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between w-full">
        <p class="text-[11px] text-slate-500 dark:text-slate-400 font-medium">System Resources Mapped</p>
        <span class="text-[11px] font-bold text-[#1E3A8A] dark:text-[#93C5FD] inline-flex items-center gap-1">
          View All <i data-lucide="arrow-right" stroke-width="2" class="w-3 h-3" aria-hidden="true"></i>
        </span>
      </div>
    </button>

    <!-- Active Resources -->
    <button
      type="button"
      onclick="filterResourcesByCard('ACTIVE')"
      id="cardActiveResources"
      class="resource-metric-card text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-none p-5 transition-colors duration-150 group cursor-pointer relative overflow-hidden flex flex-col justify-between"
    >
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-emerald-600 dark:bg-emerald-400"></div>
      <div class="flex items-start justify-between gap-3 w-full">
        <div class="space-y-1">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors block">Active Resources</span>
          <h3 id="metricActiveResources" class="text-3xl font-bold text-emerald-600 dark:text-emerald-400 tracking-tight tabular-nums">—</h3>
        </div>
        <div class="h-10 w-10 rounded-none bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
          <i data-lucide="check-circle-2" stroke-width="1.75" class="w-4.5 h-4.5" aria-hidden="true"></i>
        </div>
      </div>
      <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between w-full">
        <p class="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Active Endpoints &amp; Features</p>
        <span class="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
          Filter Active <i data-lucide="check" stroke-width="2" class="w-3 h-3" aria-hidden="true"></i>
        </span>
      </div>
    </button>

    <!-- Inactive & Archived Resources -->
    <button
      type="button"
      onclick="filterResourcesByCard('INACTIVE')"
      id="cardInactiveResources"
      class="resource-metric-card text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-none p-5 transition-colors duration-150 group cursor-pointer relative overflow-hidden flex flex-col justify-between"
    >
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-amber-600 dark:bg-amber-400"></div>
      <div class="flex items-start justify-between gap-3 w-full">
        <div class="space-y-1">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors block">Inactive / Archived</span>
          <h3 id="metricInactiveResources" class="text-3xl font-bold text-amber-600 dark:text-amber-400 tracking-tight tabular-nums">—</h3>
        </div>
        <div class="h-10 w-10 rounded-none bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
          <i data-lucide="archive" stroke-width="1.75" class="w-4.5 h-4.5" aria-hidden="true"></i>
        </div>
      </div>
      <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between w-full">
        <p class="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Disabled or Archived Resources</p>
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
      id="tabActiveResourcesBtn"
      onclick="switchResourceTab('active')"
      class="resource-tab-btn is-active px-4 py-2.5 text-xs font-bold inline-flex items-center gap-2 transition cursor-pointer"
    >
      <i data-lucide="list-checks" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>
      <span>Active Resources</span>
      <span id="tabActiveResourcesBadge" class="rs-tab-badge px-2 py-0.5 text-[10px] font-bold rounded-none bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 tabular-nums">0</span>
    </button>

    <button
      type="button"
      id="tabArchivedResourcesBtn"
      onclick="switchResourceTab('archived')"
      class="resource-tab-btn px-4 py-2.5 text-xs font-bold inline-flex items-center gap-2 transition cursor-pointer"
    >
      <i data-lucide="archive" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>
      <span>Archived Resources</span>
      <span id="tabArchivedResourcesBadge" class="rs-tab-badge px-2 py-0.5 text-[10px] font-bold rounded-none bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 tabular-nums">0</span>
    </button>
  </div>

  <!-- Resource Directory Datatable Workspace -->
  <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none shadow-2xs overflow-hidden">

    <!-- Control Panel & Filters -->
    <div class="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-900/60">
      <!-- Search Input -->
      <div class="relative flex-1 max-w-md">
        <i data-lucide="search" stroke-width="1.75" class="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true"></i>
        <input
          type="text"
          id="resourceSearchInput"
          oninput="filterResources()"
          placeholder="Search resources by Name, Route, or Description..."
          class="pl-9 pr-3 py-2 border border-slate-200 dark:border-slate-700 rounded-none text-xs w-full bg-white dark:bg-slate-950/60 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] focus:ring-2 focus:ring-[#1E3A8A]/10 dark:focus:ring-[#93C5FD]/15 transition"
        >
      </div>

      <!-- Filters Group -->
      <div class="rs-filter-toolbar flex flex-wrap sm:flex-nowrap items-center gap-3">
        <!-- Bulk Delete Button (Archived Tab Only) -->
        <button
          type="button"
          id="bulkDeleteBtn"
          onclick="openDeleteConfirmModal()"
          class="hidden bg-rose-600 hover:bg-rose-700 text-white font-semibold px-3.5 py-2 rounded-none text-xs items-center gap-2 transition cursor-pointer shadow-2xs"
        >
          <i data-lucide="trash-2" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>
          <span>Delete Selected (<span id="selectedCount" class="tabular-nums">0</span>)</span>
        </button>

        <!-- Parent Module Filter Dropdown -->
        <select
          id="parentModuleFilter"
          onchange="filterResources()"
          aria-label="Filter by Parent Module"
          class="px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-none text-xs bg-white dark:bg-slate-950/60 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] transition cursor-pointer font-semibold min-w-[180px]"
        >
          <option value="ALL">All Parent Modules</option>
        </select>

        <!-- Status Filter Dropdown -->
        <select
          id="statusFilterSelect"
          onchange="filterResources()"
          aria-label="Filter by Resource Status"
          class="px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-none text-xs bg-white dark:bg-slate-950/60 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] transition cursor-pointer font-semibold min-w-[150px]"
        >
          <option value="ALL">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Archived">Archived</option>
        </select>
      </div>
    </div>

    <!-- Structured Resource Datatable -->
    <div class="overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr id="resourceTableHeader" class="bg-slate-50/80 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <th id="checkboxTh" class="py-3 px-4 w-10 text-center hidden">
              <input type="checkbox" id="selectAllArchivedResources" onchange="toggleSelectAllArchivedResources(this)" aria-label="Select all archived resources" class="rounded-none border-slate-300 dark:border-slate-600 accent-[#1E3A8A] cursor-pointer">
            </th>
            <th class="py-3 px-4">Resource Name</th>
            <th class="py-3 px-4">Parent Module</th>
            <th class="py-3 px-4">Description</th>
            <th class="py-3 px-4 text-center">Status</th>
            <th class="py-3 px-4">Created At</th>
            <th class="py-3 px-4">Updated At</th>
            <th class="py-3 px-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody id="resourceTableBody" class="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
          <?php for ($sk = 0; $sk < 4; $sk++): ?>
          <tr class="animate-pulse">
            <td class="py-3.5 px-4"><div class="h-3.5 w-36 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4"><div class="h-5 w-28 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4"><div class="h-3 w-44 bg-slate-100 dark:bg-slate-800/70 rounded-none"></div></td>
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
        <p class="text-xs font-semibold text-slate-700 dark:text-slate-200">No resources match your search filter</p>
        <p class="text-[11px] text-slate-500 dark:text-slate-400">Try adjusting your search keyword or module dropdown filter.</p>
      </div>
    </div>

    <!-- Pagination Footer Container -->
    <div id="resourcePaginationFooter" class="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <div id="resourcePaginationInfo" class="text-xs text-slate-500 dark:text-slate-400 font-medium tabular-nums">
        Showing <span id="resourcePaginationStart" class="font-semibold text-slate-700 dark:text-slate-200">0</span> to <span id="resourcePaginationEnd" class="font-semibold text-slate-700 dark:text-slate-200">0</span> of <span id="resourcePaginationTotal" class="font-semibold text-slate-700 dark:text-slate-200">0</span> records
      </div>

      <nav class="inline-flex -space-x-px border border-slate-200 dark:border-slate-700 rounded-none shadow-2xs" aria-label="Pagination" id="resourcePaginationControls">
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

<!-- MODAL 1: CREATE / EDIT RESOURCE MODAL -->
<div id="resourceModal" class="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto p-4 sm:p-6 bg-slate-900/70 backdrop-blur-sm opacity-0 pointer-events-none transition-all duration-300">
  <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none shadow-xl w-full max-w-4xl max-h-[90vh] my-auto overflow-hidden flex flex-col transform scale-95 transition-all duration-300" id="resourceModalCard">

    <!-- Flat Light/Dark-Adaptive Modal Header -->
    <div class="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900 shrink-0">
      <div class="flex items-center gap-3 min-w-0">
        <div id="resourceModalIconBox" class="h-9 w-9 rounded-none bg-[#EFF6FF] dark:bg-sky-950/60 border border-[#1E3A8A]/20 dark:border-sky-800/60 flex items-center justify-center text-[#1E3A8A] dark:text-[#93C5FD] shrink-0">
          <i id="resourceModalIcon" data-lucide="folder-tree" stroke-width="1.75" class="w-4.5 h-4.5" aria-hidden="true"></i>
        </div>
        <div class="min-w-0">
          <h3 id="modalHeaderTitle" class="text-sm font-bold text-slate-900 dark:text-white tracking-tight truncate">Add New System Resource</h3>
          <p id="modalHeaderSubtitle" class="text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate">Configure resource attributes, parent module mapping, and assigned action privileges.</p>
        </div>
      </div>
      <button
        type="button"
        onclick="closeResourceModal()"
        aria-label="Close resource modal"
        class="w-7 h-7 rounded-none text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 flex items-center justify-center transition cursor-pointer shrink-0"
      >
        <i data-lucide="x" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
      </button>
    </div>

    <!-- Modal Form -->
    <form id="resourceForm" onsubmit="handleSaveResource(event)" class="p-5 sm:p-6 overflow-y-auto custom-scrollbar flex-1 flex flex-col space-y-6 bg-white dark:bg-slate-900">
      <input type="hidden" id="formResourceId" value="">

      <!-- Landscape 2-Column Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">

        <!-- Left Column: Resource Configuration -->
        <div class="lg:col-span-6 space-y-4">
          <div class="border-b border-slate-200 dark:border-slate-800 pb-2">
            <h4 class="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <i data-lucide="sliders-horizontal" stroke-width="1.75" class="w-3.5 h-3.5 text-[#1E3A8A] dark:text-[#93C5FD]" aria-hidden="true"></i>
              <span>Resource Identity &amp; Details</span>
            </h4>
          </div>

          <!-- Parent Module Selection -->
          <div class="space-y-1.5">
            <label for="resourceParentModule" class="text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block">Parent Module</label>
            <select
              id="resourceParentModule"
              required
              data-rs-variant="modal"
              class="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-none text-xs bg-white dark:bg-slate-950/60 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] transition cursor-pointer font-semibold"
            ></select>
          </div>

          <!-- Resource Name -->
          <div class="space-y-1.5">
            <label for="resourceName" class="text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block">Resource Name</label>
            <input
              type="text"
              id="resourceName"
              required
              placeholder="e.g. Citizen Verification"
              class="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-none text-xs bg-white dark:bg-slate-950/60 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] focus:ring-2 focus:ring-[#1E3A8A]/10 dark:focus:ring-[#93C5FD]/15 transition font-medium"
            >
          </div>

          <!-- Status & Created At Row -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <!-- Status Selector -->
            <div class="space-y-1.5">
              <label for="resourceStatus" class="text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block">Status</label>
              <select
                id="resourceStatus"
                required
                data-rs-variant="modal"
                class="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-none text-xs bg-white dark:bg-slate-950/60 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] transition cursor-pointer font-semibold"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <!-- Created At (Non-editable) -->
            <div class="space-y-1.5">
              <label for="resourceCreatedAt" class="text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block">Created At</label>
              <input
                type="text"
                id="resourceCreatedAt"
                readonly
                disabled
                placeholder="Auto-generated on save"
                class="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-none text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/40 font-mono tabular-nums cursor-not-allowed"
              >
            </div>
          </div>

          <!-- Target Route / URI -->
          <div class="space-y-1.5">
            <label for="resourceRoute" class="text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block">Target Endpoint / URI Route</label>
            <input
              type="text"
              id="resourceRoute"
              required
              placeholder="e.g. /pages/citizen/verify.php"
              class="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-none text-xs font-mono bg-white dark:bg-slate-950/60 text-slate-700 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] focus:ring-2 focus:ring-[#1E3A8A]/10 dark:focus:ring-[#93C5FD]/15 transition"
            >
          </div>

          <!-- Description -->
          <div class="space-y-1.5">
            <label for="resourceDesc" class="text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block">Feature Control Scope</label>
            <textarea
              id="resourceDesc"
              rows="3"
              placeholder="Explain what this specific feature, endpoint, or page controls..."
              class="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-none text-xs bg-white dark:bg-slate-950/60 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] focus:ring-2 focus:ring-[#1E3A8A]/10 dark:focus:ring-[#93C5FD]/15 transition leading-relaxed"
            ></textarea>
          </div>
        </div>

        <!-- Right Column: Action Privileges -->
        <div class="lg:col-span-6 bg-slate-50/80 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-none p-4 flex flex-col space-y-3">

          <div class="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
            <div>
              <h4 class="text-xs font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5">
                <i data-lucide="key" stroke-width="1.75" class="w-3.5 h-3.5 text-[#1E3A8A] dark:text-[#93C5FD]" aria-hidden="true"></i>
                <span>Action Privileges</span>
              </h4>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 font-normal mt-0.5">Select action verbs enabled for this resource (reflected in permissions matrix).</p>
            </div>
          </div>

          <!-- Quick Helper Toolbar -->
          <div class="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none p-2">
            <span class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase px-1">Quick Select:</span>
            <div class="flex items-center gap-1.5">
              <button
                type="button"
                onclick="applyActionHelper('crud')"
                class="px-2.5 py-1 bg-[#EFF6FF] hover:bg-[#DBEAFE] dark:bg-sky-950/60 dark:hover:bg-sky-900/60 text-[#1E3A8A] dark:text-[#93C5FD] font-bold text-[10px] rounded-none transition cursor-pointer inline-flex items-center gap-1 border border-[#1E3A8A]/20 dark:border-sky-800/60"
                title="Automatically check VIEW, CREATE, EDIT, DELETE actions"
              >
                <i data-lucide="zap" stroke-width="1.75" class="w-3 h-3" aria-hidden="true"></i>
                <span>CRUD</span>
              </button>

              <button
                type="button"
                onclick="applyActionHelper('select_all')"
                class="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-[10px] rounded-none transition cursor-pointer inline-flex items-center gap-1 border border-slate-200 dark:border-slate-700"
              >
                <i data-lucide="check-check" stroke-width="1.75" class="w-3 h-3" aria-hidden="true"></i>
                <span>Select All</span>
              </button>

              <button
                type="button"
                onclick="applyActionHelper('clear_all')"
                class="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-semibold text-[10px] rounded-none transition cursor-pointer inline-flex items-center gap-1 border border-slate-200 dark:border-slate-700"
              >
                <i data-lucide="x" stroke-width="1.75" class="w-3 h-3" aria-hidden="true"></i>
                <span>Clear All</span>
              </button>
            </div>
          </div>

          <!-- Scrollable Action Verbs Checkbox Grid Container -->
          <div id="actionCheckboxesContainer" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[300px] overflow-y-auto custom-scrollbar p-1 flex-1">
            <!-- Dynamically populated by JS -->
          </div>

        </div>

      </div>

      <!-- Modal Footer Actions -->
      <div class="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2.5 shrink-0">
        <button
          type="button"
          onclick="closeResourceModal()"
          class="px-4 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold rounded-none text-xs transition cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          id="btnSaveResourceSubmit"
          class="px-5 py-2 bg-[#1E3A8A] hover:bg-[#1D4ED8] dark:bg-[#1E3A8A] dark:hover:bg-[#1D4ED8] border border-[#1E3A8A] dark:border-[#1E3A8A] text-white font-semibold rounded-none text-xs transition shadow-2xs cursor-pointer inline-flex items-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/40 dark:focus:ring-[#93C5FD]/40"
        >
          <i data-lucide="save" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>
          <span>Save Resource</span>
        </button>
      </div>

    </form>

  </div>
</div>

<!-- MODAL 2: CONFIRM ARCHIVE MODAL -->
<div id="archiveModal" class="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto p-4 sm:p-6 bg-slate-900/70 backdrop-blur-sm opacity-0 pointer-events-none transition-all duration-300">
  <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none shadow-xl w-full max-w-md max-h-[85vh] my-auto overflow-hidden flex flex-col transform scale-95 transition-all duration-300" id="archiveModalCard">

    <div class="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 py-4 flex items-center justify-between shrink-0">
      <div class="flex items-center gap-3 min-w-0">
        <div class="h-8 w-8 rounded-none bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
          <i data-lucide="archive" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
        </div>
        <div class="min-w-0">
          <h3 class="font-bold text-sm text-slate-900 dark:text-white tracking-tight truncate">Archive System Resource</h3>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 truncate">Move resource to Archived repository</p>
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
          <h4 class="text-xs font-bold text-slate-900 dark:text-white">Archive this resource?</h4>
          <p id="archiveTargetName" class="text-xs font-bold text-[#1E3A8A] dark:text-[#93C5FD]">Resource: Citizen Verification</p>
          <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
            Archiving this resource temporarily revokes permission checks for this feature across assigned roles until restored.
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
        onclick="confirmArchiveResource()"
        class="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-none text-xs font-semibold transition shadow-2xs cursor-pointer inline-flex items-center gap-1.5"
      >
        <i data-lucide="archive" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
        <span>Confirm Archive</span>
      </button>
    </div>

  </div>
</div>

<!-- MODAL 3: PERMANENT DELETE CONFIRMATION MODAL -->
<div id="deleteConfirmModal" class="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto p-4 sm:p-6 bg-slate-900/70 backdrop-blur-sm opacity-0 pointer-events-none transition-all duration-300">
  <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none shadow-xl w-full max-w-md max-h-[85vh] my-auto overflow-hidden flex flex-col transform scale-95 transition-all duration-300" id="deleteConfirmModalCard">

    <div class="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 py-4 flex items-center justify-between shrink-0">
      <div class="flex items-center gap-3 min-w-0">
        <div class="h-8 w-8 rounded-none bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
          <i data-lucide="trash-2" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
        </div>
        <div class="min-w-0">
          <h3 class="font-bold text-sm text-slate-900 dark:text-white tracking-tight truncate">Permanently Delete Resource(s)</h3>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 truncate">Irreversible database record removal</p>
        </div>
      </div>
      <button
        type="button"
        onclick="closeDeleteConfirmModal()"
        aria-label="Close delete modal"
        class="w-7 h-7 flex items-center justify-center rounded-none text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition cursor-pointer shrink-0"
      >
        <i data-lucide="x" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
      </button>
    </div>

    <div class="p-6 space-y-4">
      <div class="flex items-start gap-3.5">
        <div class="h-10 w-10 rounded-none bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
          <i data-lucide="alert-triangle" stroke-width="1.75" class="w-4.5 h-4.5" aria-hidden="true"></i>
        </div>
        <div class="space-y-1">
          <h4 class="text-xs font-bold text-slate-900 dark:text-white">Confirm Permanent Deletion?</h4>
          <p id="deleteTargetInfo" class="text-xs font-bold text-rose-600 dark:text-rose-400">Resource: Citizen Verification</p>
          <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
            This action will <strong>permanently delete</strong> the selected resource(s) and associated permissions from the database. This <strong>cannot be undone</strong>.
          </p>
        </div>
      </div>
    </div>

    <div class="bg-slate-50/80 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-end gap-2.5">
      <button
        type="button"
        onclick="closeDeleteConfirmModal()"
        class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 px-4 py-2 rounded-none text-xs font-semibold transition cursor-pointer"
      >
        Cancel
      </button>
      <button
        type="button"
        onclick="confirmPermanentDelete()"
        class="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-none text-xs font-semibold transition shadow-2xs cursor-pointer inline-flex items-center gap-1.5"
      >
        <i data-lucide="trash-2" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
        <span>Delete Permanently</span>
      </button>
    </div>

  </div>
</div>

<script src="<?php echo $basePath ?? '../'; ?>assets/js/rolespermission/shared/toast.js?v=<?php echo filemtime(__DIR__ . '/../../assets/js/rolespermission/shared/toast.js'); ?>"></script>
<script src="<?php echo $basePath ?? '../'; ?>assets/js/rolespermission/resource-management/api.js?v=<?php echo filemtime(__DIR__ . '/../../assets/js/rolespermission/resource-management/api.js'); ?>"></script>
<script src="<?php echo $basePath ?? '../'; ?>assets/js/rolespermission/resource-management/table.js?v=<?php echo filemtime(__DIR__ . '/../../assets/js/rolespermission/resource-management/table.js'); ?>"></script>
<script src="<?php echo $basePath ?? '../'; ?>assets/js/rolespermission/resource-management/filters.js?v=<?php echo filemtime(__DIR__ . '/../../assets/js/rolespermission/resource-management/filters.js'); ?>"></script>
<script src="<?php echo $basePath ?? '../'; ?>assets/js/rolespermission/resource-management/modal.js?v=<?php echo filemtime(__DIR__ . '/../../assets/js/rolespermission/resource-management/modal.js'); ?>"></script>
<script src="<?php echo $basePath ?? '../'; ?>assets/js/rolespermission/resource-management/events.js?v=<?php echo filemtime(__DIR__ . '/../../assets/js/rolespermission/resource-management/events.js'); ?>"></script>
<script src="<?php echo $basePath ?? '../'; ?>assets/js/rolespermission/resource-management/app.js?v=<?php echo filemtime(__DIR__ . '/../../assets/js/rolespermission/resource-management/app.js'); ?>"></script>

<?php include '../../includes/footer.php'; ?>
