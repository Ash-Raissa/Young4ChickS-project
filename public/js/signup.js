function showRoleFields(role) {
  const farmerFields = document.getElementById('farmer-fields');
  const brooderSalesFields = document.getElementById('brooder-sales-fields');

  // Hide all role-specific sections by default
  farmerFields.style.display = 'none';
  brooderSalesFields.style.display = 'none';

  if (role === 'farmer') {
    farmerFields.style.display = 'block';
  } else if (role === 'manager' || role === 'salesRep') {
    brooderSalesFields.style.display = 'block';
  }
};


// Auto-detect checked role on page load
document.addEventListener('DOMContentLoaded', () => {
  const selectedRole = document.querySelector('input[name="role"]:checked');
  if (selectedRole) {
    showRoleFields(selectedRole.value);
  }
});


