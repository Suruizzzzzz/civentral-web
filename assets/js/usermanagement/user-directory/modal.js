// USER DIRECTORY MODALS

function dismissAllUserDirectoryPopovers() {
  if (typeof window.hideUserDirectoryPopover === 'function') window.hideUserDirectoryPopover();
  ['udActionFloatingPopover', 'mmActionFloatingPopover', 'rmActionFloatingPopover', 'asActionFloatingPopover'].forEach((pid) => {
    const popEl = document.getElementById(pid);
    if (popEl && popEl.classList) {
      popEl.classList.remove('opacity-100', 'translate-y-0');
      popEl.classList.add('opacity-0', 'translate-y-1', 'hidden');
    }
  });
}

// MODAL CONTROL HELPERS
function openModal(id) {
  if (!id || typeof id !== 'string') return;
  dismissAllUserDirectoryPopovers();
  const modal = document.getElementById(id);
  if (!modal || !modal.classList) return;
  modal.classList.remove('opacity-0', 'pointer-events-none');
  modal.classList.add('opacity-100', 'pointer-events-auto');
  const card = typeof modal.querySelector === 'function' ? modal.querySelector('.transform') : null;
  if (card && card.classList) {
    card.classList.remove('scale-95');
    card.classList.add('scale-100');
  }
}

function closeModal(id) {
  if (typeof window.closeAllUserDirectoryDropdowns === 'function') {
    window.closeAllUserDirectoryDropdowns();
  }
  if (!id || typeof id !== 'string') return;
  const modal = document.getElementById(id);
  if (!modal || !modal.classList) return;
  modal.classList.remove('opacity-100', 'pointer-events-auto');
  modal.classList.add('opacity-0', 'pointer-events-none');
  const card = typeof modal.querySelector === 'function' ? modal.querySelector('.transform') : null;
  if (card && card.classList) {
    card.classList.remove('scale-100');
    card.classList.add('scale-95');
  }
}

window.udOpenModal = openModal;
window.udCloseModal = closeModal;
window.openModal = openModal;
window.closeModal = closeModal;

