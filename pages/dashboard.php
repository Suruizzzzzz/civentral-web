<?php
$basePath = '../';
require_once __DIR__ . '/../src/bootstrap.php';

\App\Middleware\AuthMiddleware::handle($basePath);

include '../includes/header.php';
include '../includes/sidebar.php';

$dashboardCssPath = __DIR__ . '/../assets/css/dashboard/dashboard.css';
$dashboardJsPath = __DIR__ . '/../assets/js/dashboard/dashboard.js';
$dashboardCssVer = file_exists($dashboardCssPath) ? filemtime($dashboardCssPath) : '1';
$dashboardJsVer = file_exists($dashboardJsPath) ? filemtime($dashboardJsPath) : '1';

$isDashboardSuperAdmin = !empty($headerUser['is_superadmin']) || !empty($headerUser['is_global_access']);
$userRoleLabel = trim((string)($headerUser['role'] ?? 'Staff'));
$userScopeLabel = $isDashboardSuperAdmin
  ? 'Global Scope'
  : (!empty($headerUser['department_name']) ? (string)$headerUser['department_name'] : 'Department Scope');

$departments = [
  [
    'title' => 'Citizen Information & Engagement',
    'description' => 'Centralized citizen profiles, civic directory records, and public engagement coordination.',
    'scopeNote' => 'Citizen records and engagement portal onboarding is queued for gateway activation.',
    'icon' => 'users',
    'href' => null,
    'status' => 'standby',
  ],
  [
    'title' => 'Permits & Licensing Management',
    'description' => 'Municipal permit processing, regulatory clearances, and business licensing workflows.',
    'scopeNote' => 'Permit workflow routing and regulatory clearance endpoints are in integration.',
    'icon' => 'file-check-2',
    'href' => null,
    'status' => 'standby',
  ],
  [
    'title' => 'Social Services Management',
    'description' => 'Welfare assistance intake, community aid tracking, and beneficiary case management.',
    'scopeNote' => 'Beneficiary intake and case-tracking modules are currently staged on standby.',
    'icon' => 'hand-heart',
    'href' => null,
    'status' => 'standby',
  ],
  [
    'title' => 'Health & Sanitation Management',
    'description' => 'Public health program monitoring, sanitation inspections, and clinic service records.',
    'scopeNote' => 'District clinic reporting and sanitation inspection connectors are being provisioned.',
    'icon' => 'heart-pulse',
    'href' => null,
    'status' => 'standby',
  ],
  [
    'title' => 'Education & Scholarship Management',
    'description' => 'Scholarship applications, scholar registry, renewals, grants, and partner school portal.',
    'scopeNote' => 'Active SSO gateway to the Education & Scholarship Management portal.',
    'icon' => 'graduation-cap',
    'href' => 'department-bridge.php?dept=education',
    'status' => 'live',
  ],
  [
    'title' => 'Disaster Risk Reduction (DRRM)',
    'description' => 'Preparedness coordination, incident response tracking, and district risk advisories.',
    'scopeNote' => 'Emergency advisory feeds and incident dispatch integration are in progress.',
    'icon' => 'shield-alert',
    'href' => null,
    'status' => 'standby',
  ],
  [
    'title' => 'Urban Planning, Zoning & Housing',
    'description' => 'Land-use zoning records, housing allocations, and municipal development reviews.',
    'scopeNote' => 'GIS zoning registry and housing allocation endpoints are scheduled for linking.',
    'icon' => 'map-pin',
    'href' => null,
    'status' => 'standby',
  ],
  [
    'title' => 'Revenue Collection & Treasury',
    'description' => 'Municipal billing, tax assessment collection, and treasury disbursement oversight.',
    'scopeNote' => 'Treasury assessment and revenue ledger bridge is awaiting SSO activation.',
    'icon' => 'landmark',
    'href' => null,
    'status' => 'standby',
  ],
  [
    'title' => 'Transport & Mobility Management',
    'description' => 'Traffic operations, transit routing coordination, and public mobility permitting.',
    'scopeNote' => 'Transit routing and mobility permitting subsystem is currently on standby.',
    'icon' => 'bus',
    'href' => null,
    'status' => 'standby',
  ],
  [
    'title' => 'Public Assets & Facilities Management',
    'description' => 'Municipal property inventory, facility scheduling, and infrastructure maintenance.',
    'scopeNote' => 'Asset registry and municipal facility booking integration is in progress.',
    'icon' => 'building-2',
    'href' => null,
    'status' => 'standby',
  ],
];

