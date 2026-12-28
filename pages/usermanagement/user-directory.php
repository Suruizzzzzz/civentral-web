<?php
$basePath = '../../';
require_once __DIR__ . '/../../src/bootstrap.php';

\App\Middleware\AuthMiddleware::handle($basePath);
\App\Middleware\PermissionMiddleware::require('users.view', $basePath);

include '../../includes/header.php';
include '../../includes/sidebar.php';
?>
<link rel="stylesheet" href="<?php echo $basePath ?? '../../'; ?>assets/css/usermanagement/user-directory.css?v=<?php echo filemtime(__DIR__ . '/../../assets/css/usermanagement/user-directory.css'); ?>">

<main class="flex-1 p-6 md:p-8 w-full space-y-6 overflow-y-auto min-w-0">

  <!-- Page Header -->
  <div class="ud-page-header flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-5">
    <div class="space-y-1 min-w-0">
      <h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        User Directory
      </h1>
      <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 font-normal max-w-2xl leading-relaxed">
        Coordinate LGU staff access profiles, assign civic department branches, manage system capabilities, and review security log timelines.
      </p>
    </div>

    <!-- Header Action Buttons -->
    <div class="ud-header-actions flex items-center gap-2.5 shrink-0 flex-wrap sm:justify-end">
      <!-- Export to CSV -->
      <button type="button" onclick="exportToCSV()" aria-label="Export User Directory CSV" data-popover-title="Export Directory" data-popover-subtitle="Download filtered staff CSV" data-popover-tone="navy" data-popover-icon="arrow-down-to-line" class="ud-action-popover-trigger ud-action-btn-navy rounded-none bg-[#1E3A8A]/5 dark:bg-sky-950/50 border border-[#1E3A8A]/30 dark:border-sky-700/60 text-[#1E3A8A] dark:text-sky-300 hover:bg-[#1E3A8A] hover:text-white hover:border-[#1E3A8A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40 font-semibold px-4 py-2 text-xs inline-flex items-center gap-2 cursor-pointer transition shadow-2xs">
        <i data-lucide="arrow-down-to-line" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>
        <span>Export</span>
      </button>
      <!-- Create User Modal Trigger -->
      <button type="button" id="btnOpenCreateUserModal" onclick="if(typeof openCreateUserModal === 'function') openCreateUserModal()" aria-label="Create New Staff Account" data-popover-title="Create User" data-popover-subtitle="Provision new staff account" data-popover-tone="navy" data-popover-icon="user-plus" class="ud-action-popover-trigger rounded-none bg-[#1E3A8A] hover:bg-[#172554] dark:bg-[#1E3A8A] dark:hover:bg-[#172554] border border-[#1E3A8A] dark:border-[#1E3A8A] text-white font-semibold px-4 py-2 text-xs inline-flex items-center gap-2 cursor-pointer transition shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40 dark:focus-visible:ring-[#93C5FD]/40">
        <i data-lucide="user-plus" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>
        <span>Create User</span>
      </button>
    </div>
  </div>

  <!-- Dashboard Metrics Header (Stats Cards) -->
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
    <!-- Stat Card 1: Total Users -->
    <div
      onclick="filterUserCard('ALL')"
      id="cardTotalUsers"
      class="user-metric-card bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-none p-5 hover:border-[#1E3A8A]/45 dark:hover:border-[#93C5FD]/45 hover:shadow-sm transition-all duration-200 group cursor-pointer relative overflow-hidden flex flex-col justify-between"
    >
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-[#1E3A8A] dark:bg-[#60A5FA] opacity-85"></div>
      <div class="flex items-start justify-between">
        <div class="space-y-1">
          <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 group-hover:text-[#1E3A8A] dark:group-hover:text-[#93C5FD] transition-colors block">Total Users</span>
          <h3 id="statTotalUsers" class="text-3xl font-bold text-slate-900 dark:text-white tracking-tight tabular-nums">0</h3>
        </div>
        <div class="h-11 w-11 rounded-none bg-[#EFF6FF] dark:bg-[#1E3A8A]/25 border border-[#BFDBFE] dark:border-[#1E3A8A]/50 flex items-center justify-center text-[#1E3A8A] dark:text-[#93C5FD] transition-colors shrink-0">
          <i data-lucide="users" stroke-width="1.75" class="w-5 h-5" aria-hidden="true"></i>
        </div>
      </div>
      <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
        <p class="text-[11px] text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5">
          <span class="h-1.5 w-1.5 rounded-full bg-[#1E3A8A] dark:bg-[#60A5FA]"></span>
          Registered staff profiles
        </p>
        <span class="text-[11px] font-bold text-[#1E3A8A] dark:text-[#93C5FD] flex items-center gap-1 opacity-85 group-hover:opacity-100 transition-all group-hover:translate-x-0.5">
          View All <i data-lucide="arrow-right" stroke-width="2" class="w-3 h-3" aria-hidden="true"></i>
        </span>
      </div>
    </div>

    <!-- Stat Card 2: Active Accounts -->
    <div
      onclick="filterUserCard('ACTIVE')"
      id="cardActiveUsers"
      class="user-metric-card bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-none p-5 hover:border-emerald-500/45 dark:hover:border-emerald-400/45 hover:shadow-sm transition-all duration-200 group cursor-pointer relative overflow-hidden flex flex-col justify-between"
    >
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-emerald-600 dark:bg-emerald-400 opacity-85"></div>
      <div class="flex items-start justify-between">
        <div class="space-y-1">
          <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors block">Active Accounts</span>
          <div class="flex items-baseline space-x-2">
            <h3 id="statActiveUsers" class="text-3xl font-bold text-emerald-600 dark:text-emerald-400 tracking-tight tabular-nums">0</h3>
            <span id="statActiveBadge" class="text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/50 px-1.5 py-0.5 rounded-none inline-flex items-center tabular-nums">
              0%
            </span>
          </div>
        </div>
        <div class="h-11 w-11 rounded-none bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/50 flex items-center justify-center text-emerald-700 dark:text-emerald-300 transition-colors shrink-0">
          <i data-lucide="user-check" stroke-width="1.75" class="w-5 h-5" aria-hidden="true"></i>
        </div>
      </div>
      <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
        <p class="text-[11px] text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5">
          <span class="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
          Active system access grants
        </p>
        <span class="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1 opacity-85 group-hover:opacity-100 transition-all group-hover:translate-x-0.5">
          Filter Active <i data-lucide="sliders-horizontal" stroke-width="2" class="w-3 h-3" aria-hidden="true"></i>
        </span>
      </div>
    </div>

    <!-- Stat Card 3: Deactivated Accounts -->
    <div
      onclick="filterUserCard('DEACTIVATED')"
      id="cardDeactiveUsers"
      class="user-metric-card bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-none p-5 hover:border-rose-500/45 dark:hover:border-rose-400/45 hover:shadow-sm transition-all duration-200 group cursor-pointer relative overflow-hidden flex flex-col justify-between"
    >
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-rose-600 dark:bg-rose-400 opacity-85"></div>
      <div class="flex items-start justify-between">
        <div class="space-y-1">
          <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 group-hover:text-rose-700 dark:group-hover:text-rose-300 transition-colors block">Deactivated Accounts</span>
          <h3 id="statDeactivatedUsers" class="text-3xl font-bold text-rose-600 dark:text-rose-400 tracking-tight tabular-nums">0</h3>
        </div>
        <div class="h-11 w-11 rounded-none bg-rose-50 dark:bg-rose-950/50 border border-rose-200/80 dark:border-rose-800/50 flex items-center justify-center text-rose-700 dark:text-rose-300 transition-colors shrink-0">
          <i data-lucide="user-x" stroke-width="1.75" class="w-5 h-5" aria-hidden="true"></i>
        </div>
      </div>
      <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
        <p class="text-[11px] text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5">
          <span class="h-1.5 w-1.5 rounded-full bg-rose-500"></span>
          Suspended account credentials
        </p>
        <span class="text-[11px] font-bold text-rose-700 dark:text-rose-300 flex items-center gap-1 opacity-85 group-hover:opacity-100 transition-all group-hover:translate-x-0.5">
          Account Status <i data-lucide="arrow-right" stroke-width="2" class="w-3 h-3" aria-hidden="true"></i>
        </span>
      </div>
    </div>

    <!-- Stat Card 4: Active Departments -->
    <div
      onclick="filterUserCard('DEPTS')"
      id="cardDepts"
      class="user-metric-card bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-none p-5 hover:border-[#176B87]/45 dark:hover:border-cyan-400/45 hover:shadow-sm transition-all duration-200 group cursor-pointer relative overflow-hidden flex flex-col justify-between"
    >
      <div class="absolute top-0 left-0 right-0 h-0.5 bg-[#176B87] dark:bg-cyan-400 opacity-85"></div>
      <div class="flex items-start justify-between">
        <div class="space-y-1">
          <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 group-hover:text-[#176B87] dark:group-hover:text-cyan-300 transition-colors block">Active Departments</span>
          <h3 id="statDepts" class="text-3xl font-bold text-[#176B87] dark:text-cyan-300 tracking-tight tabular-nums">0</h3>
        </div>
        <div class="h-11 w-11 rounded-none bg-[#176B87]/10 dark:bg-cyan-950/50 border border-[#176B87]/25 dark:border-cyan-800/50 flex items-center justify-center text-[#176B87] dark:text-cyan-300 transition-colors shrink-0">
          <i data-lucide="building-2" stroke-width="1.75" class="w-5 h-5" aria-hidden="true"></i>
        </div>
      </div>
      <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
        <p class="text-[11px] text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5">
          <span class="h-1.5 w-1.5 rounded-full bg-[#176B87] dark:bg-cyan-400"></span>
          Represented city offices
        </p>
        <span class="text-[11px] font-bold text-[#176B87] dark:text-cyan-300 flex items-center gap-1 opacity-85 group-hover:opacity-100 transition-all group-hover:translate-x-0.5">
          Department File <i data-lucide="arrow-right" stroke-width="2" class="w-3 h-3" aria-hidden="true"></i>
        </span>
      </div>
    </div>
  </div>

  <!-- Filter Toolbar -->
  <div class="ud-filter-toolbar flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-none border border-slate-200/80 dark:border-slate-800 shadow-2xs">
    <!-- Search Bar -->
    <div class="relative flex-1 sm:max-w-md">
      <i data-lucide="search" stroke-width="1.75" class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" aria-hidden="true"></i>
      <input type="text" id="searchInput" placeholder="Search by name, email, employee ID..." class="pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-700 rounded-none text-xs w-full bg-slate-50/70 dark:bg-slate-950/60 text-slate-800 dark:text-slate-200 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] transition placeholder:text-slate-400">
    </div>

    <!-- Role & Department Filters -->
    <div class="flex items-center gap-2.5 flex-wrap sm:justify-end">
      <!-- Role Filter -->
      <select id="roleFilter" aria-label="Filter by Role" class="border border-slate-200 dark:border-slate-700 rounded-none text-xs px-3 py-2 bg-slate-50/70 dark:bg-slate-950/60 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-900 focus:outline-none focus:border-[#1E3A8A] transition cursor-pointer font-semibold min-w-[150px] max-w-[220px]">
        <option value="">All Roles</option>
      </select>

      <!-- Department Filter -->
      <select id="deptFilter" aria-label="Filter by Department" class="border border-slate-200 dark:border-slate-700 rounded-none text-xs px-3 py-2 bg-slate-50/70 dark:bg-slate-950/60 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-900 focus:outline-none focus:border-[#1E3A8A] transition cursor-pointer font-semibold min-w-[175px] max-w-[250px]">
        <option value="">All Departments</option>
      </select>
    </div>
  </div>

  <!-- Responsive Datatable -->
  <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-none shadow-2xs overflow-hidden">
    <div class="overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-200/80 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <th class="py-3 px-4">User Details</th>
            <th class="py-3 px-4">Employee ID</th>
            <th class="py-3 px-4">Department &amp; Position</th>
            <th class="py-3 px-4">Role</th>
            <th class="py-3 px-4">Status</th>
            <th class="py-3 px-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody id="directoryTableBody" class="divide-y divide-slate-100/80 dark:divide-slate-800/60 text-xs">
          <?php for ($sk = 0; $sk < 4; $sk++): ?>
          <tr class="animate-pulse">
            <td class="py-3.5 px-4 flex items-center gap-3"><div class="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-none shrink-0"></div><div class="space-y-1.5"><div class="h-3.5 w-36 bg-slate-200 dark:bg-slate-800 rounded-none"></div><div class="h-2.5 w-28 bg-slate-100 dark:bg-slate-800/70 rounded-none"></div></div></td>
            <td class="py-3.5 px-4"><div class="h-3.5 w-32 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4"><div class="h-5 w-24 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4"><div class="h-5 w-16 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4"><div class="h-3 w-24 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
            <td class="py-3.5 px-4 text-right"><div class="flex justify-end gap-1.5"><div class="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-none"></div><div class="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-none"></div></div></td>
          </tr>
          <?php endfor; ?>
        </tbody>
      </table>
    </div>

    <!-- Table Footer / Pagination -->
    <div class="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <!-- Left Side: Record Counter -->
      <div class="text-xs text-slate-500 dark:text-slate-400 font-medium" id="paginationText">
        Showing <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> to <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> of <span class="font-semibold text-slate-700 dark:text-slate-200">0</span> records
      </div>

      <!-- Right Side: Segmented Numbered Pagination Bar -->
      <nav class="inline-flex -space-x-px border border-slate-200 dark:border-slate-700 rounded-none shadow-2xs" aria-label="Pagination" id="paginationControls">
        <!-- Previous Button -->
        <button type="button" class="px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed inline-flex items-center justify-center" disabled aria-label="Previous Page">
          <i data-lucide="chevron-left" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
        </button>

        <!-- Page Number Sequence -->
        <button type="button" class="px-3.5 py-1.5 text-xs font-bold text-[#1E3A8A] dark:text-[#93C5FD] bg-[#EFF6FF] dark:bg-sky-950/50 border border-[#1E3A8A]/35 dark:border-[#93C5FD]/40 z-10 cursor-default">1</button>

        <!-- Next Button -->
        <button type="button" class="px-3 py-1.5 text-xs font-medium text-slate-300 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-800/30 cursor-not-allowed border-l border-slate-200 dark:border-slate-700 inline-flex items-center justify-center" disabled aria-label="Next Page">
          <i data-lucide="chevron-right" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
        </button>
      </nav>
    </div>
  </div>

</main>

<!-- MODALS -->

<!-- CREATE USER MODAL -->
<div id="createUserModal" class="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto p-4 sm:p-6 opacity-0 pointer-events-none transition-all duration-300 bg-slate-900/70 backdrop-blur-sm">
  <div class="bg-white dark:bg-slate-900 rounded-none shadow-xl w-full max-w-3xl max-h-[88vh] my-auto overflow-hidden flex flex-col transform scale-95 transition-all duration-300 border border-slate-200 dark:border-slate-800">
    <div class="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5 sm:px-6 sm:py-4 flex items-center justify-between shrink-0">
      <div class="flex items-center space-x-2.5">
        <span class="h-7 w-7 rounded-none bg-[#EFF6FF] dark:bg-[#1E3A8A]/30 border border-[#BFDBFE] dark:border-[#1E3A8A]/60 text-[#1E3A8A] dark:text-[#93C5FD] flex items-center justify-center shrink-0">
          <i data-lucide="user-plus" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
        </span>
        <div>
          <h3 class="font-bold text-sm tracking-tight text-slate-900 dark:text-slate-100 uppercase leading-tight">Create Staff Account</h3>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 font-normal leading-tight mt-0.5">Register a new system user and assign organizational access privileges.</p>
        </div>
      </div>
      <button type="button" onclick="closeModal('createUserModal')" class="p-1.5 rounded-none text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40 dark:focus-visible:ring-[#93C5FD]/40" aria-label="Close modal">
        <i data-lucide="x" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
      </button>
    </div>

    <form id="createUserForm" onsubmit="handleCreateUserSubmit(event)" class="flex flex-col flex-1 overflow-hidden">
      <div id="createUserFormBody" class="p-4 sm:p-6 space-y-5 flex-1 overflow-y-auto custom-scrollbar">
        <!-- Scope Clearance Notice -->
        <div id="createRoleAlertBox" class="bg-[#EFF6FF] dark:bg-[#1E3A8A]/20 border border-[#BFDBFE] dark:border-[#1E3A8A]/50 text-[#1E3A8A] dark:text-[#93C5FD] rounded-none p-3.5 flex items-start gap-3 transition duration-200">
          <span id="createRoleAlertIcon" class="shrink-0 mt-0.5 text-[#1E3A8A] dark:text-[#93C5FD]">
            <i data-lucide="info" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
          </span>
          <div class="space-y-0.5 text-xs">
            <p id="createRoleAlertTitle" class="font-bold text-slate-900 dark:text-slate-100">System Role Scope Clearance Notice</p>
            <p id="createRoleAlertText" class="leading-relaxed text-slate-600 dark:text-slate-300">As a Superadmin, you can register users for all departments. Department Admins will be locked to their specific department scope.</p>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <!-- Personal & Contact Info -->
          <div class="bg-slate-50/50 dark:bg-slate-950/30 border border-slate-200/80 dark:border-slate-800 rounded-none p-4 sm:p-5 space-y-4">
            <div class="flex items-center space-x-2 border-b border-slate-200/80 dark:border-slate-800 pb-2.5">
              <div class="h-6 w-6 rounded-none bg-[#EFF6FF] dark:bg-[#1E3A8A]/30 border border-[#BFDBFE] dark:border-[#1E3A8A]/50 flex items-center justify-center text-[#1E3A8A] dark:text-[#93C5FD] shrink-0">
                <i data-lucide="id-card" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
              </div>
              <h4 class="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">Personal &amp; Contact Info</h4>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div class="space-y-1.5">
                <label for="createFirstName" class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">First Name</label>
                <input type="text" id="createFirstName" required placeholder="e.g. Juan" class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950/60 text-slate-800 dark:text-slate-200 rounded-none px-3 py-2 text-xs w-full focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] transition placeholder:text-slate-400">
              </div>
              <div class="space-y-1.5">
                <label for="createLastName" class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Last Name</label>
                <input type="text" id="createLastName" required placeholder="e.g. Dela Cruz" class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950/60 text-slate-800 dark:text-slate-200 rounded-none px-3 py-2 text-xs w-full focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] transition placeholder:text-slate-400">
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div class="space-y-1.5">
                <label for="createMiddleName" class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Middle Name <span class="text-[9px] font-medium text-slate-400 normal-case">(Optional)</span></label>
                <input type="text" id="createMiddleName" placeholder="e.g. Santos" class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950/60 text-slate-800 dark:text-slate-200 rounded-none px-3 py-2 text-xs w-full focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] transition placeholder:text-slate-400">
              </div>
              <div class="space-y-1.5">
                <label for="createEmpId" class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Employee ID <span class="text-[9px] font-medium text-slate-400 normal-case">(Auto)</span></label>
                <div class="relative">
                  <input type="text" id="createEmpId" readonly required placeholder="Auto-generated..." class="border border-slate-200 dark:border-slate-700 bg-slate-100/80 dark:bg-slate-900 text-slate-700 dark:text-slate-200 rounded-none pl-3 pr-9 py-2 text-xs w-full focus:outline-none font-mono font-bold cursor-not-allowed placeholder:text-slate-400 placeholder:font-sans placeholder:font-normal">
                  <button type="button" id="btnCreateGenerateEmpId" disabled onclick="if(typeof autoGenerateCreateEmpId === 'function') autoGenerateCreateEmpId()" class="absolute right-1.5 top-1/2 -translate-y-1/2 h-6 w-6 rounded-none border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 opacity-40 cursor-not-allowed flex items-center justify-center text-slate-400 transition" title="Fill all required fields to auto-generate Employee ID" aria-label="Generate Employee ID preview">
                    <i data-lucide="wand-sparkles" stroke-width="1.75" class="w-3 h-3" aria-hidden="true"></i>
                  </button>
                </div>
              </div>
            </div>

            <div class="grid grid-cols-1 gap-3.5">
              <div class="space-y-1.5">
                <label for="createEmail" class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Professional Email</label>
                <div class="relative">
                  <i data-lucide="mail" stroke-width="1.75" class="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" aria-hidden="true"></i>
                  <input type="email" id="createEmail" required placeholder="e.g. juan.delacruz@civentral.gov.ph" class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950/60 text-slate-800 dark:text-slate-200 rounded-none pl-9 pr-3 py-2 text-xs w-full focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] transition placeholder:text-slate-400">
                </div>
              </div>
              <div class="space-y-1.5">
                <label for="createMobileNumber" class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Mobile Contact Number</label>
                <div class="relative">
                  <i data-lucide="phone" stroke-width="1.75" class="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" aria-hidden="true"></i>
                  <input type="text" id="createMobileNumber" required placeholder="e.g. +63 917 123 4567" class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950/60 text-slate-800 dark:text-slate-200 rounded-none pl-9 pr-3 py-2 text-xs w-full focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] transition placeholder:text-slate-400">
                </div>
              </div>
            </div>
          </div>

          <!-- Assignment & Role Settings -->
          <div class="bg-slate-50/50 dark:bg-slate-950/30 border border-slate-200/80 dark:border-slate-800 rounded-none p-4 sm:p-5 space-y-4 flex flex-col justify-between">
            <div class="space-y-4">
              <div class="flex items-center space-x-2 border-b border-slate-200/80 dark:border-slate-800 pb-2.5">
                <div class="h-6 w-6 rounded-none bg-[#EFF6FF] dark:bg-[#1E3A8A]/30 border border-[#BFDBFE] dark:border-[#1E3A8A]/50 flex items-center justify-center text-[#1E3A8A] dark:text-[#93C5FD] shrink-0">
                  <i data-lucide="briefcase" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
                </div>
                <h4 class="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">Assignment &amp; Role Settings</h4>
              </div>

              <div class="space-y-1.5">
                <label id="createDepartmentLabel" class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Assign Department</label>
                <select id="createDepartment" required aria-label="Assign Department" data-ud-variant="modal" class="border border-slate-200 dark:border-slate-700 rounded-none px-3 py-2 text-xs w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] transition cursor-pointer font-semibold">
                  <option value="">Choose department...</option>
                </select>
              </div>

              <div class="space-y-1.5">
                <label for="createPosition" class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Assign Designation / Position</label>
                <input type="text" id="createPosition" required placeholder="e.g. Senior Administrative Assistant" class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950/60 text-slate-800 dark:text-slate-200 rounded-none px-3 py-2 text-xs w-full focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] transition placeholder:text-slate-400">
              </div>

              <div class="space-y-1.5">
                <label id="createRoleLabel" class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">System Access Role</label>
                <select id="createRole" required aria-label="System Access Role" data-ud-variant="modal" class="border border-slate-200 dark:border-slate-700 rounded-none px-3 py-2 text-xs w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] transition cursor-pointer font-semibold">
                  <option value="">Choose system role...</option>
                </select>
              </div>
            </div>

            <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-none p-3 flex items-start gap-2.5 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              <i data-lucide="key-round" stroke-width="1.75" class="w-3.5 h-3.5 text-[#1E3A8A] dark:text-[#93C5FD] mt-0.5 shrink-0" aria-hidden="true"></i>
              <span>A temporary password and onboarding setup notice will be automatically generated and dispatched to the registered email address.</span>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 px-6 py-4 flex items-center justify-end gap-2.5 shrink-0">
        <button type="button" onclick="closeModal('createUserModal')" class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 px-4 py-2 rounded-none text-xs font-bold cursor-pointer transition">Cancel</button>
        <button type="submit" id="createSubmitBtn" class="bg-[#1E3A8A] hover:bg-[#1D4ED8] dark:bg-[#1E3A8A] dark:hover:bg-[#1D4ED8] border border-[#1E3A8A] dark:border-[#1E3A8A] text-white px-5 py-2 rounded-none text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/40">
          <i id="createSubmitSpinner" data-lucide="loader-2" stroke-width="1.75" class="w-3.5 h-3.5 animate-spin hidden" aria-hidden="true"></i>
          <i id="createSubmitIcon" data-lucide="user-plus" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
          <span id="createSubmitBtnText">Create Account &amp; Save</span>
        </button>
      </div>
    </form>
  </div>