// VIEW PROFILE MODAL
function openViewModal(userId) {
  const user = systemUsers.find(u => u.user_id === userId);
  if (!user) return;

  const rawFullName = typeof getUserFullName === 'function' ? getUserFullName(user) : '';
  const fullName = (rawFullName && rawFullName.trim()) ? rawFullName.trim() : '—';
  const rawInitials = typeof getUserInitials === 'function' ? getUserInitials(user) : '';
  const initials = (rawInitials && rawInitials.trim()) ? rawInitials.trim() : '—';
  const rawRoleName = (user.roles && user.roles.role_name) ? user.roles.role_name : (user.role || 'Staff');
  const roleName = (typeof window.normalizeUserRoleLabel === 'function')
    ? (window.normalizeUserRoleLabel(rawRoleName) || 'Staff')
    : rawRoleName;
  const rawPosName = (user.positions && user.positions.position_name) ? user.positions.position_name : 'Unassigned';
  const posName = (typeof window.normalizeUserRoleLabel === 'function')
    ? (window.normalizeUserRoleLabel(rawPosName) || 'Unassigned')
    : rawPosName;
  const rawDeptName = (user.positions && user.positions.departments && user.positions.departments.department_name)
    ? user.positions.departments.department_name
    : (user.department_name || 'Unassigned');
  const deptName = (typeof window.normalizeUserRoleLabel === 'function')
    ? (window.normalizeUserRoleLabel(rawDeptName) || 'Unassigned')
    : rawDeptName;

  const elName = document.getElementById('viewName');
  const elEmail = document.getElementById('viewEmail');
  const elEmpId = document.getElementById('viewEmpId');
  const elPhone = document.getElementById('viewPhone');
  const elDept = document.getElementById('viewDept');
  const elPos = document.getElementById('viewPosition');
  const elCreated = document.getElementById('viewCreated');

  if (elName) elName.innerText = fullName;
  if (elEmail) elEmail.innerText = user.email || '—';
  if (elEmpId) elEmpId.innerText = user.employee_id || '—';
  if (elPhone) elPhone.innerText = user.mobile_number || '—';
  if (elDept) elDept.innerText = deptName;
  if (elPos) elPos.innerText = posName;
  if (elCreated) elCreated.innerText = user.created_at ? user.created_at.split('T')[0] : '—';

  const imgEl = document.getElementById('viewAvatarImg');
  const textEl = document.getElementById('viewInitialsText');

  if (user.profile_picture && user.profile_picture !== 'default-avatar.png') {
    if (imgEl && textEl) {
      let pic = user.profile_picture;
      if (!pic.startsWith('http') && !pic.startsWith('data:')) {
        const bPath = window.civentralBasePath || '../../';
        pic = bPath + pic.replace(/^\/+/, '');
      }
      imgEl.src = pic;
      imgEl.classList.remove('hidden');
      textEl.classList.add('hidden');
    }
  } else {
    if (imgEl && textEl) {
      imgEl.classList.add('hidden');
      textEl.classList.remove('hidden');
      textEl.innerText = initials;
    }
  }

  const roleBadge = document.getElementById('viewRoleBadge');
  if (roleBadge) {
    roleBadge.innerText = roleName;
    roleBadge.className = "text-[10px] font-bold uppercase px-2 py-0.5 rounded-none border ";
    if (roleName === 'Super Admin' || roleName === 'Super Administrator' || roleName === 'Superadmin') roleBadge.classList.add('bg-purple-50', 'text-purple-700', 'border-purple-200', 'dark:bg-purple-950/40', 'dark:text-purple-300', 'dark:border-purple-800/60');
    else if (roleName.includes('Admin')) roleBadge.classList.add('bg-blue-50', 'text-blue-700', 'border-blue-200', 'dark:bg-blue-950/40', 'dark:text-blue-300', 'dark:border-blue-800/60');
    else roleBadge.classList.add('bg-slate-50', 'text-slate-600', 'border-slate-200', 'dark:bg-slate-800', 'dark:text-slate-300', 'dark:border-slate-700');
  }

  const statusBadge = document.getElementById('viewStatusBadge');
  if (statusBadge) {
    const statusText = user.status || 'Active';
    statusBadge.innerText = statusText;
    statusBadge.className = "text-[10px] font-bold uppercase px-2 py-0.5 rounded-none border ";
    if (statusText === 'Active') {
      statusBadge.classList.add('bg-emerald-50', 'text-emerald-700', 'border-emerald-200', 'dark:bg-emerald-950/50', 'dark:text-emerald-300', 'dark:border-emerald-800/60');
    } else if (statusText === 'Pending' || statusText === 'Locked') {
      statusBadge.classList.add('bg-amber-50', 'text-amber-700', 'border-amber-200', 'dark:bg-amber-950/50', 'dark:text-amber-300', 'dark:border-amber-800/60');
    } else {
      statusBadge.classList.add('bg-rose-50', 'text-rose-700', 'border-rose-200', 'dark:bg-rose-950/50', 'dark:text-rose-300', 'dark:border-rose-800/60');
    }
  }

  const scopeSummaryEl = document.getElementById('viewScopeSummary');
  const scopePrefixEl = document.getElementById('viewScopePrefix');
  const isGlobal = !!(user.roles && user.roles.is_global_access);
  if (scopeSummaryEl) {
    scopeSummaryEl.innerText = isGlobal
      ? 'Global Cross-Department Access'
      : `Scoped to ${deptName}`;
  }
  if (scopePrefixEl) {
    scopePrefixEl.innerText = (user.roles && user.roles.role_prefix) ? user.roles.role_prefix : 'STF';
  }

  const permList = document.getElementById('viewPermissionsList');
  if (permList) {
    permList.innerHTML = `
      <div class="flex items-center space-x-2 bg-slate-50 dark:bg-slate-800/50 p-2 border border-slate-100 dark:border-slate-700/60 rounded-none">
        <i data-lucide="check-circle-2" stroke-width="1.75" class="w-3.5 h-3.5 text-emerald-500 shrink-0" aria-hidden="true"></i>
        <span class="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Employee Role Access Granted</span>
      </div>
      <div class="flex items-center space-x-2 bg-slate-50 dark:bg-slate-800/50 p-2 border border-slate-100 dark:border-slate-700/60 rounded-none">
        <i data-lucide="check-circle-2" stroke-width="1.75" class="w-3.5 h-3.5 text-emerald-500 shrink-0" aria-hidden="true"></i>
        <span class="text-[11px] font-semibold text-slate-600 dark:text-slate-300">${isGlobal ? 'Global Access Scope' : 'Department Access Scope'}</span>
      </div>
    `;
    if (window.initLucideIcons) window.initLucideIcons(permList);
  }

  const viewModalEl = document.getElementById('viewModal');
  if (viewModalEl && window.initLucideIcons) window.initLucideIcons(viewModalEl);

  openModal('viewModal');
}

