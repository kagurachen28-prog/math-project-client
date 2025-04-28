import React, { useState, useEffect } from 'react';
import {
  BookOutlined,
  QuestionCircleOutlined,
  LogoutOutlined,
  UserOutlined,
  ChromeFilled,
  CrownFilled,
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
import SummaryPage from './SummaryPage';
import FormulaPage from './components/FormulaPage';
import ProblemsPage from './components/ProblemsPage';
import OnlineExam from './OnlineExam';
import SignUpPage from './SignUpPage';
import ForbiddenPage from './components/ErrorPages/403';
import NotFoundPage from './components/ErrorPages/404';
import ServerErrorPage from './components/ErrorPages/500';
import PersonalSettingsPage from './components/PersonalSettingsPage';
import CompetitionInfo from './components/CompetitionInfo';
import CompetitionInfoIndex from './components/CompetitionsPage';
import LanguageSwitcher from './components/common/LanguageSwitcher';
import ThemeSwitcher from './components/common/ThemeSwitcher';
import DebugMenu from './components/debug/DebugMenu';
import PastPapersPage from './components/PastPapersPage';
import PastPaperExam from './components/PastPaperExam';
import PastPaperHistory from './components/PastPaperHistory';
import PastPaperResult from './components/PastPaperResult';
import ExamsManager from './components/ExamsManager';
import { SchemaList, SchemaEditor } from './components/schema-editor';
import { useI18n } from './i18n';
import { useTheme } from './context/ThemeContext';

const getFormulaRoutes = (t) => ({
  path: '/formulas',
  name: t('menu.formulas'),
  icon: <BookOutlined />,
  routes: [
    {
      path: '/formulas/geometry',
      name: t('menu.geometry'),
      icon: <CrownFilled />,
      key: 'formulas-geometry',
    },
    {
      path: '/formulas/algebra',
      name: t('menu.algebra'),
      icon: <CrownFilled />,
      key: 'formulas-algebra',
    },
    {
      path: '/formulas/numbers',
      name: t('menu.numbers'),
      icon: <CrownFilled />,
      key: 'formulas-numbers',
    },
    {
      path: '/formulas/counting_and_probability',
      name: t('menu.countingAndProbability'),
      icon: <CrownFilled />,
      key: 'formulas-counting_and_probability',
    },
    {
      path: '/formulas/problem_solving',
      name: t('menu.problemSolving'),
      icon: <CrownFilled />,
      key: 'problem solving',
    },
  ],
});

const getProblemsRoutes = (t) => ({
  path: '/problems',
  name: t('menu.problems'),
  icon: <QuestionCircleOutlined />,
  routes: [
    {
      path: '/problems/geometry',
      name: t('menu.geometry'),
      key: 'problems-geometry',
      icon: <ChromeFilled />,
    },
    {
      path: '/problems/algebra',
      name: t('menu.algebra'),
      key: 'problems-algebra',
      icon: <ChromeFilled />,
    },
    {
      path: '/problems/numbers',
      name: t('menu.numbers'),
      key: 'problems-numbers',
      icon: <ChromeFilled />,
    },
    {
      path: '/problems/counting_and_probability',
      name: t('menu.countingAndProbability'),
      key: 'problems-counting_and_probability',
      icon: <ChromeFilled />,
    },
  ],
});

const getOnlineExamRoutes = (t) => ({
  path: '/online-exam',
  name: t('menu.onlineExam'),
  icon: <QuestionCircleOutlined />,
});

const getPastPapersRoutes = (t) => ({
  path: '/past-papers',
  name: t('menu.pastPapers'),
  icon: <FileTextOutlined />,
});

const getCompetitionsRoutes = (t) => ({
  path: '/competitions',
  name: t('menu.competitions'),
  icon: <BookOutlined />,
});

const getExamsRoutes = (t) => ({
  path: '/exams',
  name: t('exams.examManagement'),
  icon: <FileTextOutlined />,
});

const getSchemaEditorRoutes = (t) => ({
  path: '/admin/schema-editor',
  name: '验证规则编辑器',
  icon: <DatabaseOutlined />,
});

const getRoutes = (t) => ({
  path: '/',
  routes: [
    {
      path: '/welcome',
      name: t('menu.summary'),
      icon: <BookOutlined />,
      component: <SummaryPage />,
    },
    getFormulaRoutes(t),
    getProblemsRoutes(t),
    getOnlineExamRoutes(t),
    getPastPapersRoutes(t),
    getCompetitionsRoutes(t),
    getExamsRoutes(t),
    getSchemaEditorRoutes(t),
  ],
});

const MainApp = ({ username, onLogout }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [pathname, setPathname] = useState(location.pathname);
  const { t } = useI18n();
  const { currentTheme } = useTheme(); // 获取当前主题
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

  const routes = getRoutes(t);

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
                  >
                    {dom}
                  </Dropdown>
                ),
              }}
              actionsRender={() => [
                <DebugMenu key="debug" />,
                <LanguageSwitcher key="language" />,
                <ThemeSwitcher key="theme" />,
              ]}
              menuItemRender={(item, dom) => {
                const isActive = pathname.startsWith(item.path) || 
                  (item.routes && item.routes.some(route => pathname.startsWith(route.path)));
                // Add a safe fallback for currentTheme in tests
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
          <Routes>
            <Route path="/welcome" element={<SummaryPage />} />
            <Route path="/formulas" element={<Navigate to="/formulas/algebra" replace />} />
            <Route path="/formulas/*" element={<FormulaPage />} />
            <Route path="/problems" element={<Navigate to="/problems/algebra" replace />} />
            <Route path="/problems/*" element={<ProblemsPage />} />
            <Route path="/online-exam" element={<OnlineExam />} />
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
            <Route path="/exams" element={<ExamsManager />} />
            <Route path="/exams/:type/:id" element={<OnlineExam />} />
            {/* 添加Schema编辑器路由 */}
            <Route path="/admin/schema-editor" element={<SchemaList />} />
            <Route path="/admin/schema-editor/:schemaName" element={<SchemaEditor />} />
            <Route index element={<Navigate to="/welcome" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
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

export default MainApp;
