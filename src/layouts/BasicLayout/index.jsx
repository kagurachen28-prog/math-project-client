import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  BookOutlined, 
  UserOutlined,
  QuestionCircleOutlined,
  LogoutOutlined,
  FileTextOutlined,
  DatabaseOutlined,
  DashboardOutlined,
} from '@ant-design/icons';
import {
  ProConfigProvider,
  ProLayout,
  SettingDrawer,
} from '@ant-design/pro-components';
import { ConfigProvider, Dropdown } from 'antd';
import { useNavigate } from 'react-router-dom';
import HeaderActions from '../../components/common/HeaderActions';
import { useI18n } from '../../i18n';
import { useTheme } from '../../context/ThemeContext';
import { useAdminCheck } from '../../hooks/useAdminCheck';

/**
 * BasicLayout - Main layout component following Ant Design Pro principles
 * Handles menu configuration, layout settings, and user navigation
 */
const BasicLayout = React.memo(({ 
  children, 
  username, 
  onLogout, 
  pathname, 
  onPathChange 
}) => {
  const navigate = useNavigate();
  const { t } = useI18n();
  const { currentTheme } = useTheme();
  const [settings, setSetting] = useState({
    fixSiderbar: true,
    layout: 'mix',
    splitMenus: false,
  });
  const [userRoles, setUserRoles] = useState([]);
  const { isAdmin, recheckAdmin } = useAdminCheck(username);
  
  // Quick check for known admin users
  const userEmail = localStorage.getItem('user_email');
  const isKnownAdmin = userEmail === 'xingjingx@gmail.com' || userEmail === 'admin';

  // Check user roles on mount and when username changes
  useEffect(() => {
    const checkUserRoles = () => {
      const roles = JSON.parse(localStorage.getItem('user_roles') || '[]');
      console.log('BasicLayout: Checking user roles:', roles);
      setUserRoles(roles);
    };

    // Check roles initially
    checkUserRoles();

    // Listen for storage changes (for when roles are updated in another tab)
    const handleStorageChange = (e) => {
      if (e.key === 'user_roles' || e.key === null) { // null means all storage was cleared
        console.log('Storage event detected, rechecking roles');
        checkUserRoles();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    
    // Also listen for custom events for same-window updates
    const handleRoleUpdate = () => {
      console.log('Role update event detected');
      checkUserRoles();
    };
    window.addEventListener('roleUpdate', handleRoleUpdate);

    // Recheck admin status after a short delay when username changes
    if (username) {
      setTimeout(recheckAdmin, 100);
    }

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('roleUpdate', handleRoleUpdate);
    };
  }, [username]); // Re-check when username changes (after login)

  // Memoize admin check to prevent unnecessary recalculations
  const showAdminMenu = useMemo(() => {
    return userRoles.includes('admin') || isAdmin || isKnownAdmin;
  }, [userRoles, isAdmin, isKnownAdmin]);

  // Memoize menu item click handler
  const handleMenuItemClick = useCallback((path) => {
    navigate(path);
    onPathChange(path);
  }, [navigate, onPathChange]);

  // Menu route definitions - moved from MainApp, memoized to prevent recreation
  const getFormulaRoutes = useCallback((t) => ({
    path: '/formulas',
    name: t('menu.formulas'),
    icon: <BookOutlined />,
    routes: [
      {
        path: '/formulas/geometry',
        name: t('menu.geometry'),
        key: 'formulas-geometry',
      },
      {
        path: '/formulas/algebra',
        name: t('menu.algebra'),
        key: 'formulas-algebra',
      },
      {
        path: '/formulas/numbers',
        name: t('menu.numbers'),
        key: 'formulas-numbers',
      },
      {
        path: '/formulas/counting_and_probability',
        name: t('menu.countingAndProbability'),
        key: 'formulas-counting_and_probability',
      },
      {
        path: '/formulas/problem_solving',
        name: t('menu.problemSolving'),
        key: 'problem solving',
      },
    ],
  }), []);

  const getProblemsRoutes = useCallback((t) => ({
    path: '/problems',
    name: t('menu.problems'),
    icon: <QuestionCircleOutlined />,
    routes: [
      {
        path: '/problems/geometry',
        name: t('menu.geometry'),
        key: 'problems-geometry',
      },
      {
        path: '/problems/algebra',
        name: t('menu.algebra'),
        key: 'problems-algebra',
      },
      {
        path: '/problems/numbers',
        name: t('menu.numbers'),
        key: 'problems-numbers',
      },
      {
        path: '/problems/counting_and_probability',
        name: t('menu.countingAndProbability'),
        key: 'problems-counting_and_probability',
      },
    ],
  }), []);

  const getExamsRoutes = useCallback((t) => ({
    path: '/exams',
    name: t('menu.exams'),
    icon: <FileTextOutlined />,
    routes: [
      {
        path: '/past-papers',
        name: t('menu.pastPapers'),
        key: 'past-papers',
      },
      {
        path: '/mock-tests',
        name: t('menu.mockTests'),
        key: 'mock-tests',
      },
      {
        path: '/ai-generated',
        name: t('menu.aiGenerated'),
        key: 'ai-generated',
      },
    ],
  }), []);

  const getCompetitionsRoutes = useCallback((t) => ({
    path: '/competitions',
    name: t('menu.competitions'),
    icon: <BookOutlined />,
  }), []);

  const getSchemaEditorRoutes = useCallback((t) => ({
    path: '/admin/schema-editor',
    name: t('admin.schemaEditor.title'),
    icon: <DatabaseOutlined />,
  }), []);

  const getAdminDashboardRoutes = useCallback((t) => ({
    path: '/admin',
    name: t('admin.dashboard.title'),
    icon: <DashboardOutlined />,
  }), []);

  // Memoize routes to prevent recreation on each render
  const routes = useMemo(() => ({
    path: '/',
    routes: [
      {
        path: '/welcome',
        name: t('menu.summary'),
        icon: <BookOutlined />,
      },
      getFormulaRoutes(t),
      getProblemsRoutes(t),
      getExamsRoutes(t),
      getCompetitionsRoutes(t),
    ],
  }), [t, getFormulaRoutes, getProblemsRoutes, getExamsRoutes, getCompetitionsRoutes]);

  return (
    <div
      id="math-pro-layout"
      style={{
        height: '100vh',
        overflow: 'auto',
      }}
    >
      <ProConfigProvider hashed={false}>
        <ConfigProvider
          getTargetContainer={() => {
            return document.getElementById('math-pro-layout') || document.body;
          }}
        >
          <ProLayout
            prefixCls="math-prefix"
            route={{
              path: '/',
              routes: routes.routes
            }}
            title="Math++"
            location={{ pathname }}
            siderWidth={208}
            breakpoint="lg"
            collapsedButtonRender={false}
            hideMenuWhenCollapsed={false}
            fixedHeader={true}
            fixSiderbar={true}
            menu={{
              type: 'sub',
              defaultOpenAll: true
            }}
            avatarProps={{
              src: 'https://gw.alipayobjects.com/zos/antfincdn/XAosXuNZyF/BiazfanxmamNRoxxVxka.png',
              size: 'medium',
              title: username,
              render: useCallback((_, dom) => {
                return (
                  <Dropdown
                    menu={{
                      items: [
                        {
                          key: 'profile',
                          icon: <UserOutlined />,
                          label: t('profile.userProfile'),
                          onClick: () => handleMenuItemClick('/settings/profile'),
                        },
                        // Show admin dashboard for admin users
                        ...(showAdminMenu ? [{
                          key: 'admin',
                          icon: <DashboardOutlined />,
                          label: t('admin.dashboard.title'),
                          onClick: () => handleMenuItemClick('/admin'),
                        }] : []),
                      {
                        type: 'divider',
                      },
                      {
                        key: 'logout',
                        icon: <LogoutOutlined />,
                        label: t('profile.logout'),
                        onClick: () => onLogout(),
                      },
                    ],
                  }}
                  arrow
                >
                  {dom}
                </Dropdown>
                );
              }, [showAdminMenu, t, handleMenuItemClick]),
            }}
            actionsRender={() => [
              <HeaderActions key="header-actions" showSearch={false} showNotifications={false} />
            ]}
            menuItemRender={useCallback((item, dom) => {
              const isActive = pathname.startsWith(item.path) || 
                (item.routes && Array.isArray(item.routes) && item.routes.some(route => pathname.startsWith(route.path)));
              // Add a safe fallback for currentTheme in tests
              const primaryColor = currentTheme?.colorPrimary || '#1890ff';
              
              return (
                <div 
                  onClick={() => {
                    if (item.path) {
                      handleMenuItemClick(item.path);
                    }
                  }}
                  style={{
                    color: isActive ? primaryColor : undefined,
                    fontWeight: isActive ? 'bold' : undefined
                  }}
                >
                  {dom}
                </div>
              );
            }, [pathname, currentTheme, handleMenuItemClick])}
            onMenuHeaderClick={useCallback(() => {
              handleMenuItemClick('/welcome');
            }, [handleMenuItemClick])}
            {...settings}
          >
            {children}
          </ProLayout>
          {pathname !== '/welcome' && (
            <SettingDrawer
              pathname={pathname}
              enableDarkTheme
              settings={settings}
              onSettingChange={setSetting}
              disableUrlParams
            />
          )}
        </ConfigProvider>
      </ProConfigProvider>
    </div>
  );
});

// Add display name for debugging
BasicLayout.displayName = 'BasicLayout';

export default BasicLayout;