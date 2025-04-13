import React, { useState, useEffect } from 'react';
import {
  BookOutlined,
  QuestionCircleOutlined,
  LogoutOutlined,
  UserOutlined,
  ChromeFilled,
  CrownFilled,
  FileTextOutlined,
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
import PastPapersPage from './components/PastPapersPage';
import PastPaperExam from './components/PastPaperExam';
import PastPaperHistory from './components/PastPaperHistory';
import PastPaperResult from './components/PastPaperResult';

const getFormulaRoutes = () => ({
  path: '/formulas',
  name: '公式',
  icon: <BookOutlined />,
  routes: [
    {
      path: '/formulas/geometry',
      name: '几何',
      icon: <CrownFilled />,
      key: 'formulas-geometry',
    },
    {
      path: '/formulas/algebra',
      name: '代数',
      icon: <CrownFilled />,
      key: 'formulas-algebra',
    },
    {
      path: '/formulas/numbers',
      name: '数论',
      icon: <CrownFilled />,
      key: 'formulas-numbers',
    },
    {
      path: '/formulas/counting_and_probability',
      name: '计数与概率',
      icon: <CrownFilled />,
      key: 'formulas-counting_and_probability',
    },
    {
      path: '/formulas/problem_solving',
      name: 'Problem solving',
      icon: <CrownFilled />,
      key: 'problem solving',
    },
  ],
});

const getProblemsRoutes = () => ({
  path: '/problems',
  name: '练习题',
  icon: <QuestionCircleOutlined />,
  routes: [
    {
      path: '/problems/geometry',
      name: '几何',
      key: 'problems-geometry',
      icon: <ChromeFilled />,
    },
    {
      path: '/problems/algebra',
      name: '代数',
      key: 'problems-algebra',
      icon: <ChromeFilled />,
    },
    {
      path: '/problems/numbers',
      name: '数论',
      key: 'problems-numbers',
      icon: <ChromeFilled />,
    },
    {
      path: '/problems/counting_and_probability',
      name: '计数与概率',
      key: 'problems-counting_and_probability',
      icon: <ChromeFilled />,
    },
  ],
});

const getOnlineExamRoutes = () => ({
  path: '/online-exam',
  name: '在线考试',
  icon: <QuestionCircleOutlined />,
});

const getPastPapersRoutes = () => ({
  path: '/past-papers',
  name: '历年试卷',
  icon: <FileTextOutlined />,
});

const getCompetitionsRoutes = () => ({
  path: '/competitions',
  name: '竞赛介绍',
  icon: <BookOutlined />,
});

const getRoutes = () => ({
  path: '/',
  routes: [
    {
      path: '/welcome',
      name: '概要',
      icon: <BookOutlined />,
      component: <SummaryPage />,
    },
    getFormulaRoutes(),
    getProblemsRoutes(),
    getOnlineExamRoutes(),
    getPastPapersRoutes(),
    getCompetitionsRoutes(),
  ],
});

const MainApp = ({ username, onLogout }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [pathname, setPathname] = useState(location.pathname);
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

  const routes = getRoutes();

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
                          label: 'User Profile',
                          onClick: () => navigate('/settings/profile'),
                        },
                        {
                          key: 'logout',
                          icon: <LogoutOutlined />,
                          label: '退出登录',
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
                <LanguageSwitcher key="language" />,
                <QuestionCircleOutlined key="help" />,
              ]}
              menuItemRender={(item, dom) => {
                const isActive = pathname.startsWith(item.path) || 
                  (item.routes && item.routes.some(route => pathname.startsWith(route.path)));
                return (
                  <div 
                    onClick={() => {
                      if (item.path) {
                        navigate(item.path);
                        setPathname(item.path);
                      }
                    }}
                    style={{
                      color: isActive ? '#1890ff' : undefined,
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