// EDIT STAFF ACCOUNT MODAL
function openEditModal(userId) {
  const isSuperAdmin = currentUserScope ? !!currentUserScope.is_superadmin : false;
  const grantedActions = currentUserScope ? (currentUserScope.granted_actions || []) : [];
  const canEdit = isSuperAdmin || grantedActions.includes('EDIT');

  if (!canEdit) {
    if (typeof showToast === 'function') showToast('Forbidden. View-only access level cannot modify user accounts.', true);
    return;
  }

  const user = systemUsers.find(u => u.user_id === userId);
  if (!user) return;

  const fullName = typeof getUserFullName === 'function' ? getUserFullName(user) : '';

  document.getElementById('editEmpIdRef').value = user.user_id;
  document.getElementById('editName').value = fullName;
  document.getElementById('editEmail').value = user.email;
  document.getElementById('editPhone').value = user.mobile_number || '';
  
  let currentDeptId = '';
  let currentDeptName = '';
  if (user.positions && user.positions.departments) {
    currentDeptId = user.positions.departments.department_id || '';
    currentDeptName = user.positions.departments.department_name || '';
  } else if (user.positions && user.positions.department_id) {
    currentDeptId = user.positions.department_id;
  }

  if (!currentDeptId && user.position_id && typeof availablePositions !== 'undefined') {
    const matchedPos = availablePositions.find(p => p.position_id == user.position_id);
    if (matchedPos && matchedPos.department_id) {
      currentDeptId = matchedPos.department_id;
    }
  }

  if (!currentDeptName && currentDeptId && typeof availableDepartments !== 'undefined') {
    const matchedDept = availableDepartments.find(d => d.department_id == currentDeptId);
    if (matchedDept && matchedDept.department_name) {
      currentDeptName = matchedDept.department_name;
    }
  }

  const currentPosId = user.position_id || '';

  const editDept = document.getElementById('editDept');
  if (editDept) {
    const displayDeptName = (typeof window.normalizeUserRoleLabel === 'function')
      ? (window.normalizeUserRoleLabel(currentDeptName) || currentDeptName || 'Current Department')
      : (currentDeptName || 'Current Department');
    if (!isSuperAdmin) {
      editDept.innerHTML = `<option value="${currentDeptId}">${displayDeptName}</option>`;
      editDept.value = currentDeptId;
      editDept.disabled = true;
      editDept.classList.add('bg-slate-100', 'cursor-not-allowed', 'text-slate-500');
    } else {
      if (typeof populateEditFormOptions === 'function') {
        populateEditFormOptions();
      }
      editDept.value = currentDeptId;
      editDept.disabled = false;
      editDept.classList.remove('bg-slate-100', 'cursor-not-allowed', 'text-slate-500');
    }
    window.syncUserDirectoryDropdown?.('editDept');
  }

  if (typeof updatePositionDropdown === 'function') updatePositionDropdown(currentDeptId, currentPosId);

  const editRole = document.getElementById('editRole');
  if (editRole) {
    editRole.value = user.role_id || '';
    window.syncUserDirectoryDropdown?.('editRole');
  }

  const editStatus = document.getElementById('editStatus');
  if (editStatus) {
    editStatus.value = user.status || 'Active';
    window.syncUserDirectoryDropdown?.('editStatus');
  }

  if (typeof window.initUserDirectoryDropdowns === 'function') {
    window.initUserDirectoryDropdowns();
  }

  // Always reset the reset-password sub-pane to default state when opening
  const _rpFormFields   = document.getElementById('editFormFields');
  const _rpFooter       = document.getElementById('editModalFooter');
  const _rpResetPane    = document.getElementById('resetPasswordPane');
  const _rpOtpContainer = document.getElementById('otpFieldContainer');
  const _rpConfirmBtns  = document.getElementById('resetConfirmButtons');
  if (_rpFormFields)   _rpFormFields.classList.remove('hidden');
  if (_rpFooter)       _rpFooter.classList.remove('hidden');
  if (_rpResetPane)    _rpResetPane.classList.add('hidden');
  if (_rpOtpContainer) _rpOtpContainer.classList.add('hidden');
  if (_rpConfirmBtns)  _rpConfirmBtns.classList.remove('hidden');
  const _rpOtpInput = document.getElementById('otpInput');
  if (_rpOtpInput) _rpOtpInput.value = '';
  resetPasswordTargetUserId = null;

  openModal('editModal');
}

