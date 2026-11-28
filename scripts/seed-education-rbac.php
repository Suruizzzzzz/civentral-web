<?php

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit('CLI execution only.');
}

require_once __DIR__ . '/../config/database.php';

/**
 * Idempotently seed Education modules, canonical resources, valid permissions,
 * and full Education grants for Education Scholarship Administrator (role_id = 4).
 */
function seedEducationRbac(\Database $db): array
{
    $pdo = $db->getPdo();
    $stats = [
        'modules_created' => 0,
        'resources_created' => 0,
        'permissions_created' => 0,
        'role4_grants_created' => 0,
    ];

    $canonicalActions = ['View', 'Create', 'Edit', 'Delete', 'Export', 'Approve', 'Reject'];
    $actionMap = [];

    foreach ($db->query("SELECT action_id, action_name FROM actions") ?: [] as $row) {
        $actionMap[strtoupper(trim((string) $row['action_name']))] = (int) $row['action_id'];
    }

    foreach ($canonicalActions as $actionName) {
        $key = strtoupper($actionName);
        if (!isset($actionMap[$key])) {
            $newActionId = $db->insert('actions', [
                'action_name' => $actionName,
                'status' => 'Active',
                'created_at' => date('Y-m-d H:i:s'),
            ]);
            $actionMap[$key] = (int) $newActionId;
        }
    }

    $catalog = [
        [
            'module_name' => 'Education Monitoring',
            'description' => 'Education & scholarship monitoring analytics and executive reports.',
            'resources' => [
                [
                    'name' => 'Monitoring Reports',
                    'route' => '/pages/education-scholarship/monitoring-reports.php',
                    'description' => 'Executive education monitoring dashboard and analytical reports.',
                    'actions' => ['View', 'Export'],
                ],
            ],
        ],
        [
            'module_name' => 'Scholarship Program',
            'description' => 'Manage scholarship programs, categories, eligibility requirements, periods, knowledge base, matching, and history.',
            'resources' => [
                [
                    'name' => 'Program Management',
                    'route' => '/pages/education-scholarship/scholarship-program/scholarship-program.php',
                    'description' => 'Create, configure, and export scholarship programs.',
                    'actions' => ['View', 'Create', 'Edit', 'Delete', 'Export'],
                ],
                [
                    'name' => 'Scholarship Categories',
                    'route' => '/pages/education-scholarship/scholarship-program/scholarship-categories.php',
                    'description' => 'Manage scholarship classifications and program categories.',
                    'actions' => ['View', 'Create', 'Edit', 'Delete'],
                ],
                [
                    'name' => 'Requirements & Eligibility',
                    'route' => '/pages/education-scholarship/scholarship-program/requirements-eligibility.php',
                    'description' => 'Configure eligibility criteria, qualification rules, and required documents.',
                    'actions' => ['View', 'Create', 'Edit', 'Delete'],
                ],
                [
                    'name' => 'Application Periods',
                    'route' => '/pages/education-scholarship/scholarship-program/application-periods.php',
                    'description' => 'Manage scholarship application open and close schedules.',
                    'actions' => ['View', 'Create', 'Edit', 'Delete'],
                ],
                [
                    'name' => 'Knowledge Base',
                    'route' => '/pages/education-scholarship/scholarship-program/knowledge-base.php',
                    'description' => 'Manage scholarship guidelines, FAQs, and public knowledge base articles.',
                    'actions' => ['View', 'Create', 'Edit', 'Delete'],
                ],
                [
                    'name' => 'Scholarship Matching Configuration',
                    'route' => '/pages/education-scholarship/scholarship-program/scholarship-matching-config.php',
                    'description' => 'Configure automated scholarship matching weights and criteria.',
                    'actions' => ['View', 'Edit'],
                ],
                [
                    'name' => 'Program History',
                    'route' => '/pages/education-scholarship/scholarship-program/program-history.php',
                    'description' => 'Review archived scholarship program cycles and historical records.',
                    'actions' => ['View', 'Export'],
                ],
            ],
        ],
        [
            'module_name' => 'Scholarship Applications',
            'description' => 'Manage scholarship application directory, review, SSC evaluation, decisions, certificates, post-approval, and reports.',
            'resources' => [
                [
                    'name' => 'Application Directory',
                    'route' => '/pages/education-scholarship/scholarship-application/application-directory.php',
                    'description' => 'Search and export submitted scholarship applications.',
                    'actions' => ['View', 'Export'],
                ],
                [
                    'name' => 'Application Review',
                    'route' => '/pages/education-scholarship/scholarship-application/application-review.php',
                    'description' => 'Screen applications, validate documents, and endorse or reject submissions.',
                    'actions' => ['View', 'Edit', 'Approve', 'Reject'],
                ],
                [
                    'name' => 'SSC Evaluation',
                    'route' => '/pages/education-scholarship/scholarship-application/ssc-evaluation.php',
                    'description' => 'Conduct Scholarship Screening Committee evaluations and recommendations.',
                    'actions' => ['View', 'Edit', 'Approve', 'Reject'],
                ],
                [
                    'name' => 'Application Decision',
                    'route' => '/pages/education-scholarship/scholarship-application/application-decision.php',
                    'description' => 'Issue final approval or rejection decisions for evaluated applications.',
                    'actions' => ['View', 'Approve', 'Reject'],
                ],
                [
                    'name' => 'Scholarship Certificate',
                    'route' => '/pages/education-scholarship/scholarship-application/scholarship-certificate.php',
                    'description' => 'Generate and export official scholarship award certificates.',
                    'actions' => ['View', 'Export'],
                ],
                [
                    'name' => 'Post-Approval',
                    'route' => '/pages/education-scholarship/scholarship-application/post-approval.php',
                    'description' => 'Track orientation, contract compliance, and post-approval onboarding.',
                    'actions' => ['View', 'Edit', 'Approve'],
                ],
                [
                    'name' => 'Application Reports',
                    'route' => '/pages/education-scholarship/scholarship-application/application-reports.php',
                    'description' => 'View and export scholarship application analytics and summaries.',
                    'actions' => ['View', 'Export'],
                ],
            ],
        ],
        [
            'module_name' => 'Scholarship Renewals',
            'description' => 'Manage scholar renewal directory, review, SSC renewal evaluation, certificates, and reports.',
            'resources' => [
                [
                    'name' => 'Renewal Directory',
                    'route' => '/pages/education-scholarship/renewal-application/renewal-directory.php',
                    'description' => 'Browse and export scholarship renewal submissions.',
                    'actions' => ['View', 'Export'],
                ],
                [
                    'name' => 'Renewal Review',
                    'route' => '/pages/education-scholarship/renewal-application/renewal-review.php',
                    'description' => 'Review renewal grades, requirements, and endorse or reject renewals.',
                    'actions' => ['View', 'Edit', 'Approve', 'Reject'],
                ],
                [
                    'name' => 'SSC Renewal Evaluation',
                    'route' => '/pages/education-scholarship/renewal-application/ssc-renewal-evaluation.php',
                    'description' => 'Conduct SSC evaluation for scholarship renewal applications.',
                    'actions' => ['View', 'Edit', 'Approve', 'Reject'],
                ],
                [
                    'name' => 'Renewal Certificate',
                    'route' => '/pages/education-scholarship/renewal-application/renewal-certificate.php',
                    'description' => 'Generate and export scholarship renewal certificates.',
                    'actions' => ['View', 'Export'],
                ],
                [
                    'name' => 'Renewal Reports',
                    'route' => '/pages/education-scholarship/renewal-application/renewal-reports.php',
                    'description' => 'View and export scholarship renewal analytics and reports.',
                    'actions' => ['View', 'Export'],
                ],
            ],
        ],
        [
            'module_name' => 'Scholarship Grants',
            'description' => 'Manage scholarship grant budgets, applications, review, payroll, disbursement, releases, and reports.',
            'resources' => [
                [
                    'name' => 'Budget Allocation',
                    'route' => '/pages/education-scholarship/scholarship-grant/budget-allocation.php',
                    'description' => 'Allocate, approve, and track scholarship grant budgets.',
                    'actions' => ['View', 'Create', 'Edit', 'Delete', 'Export', 'Approve'],
                ],
                [
                    'name' => 'Grant Applications',
                    'route' => '/pages/education-scholarship/scholarship-grant/grant-applications.php',
                    'description' => 'Manage and export student grant applications.',
                    'actions' => ['View', 'Create', 'Edit', 'Export', 'Approve', 'Reject'],
                ],
                [
                    'name' => 'Grant Review',
                    'route' => '/pages/education-scholarship/scholarship-grant/grant-review.php',
                    'description' => 'Validate grant requirements and approve or reject grant requests.',
                    'actions' => ['View', 'Edit', 'Export', 'Approve', 'Reject'],
                ],
                [
                    'name' => 'Payroll',
                    'route' => '/pages/education-scholarship/scholarship-grant/payroll-processing.php',
                    'description' => 'Prepare, edit, approve, and export scholar grant payroll batches.',
                    'actions' => ['View', 'Create', 'Edit', 'Delete', 'Export', 'Approve'],
                ],
                [
                    'name' => 'Disbursement',
                    'route' => '/pages/education-scholarship/scholarship-grant/disbursement-voucher.php',
                    'description' => 'Manage and approve grant disbursement vouchers.',
                    'actions' => ['View', 'Create', 'Edit', 'Delete', 'Export', 'Approve'],
                ],
                [
                    'name' => 'Grant Releases',
                    'route' => '/pages/education-scholarship/scholarship-grant/grant-release.php',
                    'description' => 'Manage scheduled grant releases and beneficiary release notifications.',
                    'actions' => ['View', 'Create', 'Edit', 'Export', 'Approve'],
                ],
                [
                    'name' => 'Grant Reports',
                    'route' => '/pages/education-scholarship/scholarship-grant/grant-reports.php',
                    'description' => 'View and export scholarship grant financial and release reports.',
                    'actions' => ['View', 'Export'],
                ],
            ],
        ],
        [
            'module_name' => 'Scholarship Student Registry',
            'description' => 'Manage official scholar registry and active beneficiary profiles.',
            'resources' => [
                [
                    'name' => 'Scholar Registry',
                    'route' => '/pages/education-scholarship/student-registry/scholar-registry.php',
                    'description' => 'Maintain active and historical scholar records.',
                    'actions' => ['View', 'Create', 'Edit', 'Delete', 'Export'],
                ],
            ],
        ],
        [
            'module_name' => 'Scholarship Partner School Database',
            'description' => 'Manage accredited partner schools and institutional records.',
            'resources' => [
                [
                    'name' => 'Partner School Registry',
                    'route' => '/pages/education-scholarship/partner-school-database/partner-school-registry.php',
                    'description' => 'Maintain accredited partner schools and campus profiles.',
                    'actions' => ['View', 'Create', 'Edit', 'Delete', 'Export'],
                ],
            ],
        ],
    ];

    $role4Exists = !empty($db->query("SELECT role_id FROM roles WHERE role_id = 4 LIMIT 1"));
    $grantedByUser = $db->query("SELECT user_id FROM users WHERE user_id = 1 LIMIT 1");
    $grantedBy = !empty($grantedByUser) ? 1 : null;

    $pdo->beginTransaction();

    try {
        foreach ($catalog as $moduleDef) {
            $modRows = $db->query(
                "SELECT module_id, status FROM modules WHERE LOWER(module_name) = LOWER(:name) LIMIT 1",
                ['name' => $moduleDef['module_name']]
            );

            if (!empty($modRows)) {
                $moduleId = (int) $modRows[0]['module_id'];
                if (($modRows[0]['status'] ?? '') !== 'Active') {
                    $db->update('modules', ['status' => 'Active'], ['module_id' => $moduleId]);
                }
            } else {
                $moduleId = (int) $db->insert('modules', [
                    'module_name' => $moduleDef['module_name'],
                    'description' => $moduleDef['description'],
                    'status' => 'Active',
                ]);
                $stats['modules_created']++;
            }

            foreach ($moduleDef['resources'] as $resDef) {
                $resRows = $db->query(
                    "SELECT resource_id, status FROM resources WHERE LOWER(resource_name) = LOWER(:name) OR resource_route = :route LIMIT 1",
                    ['name' => $resDef['name'], 'route' => $resDef['route']]
                );

                if (!empty($resRows)) {
                    $resourceId = (int) $resRows[0]['resource_id'];
                    if (($resRows[0]['status'] ?? '') !== 'Active') {
                        $db->update('resources', ['status' => 'Active'], ['resource_id' => $resourceId]);
                    }
                } else {
                    $resourceId = (int) $db->insert('resources', [
                        'module_id' => $moduleId,
                        'resource_name' => $resDef['name'],
                        'resource_route' => $resDef['route'],
                        'description' => $resDef['description'],
                        'status' => 'Active',
                    ]);
                    $stats['resources_created']++;
                }

                foreach ($resDef['actions'] as $actionName) {
                    $actionId = $actionMap[strtoupper($actionName)] ?? null;
                    if (!$actionId) {
                        continue;
                    }

                    $permRows = $db->query(
                        "SELECT permission_id, status FROM permissions WHERE resource_id = :rid AND action_id = :aid LIMIT 1",
                        ['rid' => $resourceId, 'aid' => $actionId]
                    );

                    if (!empty($permRows)) {
                        $permissionId = (int) $permRows[0]['permission_id'];
                        if (($permRows[0]['status'] ?? '') !== 'Active') {
                            $db->update('permissions', ['status' => 'Active'], ['permission_id' => $permissionId]);
                        }
                    } else {
                        $permKey = "res_{$resourceId}_act_{$actionId}";
                        $db->exec(
                            "INSERT IGNORE INTO permissions (resource_id, action_id, permission_key, status) VALUES (:rid, :aid, :pkey, 'Active')",
                            ['rid' => $resourceId, 'aid' => $actionId, 'pkey' => $permKey]
                        );
                        $createdPerm = $db->query(
                            "SELECT permission_id FROM permissions WHERE resource_id = :rid AND action_id = :aid LIMIT 1",
                            ['rid' => $resourceId, 'aid' => $actionId]
                        );
                        $permissionId = (int) ($createdPerm[0]['permission_id'] ?? 0);
                        if ($permissionId > 0) {
                            $stats['permissions_created']++;
                        }
                    }

                    if ($role4Exists && $permissionId > 0) {
                        $rpExists = $db->query(
                            "SELECT role_permission_id FROM role_permissions WHERE role_id = 4 AND permission_id = :pid LIMIT 1",
                            ['pid' => $permissionId]
                        );
                        if (empty($rpExists)) {
                            $db->insert('role_permissions', [
                                'role_id' => 4,
                                'permission_id' => $permissionId,
                                'granted_by' => $grantedBy,
                                'granted_at' => date('Y-m-d H:i:s'),
                            ]);
                            $stats['role4_grants_created']++;
                        }
                    }
                }
            }
        }

        $pdo->commit();
    } catch (\Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }

    return $stats;
}

try {
    /** @var \Database $db */
    global $db;
    $stats = seedEducationRbac($db);
    echo json_encode(['status' => 'success', 'stats' => $stats], JSON_PRETTY_PRINT) . PHP_EOL;
} catch (\Throwable $e) {
    fwrite(STDERR, 'Seed failed: ' . $e->getMessage() . PHP_EOL);
    exit(1);
}
