    <?php
      $currentPage = basename($_SERVER['PHP_SELF']);

      $usermanagementPages = [
        'user-directory.php',
        'create-account.php',
        'account-status.php'
      ];

      $rolesmanagementPages = [
        'roles-management.php',
        'permissions.php',
        'module-management.php',
        'resource-management.php',
        'resourcemanagement.php',
        'action-management.php',
        'actionmanagement.php',
        'access-control.php'
      ];

      $departmentmanagementPages = [
        'departments.php'
      ];
      $citizenPages = [
        'citizen-directory.php',
        'citizen-account.php'
      ];
      $auditPages = [
        'user-activities.php',
        'login-history.php',
        'data-changes.php'
      ];

      $isSuperAdmin = !empty($headerUser['is_superadmin']) || !empty($headerUser['is_global_access']);
      $userGrantedRes = $headerUser['granted_resources'] ?? [];

      // Dynamic RBAC Permission Checker
      $hasResourceAccess = function($keywords) use ($isSuperAdmin, $userGrantedRes) {
          if ($isSuperAdmin) return true;
          if (empty($userGrantedRes)) return false;
          if (is_string($keywords)) $keywords = [$keywords];
          foreach ($userGrantedRes as $resName) {
              $resLower = strtolower($resName);
              foreach ($keywords as $kw) {
                  if (strpos($resLower, strtolower($kw)) !== false) return true;
              }
          }
          return false;
      };

      // Navigation Active State Class Generators matching Education Sidebar Rhythm
      $parentNavClass = function(bool $isActive) {
          return $isActive
              ? 'civ-nav-active bg-white dark:bg-slate-800 text-[#1E3A8A] dark:text-[#93C5FD] border border-[#BFDBFE]/80 dark:border-slate-700 font-bold shadow-xs'
              : 'hover:bg-white dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-[#1E3A8A] dark:hover:text-[#93C5FD] border border-transparent font-semibold';
      };

      $parentIconClass = function(bool $isActive) {
          return $isActive
              ? 'text-[#1E3A8A] dark:text-[#93C5FD]'
              : 'text-slate-500 dark:text-slate-400 group-hover:text-[#1E3A8A] dark:group-hover:text-[#93C5FD] transition';
      };

      $parentChevronClass = function(bool $isActive) {
          return $isActive ? 'rotate-180 text-[#1E3A8A] dark:text-[#93C5FD]' : '';
      };

      $childNavClass = function(bool $isActive) {
          return $isActive
              ? 'civ-subnav-active text-[#1E3A8A] dark:text-white font-bold bg-[#1E3A8A]/[0.07] dark:bg-slate-800/90 border-l-2 border-[#1E3A8A] dark:border-[#93C5FD] rounded-r-md'
              : 'text-slate-600 dark:text-slate-400 hover:text-[#1E3A8A] dark:hover:text-white hover:bg-black/[0.03] dark:hover:bg-white/[0.03] border-l-2 border-transparent rounded-r-md font-medium';
      };

      $childIconClass = function(bool $isActive) {
          return $isActive ? 'text-[#1E3A8A] dark:text-[#93C5FD]' : 'opacity-60 group-hover:opacity-85';
      };
    ?>

    <aside id="sidebar" aria-label="Main navigation" class="bg-[#EFF6FF] dark:bg-slate-900 text-slate-600 dark:text-slate-400 w-72 min-h-[calc(100vh-5rem)] flex flex-col justify-between transition-all duration-300 border-r border-[#BFDBFE]/70 dark:border-slate-800 sticky top-20 h-[calc(100vh-5rem)] z-30 shrink-0">

      <div class="flex flex-col h-full overflow-hidden">
        <nav aria-label="Sidebar modules" class="flex-1 px-3 py-4 space-y-1 overflow-y-auto custom-scrollbar">

          <div class="sidebar-divider px-1 pb-3 mb-2 border-b">
            <button type="button" onclick="toggleSidebar()" class="sidebar-collapse-btn w-full py-2 rounded-xl border flex items-center justify-center focus:outline-none transition cursor-pointer shadow-xs" title="Collapse Menu Panel" aria-label="Collapse menu panel" aria-expanded="true" aria-controls="sidebar">
              <i id="toggleArrow" data-lucide="chevron-left" stroke-width="1.75" class="w-4 h-4 shrink-0" aria-hidden="true"></i>
            </button>
          </div>

          <span class="sidebar-text text-[9px] font-bold tracking-widest text-slate-600 dark:text-slate-400 uppercase block px-3 mb-2">Main Controls</span>

          <a href="<?php echo $basePath ?? '../'; ?>pages/dashboard.php" class="flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs tracking-wide transition group cursor-pointer <?php echo $parentNavClass($currentPage == 'dashboard.php'); ?>">
            <i data-lucide="layout-dashboard" stroke-width="1.75" class="w-4 h-4 shrink-0 <?php echo $parentIconClass($currentPage == 'dashboard.php'); ?>" aria-hidden="true"></i>
            <span class="sidebar-text truncate">Dashboard Overview</span>
          </a>

          <?php
          $canAccessUserMgmt = $isSuperAdmin || $hasResourceAccess(['user directory', 'user account', 'users account', 'account status', 'user', 'account', 'employee']);
          if ($canAccessUserMgmt):
            $isUserMgmtActive = in_array($currentPage, $usermanagementPages);
          ?>
          <div class="space-y-1">
            <button type="button" onclick="toggleDropdown('userDropdown', 'userChevron')" aria-label="User Management menu" aria-expanded="<?php echo $isUserMgmtActive ? 'true' : 'false'; ?>" aria-controls="userDropdown" class="dropdown-btn w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs tracking-wide transition group cursor-pointer <?php echo $parentNavClass($isUserMgmtActive); ?>">
              <div class="flex items-center space-x-3">
                <i data-lucide="user-cog" stroke-width="1.75" class="w-4 h-4 shrink-0 <?php echo $parentIconClass($isUserMgmtActive); ?>" aria-hidden="true"></i>
                <span class="sidebar-text truncate">User Management</span>
              </div>
              <div class="dropdown-right">
                <i id="userChevron" data-lucide="chevron-down" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0 opacity-60 dropdown-chevron transition-transform duration-200 <?php echo $parentChevronClass($isUserMgmtActive); ?>" aria-hidden="true"></i>
              </div>
            </button>
            <div id="userDropdown" class="<?php echo $isUserMgmtActive ? 'is-open' : 'hidden'; ?> pl-8 pr-2 space-y-0.5 font-medium sidebar-submenu">
              <a href="<?php echo $basePath ?? '../'; ?>pages/usermanagement/user-directory.php" class="flex items-center space-x-2 px-3 py-2 text-[11px] transition group <?php echo $childNavClass($currentPage == 'user-directory.php'); ?>"><i data-lucide="user-pen" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0 <?php echo $childIconClass($currentPage == 'user-directory.php'); ?>" aria-hidden="true"></i> <span>User Directory</span></a>

              <?php if ($isSuperAdmin || $hasResourceAccess(['account status', 'status control', 'status'])): ?>
              <a href="<?php echo $basePath ?? '../'; ?>pages/usermanagement/account-status.php" class="flex items-center space-x-2 px-3 py-2 text-[11px] transition group <?php echo $childNavClass($currentPage == 'account-status.php'); ?>"><i data-lucide="user-check" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0 <?php echo $childIconClass($currentPage == 'account-status.php'); ?>" aria-hidden="true"></i> <span>Activate/Deactivate</span></a>
              <?php endif; ?>
            </div>
          </div>
          <?php endif; ?>

          <?php
          $canAccessRoleMgmt = $isSuperAdmin || $hasResourceAccess(['role', 'permission', 'module', 'resource', 'access control']);
          if ($canAccessRoleMgmt):
            $isRoleMgmtActive = in_array($currentPage, $rolesmanagementPages);
          ?>
          <div class="space-y-1">
            <button type="button" onclick="toggleDropdown('roleDropdown', 'roleChevron')" aria-label="Role and Permissions menu" aria-expanded="<?php echo $isRoleMgmtActive ? 'true' : 'false'; ?>" aria-controls="roleDropdown" class="dropdown-btn w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs tracking-wide transition group cursor-pointer <?php echo $parentNavClass($isRoleMgmtActive); ?>">
              <div class="flex items-center space-x-3">
                <i data-lucide="shield-check" stroke-width="1.75" class="w-4 h-4 shrink-0 <?php echo $parentIconClass($isRoleMgmtActive); ?>" aria-hidden="true"></i>
                <span class="sidebar-text truncate">Role & Permissions</span>
              </div>
              <div class="dropdown-right">
                <i id="roleChevron" data-lucide="chevron-down" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0 opacity-60 dropdown-chevron transition-transform duration-200 <?php echo $parentChevronClass($isRoleMgmtActive); ?>" aria-hidden="true"></i>
              </div>
            </button>
            <div id="roleDropdown" class="<?php echo $isRoleMgmtActive ? 'is-open' : 'hidden'; ?> pl-8 pr-2 space-y-0.5 font-medium sidebar-submenu">
              <?php if ($isSuperAdmin || $hasResourceAccess(['roles'])): ?>
              <a href="<?php echo $basePath ?? '../'; ?>pages/rolespermission/roles-management.php" class="flex items-center space-x-2 px-3 py-2 text-[11px] transition group <?php echo $childNavClass($currentPage == 'roles-management.php'); ?>"><i data-lucide="users" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0 <?php echo $childIconClass($currentPage == 'roles-management.php'); ?>" aria-hidden="true"></i> <span>Roles</span></a>
              <?php endif; ?>

              <?php if ($isSuperAdmin || $hasResourceAccess(['module management'])): ?>
              <a href="<?php echo $basePath ?? '../'; ?>pages/rolespermission/module-management.php" class="flex items-center space-x-2 px-3 py-2 text-[11px] transition group <?php echo $childNavClass($currentPage == 'module-management.php'); ?>"><i data-lucide="boxes" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0 <?php echo $childIconClass($currentPage == 'module-management.php'); ?>" aria-hidden="true"></i> <span>Module Management</span></a>
              <?php endif; ?>

              <?php if ($isSuperAdmin || $hasResourceAccess(['resource management'])): ?>
              <a href="<?php echo $basePath ?? '../'; ?>pages/rolespermission/resource-management.php" class="flex items-center space-x-2 px-3 py-2 text-[11px] transition group <?php echo $childNavClass(in_array($currentPage, ['resource-management.php', 'resourcemanagement.php'])); ?>"><i data-lucide="file-text" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0 <?php echo $childIconClass(in_array($currentPage, ['resource-management.php', 'resourcemanagement.php'])); ?>" aria-hidden="true"></i> <span>Resource Management</span></a>
              <?php endif; ?>

              <?php if ($isSuperAdmin || $hasResourceAccess(['action management'])): ?>
              <a href="<?php echo $basePath ?? '../'; ?>pages/rolespermission/action-management.php" class="flex items-center space-x-2 px-3 py-2 text-[11px] transition group <?php echo $childNavClass(in_array($currentPage, ['action-management.php', 'actionmanagement.php'])); ?>"><i data-lucide="zap" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0 <?php echo $childIconClass(in_array($currentPage, ['action-management.php', 'actionmanagement.php'])); ?>" aria-hidden="true"></i> <span>Action Management</span></a>
              <?php endif; ?>

              <?php if ($isSuperAdmin || $hasResourceAccess(['permission builder'])): ?>
              <a href="<?php echo $basePath ?? '../'; ?>pages/rolespermission/permissions.php" class="flex items-center space-x-2 px-3 py-2 text-[11px] transition group <?php echo $childNavClass($currentPage == 'permissions.php'); ?>"><i data-lucide="key" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0 <?php echo $childIconClass($currentPage == 'permissions.php'); ?>" aria-hidden="true"></i> <span>Permission Builder</span></a>
              <?php endif; ?>

              <?php if ($isSuperAdmin || $hasResourceAccess(['role permission matrix'])): ?>
              <a href="<?php echo $basePath ?? '../'; ?>pages/rolespermission/access-control.php" class="flex items-center space-x-2 px-3 py-2 text-[11px] transition group <?php echo $childNavClass($currentPage == 'access-control.php'); ?>"><i data-lucide="shield" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0 <?php echo $childIconClass($currentPage == 'access-control.php'); ?>" aria-hidden="true"></i> <span>Role Permission Matrix</span></a>
              <?php endif; ?>
            </div>
          </div>
          <?php endif; ?>

          <?php
          $canAccessDeptMgmt = $hasResourceAccess(['department', 'position', 'sitemap', 'department management']);
          if ($canAccessDeptMgmt):
            $isDeptMgmtActive = in_array($currentPage, $departmentmanagementPages);
          ?>
          <div class="space-y-1">
            <button type="button" onclick="toggleDropdown('deptDropdown', 'deptChevron')" aria-label="Department Management menu" aria-expanded="<?php echo $isDeptMgmtActive ? 'true' : 'false'; ?>" aria-controls="deptDropdown" class="dropdown-btn w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs tracking-wide transition group cursor-pointer <?php echo $parentNavClass($isDeptMgmtActive); ?>">
              <div class="flex items-center space-x-3">
                <i data-lucide="network" stroke-width="1.75" class="w-4 h-4 shrink-0 <?php echo $parentIconClass($isDeptMgmtActive); ?>" aria-hidden="true"></i>
                <span class="sidebar-text truncate">Department Management</span>
              </div>
              <div class="dropdown-right">
                <i id="deptChevron" data-lucide="chevron-down" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0 opacity-60 dropdown-chevron transition-transform duration-200 <?php echo $parentChevronClass($isDeptMgmtActive); ?>" aria-hidden="true"></i>
              </div>
            </button>
            <div id="deptDropdown" class="<?php echo $isDeptMgmtActive ? 'is-open' : 'hidden'; ?> pl-8 pr-2 space-y-0.5 font-medium sidebar-submenu">
              <a href="<?php echo $basePath ?? '../'; ?>pages/department/departments.php" class="flex items-center space-x-2 px-3 py-2 text-[11px] transition group <?php echo $childNavClass($currentPage == 'departments.php'); ?>"><i data-lucide="building-2" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0 <?php echo $childIconClass($currentPage == 'departments.php'); ?>" aria-hidden="true"></i> <span>Departments</span></a>
            </div>
          </div>
          <?php endif; ?>

          <?php
          $canAccessCitizenMgmt = $hasResourceAccess(['citizen', 'kyc', 'verification']);
          if ($canAccessCitizenMgmt):
            $isCitizenMgmtActive = in_array($currentPage, $citizenPages);
          ?>
          <div class="space-y-1">
            <button type="button" onclick="toggleDropdown('citizenDropdown', 'citizenChevron')" aria-label="Citizen Management menu" aria-expanded="<?php echo $isCitizenMgmtActive ? 'true' : 'false'; ?>" aria-controls="citizenDropdown" class="dropdown-btn w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs tracking-wide transition group cursor-pointer <?php echo $parentNavClass($isCitizenMgmtActive); ?>">
              <div class="flex items-center space-x-3">
                <i data-lucide="contact" stroke-width="1.75" class="w-4 h-4 shrink-0 <?php echo $parentIconClass($isCitizenMgmtActive); ?>" aria-hidden="true"></i>
                <span class="sidebar-text truncate">Citizen Management</span>
              </div>
              <div class="dropdown-right">
                <i id="citizenChevron" data-lucide="chevron-down" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0 opacity-60 dropdown-chevron transition-transform duration-200 <?php echo $parentChevronClass($isCitizenMgmtActive); ?>" aria-hidden="true"></i>
              </div>
            </button>
            <div id="citizenDropdown" class="<?php echo $isCitizenMgmtActive ? 'is-open' : 'hidden'; ?> pl-8 pr-2 space-y-0.5 font-medium sidebar-submenu">
              <?php if ($hasResourceAccess('citizen directory')): ?>
              <a href="<?php echo $basePath ?? '../'; ?>pages/citizen/citizen-directory.php" class="flex items-center space-x-2 px-3 py-2 text-[11px] transition group <?php echo $childNavClass($currentPage == 'citizen-directory.php'); ?>"><i data-lucide="id-card" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0 <?php echo $childIconClass($currentPage == 'citizen-directory.php'); ?>" aria-hidden="true"></i> <span>Citizen Directory</span></a>
              <?php endif; ?>

              <?php if ($hasResourceAccess(['citizen account', 'kyc', 'verification'])): ?>
              <a href="<?php echo $basePath ?? '../'; ?>pages/citizen/citizen-account.php" class="flex items-center space-x-2 px-3 py-2 text-[11px] transition group <?php echo $childNavClass($currentPage == 'citizen-account.php'); ?>"><i data-lucide="database" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0 <?php echo $childIconClass($currentPage == 'citizen-account.php'); ?>" aria-hidden="true"></i> <span>Citizen Account</span></a>
              <?php endif; ?>
            </div>
          </div>
          <?php endif; ?>

          <?php
          $canAccessAuditLogs = $hasResourceAccess(['audit', 'activity', 'log', 'change', 'history']);
          if ($canAccessAuditLogs):
            $isAuditLogsActive = in_array($currentPage, $auditPages);
          ?>
          <div class="space-y-1">
            <button type="button" onclick="toggleDropdown('auditDropdown', 'auditChevron')" aria-label="Audit Logs System menu" aria-expanded="<?php echo $isAuditLogsActive ? 'true' : 'false'; ?>" aria-controls="auditDropdown" class="dropdown-btn w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs tracking-wide transition group cursor-pointer <?php echo $parentNavClass($isAuditLogsActive); ?>">
              <div class="flex items-center space-x-3">
                <i data-lucide="history" stroke-width="1.75" class="w-4 h-4 shrink-0 <?php echo $parentIconClass($isAuditLogsActive); ?>" aria-hidden="true"></i>
                <span class="sidebar-text truncate">Audit Logs System</span>
              </div>
              <div class="dropdown-right">
                <i id="auditChevron" data-lucide="chevron-down" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0 opacity-60 dropdown-chevron transition-transform duration-200 <?php echo $parentChevronClass($isAuditLogsActive); ?>" aria-hidden="true"></i>
              </div>
            </button>
            <div id="auditDropdown" class="<?php echo $isAuditLogsActive ? 'is-open' : 'hidden'; ?> pl-8 pr-2 space-y-0.5 font-medium sidebar-submenu">
              <a href="<?php echo $basePath ?? '../'; ?>pages/audit/user-activities.php" class="flex items-center space-x-2 px-3 py-2 text-[11px] transition group <?php echo $childNavClass($currentPage == 'user-activities.php'); ?>"><i data-lucide="activity" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0 <?php echo $childIconClass($currentPage == 'user-activities.php'); ?>" aria-hidden="true"></i> <span>User Activities</span></a>
              <a href="<?php echo $basePath ?? '../'; ?>pages/audit/login-history.php" class="flex items-center space-x-2 px-3 py-2 text-[11px] transition group <?php echo $childNavClass($currentPage == 'login-history.php'); ?>"><i data-lucide="clock" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0 <?php echo $childIconClass($currentPage == 'login-history.php'); ?>" aria-hidden="true"></i> <span>Login History</span></a>
              <a href="<?php echo $basePath ?? '../'; ?>pages/audit/data-changes.php" class="flex items-center space-x-2 px-3 py-2 text-[11px] transition group <?php echo $childNavClass($currentPage == 'data-changes.php'); ?>"><i data-lucide="file-pen-line" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0 <?php echo $childIconClass($currentPage == 'data-changes.php'); ?>" aria-hidden="true"></i> <span>Data Changes</span></a>
            </div>
          </div>
          <?php endif; ?>
        </nav>

        <div class="p-4 border-t shrink-0 sidebar-footer">
          <a href="#" data-modal-target="logoutModal" onclick="openLogoutModal(event)" class="sidebar-logout-btn flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-bold tracking-wide transition group cursor-pointer">
            <i data-lucide="log-out" stroke-width="1.75" class="w-4 h-4 shrink-0" aria-hidden="true"></i>
            <span class="sidebar-text truncate">Logout</span>
          </a>
        </div>
      </div>
    </aside>

    <!-- Early Sidebar State Restoration & Lucide Init (prevents visible layout flash) -->
    <script>
      if (window.initLucideIcons) {
        window.initLucideIcons(document.getElementById('sidebar'));
      }
      (function() {
        try {
          if (localStorage.getItem('civentral_sidebar_collapsed') === 'true') {
            var sidebar = document.getElementById('sidebar');
            if (sidebar) {
              var prevTransition = sidebar.style.transition;
              sidebar.style.transition = 'none';

              var openMenus = sidebar.querySelectorAll('[id$="Dropdown"]:not(.hidden), .sidebar-submenu:not(.hidden)');
              window.lastOpenDropdownIds = Array.prototype.map.call(openMenus, function(el) { return el.id; }).filter(Boolean);
              if (window.lastOpenDropdownIds.length > 0) {
                window.lastOpenDropdownId = window.lastOpenDropdownIds[0];
              }

              sidebar.classList.remove('w-72');
              sidebar.classList.add('w-20');

              var arrow = document.getElementById('toggleArrow');
              if (arrow) {
                arrow.classList.add('rotate-180');
              }

              var sideLabels = sidebar.querySelectorAll('.sidebar-text:not([id$="Dropdown"]):not(.sidebar-submenu)');
              sideLabels.forEach(function(label) {
                label.classList.add('hidden');
              });

              var dropdownRights = sidebar.querySelectorAll('.dropdown-right');
              dropdownRights.forEach(function(right) {
                right.classList.add('hidden');
              });

              var dropdownButtons = sidebar.querySelectorAll('.dropdown-btn');
              dropdownButtons.forEach(function(btn) {
                btn.classList.remove('justify-between');
                btn.classList.add('justify-center');
                btn.setAttribute('aria-expanded', 'false');
              });

              var submenus = sidebar.querySelectorAll('[id$="Dropdown"], .sidebar-submenu');
              submenus.forEach(function(menu) {
                menu.classList.remove('is-open');
                menu.classList.add('hidden');
              });

              var collapseBtn = sidebar.querySelector('.sidebar-collapse-btn');
              if (collapseBtn) {
                collapseBtn.title = 'Expand Menu Panel';
                collapseBtn.setAttribute('aria-label', 'Expand menu panel');
                collapseBtn.setAttribute('aria-expanded', 'false');
              }

              window.isCollapsed = true;

              requestAnimationFrame(function() {
                requestAnimationFrame(function() {
                  if (sidebar) {
                    sidebar.style.transition = prevTransition;
                  }
                });
              });
            }
          }
        } catch (e) {}
      })();
    </script>