// SECURITY LOGIN AUDIT LOGS MODAL
function openHistoryModal(userId) {
  const user = systemUsers.find(u => u.user_id === userId);
  if (!user) return;

  const rawFullName = typeof getUserFullName === 'function' ? getUserFullName(user) : '';
  const fullName = (rawFullName && rawFullName.trim()) ? rawFullName.trim() : 'Staff Account';
  const empId = user.employee_id ? ` (${user.employee_id})` : '';
  const historyStaffName = document.getElementById('historyStaffName');
  if (historyStaffName) historyStaffName.innerText = `${fullName}${empId}`;
  
  const hBody = document.getElementById('historyTableBody');
  hBody.innerHTML = '';

  if (user.login_history && user.login_history.length > 0) {
    user.login_history.forEach(log => {
      const loginTime = log.login_time ? log.login_time.replace('T', ' ').substring(0, 19) : '—';
      hBody.innerHTML += `
        <tr class="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
          <td class="py-3 px-4 text-xs font-normal text-slate-600 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800/60 align-middle">${loginTime}</td>
          <td class="py-3 px-4 font-mono text-[11px] font-normal text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800/60 align-middle">${log.ip_address || '—'}</td>
          <td class="py-3 px-4 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800/60 align-middle">${log.browser || log.device_info || 'Browser Terminal'}</td>
          <td class="py-3 px-4 text-right border-b border-slate-100 dark:border-slate-800/60 align-middle">
            <span class="text-[9px] font-bold uppercase ${log.login_status === 'Failed' ? 'bg-rose-50 border-rose-100 text-rose-700' : 'bg-emerald-50 border-emerald-100 text-emerald-700'} border px-1.5 py-0.5 rounded-none">
              ${log.login_status || 'Success'}
            </span>
          </td>
        </tr>
      `;
    });
  } else {
    hBody.innerHTML = `
      <tr>
        <td colspan="4" class="px-4 py-6 text-center text-slate-400">
          No security login history records found IN DATABASE.
        </td>
      </tr>
    `;
  }

  openModal('historyModal');
}

// ARCHIVE USER ACCOUNT MODAL
var archiveTargetUserId = null;