</div>

<!-- VIEW PROFILE MODAL -->
<div id="viewModal" class="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto p-4 sm:p-6 opacity-0 pointer-events-none transition-all duration-300 bg-slate-900/70 backdrop-blur-sm">
  <div class="bg-white dark:bg-slate-900 rounded-none shadow-xl w-full max-w-lg max-h-[85vh] my-auto overflow-hidden flex flex-col transform scale-95 transition-all duration-300 border border-slate-200 dark:border-slate-800">
    <div class="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5 sm:px-6 sm:py-4 flex items-center justify-between shrink-0">
      <div class="flex items-center space-x-2.5">
        <span class="h-7 w-7 rounded-none bg-[#EFF6FF] dark:bg-[#1E3A8A]/30 border border-[#BFDBFE] dark:border-[#1E3A8A]/60 text-[#1E3A8A] dark:text-[#93C5FD] flex items-center justify-center shrink-0">
          <i data-lucide="id-card" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
        </span>
        <h3 class="font-bold text-sm tracking-tight text-slate-900 dark:text-slate-100 uppercase">Staff Profile Details</h3>
      </div>
      <button type="button" onclick="closeModal('viewModal')" class="p-1.5 rounded-none text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40 dark:focus-visible:ring-[#93C5FD]/40" aria-label="Close modal">
        <i data-lucide="x" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
      </button>
    </div>
    <div class="p-4 sm:p-6 space-y-5 flex-1 overflow-y-auto custom-scrollbar">
      <!-- Profile -->
      <div class="bg-slate-50/70 dark:bg-slate-800/40 p-5 rounded-none flex items-center space-x-4 mb-6 border border-slate-100 dark:border-slate-800">
        <div id="viewInitialsBox" class="h-16 w-16 rounded-none bg-[#EFF6FF] dark:bg-[#1E3A8A]/30 text-[#1E3A8A] dark:text-[#93C5FD] flex items-center justify-center font-bold text-xl border border-[#BFDBFE] dark:border-[#1E3A8A]/60 shrink-0 overflow-hidden relative">
          <span id="viewInitialsText">—</span>
          <img id="viewAvatarImg" src="" alt="Profile Photo" class="hidden w-full h-full object-cover">
        </div>
        <div class="flex-1 min-w-0 space-y-1">
          <h4 id="viewName" class="text-base font-bold text-slate-900 dark:text-slate-100 leading-snug truncate">—</h4>
          <p id="viewEmail" class="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">—</p>
          <div class="flex items-center flex-wrap gap-2 pt-0.5">
            <span id="viewRoleBadge" class="text-[10px] font-bold uppercase px-2 py-0.5 rounded-none border border-slate-200 dark:border-slate-700">—</span>
            <span id="viewStatusBadge" class="text-[10px] font-bold uppercase px-2 py-0.5 rounded-none border border-slate-200 dark:border-slate-700">—</span>
          </div>
        </div>
      </div>

      <!-- Info Details -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-5 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <span class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-0.5">Employee ID</span>
          <span id="viewEmpId" class="text-xs font-mono font-bold text-slate-800 dark:text-slate-100">—</span>
        </div>
        <div>
          <span class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-0.5">Contact Phone</span>
          <span id="viewPhone" class="text-xs font-semibold text-slate-800 dark:text-slate-100">—</span>
        </div>
        <div>
          <span class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-0.5">Department Assignment</span>
          <span id="viewDept" class="text-xs font-semibold text-slate-800 dark:text-slate-100 leading-snug block">—</span>
        </div>
        <div>
          <span class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-0.5">Official Designation</span>
          <span id="viewPosition" class="text-xs font-semibold text-slate-800 dark:text-slate-100 leading-snug block">—</span>
        </div>
        <div class="sm:col-span-2">
          <span class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-0.5">Profile Generated On</span>
          <span id="viewCreated" class="text-xs font-semibold text-slate-800 dark:text-slate-100">—</span>
        </div>
      </div>

      <!-- Compact Scope / Access Summary Strip -->
      <div id="viewScopeStrip" class="bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/70 rounded-none px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div class="flex items-center gap-2 min-w-0">
          <i data-lucide="globe" stroke-width="1.75" class="w-3.5 h-3.5 text-[#1E3A8A] dark:text-[#93C5FD] shrink-0" aria-hidden="true"></i>
          <span class="text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Scope</span>
          <span id="viewScopeSummary" class="font-bold text-slate-800 dark:text-slate-100 truncate">Department Scoped</span>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <span class="text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10px]">Access Tier</span>
          <span id="viewScopePrefix" class="font-mono font-bold text-[10px] px-2 py-0.5 rounded-none border border-[#BFDBFE] dark:border-[#1E3A8A]/60 bg-[#EFF6FF] dark:bg-[#1E3A8A]/30 text-[#1E3A8A] dark:text-[#93C5FD]">STF</span>
        </div>
      </div>

      <!-- System Permissions -->
      <div class="space-y-3">
        <div class="flex items-center space-x-2 text-slate-700 dark:text-slate-300">
          <i data-lucide="shield-check" stroke-width="1.75" class="w-3.5 h-3.5 text-[#1E3A8A] dark:text-[#93C5FD]" aria-hidden="true"></i>
          <span class="text-xs font-bold uppercase tracking-wider">Access Permissions Matrix</span>
        </div>
        <div id="viewPermissionsList" class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          <?php for ($sk = 0; $sk < 4; $sk++): ?>
          <div class="animate-pulse h-8 bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 rounded-none"></div>
          <?php endfor; ?>
        </div>
      </div>
    </div>
    <div class="bg-slate-50 dark:bg-slate-900/60 border-t border-slate-100 dark:border-slate-800 px-6 py-4 flex items-center justify-end shrink-0">
      <button type="button" onclick="closeModal('viewModal')" class="bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:border dark:border-slate-700 text-white px-5 py-2 rounded-none text-xs font-bold cursor-pointer transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40">Close Profile</button>
    </div>
  </div>
