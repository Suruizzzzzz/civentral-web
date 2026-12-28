<?php
$basePath = '../../';
require_once __DIR__ . '/../../src/bootstrap.php';

\App\Middleware\AuthMiddleware::handle($basePath);
\App\Middleware\PermissionMiddleware::require('roles.manage', $basePath);

include '../../includes/header.php';
include '../../includes/sidebar.php';

$canCreateRole = !empty($headerUser['is_superadmin'])
  || !empty($headerUser['is_global_access'])
  || in_array('CREATE', array_map('strtoupper', $headerUser['granted_actions'] ?? []), true);
?>

<link rel="stylesheet" href="<?php echo $basePath ?? '../'; ?>assets/css/rolespermission/roles-management.css?v=<?php echo filemtime(__DIR__ . '/../../assets/css/rolespermission/roles-management.css'); ?>">

<main class="flex-1 p-6 md:p-8 w-full space-y-6 overflow-y-auto relative pb-28 bg-[#F8FAFC] dark:bg-slate-950">

  <!-- Page Header -->
  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
    <div class="space-y-1 min-w-0">
      <h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        System Role Management
      </h1>
      <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 font-normal max-w-2xl leading-relaxed">
        Define, configure, and manage system access roles, role prefixes, global access permissions, and system role protection based on the Civentral database schema.
      </p>
    </div>

    <!-- Primary Action Button -->
    <?php if ($canCreateRole): ?>
    <div class="rm-header-actions shrink-0 flex items-center gap-2.5 self-start sm:self-center">
      <button
        type="button"
        id="btnOpenCreateRoleModal"
        onclick="openCreateModal()"
        aria-label="Create New Role"
        data-popover-title="Create New System Role"
        data-popover-subtitle="RBAC Designation &amp; Scope"
        data-popover-tone="navy"
        data-popover-icon="plus"
        class="rm-action-popover-trigger px-4 py-2 bg-[#1E3A8A] hover:bg-[#172554] dark:bg-[#1E3A8A] dark:hover:bg-[#172554] border border-[#1E3A8A] dark:border-[#1E3A8A] text-white text-xs font-semibold tracking-wide rounded-none transition inline-flex items-center gap-2 shadow-2xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/40 dark:focus:ring-[#93C5FD]/40"
      >
        <i data-lucide="plus" stroke-width="2" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>
        <span>Create New Role</span>
      </button>
    </div>
    <?php endif; ?>
  </div>

  <!-- Database RBAC Summary Metric Cards (4 Columns) -->
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

    <!-- Total Registered Roles Card -->
    <button
      type="button"
      onclick="filterByCard('ALL')"
      id="cardTotalRoles"
      class="role-metric-card is-active text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-none p-5 transition-colors duration-150 group cursor-pointer relative overflow-hidden flex flex-col justify-between"
    >
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-[#1E3A8A] dark:bg-[#93C5FD]"></div>
      <div class="flex items-start justify-between gap-3 w-full">
        <div class="space-y-1">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 group-hover:text-[#1E3A8A] dark:group-hover:text-[#93C5FD] transition-colors block">Total Registered Roles</span>
          <h3 id="statTotalRoles" class="text-3xl font-bold text-slate-900 dark:text-white tracking-tight tabular-nums">0</h3>
        </div>
        <div class="h-10 w-10 rounded-none bg-[#EFF6FF] dark:bg-sky-950/60 border border-[#1E3A8A]/20 dark:border-sky-800/60 flex items-center justify-center text-[#1E3A8A] dark:text-[#93C5FD] shrink-0">
          <i data-lucide="shield-check" stroke-width="1.75" class="w-4.5 h-4.5" aria-hidden="true"></i>
        </div>
      </div>
      <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between w-full">
        <p class="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
          Defined System Roles
        </p>
        <span class="text-[11px] font-bold text-[#1E3A8A] dark:text-[#93C5FD] inline-flex items-center gap-1">
          View All <i data-lucide="arrow-right" stroke-width="2" class="w-3 h-3" aria-hidden="true"></i>
        </span>
      </div>
    </button>

    <!-- Global Scope Roles Card -->
    <button
      type="button"
      onclick="filterByCard('GLOBAL')"
      id="cardGlobalRoles"
      class="role-metric-card text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-none p-5 transition-colors duration-150 group cursor-pointer relative overflow-hidden flex flex-col justify-between"
    >
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-[#1E3A8A] dark:bg-[#93C5FD]"></div>
      <div class="flex items-start justify-between gap-3 w-full">
        <div class="space-y-1">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 group-hover:text-[#1E3A8A] dark:group-hover:text-[#93C5FD] transition-colors block">Global Scope Roles</span>
          <h3 id="statGlobalRoles" class="text-3xl font-bold text-[#1E3A8A] dark:text-[#93C5FD] tracking-tight tabular-nums">0</h3>
        </div>
        <div class="h-10 w-10 rounded-none bg-[#EFF6FF] dark:bg-sky-950/60 border border-[#1E3A8A]/20 dark:border-sky-800/60 flex items-center justify-center text-[#1E3A8A] dark:text-[#93C5FD] shrink-0">
          <i data-lucide="globe" stroke-width="1.75" class="w-4.5 h-4.5" aria-hidden="true"></i>
        </div>
      </div>
      <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between w-full">
        <p class="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
          City-Wide Access Granted
        </p>
        <span class="text-[11px] font-bold text-[#1E3A8A] dark:text-[#93C5FD] inline-flex items-center gap-1">
          Filter Scope <i data-lucide="sliders-horizontal" stroke-width="2" class="w-3 h-3" aria-hidden="true"></i>
        </span>
      </div>
    </button>

    <!-- Active Status Roles Card -->
    <button
      type="button"
      onclick="filterByCard('ACTIVE')"
      id="cardActiveRoles"
      class="role-metric-card text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-none p-5 transition-colors duration-150 group cursor-pointer relative overflow-hidden flex flex-col justify-between"
    >
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-emerald-600 dark:bg-emerald-400"></div>
      <div class="flex items-start justify-between gap-3 w-full">
        <div class="space-y-1">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors block">Active Status Roles</span>
          <h3 id="statActiveRoles" class="text-3xl font-bold text-emerald-600 dark:text-emerald-400 tracking-tight tabular-nums">0</h3>
        </div>
        <div class="h-10 w-10 rounded-none bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
          <i data-lucide="check-circle-2" stroke-width="1.75" class="w-4.5 h-4.5" aria-hidden="true"></i>
        </div>
      </div>
      <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between w-full">
        <p class="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
          Operational Access Enabled
        </p>
        <span class="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
          Filter Active <i data-lucide="check" stroke-width="2" class="w-3 h-3" aria-hidden="true"></i>
        </span>
      </div>
    </button>

    <!-- Protected System Roles Card -->
    <button
      type="button"
      onclick="filterByCard('SYSTEM')"
      id="cardSystemRoles"
      class="role-metric-card text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-none p-5 transition-colors duration-150 group cursor-pointer relative overflow-hidden flex flex-col justify-between"
    >
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-amber-600 dark:bg-amber-400"></div>
      <div class="flex items-start justify-between gap-3 w-full">
        <div class="space-y-1">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors block">Protected System Roles</span>
          <h3 id="statSystemRoles" class="text-3xl font-bold text-amber-600 dark:text-amber-400 tracking-tight tabular-nums">0</h3>
        </div>
        <div class="h-10 w-10 rounded-none bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
          <i data-lucide="lock" stroke-width="1.75" class="w-4.5 h-4.5" aria-hidden="true"></i>
        </div>
      </div>
      <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between w-full">
        <p class="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
          Immutable Core Roles
        </p>
        <span class="text-[11px] font-bold text-amber-600 dark:text-amber-400 inline-flex items-center gap-1">
          Filter Core <i data-lucide="shield" stroke-width="2" class="w-3 h-3" aria-hidden="true"></i>
        </span>
      </div>
    </button>

  </div>

  <!-- Role Directory Table & Filters Workspace -->
  <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-none shadow-2xs overflow-hidden">

    <!-- Control Panel & Filters Toolbar -->
    <div class="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-900/60">
      <!-- Search Input -->
      <div class="relative flex-1 max-w-md">
        <i data-lucide="search" stroke-width="1.75" class="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true"></i>
        <input
          type="text"
          id="roleSearchInput"
          oninput="filterRoles()"
          placeholder="Search roles by Name, Prefix (e.g. SADM), or Description..."
          class="pl-9 pr-3 py-2 border border-slate-200 dark:border-slate-700 rounded-none text-xs w-full bg-white dark:bg-slate-950/60 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] focus:ring-2 focus:ring-[#1E3A8A]/10 dark:focus:ring-[#93C5FD]/15 transition"
        >
      </div>

      <!-- Filters Group -->
      <div class="rm-filter-toolbar flex flex-wrap sm:flex-nowrap items-center gap-3">
        <!-- Global Access Filter -->
        <select
          id="globalAccessFilterSelect"
          onchange="filterRoles()"
          aria-label="Filter by Access Scope"
          class="px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-none text-xs bg-white dark:bg-slate-950/60 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] transition cursor-pointer font-semibold min-w-[170px]"
        >
          <option value="ALL">All Access Scopes</option>
          <option value="GLOBAL">Global City Access</option>
          <option value="DEPARTMENT">Department Scoped</option>
        </select>

        <!-- Status Filter -->
        <select
          id="statusFilterSelect"
          onchange="filterRoles()"
          aria-label="Filter by Role Status"
          class="px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-none text-xs bg-white dark:bg-slate-950/60 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] transition cursor-pointer font-semibold min-w-[150px]"
        >
          <option value="ALL">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Archived">Archived</option>
        </select>
      </div>
    </div>

    <!-- Structured Roles Datatable -->
    <div class="overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="bg-slate-50/80 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            <th class="py-3 px-4 text-left">Role Designation &amp; Prefix</th>
            <th class="py-3 px-4 text-left">Scope Description &amp; Access Level</th>
            <th class="py-3 px-4 text-left">Created Date</th>
            <th class="py-3 px-4 text-center">Status</th>
            <th class="py-3 px-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody id="rolesTableBody" class="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
          <?php for ($sk = 0; $sk < 4; $sk++): ?>
          <tr class="animate-pulse">
            <td class="py-3.5 px-4 space-y-1.5"><div class="h-3.5 w-36 bg-slate-200 dark:bg-slate-800 rounded-none"></div><div class="h-2.5 w-48 bg-slate-100 dark:bg-slate-800/70 rounded-none"></div></td>
            <td class="py-3.5 px-4"><div class="h-5 w-14 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4"><div class="h-5 w-28 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4"><div class="h-5 w-16 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4 text-right"><div class="flex justify-end gap-1.5"><div class="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-none"></div><div class="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-none"></div></div></td>
          </tr>
          <?php endfor; ?>
        </tbody>
      </table>
    </div>

    <!-- Table Footer / Pagination -->
    <div class="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <!-- Left Side: Record Counter -->
      <div class="text-xs text-slate-500 dark:text-slate-400 font-medium tabular-nums" id="rolesPaginationText">
        Showing <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> to <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> of <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> records
      </div>

      <!-- Right Side: Segmented Numbered Pagination Bar -->
      <nav class="inline-flex -space-x-px border border-slate-200 dark:border-slate-700 rounded-none shadow-2xs" aria-label="Pagination" id="rolesPaginationControls">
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

<!-- MODALS SECTION -->

<!-- 1. CREATE / EDIT ROLE MODAL -->
<div id="roleModal" class="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto p-4 sm:p-6 opacity-0 pointer-events-none transition-all duration-300 bg-slate-900/70 backdrop-blur-sm">
  <div class="bg-white dark:bg-slate-900 rounded-none shadow-xl w-full max-w-lg max-h-[85vh] my-auto overflow-hidden flex flex-col transform scale-95 transition-all duration-300 border border-slate-200 dark:border-slate-800">

    <!-- Flat Light/Dark-Adaptive Modal Header -->
    <div class="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900 shrink-0">
      <div class="flex items-center gap-3 min-w-0">
        <div id="roleModalIconBox" class="h-9 w-9 rounded-none bg-[#EFF6FF] dark:bg-sky-950/60 border border-[#1E3A8A]/20 dark:border-sky-800/60 flex items-center justify-center text-[#1E3A8A] dark:text-[#93C5FD] shrink-0">
          <i id="roleModalIcon" data-lucide="shield-plus" stroke-width="1.75" class="w-4.5 h-4.5" aria-hidden="true"></i>
        </div>
        <div class="min-w-0">
          <h3 id="roleModalTitle" class="text-sm font-bold text-slate-900 dark:text-white tracking-tight truncate">Create System Role</h3>
          <p id="roleModalSubtitle" class="text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate">Configure database role attributes and global access scope.</p>
        </div>
      </div>
      <button
        type="button"
        onclick="closeModal('roleModal')"
        aria-label="Close modal"
        class="w-7 h-7 flex items-center justify-center rounded-none text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition cursor-pointer shrink-0"
      >
        <i data-lucide="x" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
      </button>
    </div>

    <!-- Form -->
    <form id="roleForm" onsubmit="handleSaveRole(event)" class="p-5 sm:p-6 space-y-4 overflow-y-auto custom-scrollbar flex-1 bg-white dark:bg-slate-900">
      <input type="hidden" id="roleIdRef">

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <!-- Role Name -->
        <div class="sm:col-span-2 space-y-1.5">
          <label for="roleName" class="text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block">Role Designation Name</label>
          <input
            type="text"
            id="roleName"
            required
            oninput="autoGenerateRolePrefix(this.value)"
            placeholder="e.g. Department Administrator"
            class="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-none text-xs bg-white dark:bg-slate-950/60 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] focus:ring-2 focus:ring-[#1E3A8A]/10 dark:focus:ring-[#93C5FD]/15 transition font-medium"
          >
        </div>

        <!-- Role Prefix -->
        <div class="space-y-1.5">
          <label for="rolePrefix" class="text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block">Role Prefix</label>
          <input
            type="text"
            id="rolePrefix"
            required
            maxlength="10"
            oninput="this.dataset.manual='true'"
            placeholder="DADM"
            class="w-full px-3 py-2.5 border border-slate-200 dark:border-slate-700 rounded-none text-xs font-mono font-bold text-[#1E3A8A] dark:text-[#93C5FD] bg-slate-50/70 dark:bg-slate-950/60 uppercase focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] focus:ring-2 focus:ring-[#1E3A8A]/10 dark:focus:ring-[#93C5FD]/15 transition"
          >
        </div>
      </div>

      <!-- Global Access Toggle Checkbox -->
      <?php if (!empty($headerUser['is_superadmin'])): ?>
      <div class="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-none p-3.5 space-y-1">
        <label class="flex items-center gap-2.5 cursor-pointer">
          <input type="checkbox" id="roleIsGlobalAccess" class="h-4 w-4 rounded-none border-slate-300 dark:border-slate-600 text-[#1E3A8A] focus:ring-[#1E3A8A]/25 accent-[#1E3A8A] cursor-pointer">
          <span class="text-xs font-bold text-slate-800 dark:text-slate-100">Grant Global City-Wide Access Scope</span>
        </label>
        <p class="text-[11px] text-slate-500 dark:text-slate-400 font-normal pl-6 leading-relaxed">
          When enabled (<code class="font-mono text-[#1E3A8A] dark:text-[#93C5FD]">is_global_access = TRUE</code>), users under this role can access cross-departmental operations and city-wide metrics.
        </p>
      </div>
      <?php else: ?>
      <input type="hidden" id="roleIsGlobalAccess" value="0">
      <div class="bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-none p-3.5 space-y-1 opacity-75">
        <div class="flex items-center gap-2 text-slate-600 dark:text-slate-300 text-xs font-bold">
          <i data-lucide="lock" stroke-width="1.75" class="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true"></i>
          <span>Global Access Scope (Superadmin Clearance Required)</span>
        </div>
        <p class="text-[11px] text-slate-500 dark:text-slate-400 font-normal leading-relaxed">
          Only Super Administrators can grant or modify Global City-Wide Access scope.
        </p>
      </div>
      <?php endif; ?>

      <!-- Operational Scope Description -->
      <div class="space-y-1.5">
        <label for="roleDesc" class="text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block">Operational Scope Description</label>
        <textarea
          id="roleDesc"
          required
          rows="3"
          placeholder="Describe the functional scope, authorization boundaries, and unit operational duties for this role..."
          class="w-full p-3.5 border border-slate-200 dark:border-slate-700 rounded-none text-xs bg-white dark:bg-slate-950/60 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] focus:ring-2 focus:ring-[#1E3A8A]/10 dark:focus:ring-[#93C5FD]/15 transition leading-relaxed"
        ></textarea>
      </div>

      <!-- Status -->
      <div class="space-y-1.5">
        <label for="roleStatus" class="text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider block">Operational Status</label>
        <select
          id="roleStatus"
          required
          data-rm-variant="modal"
          class="w-full px-3 py-2.5 border border-slate-200 dark:border-slate-700 rounded-none text-xs bg-white dark:bg-slate-950/60 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] transition cursor-pointer font-semibold"
        >
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="Archived">Archived</option>
        </select>
        <p id="roleStatusSystemNote" class="hidden text-[11px] text-amber-700 dark:text-amber-300 font-medium">
          Protected system roles remain permanently Active and cannot be deactivated or archived.
        </p>
      </div>

      <!-- Modal Footer -->
      <div class="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2.5">
        <button
          type="button"
          onclick="closeModal('roleModal')"
          class="px-4 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold rounded-none text-xs transition cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          id="btnSaveRoleSubmit"
          class="px-5 py-2 bg-[#1E3A8A] hover:bg-[#1D4ED8] dark:bg-[#1E3A8A] dark:hover:bg-[#1D4ED8] border border-[#1E3A8A] dark:border-[#1E3A8A] text-white font-semibold rounded-none text-xs transition shadow-2xs cursor-pointer inline-flex items-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/40 dark:focus:ring-[#93C5FD]/40"
        >
          <i data-lucide="save" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>
          <span>Save Role</span>
        </button>
      </div>

    </form>

  </div>
</div>

<!-- 2. STATUS CHANGE CONFIRMATION MODAL -->
<div id="statusConfirmModal" class="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto p-4 sm:p-6 opacity-0 pointer-events-none transition-all duration-300 bg-slate-900/70 backdrop-blur-sm">
  <div class="bg-white dark:bg-slate-900 rounded-none shadow-xl w-full max-w-md max-h-[85vh] my-auto overflow-hidden transform scale-95 transition-all duration-300 border border-slate-200 dark:border-slate-800">

    <!-- Flat Light/Dark-Adaptive Modal Header -->
    <div class="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 py-4 flex items-center justify-between shrink-0">
      <div class="flex items-center gap-3 min-w-0">
        <div class="h-8 w-8 rounded-none bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
          <i data-lucide="alert-triangle" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
        </div>
        <div class="min-w-0">
          <h3 class="font-bold text-sm text-slate-900 dark:text-white tracking-tight truncate">Confirm Role Deactivation</h3>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 truncate">Pause operational role scope temporarily</p>
        </div>
      </div>
      <button
        type="button"
        onclick="closeModal('statusConfirmModal')"
        aria-label="Close confirmation modal"
        class="w-7 h-7 flex items-center justify-center rounded-none text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition cursor-pointer shrink-0"
      >
        <i data-lucide="x" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
      </button>
    </div>

    <div class="p-6 space-y-4">
      <div class="flex items-start gap-3.5">
        <div class="h-10 w-10 rounded-none bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
          <i data-lucide="shield-alert" stroke-width="1.75" class="w-4.5 h-4.5" aria-hidden="true"></i>
        </div>
        <div class="space-y-1">
          <h4 class="font-bold text-slate-900 dark:text-white text-xs">Deactivate Role Capabilities?</h4>
          <p id="statusConfirmMessage" class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Are you sure you want to deactivate this system role? All assigned users may lose active operational access permissions across the Civentral network.
          </p>
        </div>
      </div>
    </div>

    <div class="bg-slate-50/80 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-end gap-2.5">
      <button type="button" onclick="closeModal('statusConfirmModal')" class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 px-4 py-2 rounded-none text-xs font-semibold transition cursor-pointer">Cancel</button>
      <button type="button" onclick="executeStatusDeactivate()" class="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-none text-xs font-semibold transition cursor-pointer shadow-2xs inline-flex items-center gap-1.5">
        <i data-lucide="power-off" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
        <span>Deactivate Role</span>
      </button>
    </div>

  </div>
</div>

<!-- 3. ARCHIVE ROLE CONFIRMATION MODAL -->
<div id="archiveRoleModal" class="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto p-4 sm:p-6 opacity-0 pointer-events-none transition-all duration-300 bg-slate-900/70 backdrop-blur-sm">
  <div class="bg-white dark:bg-slate-900 rounded-none shadow-xl w-full max-w-md max-h-[85vh] my-auto overflow-hidden transform scale-95 transition-all duration-300 border border-slate-200 dark:border-slate-800">

    <!-- Flat Light/Dark-Adaptive Modal Header -->
    <div class="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 py-4 flex items-center justify-between shrink-0">
      <div class="flex items-center gap-3 min-w-0">
        <div class="h-8 w-8 rounded-none bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
          <i data-lucide="archive" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
        </div>
        <div class="min-w-0">
          <h3 class="font-bold text-sm text-slate-900 dark:text-white tracking-tight truncate">Archive System Role</h3>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 truncate">Soft-archive non-core RBAC designation</p>
        </div>
      </div>
      <button
        type="button"
        onclick="closeModal('archiveRoleModal')"
        aria-label="Close archive modal"
        class="w-7 h-7 flex items-center justify-center rounded-none text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition cursor-pointer shrink-0"
      >
        <i data-lucide="x" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
      </button>
    </div>

    <div class="p-6 space-y-4">
      <div id="archiveRoleTargetBadge" class="hidden px-3 py-2 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
        <span id="archiveRoleTargetName" class="font-bold text-slate-900 dark:text-white truncate"></span>
        <span id="archiveRoleTargetPrefix" class="font-mono font-bold text-[#1E3A8A] dark:text-[#93C5FD] bg-[#EFF6FF] dark:bg-sky-950/60 border border-[#1E3A8A]/20 dark:border-sky-800/60 px-2 py-0.5 text-[10px] shrink-0"></span>
      </div>

      <div class="flex items-start gap-3.5">
        <div class="h-10 w-10 rounded-none bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
          <i data-lucide="archive" stroke-width="1.75" class="w-4.5 h-4.5" aria-hidden="true"></i>
        </div>
        <div class="space-y-1.5">
          <h4 class="font-bold text-slate-900 dark:text-white text-xs">Archive this role record?</h4>
          <p id="archiveRoleConfirmMessage" class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Archiving moves this role out of active assignment workflows while preserving audit logs and historical records. You can restore it later by editing its status to Active.
          </p>
        </div>
      </div>
    </div>

    <div class="bg-slate-50/80 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-end gap-2.5">
      <button type="button" onclick="closeModal('archiveRoleModal')" class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 px-4 py-2 rounded-none text-xs font-semibold transition cursor-pointer">Cancel</button>
      <button type="button" id="btnConfirmArchiveRole" onclick="executeArchiveRole()" class="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-none text-xs font-semibold transition cursor-pointer shadow-2xs inline-flex items-center gap-1.5 disabled:opacity-60 disabled:cursor-not-allowed">
        <i data-lucide="archive" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
        <span>Archive Role</span>
      </button>
    </div>

  </div>
</div>

<script src="<?php echo $basePath ?? '../'; ?>assets/js/rolespermission/shared/toast.js?v=<?php echo filemtime(__DIR__ . '/../../assets/js/rolespermission/shared/toast.js'); ?>"></script>
<script src="<?php echo $basePath ?? '../'; ?>assets/js/rolespermission/roles-management/api.js?v=<?php echo filemtime(__DIR__ . '/../../assets/js/rolespermission/roles-management/api.js'); ?>"></script>
<script src="<?php echo $basePath ?? '../'; ?>assets/js/rolespermission/roles-management/ui.js?v=<?php echo filemtime(__DIR__ . '/../../assets/js/rolespermission/roles-management/ui.js'); ?>"></script>
<script src="<?php echo $basePath ?? '../'; ?>assets/js/rolespermission/roles-management/filters.js?v=<?php echo filemtime(__DIR__ . '/../../assets/js/rolespermission/roles-management/filters.js'); ?>"></script>
<script src="<?php echo $basePath ?? '../'; ?>assets/js/rolespermission/roles-management/modal.js?v=<?php echo filemtime(__DIR__ . '/../../assets/js/rolespermission/roles-management/modal.js'); ?>"></script>
<script src="<?php echo $basePath ?? '../'; ?>assets/js/rolespermission/roles-management/form.js?v=<?php echo filemtime(__DIR__ . '/../../assets/js/rolespermission/roles-management/form.js'); ?>"></script>
<script src="<?php echo $basePath ?? '../'; ?>assets/js/rolespermission/roles-management/app.js?v=<?php echo filemtime(__DIR__ . '/../../assets/js/rolespermission/roles-management/app.js'); ?>"></script>

<?php include '../../includes/footer.php'; ?>