function openArchiveUserModal(userId) {
  const isSuperAdmin = currentUserScope ? !!currentUserScope.is_superadmin : false;
  const grantedActions = currentUserScope ? (currentUserScope.granted_actions || []) : [];
  const canDelete = isSuperAdmin || grantedActions.includes('DELETE');

  if (!canDelete) {
    if (typeof showToast === 'function') showToast('Forbidden. View-only access level cannot delete or archive user accounts.', true);
    return;
  }

  const user = systemUsers.find(u => u.user_id === userId);
  if (!user) return;

  archiveTargetUserId = userId;
  const fullName = typeof getUserFullName === 'function' ? getUserFullName(user) : '';
  const targetNameEl = document.getElementById('archiveTargetUserName');
  if (targetNameEl) targetNameEl.innerText = `User: ${fullName} (${user.employee_id})`;

  openModal('archiveModal');
}

async function confirmArchiveUser() {
  if (!archiveTargetUserId) return;
  const targetId = archiveTargetUserId;
  archiveTargetUserId = null;
  closeModal('archiveModal');

  try {
    const response = await fetch(`../../api/employee/users.php?user_id=${targetId}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' }
    });
    const result = await response.json();

    if (result.status === 'success') {
      if (typeof showToast === 'function') showToast(result.message || 'User account archived successfully.');
      if (typeof fetchSystemUsers === 'function') await fetchSystemUsers();
    } else {
      if (typeof showToast === 'function') showToast(result.message || 'Failed to archive user account.', true);
    }
  } catch (err) {
    console.error('Error archiving user:', err);
    if (typeof showToast === 'function') showToast('Failed to archive user account IN DATABASE.', true);
  }
}

window.openArchiveUserModal = openArchiveUserModal;
window.confirmArchiveUser = confirmArchiveUser;

// ADMIN RESET PASSWORD
var resetPasswordTargetUserId = null;

function triggerResetPassword() {
  if (typeof window.closeAllUserDirectoryDropdowns === 'function') {
    window.closeAllUserDirectoryDropdowns();
  }
  const userId = parseInt(document.getElementById('editEmpIdRef').value);
  if (!userId) return;
  resetPasswordTargetUserId = userId;

  const user = systemUsers.find(u => u.user_id === userId);
  const fullName = user && typeof getUserFullName === 'function' ? getUserFullName(user) : 'this user';
  const targetEmail = user ? (user.email || '') : '';

  const msgEl = document.getElementById('resetConfirmMessage');
  if (msgEl) {
    msgEl.innerText = `Send a password reset authorization code to ${fullName}'s registered email (${targetEmail})?`;
  }

  // Show reset pane, hide form fields and footer
  const formFields = document.getElementById('editFormFields');
  const footer     = document.getElementById('editModalFooter');
  const resetPane  = document.getElementById('resetPasswordPane');
  const otpContainer = document.getElementById('otpFieldContainer');
  const confirmBtns  = document.getElementById('resetConfirmButtons');

  if (formFields)    formFields.classList.add('hidden');
  if (footer)        footer.classList.add('hidden');
  if (resetPane)     resetPane.classList.remove('hidden');
  if (otpContainer)  otpContainer.classList.add('hidden');
  if (confirmBtns)   confirmBtns.classList.remove('hidden');

  const otpInput = document.getElementById('otpInput');
  if (otpInput) otpInput.value = '';
}

function cancelResetPassword() {
  resetPasswordTargetUserId = null;

  const formFields   = document.getElementById('editFormFields');
  const footer       = document.getElementById('editModalFooter');
  const resetPane    = document.getElementById('resetPasswordPane');
  const otpContainer = document.getElementById('otpFieldContainer');
  const confirmBtns  = document.getElementById('resetConfirmButtons');

  if (formFields)   formFields.classList.remove('hidden');
  if (footer)       footer.classList.remove('hidden');
  if (resetPane)    resetPane.classList.add('hidden');
  if (otpContainer) otpContainer.classList.add('hidden');
  if (confirmBtns)  confirmBtns.classList.remove('hidden');

  const otpInput = document.getElementById('otpInput');
  if (otpInput) otpInput.value = '';
}

async function confirmResetPassword() {
  if (!resetPasswordTargetUserId) return;

  const confirmBtns  = document.getElementById('resetConfirmButtons');
  const otpContainer = document.getElementById('otpFieldContainer');

  // Show loading state
  if (confirmBtns) {
    confirmBtns.innerHTML = `
      <span class="text-xs text-slate-400 inline-flex items-center gap-1.5">
        <i data-lucide="loader-2" stroke-width="1.75" class="w-3.5 h-3.5 animate-spin" aria-hidden="true"></i>
        Dispatching authorization code...
      </span>
    `;
    if (window.initLucideIcons) window.initLucideIcons(confirmBtns);
  }

  try {
    const response = await fetch('../../api/employee/admin-reset-password.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'send_otp',
        target_user_id: resetPasswordTargetUserId
      })
    });

    const result = await response.json();

    if (result.status === 'success') {
      // Show OTP input pane
      if (confirmBtns)  confirmBtns.classList.add('hidden');
      if (otpContainer) otpContainer.classList.remove('hidden');

      const msgEl = document.getElementById('resetConfirmMessage');
      if (msgEl) msgEl.innerText = result.message || 'Authorization code dispatched. Enter the 6-digit code below.';

      if (typeof showToast === 'function') showToast(result.message || 'Authorization code dispatched.');
    } else {
      if (typeof showToast === 'function') showToast(result.message || 'Failed to dispatch authorization code.', true);
      // Restore confirm buttons
      if (confirmBtns) {
        confirmBtns.innerHTML = `
          <button type="button" onclick="cancelResetPassword()" class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 px-4 py-2 rounded-none text-xs font-bold transition cursor-pointer">Cancel</button>
          <button type="button" onclick="confirmResetPassword()" class="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-none text-xs font-bold transition shadow-2xs cursor-pointer">Confirm Reset</button>
        `;
      }
    }
  } catch (err) {
    console.error('Admin reset password error:', err);
    if (typeof showToast === 'function') showToast('Network error. Could not dispatch authorization code.', true);
    if (confirmBtns) {
      confirmBtns.innerHTML = `
        <button type="button" onclick="cancelResetPassword()" class="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 px-4 py-2 rounded-none text-xs font-bold transition cursor-pointer">Cancel</button>
        <button type="button" onclick="confirmResetPassword()" class="bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-none text-xs font-bold transition shadow-2xs cursor-pointer">Confirm Reset</button>
      `;
    }
  }
}