</div>

<!-- EDIT MODAL -->
<div id="editModal" class="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto p-4 sm:p-6 opacity-0 pointer-events-none transition-all duration-300 bg-slate-900/70 backdrop-blur-sm">
  <div class="bg-white dark:bg-slate-900 rounded-none shadow-xl w-full max-w-lg max-h-[85vh] my-auto overflow-hidden flex flex-col transform scale-95 transition-all duration-300 border border-slate-200 dark:border-slate-800">
    <div class="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5 sm:px-6 sm:py-4 flex items-center justify-between shrink-0">
      <div class="flex items-center space-x-2.5">
        <span class="h-7 w-7 rounded-none bg-[#EFF6FF] dark:bg-[#1E3A8A]/30 border border-[#BFDBFE] dark:border-[#1E3A8A]/60 text-[#1E3A8A] dark:text-[#93C5FD] flex items-center justify-center shrink-0">
          <i data-lucide="user-pen" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
        </span>
        <h3 class="font-bold text-sm tracking-tight text-slate-900 dark:text-slate-100 uppercase">Modify Staff Account</h3>
      </div>
      <button type="button" onclick="closeModal('editModal')" class="p-1.5 rounded-none text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40 dark:focus-visible:ring-[#93C5FD]/40" aria-label="Close modal">
        <i data-lucide="x" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
      </button>
    </div>
    <form id="editStaffForm" onsubmit="handleEditStaff(event)" class="flex flex-col flex-1 overflow-hidden">
      <input type="hidden" id="editEmpIdRef">

      <!-- Input fields container -->
      <div id="editFormFields" class="p-4 sm:p-6 space-y-4 flex-1 overflow-y-auto custom-scrollbar">
        <div class="grid grid-cols-1 gap-4">
          <!-- Name -->
          <div class="space-y-1.5">
            <label for="editName" class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Full Name</label>
            <input type="text" id="editName" required class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950/60 text-slate-800 dark:text-slate-200 rounded-none px-3 py-2.5 text-xs w-full focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] transition">
          </div>
          <!-- Email -->
          <div class="space-y-1.5">
            <label for="editEmail" class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Email Address</label>
            <input type="email" id="editEmail" required class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950/60 text-slate-800 dark:text-slate-200 rounded-none px-3 py-2.5 text-xs w-full focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] transition">
          </div>
          <!-- Phone -->
          <div class="space-y-1.5">
            <label for="editPhone" class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Contact Number</label>
            <input type="text" id="editPhone" required class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950/60 text-slate-800 dark:text-slate-200 rounded-none px-3 py-2.5 text-xs w-full focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] transition">
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <!-- Department -->
            <div class="space-y-1.5">
              <label id="editDeptLabel" class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Department</label>
              <select id="editDept" required aria-label="Department" data-ud-variant="modal" class="border border-slate-200 dark:border-slate-700 rounded-none px-3 py-2.5 text-xs w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] transition cursor-pointer">
                <option value="">Select Department...</option>
              </select>
            </div>
            <!-- Position -->
            <div class="space-y-1.5">
              <label id="editPositionLabel" class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Position</label>
              <select id="editPosition" required aria-label="Position" data-ud-variant="modal" class="border border-slate-200 dark:border-slate-700 rounded-none px-3 py-2.5 text-xs w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] transition cursor-pointer">
                <option value="">Select Position...</option>
              </select>
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <!-- Role -->
            <div class="space-y-1.5">
              <label id="editRoleLabel" class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">System Role</label>
              <select id="editRole" required aria-label="System Role" data-ud-variant="modal" class="border border-slate-200 dark:border-slate-700 rounded-none px-3 py-2.5 text-xs w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] transition cursor-pointer">
                <option value="">Select Role...</option>
              </select>
            </div>
            <!-- Status -->
            <div class="space-y-1.5">
              <label id="editStatusLabel" class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Access Status</label>
              <select id="editStatus" required aria-label="Access Status" data-ud-variant="modal" class="border border-slate-200 dark:border-slate-700 rounded-none px-3 py-2.5 text-xs w-full bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] transition cursor-pointer font-semibold">
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Pending">Pending</option>
                <option value="Locked">Locked</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- Reset Password Confirmation Sub-Pane -->
      <div id="resetPasswordPane" class="hidden p-6 space-y-5 text-center">
        <div class="h-12 w-12 rounded-none bg-rose-50 dark:bg-rose-950/60 border border-rose-100 dark:border-rose-900 flex items-center justify-center text-rose-600 dark:text-rose-400 mx-auto">
          <i data-lucide="triangle-alert" stroke-width="1.75" class="w-5 h-5" aria-hidden="true"></i>
        </div>
        <div class="space-y-2">
          <h4 class="font-bold text-sm text-slate-900 dark:text-slate-100">Reset User Credentials?</h4>
          <p id="resetConfirmMessage" class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Are you sure you want to reset the user's password?
          </p>
        </div>

        <!-- Action Buttons for Reset Password Confirm Pane -->
        <div id="resetConfirmButtons" class="flex items-center justify-center space-x-2 pt-2">
          <button type="button" onclick="cancelResetPassword()" class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 px-4 py-2 rounded-none text-xs font-bold transition cursor-pointer">Cancel</button>
          <button type="button" onclick="confirmResetPassword()" class="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-none text-xs font-bold transition shadow-2xs cursor-pointer">Confirm Reset</button>
        </div>

        <!-- OTP Input Field Container -->
        <div id="otpFieldContainer" class="hidden space-y-4 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div class="space-y-1.5">
            <label for="otpInput" class="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Enter Temporary 6-Digit OTP</label>
            <div class="flex justify-center items-center">
              <input type="text" id="otpInput" maxlength="6" placeholder="0 0 0 0 0 0" class="border border-slate-200 dark:border-slate-700 rounded-none px-4 py-2.5 text-center text-sm font-mono tracking-[0.4em] font-bold w-48 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-[#1E3A8A] dark:focus:border-[#93C5FD] transition">
            </div>
          </div>
          <p class="text-[10px] text-slate-500 dark:text-slate-400">An authorization code has been dispatched to the user's registered mailbox.</p>
          <div class="flex justify-center gap-2 pt-2">
            <button type="button" onclick="verifyOTP()" class="bg-[#1E3A8A] hover:bg-[#172554] text-white px-5 py-2.5 rounded-none text-xs font-medium transition shadow-2xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/40">Verify &amp; Reset</button>
            <button type="button" onclick="cancelResetPassword()" class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 px-5 py-2.5 rounded-none text-xs font-bold transition cursor-pointer">Close</button>
          </div>
        </div>
      </div>

      <!-- Main Edit Modal Footer -->
      <div id="editModalFooter" class="bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 px-6 py-4 flex items-center justify-between shrink-0">
        <!-- Reset Password Button on Left -->
        <button type="button" onclick="triggerResetPassword()" class="text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-transparent hover:border-rose-100 dark:hover:border-rose-900/60 px-4 py-2 rounded-none text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer">
          <i data-lucide="key-round" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
          <span>Reset Password</span>
        </button>
        <div class="flex items-center space-x-2">
          <button type="button" onclick="closeModal('editModal')" class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 px-4 py-2 rounded-none text-xs font-bold cursor-pointer transition">Cancel</button>
          <button type="submit" class="bg-[#1E3A8A] hover:bg-[#1D4ED8] dark:bg-[#1E3A8A] dark:hover:bg-[#1D4ED8] border border-[#1E3A8A] dark:border-[#1E3A8A] text-white px-4 py-2 rounded-none text-xs font-semibold cursor-pointer transition shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/40">Save Changes</button>
        </div>
      </div>
    </form>
  </div>
