// ACCOUNT STATUS DATA API

var accountUsers = [];
window.activeStatusTab = 'all';
window.pendingActionUser = null;

// FETCH ALL USERS FROM Database API
async function fetchAccountStatusUsers() {
  const tbody = document.getElementById('statusTableBody');
  if (tbody) {
    tbody.innerHTML = Array.from({ length: 4 }).map(() => `
      <tr class="animate-pulse">
        <td class="py-3.5 px-4 flex items-center gap-3"><div class="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-none shrink-0"></div><div class="space-y-1.5"><div class="h-3.5 w-36 bg-slate-200 dark:bg-slate-800 rounded-none"></div><div class="h-2.5 w-28 bg-slate-100 dark:bg-slate-800/70 rounded-none"></div></div></td>
        <td class="py-3.5 px-4"><div class="h-5 w-20 bg-slate-200 dark:bg-slate-800 rounded-none"></div></td>
        <td class="py-3.5 px-4 space-y-1"><div class="h-3 w-28 bg-slate-200 dark:bg-slate-800 rounded-none"></div><div class="h-2.5 w-16 bg-slate-100 dark:bg-slate-800/70 rounded-none"></div></td>
        <td class="py-3.5 px-4 text-right"><div class="flex justify-end gap-1.5"><div class="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-none"></div><div class="h-8 w-8 bg-slate-200 dark:bg-slate-800 rounded-none"></div></div></td>
      </tr>
    `).join('');
  }

  try {
    const response = await fetch('../../api/employee/users.php');
    const result = await response.json();

    if (result.status === 'success' && Array.isArray(result.data)) {
      accountUsers = result.data.map(u => {
        const firstName = u.first_name || '';
        const lastName = u.last_name || '';
        const name = `${firstName} ${lastName}`.trim() || u.email || 'System User';
        const initials = ((firstName[0] || '') + (lastName[0] || '')).toUpperCase() || 'SU';
        
        const normalizeLabel = typeof window.normalizeAccountLabel === 'function'
          ? window.normalizeAccountLabel
          : (v) => String(v ?? '').trim();
        const dept = normalizeLabel(u.positions?.departments?.department_name || 'General Services') || 'General Services';
        const position = normalizeLabel(u.positions?.position_name || 'Staff Member') || 'Staff Member';
        const role = normalizeLabel(u.roles?.role_name || 'Staff') || 'Staff';
        
        let lastLogin = 'Never';
        if (Array.isArray(u.login_history) && u.login_history.length > 0) {
          const lastEntry = u.login_history[u.login_history.length - 1];
          lastLogin = lastEntry.login_time || 'Never';
        } else if (u.created_at) {
          lastLogin = u.created_at.replace('T', ' ').substring(0, 16);
        }

        // Map status
        let userStatus = u.status || 'Active';
        if (userStatus === 'Inactive') userStatus = 'Deactivated';

        return {
          db_id: u.user_id,
          id: u.employee_id || `EMP-${u.user_id}`,
          name: name,
          email: u.email,
          dept: dept,
          position: position,
          role: role,
          status: userStatus,
          profile_picture: u.profile_picture || null,
          initials: initials,
          lastLogin: lastLogin,
          failedAttempts: parseInt(u.failed_attempts || 0)
        };
      });

      if (typeof updateCounts === 'function') updateCounts();
      if (typeof filterAndSearch === 'function') filterAndSearch();
    } else {
      if (tbody) {
        tbody.innerHTML = `
          <tr>
            <td colspan="4" class="px-6 py-12 text-center text-rose-600 dark:text-rose-400 font-semibold">
              <i data-lucide="triangle-alert" stroke-width="1.75" class="w-7 h-7 mb-2.5 mx-auto block" aria-hidden="true"></i>
              Failed to load user accounts from database.
            </td>
          </tr>
        `;
        if (window.initLucideIcons) window.initLucideIcons(tbody);
      }
    }
  } catch (error) {
    console.error('Error fetching users:', error);
    if (tbody) {
      tbody.innerHTML = `
        <tr>
          <td colspan="4" class="px-6 py-12 text-center text-rose-600 dark:text-rose-400 font-semibold">
            <i data-lucide="wifi-off" stroke-width="1.75" class="w-7 h-7 mb-2.5 mx-auto block" aria-hidden="true"></i>
            Connection error fetching user status records.
          </td>
        </tr>
      `;
      if (window.initLucideIcons) window.initLucideIcons(tbody);
    }
  }
}

// UPDATE USER STATUS VIA API
async function updateUserStatusAPI(userId, newStatus, failedAttempts = null) {
  const user = accountUsers.find(u => u.id === userId || u.db_id === userId);
  if (!user) return false;

  const payload = {
    user_id: user.db_id,
    status: newStatus
  };
  if (failedAttempts !== null) {
    payload.failed_attempts = failedAttempts;
  }

  try {
    const response = await fetch('../../api/employee/users.php', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const res = await response.json();
    if (res.status === 'success') {
      user.status = newStatus;
      if (failedAttempts !== null) user.failedAttempts = failedAttempts;
      if (typeof updateCounts === 'function') updateCounts();
      if (typeof filterAndSearch === 'function') filterAndSearch();
      return true;
    } else {
      if (typeof showToast === 'function') showToast(res.message || 'Error updating account status.', true);
      return false;
    }
  } catch (err) {
    console.error('API Error:', err);
    if (typeof showToast === 'function') showToast('Network error updating account status.', true);
    return false;
  }
}
