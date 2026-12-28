window.civAudit = window.civAudit || {};
window.civAudit.userActivities = window.civAudit.userActivities || {};

window.civAudit.userActivities.api = {
  auditLogsData: [],
  availableDepartments: [],
  availableModules: [],

  async fetchAuditLogs() {
    const tbody = document.getElementById('auditTableBody');
    if (tbody) {
      tbody.innerHTML = Array.from({ length: 4 }).map(() => `
        <tr class="animate-pulse">
          <td class="py-3.5 px-4"><div class="h-3.5 w-16 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
          <td class="py-3.5 px-4"><div class="h-3 w-28 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
          <td class="py-3.5 px-4"><div class="h-3.5 w-32 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
          <td class="py-3.5 px-4"><div class="h-5 w-24 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
          <td class="py-3.5 px-4"><div class="h-3 w-44 bg-slate-100 dark:bg-slate-800/70 rounded-none"></div></td>
          <td class="py-3.5 px-4"><div class="h-3 w-20 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
          <td class="py-3.5 px-4 pr-5 text-center"><div class="h-5 w-16 bg-slate-200 dark:bg-slate-800 rounded-none mx-auto"></div></td>
        </tr>
      `).join('');
    }

    try {
      const response = await fetch('../../api/employee/audit-logs.php');
      const result = await response.json();

      if (result.status === 'success' && Array.isArray(result.data)) {
        const norm = typeof window.normalizeAuditLabel === 'function' ? window.normalizeAuditLabel : (s) => s;
        this.availableDepartments = result.departments || [];
        this.availableModules = result.modules || [];

        if (window.civAudit.userActivities.ui) {
          window.civAudit.userActivities.ui.populateFilterDropdowns();
        }

        const sortedLogs = typeof window.sortAuditLogsNewestFirst === 'function'
          ? window.sortAuditLogsNewestFirst(result.data, 'created_at', 'audit_id')
          : result.data;

        this.auditLogsData = sortedLogs.map((log) => {
          const userObj = log.users || {};
          const firstName = userObj.first_name || '';
          const lastName = userObj.last_name || '';
          const actorName = norm(`${firstName} ${lastName}`.trim() || userObj.email || 'System / Guest');

          const roleObj = userObj.roles || {};
          const roleName = norm(roleObj.role_name || 'Staff');
          const rolePrefix = roleObj.role_prefix || 'STF';

          let roleColor = 'gray';
          if (roleName.includes('Super') || rolePrefix === 'SADM') {
            roleColor = 'purple';
          } else if (roleName.includes('Admin') || rolePrefix.includes('ADM')) {
            roleColor = 'blue';
          }

          const deptName = norm(log.departments?.department_name || 'General Services');
          const moduleName = norm(log.modules?.module_name || 'System Portal');

          const rawDate = log.created_at || '';
          const dtObj = new Date(rawDate.includes('T') ? rawDate : rawDate.replace(' ', 'T') + '+08:00');
          const dateISO = rawDate.split(' ')[0] || '';

          const timePart = !Number.isNaN(dtObj.getTime())
            ? dtObj.toLocaleTimeString('en-US', { timeZone: 'Asia/Manila', hour: '2-digit', minute: '2-digit', hour12: true })
            : '';
          const datePart = !Number.isNaN(dtObj.getTime())
            ? dtObj.toLocaleDateString('en-US', { timeZone: 'Asia/Manila', month: 'short', day: 'numeric', year: 'numeric' })
            : (rawDate.split(' ')[0] || '');
          const dateTimeStr = timePart ? `${datePart} at ${timePart}` : datePart;

          let payloadObj = log.context_json;
          if (typeof payloadObj === 'string') {
            try { payloadObj = JSON.parse(payloadObj); } catch (e) {}
          }
          if (!payloadObj) {
            payloadObj = {
              actor: { id: log.actor_user_id, email: userObj.email || null },
              target: { table: log.target_table || 'audit_logs', id: log.target_id || log.audit_id },
              network: { ip: log.ip_address || '127.0.0.1', method: log.request_method || 'POST', uri: log.request_uri || '' }
            };
          }

          return {
            id: `#ACT-${log.audit_id}`,
            audit_id: log.audit_id,
            created_at: rawDate,
            date: dateISO,
            datePart: datePart,
            timePart: timePart,
            dateTimeStr: dateTimeStr,
            actor: actorName,
            role: roleName,
            roleColor: roleColor,
            department: deptName,
            module: moduleName,
            action: log.action || 'View',
            desc: norm(log.description || 'Operational action logged in system audit trail.'),
            ip: log.ip_address || '127.0.0.1',
            device: `${log.browser || 'Browser'} - ${log.operating_system || 'OS'}`,
            status: log.status || 'Success',
            payloadStr: JSON.stringify(payloadObj)
          };
        });

        if (window.civAudit.userActivities.filters) {
          window.civAudit.userActivities.filters.applyFilters();
        }
      } else {
        if (tbody) {
          tbody.innerHTML = `
            <tr>
              <td colspan="7" class="py-12 text-center text-rose-600 dark:text-rose-400 font-medium">
                <i data-lucide="alert-triangle" stroke-width="1.5" class="w-8 h-8 mx-auto mb-2.5"></i>
                <span class="block text-xs">Failed to load audit logs.</span>
              </td>
            </tr>
          `;
          if (typeof window.initAuditLucideIcons === 'function') window.initAuditLucideIcons(tbody);
        }
      }
    } catch (err) {
      console.error('Error fetching audit logs:', err);
      if (tbody) {
        tbody.innerHTML = `
          <tr>
            <td colspan="7" class="py-12 text-center text-rose-600 dark:text-rose-400 font-medium">
              <i data-lucide="wifi-off" stroke-width="1.5" class="w-8 h-8 mx-auto mb-2.5"></i>
              <span class="block text-xs">Connection error connecting to audit log server.</span>
            </td>
          </tr>
        `;
        if (typeof window.initAuditLucideIcons === 'function') window.initAuditLucideIcons(tbody);
      }
    }
  }
};
