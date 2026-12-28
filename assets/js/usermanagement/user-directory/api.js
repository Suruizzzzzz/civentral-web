// USER DIRECTORY DATA API

var systemUsers = [];
var availableRoles = [];
var availableCreateRoles = [];
var availablePositions = [];
var availableDepartments = [];
var currentUserScope = null;

// FETCH ALL USERS, ROLES, POSITIONS & DEPARTMENTS FROM Database API
async function fetchUsersData() {
  try {
    const response = await fetch('../../api/employee/users.php');
    const result = await response.json();

    if (result.status === 'success') {
      systemUsers = result.data || [];
      availableRoles = result.roles || [];
      availableCreateRoles = result.roles || [];
      availablePositions = result.positions || [];
      availableDepartments = result.departments || [];
      currentUserScope = result.current_user || null;

      if (typeof populateFilterOptions === 'function') populateFilterOptions();
      if (typeof populateEditFormOptions === 'function') populateEditFormOptions();
      if (typeof populateCreateDepartmentOptions === 'function') populateCreateDepartmentOptions();
      if (typeof populateCreateRoleOptions === 'function') populateCreateRoleOptions();
      if (typeof applyCreateUserScopeRules === 'function') applyCreateUserScopeRules();
      if (typeof filterAndSearch === 'function') filterAndSearch();
      if (typeof updateMetrics === 'function') updateMetrics();
    } else {
      console.warn('Fetch users notice:', result.message);
      if (typeof filterAndSearch === 'function') filterAndSearch();
      if (typeof showToast === 'function') showToast('Notice loading user records.', true);
    }
  } catch (err) {
    console.error('Error fetching users from Database API:', err);
    if (typeof filterAndSearch === 'function') filterAndSearch();
    if (typeof showToast === 'function') showToast('Network error connecting to Database.', true);
  }
}

// FETCH ROLES SCOPED TO SELECTED DEPARTMENT FOR CREATE USER MODAL
async function fetchCreateRolesForDepartment(deptId) {
  try {
    const url = deptId
      ? `../../api/employee/users.php?action=get_roles_by_dept&department_id=${encodeURIComponent(deptId)}`
      : '../../api/employee/users.php?action=get_roles_by_dept';
    const response = await fetch(url);
    const result = await response.json();

    if (result.status === 'success') {
      availableCreateRoles = result.roles || [];
      if (typeof populateCreateRoleOptions === 'function') populateCreateRoleOptions();
      if (typeof checkCreateFormCompletion === 'function') checkCreateFormCompletion(true);
    }
  } catch (err) {
    console.error('Error fetching department roles for create modal:', err);
  }
}

// CREATE STAFF ACCOUNT API CALL
async function handleCreateUserSubmit(e) {
  e.preventDefault();

  const submitBtn = document.getElementById('createSubmitBtn');
  const spinner = document.getElementById('createSubmitSpinner');
  const icon = document.getElementById('createSubmitIcon');
  const submitBtnText = document.getElementById('createSubmitBtnText');

  const firstName = document.getElementById('createFirstName')?.value.trim() || '';
  const middleName = document.getElementById('createMiddleName')?.value.trim() || '';
  const lastName = document.getElementById('createLastName')?.value.trim() || '';
  const empIdCode = document.getElementById('createEmpId')?.value.trim() || '';
  const emailVal = document.getElementById('createEmail')?.value.trim() || '';
  const mobileVal = document.getElementById('createMobileNumber')?.value.trim() || '';
  const deptSelect = document.getElementById('createDepartment');
  const posInput = document.getElementById('createPosition');
  const roleSelect = document.getElementById('createRole');

  const deptId = parseInt(deptSelect?.value, 10) || (currentUserScope ? parseInt(currentUserScope.department_id, 10) : 0);
  const positionTitle = posInput?.value.trim() || '';
  const roleId = parseInt(roleSelect?.value, 10) || 0;

  if (!firstName || !lastName || !emailVal || !mobileVal || !deptId || !positionTitle || !roleId || !empIdCode) {
    if (typeof showToast === 'function') showToast('Please complete all required fields and generate an Employee ID first.', true);
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.classList.add('opacity-75', 'cursor-not-allowed');
  }
  if (spinner) spinner.classList.remove('hidden');
  if (icon) icon.classList.add('hidden');
  if (submitBtnText) submitBtnText.textContent = 'Creating Account...';

  const payload = {
    first_name: firstName,
    middle_name: middleName,
    last_name: lastName,
    employee_id: empIdCode,
    email: emailVal,
    mobile_number: mobileVal,
    department_id: deptId,
    position_name: positionTitle,
    role_id: roleId
  };

  try {
    const response = await fetch('../../api/employee/users.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (result.status === 'success') {
      if (typeof closeModal === 'function') closeModal('createUserModal');
      if (typeof resetCreateUserForm === 'function') resetCreateUserForm();
      const createdId = result.employee_id || empIdCode;
      const createdName = result.user_name || `${firstName} ${lastName}`.trim();
      const toastMsg = result.temp_password
        ? `Account created for ${createdName} (${createdId}). Temporary password: ${result.temp_password}`
        : (result.message || `User account for ${createdName} created successfully!`);
      if (typeof showToast === 'function') showToast(toastMsg);
      await fetchUsersData();
    } else {
      if (typeof showToast === 'function') showToast(result.message || 'Error creating user account.', true);
    }
  } catch (err) {
    console.error('Create user error:', err);
    if (typeof showToast === 'function') showToast('Network error creating user account.', true);
  } finally {
    if (spinner) spinner.classList.add('hidden');
    if (icon) icon.classList.remove('hidden');
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.classList.remove('opacity-75', 'cursor-not-allowed');
    }
    if (submitBtnText) submitBtnText.textContent = 'Create Account & Save';
  }
}

window.fetchCreateRolesForDepartment = fetchCreateRolesForDepartment;
window.handleCreateUserSubmit = handleCreateUserSubmit;

// EDIT STAFF API CALL
async function handleEditStaff(e) {
  e.preventDefault();

  const userId = parseInt(document.getElementById('editEmpIdRef').value);
  if (!userId) return;

  const nameInput = document.getElementById('editName').value.trim();
  const email = document.getElementById('editEmail').value.trim();
  const phone = document.getElementById('editPhone').value.trim();
  const positionId = parseInt(document.getElementById('editPosition').value) || 0;
  const roleId = parseInt(document.getElementById('editRole').value) || 0;
  const status = document.getElementById('editStatus').value;

  const nameParts = nameInput.split(/\s+/);
  const firstName = nameParts[0] || '';
  const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';

  const payload = {
    user_id: userId,
    first_name: firstName,
    last_name: lastName,
    email: email,
    mobile_number: phone,
    role_id: roleId,
    position_id: positionId,
    status: status
  };

  try {
    const response = await fetch('../../api/employee/users.php', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (result.status === 'success') {
      if (typeof showToast === 'function') showToast(`Successfully updated user profile for ${firstName} ${lastName}`);
      if (typeof closeModal === 'function') closeModal('editModal');
      await fetchUsersData();
    } else {
      if (typeof showToast === 'function') showToast(result.message || 'Error updating user profile.', true);
    }
  } catch (err) {
    console.error('Update user error:', err);
    if (typeof showToast === 'function') showToast('Failed to update user profile TO DATABASE.', true);
  }
}