</div>

<!-- CONFIRM ARCHIVE USER MODAL -->
<div id="archiveModal" class="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto p-4 sm:p-6 opacity-0 pointer-events-none transition-all duration-300 bg-slate-900/70 backdrop-blur-sm">
  <div class="bg-white dark:bg-slate-900 rounded-none shadow-xl w-full max-w-md max-h-[85vh] my-auto overflow-y-auto transform scale-95 transition-all duration-300 border border-slate-200 dark:border-slate-800">
    <div class="p-6 space-y-4 text-center">
      <div class="h-14 w-14 rounded-none bg-amber-50 dark:bg-amber-950/60 border border-amber-100 dark:border-amber-900 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto shadow-2xs">
        <i data-lucide="triangle-alert" stroke-width="1.75" class="w-6 h-6" aria-hidden="true"></i>
      </div>
      <div class="space-y-1">
        <h3 class="text-base font-bold text-slate-900 dark:text-white tracking-tight">Archive User Account?</h3>
        <p id="archiveTargetUserName" class="text-xs font-bold text-[#1E3A8A] dark:text-[#93C5FD]">User Account</p>
      </div>
      <div class="bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 rounded-none p-3.5 text-left text-xs leading-relaxed text-amber-800 dark:text-amber-300 flex items-start gap-2.5">
        <i data-lucide="info" stroke-width="1.75" class="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" aria-hidden="true"></i>
        <span>Archiving this user profile will revoke active session access and soft-delete the user account across Civentral services.</span>
      </div>
      <div class="pt-2 flex items-center justify-end gap-2.5">
        <button type="button" onclick="closeModal('archiveModal')" class="w-1/2 py-2.5 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold rounded-none text-xs transition cursor-pointer">
          Cancel
        </button>
        <button type="button" onclick="confirmArchiveUser()" class="w-1/2 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-none text-xs transition shadow-2xs cursor-pointer flex items-center justify-center gap-1.5">
          <i data-lucide="archive" stroke-width="1.75" class="w-3.5 h-3.5" aria-hidden="true"></i>
          <span>Confirm Archive</span>
        </button>
      </div>
    </div>
  </div>