async function verifyOTP() {
  if (!resetPasswordTargetUserId) return;

  const otpInput = document.getElementById('otpInput');
  const otpCode  = otpInput ? otpInput.value.trim() : '';

  if (!otpCode || otpCode.length !== 6 || !/^\d{6}$/.test(otpCode)) {
    if (typeof showToast === 'function') showToast('Please enter a valid 6-digit authorization code.', true);
    return;
  }

  try {
    const response = await fetch('../../api/employee/admin-reset-password.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'verify_and_reset',
        target_user_id: resetPasswordTargetUserId,
        otp_code: otpCode
      })
    });

    const result = await response.json();

    if (result.status === 'success') {
      if (typeof showToast === 'function') showToast(result.message || 'Password reset successfully.');
      cancelResetPassword();
      if (typeof closeModal === 'function') closeModal('editModal');
    } else {
      if (typeof showToast === 'function') showToast(result.message || 'Invalid authorization code.', true);
      if (otpInput) otpInput.value = '';
    }
  } catch (err) {
    console.error('Verify OTP error:', err);
    if (typeof showToast === 'function') showToast('Network error. Could not verify authorization code.', true);
  }
}

window.triggerResetPassword  = triggerResetPassword;
window.cancelResetPassword   = cancelResetPassword;
window.confirmResetPassword  = confirmResetPassword;
window.verifyOTP             = verifyOTP;

// CREATE USER MODAL HELPERS
let createEmpIdReqToken = 0;

