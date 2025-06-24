// Admin Dashboard 快速访问脚本

console.log('=== Admin Dashboard 访问助手 ===');

// 1. 检查当前状态
const userRoles = JSON.parse(localStorage.getItem('user_roles') || '[]');
const userEmail = localStorage.getItem('user_email');
const authToken = localStorage.getItem('authToken');

console.log('当前用户邮箱:', userEmail);
console.log('当前角色:', userRoles);

// 2. 修复管理员角色
if (!userRoles.includes('admin')) {
  console.log('⚠️ 未检测到管理员角色，正在修复...');
  localStorage.setItem('user_roles', JSON.stringify(['admin']));
  
  // 触发更新事件
  window.dispatchEvent(new Event('roleUpdate'));
  window.dispatchEvent(new StorageEvent('storage', {
    key: 'user_roles',
    newValue: JSON.stringify(['admin']),
    url: window.location.href
  }));
  
  console.log('✅ 管理员角色已设置');
}

// 3. 提供直接访问链接
console.log('\n📍 Admin Dashboard 访问方式：');
console.log('1. 点击右上角用户头像，在下拉菜单中查看 "Admin Dashboard"');
console.log('2. 直接访问: ' + window.location.origin + '/admin');
console.log('\n如果还是看不到，请尝试：');
console.log('- 刷新页面 (F5)');
console.log('- 重新登录');

// 4. 直接导航到管理员面板
const goToAdmin = () => {
  window.location.href = '/admin';
};

console.log('\n💡 提示：在控制台输入 goToAdmin() 直接跳转到管理员面板');
window.goToAdmin = goToAdmin;

console.log('=== 脚本执行完成 ===');