</div>

<!-- LOGIN HISTORY MODAL -->
<div id="historyModal" class="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto p-4 sm:p-6 opacity-0 pointer-events-none transition-all duration-300 bg-slate-900/70 backdrop-blur-sm">
  <div class="bg-white dark:bg-slate-900 rounded-none shadow-xl w-full max-w-xl max-h-[85vh] my-auto overflow-hidden flex flex-col transform scale-95 transition-all duration-300 border border-slate-200 dark:border-slate-800">
    <div class="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5 sm:px-6 sm:py-4 flex items-center justify-between shrink-0">
      <div class="flex items-center space-x-2.5">
        <span class="h-7 w-7 rounded-none bg-[#EFF6FF] dark:bg-[#1E3A8A]/30 border border-[#BFDBFE] dark:border-[#1E3A8A]/60 text-[#1E3A8A] dark:text-[#93C5FD] flex items-center justify-center shrink-0">
          <i data-lucide="history" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
        </span>
        <h3 class="font-bold text-sm tracking-tight text-slate-900 dark:text-slate-100 uppercase">Security Login Audit</h3>
      </div>
      <button type="button" onclick="closeModal('historyModal')" class="p-1.5 rounded-none text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40 dark:focus-visible:ring-[#93C5FD]/40" aria-label="Close modal">
        <i data-lucide="x" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>
      </button>
    </div>
    <div class="p-4 sm:p-6 space-y-4 flex-1 overflow-y-auto custom-scrollbar">
      <div class="space-y-1">
        <h4 id="historyStaffName" class="text-sm font-bold text-slate-900 dark:text-white">—</h4>
        <p class="text-xs text-slate-500 dark:text-slate-400">Security history audits log all credentials verification attempts across active terminal hubs.</p>
      </div>

      <div class="border border-slate-200/80 dark:border-slate-800 rounded-none overflow-hidden">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <th class="py-3 px-4">Date &amp; Time</th>
              <th class="py-3 px-4">IP Address</th>
              <th class="py-3 px-4">Device / Platform</th>
              <th class="py-3 px-4 text-right">Status</th>
            </tr>
          </thead>
          <tbody id="historyTableBody" class="divide-y divide-slate-150 dark:divide-slate-800 text-slate-600 dark:text-slate-300">
            <?php for ($sk = 0; $sk < 3; $sk++): ?>
            <tr class="animate-pulse">
              <td class="py-3 px-4"><div class="h-3 w-28 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
              <td class="py-3 px-4"><div class="h-3 w-24 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
              <td class="py-3 px-4"><div class="h-3 w-32 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
              <td class="py-3 px-4 text-right"><div class="h-5 w-16 bg-slate-200 dark:bg-slate-800 rounded-none ml-auto"></div></td>
            </tr>
            <?php endfor; ?>
          </tbody>
        </table>
      </div>
    </div>
    <div class="bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 px-6 py-4 flex items-center justify-end shrink-0">
      <button type="button" onclick="closeModal('historyModal')" class="bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 dark:border dark:border-slate-700 text-white px-5 py-2 rounded-none text-xs font-bold cursor-pointer transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]/40">Close Audit</button>
    </div>
  </div>
