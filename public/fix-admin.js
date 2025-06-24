// Admin fix script - run this in browser console after logging in as admin
// This will manually set admin roles and trigger UI updates

console.log('=== Admin Fix Script ===');

// Get current state
const currentRoles = JSON.parse(localStorage.getItem('user_roles') || '[]');
const userEmail = localStorage.getItem('user_email');

console.log('Current email:', userEmail);
console.log('Current roles:', currentRoles);

// Check if this is an admin user
const adminEmails = ['xingjingx@gmail.com', 'admin'];
const isAdminEmail = adminEmails.includes(userEmail);

if (isAdminEmail && !currentRoles.includes('admin')) {
  console.log('🔧 Fixing admin roles...');
  
  // Set admin role
  localStorage.setItem('user_roles', JSON.stringify(['admin']));
  
  // Trigger storage event
  window.dispatchEvent(new StorageEvent('storage', {
    key: 'user_roles',
    newValue: JSON.stringify(['admin']),
    url: window.location.href
  }));
  
  // Trigger custom event
  window.dispatchEvent(new Event('roleUpdate'));
  
  console.log('✅ Admin roles fixed!');
  console.log('📍 The admin dashboard should now appear in the user dropdown menu.');
  console.log('🔄 If not visible, try refreshing the page.');
  
} else if (currentRoles.includes('admin')) {
  console.log('✅ User already has admin role');
  console.log('📍 Check the user dropdown menu (click on your avatar)');
} else {
  console.log('❌ This user is not an admin:', userEmail);
}

console.log('=== End of fix ===');