function resetCreateUserForm() {
  const form = document.getElementById('createUserForm');
  if (form) form.reset();
  const empIdInput = document.getElementById('createEmpId');
  if (empIdInput) empIdInput.value = '';
  if (typeof populateCreateDepartmentOptions === 'function') populateCreateDepartmentOptions();
  if (typeof populateCreateRoleOptions === 'function') populateCreateRoleOptions();
  if (typeof applyCreateUserScopeRules === 'function') applyCreateUserScopeRules();
  window.syncUserDirectoryDropdown?.('createDepartment');
  window.syncUserDirectoryDropdown?.('createRole');
  checkCreateFormCompletion(false);
}

function openCreateUserModal() {
  if (currentUserScope) {
    const isSuperAdmin = !!currentUserScope.is_superadmin;
    const grantedActions = currentUserScope.granted_actions || [];
    if (!isSuperAdmin && !grantedActions.includes('CREATE')) {
      if (typeof showToast === 'function') showToast('Forbidden. You do not have permission to create user accounts.', true);
      return;
    }
  }

  resetCreateUserForm();
  if (typeof window.initUserDirectoryDropdowns === 'function') {
    window.initUserDirectoryDropdowns();
  }
  window.syncUserDirectoryDropdown?.('createDepartment');
  window.syncUserDirectoryDropdown?.('createRole');

  const modalEl = document.getElementById('createUserModal');
  if (modalEl && window.initLucideIcons) {
    window.initLucideIcons(modalEl);
  }

  openModal('createUserModal');
  requestAnimationFrame(() => {
    const firstInput = document.getElementById('createFirstName');
    if (firstInput) firstInput.focus();
  });
}

async function autoGenerateCreateEmpId() {
  const roleSelect = document.getElementById('createRole');
  const empIdInput = document.getElementById('createEmpId');
  const roleId = roleSelect ? roleSelect.value : '';

  if (!roleId) {
    if (typeof showToast === 'function') showToast('Please select a System Access Role first.', true);
    return;
  }

  const reqToken = ++createEmpIdReqToken;
  try {
    const response = await fetch(`../../api/employee/users.php?action=generate_emp_id&role_id=${encodeURIComponent(roleId)}`);
    const data = await response.json();
    if (reqToken !== createEmpIdReqToken) return;

    if (data.status === 'success' && data.employee_id && empIdInput) {
      empIdInput.value = data.employee_id;
    } else if (typeof showToast === 'function') {
      showToast(data.message || 'Failed to generate Employee ID.', true);
    }
  } catch (err) {
    console.error('Error generating Employee ID:', err);
    if (typeof showToast === 'function') showToast('Network error calculating next Employee ID.', true);
  }
}

function checkCreateFormCompletion(forceEmpIdRefresh = false) {
  const fName = document.getElementById('createFirstName')?.value.trim() || '';
  const lName = document.getElementById('createLastName')?.value.trim() || '';
  const email = document.getElementById('createEmail')?.value.trim() || '';
  const mobile = document.getElementById('createMobileNumber')?.value.trim() || '';
  const dept = document.getElementById('createDepartment')?.value || '';
  const pos = document.getElementById('createPosition')?.value.trim() || '';
  const role = document.getElementById('createRole')?.value || '';
  const empIdInput = document.getElementById('createEmpId');
  const btnGenerateEmpId = document.getElementById('btnCreateGenerateEmpId');

  const isComplete = fName !== '' && lName !== '' && email !== '' && mobile !== '' && dept !== '' && pos !== '' && role !== '';

  if (btnGenerateEmpId) {
    if (isComplete) {
      btnGenerateEmpId.disabled = false;
      btnGenerateEmpId.className = 'absolute right-1.5 top-1/2 -translate-y-1/2 h-6 w-6 rounded-none border border-[#BFDBFE] dark:border-[#1E3A8A]/60 bg-[#EFF6FF] dark:bg-[#1E3A8A]/30 text-[#1E3A8A] dark:text-[#93C5FD] hover:bg-[#1E3A8A] hover:text-white cursor-pointer flex items-center justify-center transition';
      if (empIdInput && (forceEmpIdRefresh || !empIdInput.value || empIdInput.value.includes('Auto-generated'))) {
        autoGenerateCreateEmpId();
      }
    } else {
      btnGenerateEmpId.disabled = true;
      btnGenerateEmpId.className = 'absolute right-1.5 top-1/2 -translate-y-1/2 h-6 w-6 rounded-none border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 opacity-40 cursor-not-allowed flex items-center justify-center text-slate-400 transition';
      if (empIdInput) empIdInput.value = '';
    }
  }
}