</div>

<?php
$udAssetRoot = __DIR__ . '/../../assets/js/usermanagement';
$udBase = $basePath ?? '../../';
?>
<script src="<?php echo $udBase; ?>assets/js/usermanagement/shared/toast.js?v=<?php echo filemtime($udAssetRoot . '/shared/toast.js'); ?>"></script>
<script src="<?php echo $udBase; ?>assets/js/usermanagement/user-directory/api.js?v=<?php echo filemtime($udAssetRoot . '/user-directory/api.js'); ?>"></script>
<script src="<?php echo $udBase; ?>assets/js/usermanagement/user-directory/ui.js?v=<?php echo filemtime($udAssetRoot . '/user-directory/ui.js'); ?>"></script>
<script src="<?php echo $udBase; ?>assets/js/usermanagement/user-directory/filters.js?v=<?php echo filemtime($udAssetRoot . '/user-directory/filters.js'); ?>"></script>
<script src="<?php echo $udBase; ?>assets/js/usermanagement/user-directory/modal.js?v=<?php echo filemtime($udAssetRoot . '/user-directory/modal.js'); ?>"></script>
<script src="<?php echo $udBase; ?>assets/js/usermanagement/user-directory/app.js?v=<?php echo filemtime($udAssetRoot . '/user-directory/app.js'); ?>"></script>

<?php include '../../includes/footer.php'; ?>
