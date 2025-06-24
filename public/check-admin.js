// Admin authentication checker
// Paste this in browser console after logging in

console.log('=== Admin Authentication Check ===');

// Check localStorage
const authToken = localStorage.getItem('authToken');
const userRoles = JSON.parse(localStorage.getItem('user_roles') || '[]');
const userEmail = localStorage.getItem('user_email');

console.log('1. LocalStorage Check:');
console.log('   Auth token exists:', !!authToken);
console.log('   User email:', userEmail);
console.log('   User roles:', userRoles);
console.log('   Has admin role:', userRoles.includes('admin'));

// Decode JWT token
if (authToken) {
  try {
    const tokenParts = authToken.split('.');
    if (tokenParts.length === 3) {
      const payload = JSON.parse(atob(tokenParts[1]));
      console.log('\n2. JWT Token Contents:');
      console.log('   User ID:', payload.id);
      console.log('   Email:', payload.email);
      console.log('   Is Admin:', payload.is_admin);
      console.log('   Roles in token:', payload.roles);
      console.log('   Token expires:', new Date(payload.exp * 1000).toLocaleString());
    }
  } catch (e) {
    console.error('   Error decoding token:', e);
  }
}

// Check backend admin status
console.log('\n3. Checking backend admin status...');
fetch('/api/admin/check-admin', {
  headers: {
    'Authorization': `Bearer ${authToken}`,
    'Content-Type': 'application/json'
  }
})
.then(response => {
  console.log('   Response status:', response.status);
  return response.json();
})
.then(data => {
  console.log('   Backend says isAdmin:', data.isAdmin);
  console.log('   Backend user data:', data.user);
  
  if (data.isAdmin && !userRoles.includes('admin')) {
    console.warn('\n⚠️  Role mismatch detected!');
    console.log('   Backend says admin but localStorage has:', userRoles);
    console.log('   Updating localStorage...');
    localStorage.setItem('user_roles', JSON.stringify(['admin']));
    console.log('   ✅ Updated. Please refresh the page.');
  } else if (data.isAdmin) {
    console.log('\n✅ Admin authentication verified!');
  } else {
    console.log('\n❌ User is not an admin');
  }
})
.catch(error => {
  console.error('   Error checking admin status:', error);
});

// Try accessing admin dashboard
console.log('\n4. Testing admin dashboard access...');
fetch('/api/admin/dashboard', {
  headers: {
    'Authorization': `Bearer ${authToken}`,
    'Content-Type': 'application/json'
  }
})
.then(response => {
  console.log('   Dashboard response status:', response.status);
  if (response.ok) {
    console.log('   ✅ Admin dashboard accessible');
  } else {
    console.log('   ❌ Admin dashboard not accessible');
  }
})
.catch(error => {
  console.error('   Error accessing dashboard:', error);
});

console.log('\n=== End of check ===');