function handleCreateRoleChange() {
  const roleSelect = document.getElementById('createRole');
  const selectedRoleOpt = roleSelect ? roleSelect.options[roleSelect.selectedIndex] : null;
  const roleName = selectedRoleOpt ? (selectedRoleOpt.dataset.name || '') : '';
  const alertBox = document.getElementById('createRoleAlertBox');
  const alertIcon = document.getElementById('createRoleAlertIcon');
  const alertTitle = document.getElementById('createRoleAlertTitle');
  const alertText = document.getElementById('createRoleAlertText');

  if (!roleSelect || !roleSelect.value) {
    if (typeof applyCreateUserScopeRules === 'function') applyCreateUserScopeRules();
    checkCreateFormCompletion(false);
    return;
  }

  if (alertBox && alertTitle && alertText) {
    if (roleName.includes('Super') || roleName.includes('Superadmin')) {
      alertBox.className = 'bg-[#EFF6FF] dark:bg-[#1E3A8A]/20 border border-[#BFDBFE] dark:border-[#1E3A8A]/50 text-[#1E3A8A] dark:text-[#93C5FD] rounded-none p-3.5 flex items-start gap-3 transition duration-200';
      if (alertIcon) {
        alertIcon.className = 'shrink-0 mt-0.5 text-[#1E3A8A] dark:text-[#93C5FD]';
        alertIcon.innerHTML = '<i data-lucide="info" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>';
      }
      alertTitle.textContent = 'System Role Scope Clearance Notice';
      alertText.textContent = 'As a Superadmin, you can register users for all departments. Department Admins will be locked to their specific department scope.';
    } else if (roleName.includes('Admin')) {
      alertBox.className = 'bg-amber-50/90 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 rounded-none p-3.5 flex items-start gap-3 transition duration-200';
      if (alertIcon) {
        alertIcon.className = 'shrink-0 mt-0.5 text-amber-600 dark:text-amber-400';
        alertIcon.innerHTML = '<i data-lucide="shield-alert" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>';
      }
      alertTitle.textContent = 'Department Administrator Scope Alert';
      alertText.textContent = 'Assigning Department Admin grants administrative credentials restricted to the designated department scope only.';
    } else {
      alertBox.className = 'bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-none p-3.5 flex items-start gap-3 transition duration-200';
      if (alertIcon) {
        alertIcon.className = 'shrink-0 mt-0.5 text-slate-500 dark:text-slate-400';
        alertIcon.innerHTML = '<i data-lucide="shield-check" stroke-width="1.75" class="w-4 h-4" aria-hidden="true"></i>';
      }
      alertTitle.textContent = 'General Staff Account Profile';
      alertText.textContent = 'Standard staff accounts operate with transactional module permissions based on department and role configuration.';
    }
    if (alertIcon && window.initLucideIcons) window.initLucideIcons(alertIcon);
  }

  checkCreateFormCompletion(true);
}

window.resetCreateUserForm = resetCreateUserForm;
window.openCreateUserModal = openCreateUserModal;
window.autoGenerateCreateEmpId = autoGenerateCreateEmpId;
window.checkCreateFormCompletion = checkCreateFormCompletion;
window.handleCreateRoleChange = handleCreateRoleChange;
