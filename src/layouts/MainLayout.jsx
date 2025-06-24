import React, { useState, useEffect } from 'react';
import {
  BookOutlined, 
  CrownFilled,
  UserOutlined,
  QuestionCircleOutlined,
  LogoutOutlined,
  ChromeFilled,
  FileTextOutlined,
  DatabaseOutlined,
} from '@ant-design/icons';
import {
  ProConfigProvider,
  ProLayout,
  SettingDrawer,
} from '@ant-design/pro-components';
import { App as AntdApp, ConfigProvider, Dropdown } from 'antd';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Suspense } from 'react';
import { useI18n } from '../i18n';
import { useTheme } from '../context/ThemeContext';
import HeaderActions from '../components/common/HeaderActions';
import { getMenuConfig } from '../routes';

// Import route components
import SummaryPage from '../pages/SummaryPage';
import FormulaPage from '../pages/formulas/FormulaPage';
import ProblemsPage from '../pages/problems/ProblemsPage';
import SignUpPage from '../pages/auth/SignUpPage';
import ForbiddenPage from '../pages/errors/403';
import NotFoundPage from '../pages/errors/404';
import ServerErrorPage from '../pages/errors/500';
import PersonalSettingsPage from '../pages/settings/PersonalSettingsPage';
import CompetitionInfo from '../pages/competitions/CompetitionInfo';
import CompetitionInfoIndex from '../pages/competitions/CompetitionsPage';
import PastPapersPage from '../pages/pastpapers/PastPapersPage';
import PastPaperExam from '../pages/pastpapers/PastPaperExam';
import PastPaperHistory from '../pages/pastpapers/PastPaperHistory';
import PastPaperResult from '../pages/pastpapers/PastPaperResult';
import ExamsManager from '../pages/ExamsManager';
import MockTestsPage from '../components/MockTestsPage';
import AIGeneratedExamsPage from '../components/AIGeneratedExamsPage';
import OnlineExam from '../pages/OnlineExam';
import { SchemaList, SchemaEditor } from '../components/schema-editor';

const MainLayout = ({ username, onLogout }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [pathname, setPathname] = useState(location.pathname);
  const { t } = useI18n();
  const { currentTheme } = useTheme();
  const [settings, setSetting] = useState({
    fixSiderbar: true,
    layout: 'mix',
    splitMenus: false,
  });

  useEffect(() => {
    const handlePopState = () => {
      setPathname(location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [location]);

  const menuConfig = getMenuConfig(t);

  return (
    <AntdApp>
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
                routes: menuConfig
              }}
              title="Math++"
              location={{ pathname }}
              siderWidth={208}
              breakpoint="lg"
              collapsedButtonRender={false}
              hideMenuWhenCollapsed={false}
              fixedHeader={true}
              fixSiderbar={true}
              avatarProps={{
                src: 'https://gw.alipayobjects.com/zos/antfincdn/XAosXuNZyF/BiazfanxmamNRoxxVxka.png',
                size: 'medium',
                title: username,
                render: (_, dom) => (
                  <Dropdown
                    menu={{
                      items: [
                        {
                          key: 'profile',
                          icon: <UserOutlined />,
                          label: t('profile.userProfile'),
                          onClick: () => navigate('/settings/profile'),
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
                ),
              }}
              actionsRender={() => [
                <HeaderActions key="header-actions" showSearch={false} showNotifications={false} />
              ]}
              menuItemRender={(item, dom) => {
                const isActive = pathname.startsWith(item.path) || 
                  (item.routes && Array.isArray(item.routes) && item.routes.some(route => pathname.startsWith(route.path)));
                const primaryColor = currentTheme?.colorPrimary || '#1890ff';
                
                return (
                  <div 
                    onClick={() => {
                      if (item.path) {
                        navigate(item.path);
                        setPathname(item.path);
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
              }}
              onMenuHeaderClick={() => {
                const path = '/welcome';
                navigate(path);
                setPathname(path);
              }}
              {...settings}
            >
              <Suspense fallback={<div>Loading...</div>}>
                <Routes>
                  <Route path="/welcome" element={<SummaryPage />} />
                  <Route path="/formulas" element={<Navigate to="/formulas/algebra" replace />} />
                  <Route path="/formulas/*" element={<FormulaPage />} />
                  <Route path="/problems" element={<Navigate to="/problems/algebra" replace />} />
                  <Route path="/problems/*" element={<ProblemsPage />} />
                  <Route path="/online-exam" element={<Navigate to="/exams" replace />} />
                  <Route path="/past-papers" element={<PastPapersPage />} />
                  <Route path="/past-papers/exam/:paperId" element={<PastPaperExam />} />
                  <Route path="/past-papers/history" element={<PastPaperHistory />} />
                  <Route path="/past-papers/result/:attemptId" element={<PastPaperResult />} />
                  <Route path="/signup" element={<SignUpPage />} />
                  <Route path="/403" element={<ForbiddenPage />} />
                  <Route path="/404" element={<NotFoundPage />} />
                  <Route path="/500" element={<ServerErrorPage />} />
                  <Route path="/settings/profile" element={<PersonalSettingsPage />} />
                  <Route path="/competitions" element={<CompetitionInfoIndex />} />
                  <Route path="/competitions/:abbreviation" element={<CompetitionInfo />} />
                  <Route path="/mock-tests" element={<MockTestsPage />} />
                  <Route path="/exams/ai-generated" element={<AIGeneratedExamsPage />} />
                  <Route path="/exams" element={<ExamsManager />} />
                  <Route path="/exams/:type/:id" element={<OnlineExam />} />
                  <Route path="/admin/schema-editor" element={<SchemaList />} />
                  <Route path="/admin/schema-editor/:schemaName" element={<SchemaEditor />} />
                  <Route index element={<Navigate to="/welcome" replace />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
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
    </AntdApp>
  );
};

export default MainLayout;