$totalDepartments = count($departments);
$liveDepartments = count(array_filter($departments, static fn(array $d): bool => $d['status'] === 'live'));
?>

    <link rel="stylesheet" href="../assets/css/dashboard/dashboard.css?v=<?php echo $dashboardCssVer; ?>">

    <main class="civ-dashboard-main flex-1 p-5 md:p-7 max-w-[1440px] mx-auto w-full space-y-6 overflow-y-auto">

      <!-- Minimalist Light/Dark-Adaptive Header Block -->
      <section class="civ-dash-header p-5 md:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4" aria-labelledby="dashboardWelcomeHeading">
        <div class="space-y-1.5">
          <h1 id="dashboardWelcomeHeading" class="civ-dash-title text-xl md:text-2xl font-bold tracking-tight leading-tight">
            Welcome, <?php echo htmlspecialchars($headerUser['full_name'] ?? 'User', ENT_QUOTES, 'UTF-8'); ?>
          </h1>
          <p class="civ-dash-subtitle text-xs max-w-2xl leading-relaxed">
            Central municipal console for coordinating departmental portals, role governance, and cross-district operations.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <span class="civ-scope-pill civ-scope-pill--neutral">
            <i data-lucide="shield-check" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>
            <span><?php echo htmlspecialchars($userRoleLabel, ENT_QUOTES, 'UTF-8'); ?></span>
          </span>
          <span class="civ-scope-pill civ-scope-pill--neutral">
            <i data-lucide="layers" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>
            <span><?php echo htmlspecialchars($userScopeLabel, ENT_QUOTES, 'UTF-8'); ?></span>
          </span>
          <span class="civ-scope-pill civ-scope-pill--live">
            <i data-lucide="check-circle-2" stroke-width="1.75" class="w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>
            <span><?php echo $totalDepartments; ?> Departments &middot; <?php echo $liveDepartments; ?> Live</span>
          </span>
        </div>
      </section>

      <!-- Departmental Gateways Section -->
      <section class="space-y-4" aria-labelledby="departmentGatewaysHeading">
        <div class="civ-section-bar pb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 id="departmentGatewaysHeading" class="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Departmental Gateways
          </h2>
          <span class="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
            Select a municipal portal to continue
          </span>
        </div>

        <div id="departmentGatewayGrid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          <?php foreach ($departments as $dept): ?>
            <?php
              $isLive = ($dept['status'] === 'live' && !empty($dept['href']));
              $cardTitle = htmlspecialchars($dept['title'], ENT_QUOTES, 'UTF-8');
              $cardDesc = htmlspecialchars($dept['description'], ENT_QUOTES, 'UTF-8');
              $cardNote = htmlspecialchars($dept['scopeNote'], ENT_QUOTES, 'UTF-8');
              $cardIcon = htmlspecialchars($dept['icon'], ENT_QUOTES, 'UTF-8');
            ?>
            <?php if ($isLive): ?>
              <a
                href="<?php echo htmlspecialchars($dept['href'], ENT_QUOTES, 'UTF-8'); ?>"
                target="_blank"
                rel="noopener noreferrer"
                class="civ-dept-card civ-dept-card--live group"
              >
                <div class="space-y-4">
                  <div class="flex items-start justify-between gap-3">
                    <div class="civ-dept-icon">
                      <i data-lucide="<?php echo $cardIcon; ?>" stroke-width="1.75" class="w-4 h-4 shrink-0" aria-hidden="true"></i>
                    </div>
                    <span class="civ-dept-badge civ-dept-badge--live">
                      <span class="civ-live-dot" aria-hidden="true"></span>
                      <span>Live</span>
                    </span>
                  </div>
                  <div class="space-y-1.5">
                    <h3 class="civ-dept-title text-sm font-bold tracking-tight leading-snug">
                      <?php echo $cardTitle; ?>
                    </h3>
                    <p class="civ-dept-desc text-xs leading-relaxed">
                      <?php echo $cardDesc; ?>
                    </p>
                  </div>
                </div>
                <div class="civ-dept-footer">
                  <span>Access Department</span>
                  <i data-lucide="arrow-right" stroke-width="1.75" class="civ-dept-arrow w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>
                </div>
              </a>
            <?php else: ?>
              <button
                type="button"
                data-dept-standby="true"
                data-dept-name="<?php echo $cardTitle; ?>"
                data-dept-note="<?php echo $cardNote; ?>"
                aria-haspopup="dialog"
                aria-expanded="false"
                class="civ-dept-card group"
              >
                <div class="space-y-4">
                  <div class="flex items-start justify-between gap-3">
                    <div class="civ-dept-icon">
                      <i data-lucide="<?php echo $cardIcon; ?>" stroke-width="1.75" class="w-4 h-4 shrink-0" aria-hidden="true"></i>
                    </div>
                    <span class="civ-dept-badge civ-dept-badge--standby">
                      <span>Standby</span>
                    </span>
                  </div>
                  <div class="space-y-1.5">
                    <h3 class="civ-dept-title text-sm font-bold tracking-tight leading-snug">
                      <?php echo $cardTitle; ?>
                    </h3>
                    <p class="civ-dept-desc text-xs leading-relaxed">
                      <?php echo $cardDesc; ?>
                    </p>
                  </div>
                </div>
                <div class="civ-dept-footer">
                  <span>Access Department</span>
                  <i data-lucide="arrow-right" stroke-width="1.75" class="civ-dept-arrow w-3.5 h-3.5 shrink-0" aria-hidden="true"></i>
                </div>
              </button>
            <?php endif; ?>
          <?php endforeach; ?>
        </div>
      </section>

    </main>

    <script src="../assets/js/dashboard/dashboard.js?v=<?php echo $dashboardJsVer; ?>"></script>

<?php include '../includes/footer.php'; ?>
