import React, { useState, useEffect } from 'react';
import KnowledgeDetailDrawer from './components/KnowledgeDetailDrawer';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkMath from 'remark-math';
import remarkRehype from 'remark-rehype';
import rehypeKatex from 'rehype-katex';
import rehypeStringify from 'rehype-stringify';
import {
  CalculatorOutlined,
  BookOutlined,
  SearchOutlined,
  PlusOutlined,
  QuestionCircleOutlined,
  UserOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import {
  PageContainer,
  ProCard,
  ProConfigProvider,
  ProLayout,
  SettingDrawer,
  ProFormGroup,
  ProFormSwitch,
} from '@ant-design/pro-components';
import {
  Button,
  ConfigProvider,
  Dropdown,
  Input,
  theme,
  message,
} from 'antd';
import * as knowledgeService from './api/knowledgeService';
import LandingPage from './LandingPage';

const FormulaItem = (props) => {
  const { token } = theme.useToken();
  return (
    <div
      style={{
        color: token.colorTextSecondary,
        fontSize: 14,
        cursor: 'pointer',
        lineHeight: '22px',
        marginBottom: 8,
        width: '33.33%',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.color = token.colorPrimary)}
      onMouseLeave={(e) => (e.currentTarget.style.color = token.colorTextSecondary)}
    >
      {props.children}
      <CalculatorOutlined style={{ marginLeft: 4 }} />
    </div>
  );
};

const SearchFormulas = () => {
  const { token } = theme.useToken();
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        marginRight: 24,
      }}
    >
      <Input
        style={{
          borderRadius: 4,
          marginRight: 12,
          backgroundColor: token.colorBgTextHover,
        }}
        prefix={
          <SearchOutlined style={{ color: token.colorTextLightSolid }} />
        }
        placeholder="搜索数学公式"
        variant="borderless"
      />
      <PlusOutlined
        style={{
          color: token.colorPrimary,
          fontSize: 24,
        }}
      />
    </div>
  );
};

const getRoutes = () => ({
  path: '/',
  routes: [
    {
      path: '/welcome',
      name: '欢迎',
      icon: <BookOutlined />,
      component: <LandingPage />,
    },
    {
      path: '/formulas',
      name: '公式库',
      icon: <CalculatorOutlined />,
      routes: [
        {
          path: '/formulas/geometry',
          name: '几何',
          key: 'geometry',
        },
        {
          path: '/formulas/algebra',
          name: '代数',
          key: 'algebra',
        },
        {
          path: '/formulas/numbers',
          name: '数论',
          key: 'numbers',
        },
        {
          path: '/formulas/counting_and_probability',
          name: '计数与概率',
          key: 'counting_and_probability',
        },
      ],
    },
    {
      path: '/practice',
      name: '练习题',
      icon: <BookOutlined />,
    },
  ],
});

const MainPage = ({ username, onLogout }) => {
  const [settings, setSetting] = useState({
    fixSiderbar: true,
    layout: 'mix',
    splitMenus: true,
  });

  const [pathname, setPathname] = useState(window.location.pathname === '/' ? '/formulas/geometry' : window.location.pathname);
  const [knowledgePoints, setKnowledgePoints] = useState({});
  const [loading, setLoading] = useState(false);

  const fetchKnowledgePoints = async (category) => {
    try {
      setLoading(true);
      const points = await knowledgeService.getKnowledgePoints(category, '');
      const grouped = points.reduce((acc, point) => {
        const subcategory = point.subcategory || 'Uncategorized';
        if (!acc[subcategory]) acc[subcategory] = [];
        acc[subcategory].push(point);
        return acc;
      }, {});
      setKnowledgePoints(grouped);
    } catch (err) {
      message.error('Failed to load knowledge points');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (pathname.startsWith('/formulas/')) {
      const category = pathname.split('/')[2];
      fetchKnowledgePoints(category);
      // Update browser URL to reflect current category
      window.history.replaceState(null, '', pathname);
    }
  }, [pathname]);
  const routes = getRoutes();

  const [renderedFormulas, setRenderedFormulas] = useState({});
  const [selectedKnowledge, setSelectedKnowledge] = useState(null);

  useEffect(() => {
    const renderAllFormulas = async () => {
      const newRendered = {};

      let needsUpdate = false;
      
      for (const [subcategory, points] of Object.entries(knowledgePoints)) {
        for (const point of points) {
          if (point.description && !renderedFormulas[point.id]) {
            needsUpdate = true;
            try {
              // Handle both $$...$$ and \[...\] delimiters
              const formulaText = point.description
                .replace(/^\$\$(.*)\$\$$/, '$1')
                .replace(/^\\\[(.*)\\\]$/, '$1');
              const result = await unified()
                .use(remarkParse)
                .use(remarkMath)
                .use(remarkRehype)
                .use(rehypeKatex, { 
                  strict: false,
                  output: 'mathml',
                  trust: true,
                  macros: {
                    "\\binom": "\\genfrac{(}{)}{0pt}{}{#1}{#2}"
                  }
                })
                .use(rehypeStringify)
                .process(formulaText);
              newRendered[point.id] = result.toString();
            } catch (err) {
              console.error('Error rendering LaTeX:', err);
              newRendered[point.id] = point.description;
            }
          }
        }
      }
      
      if (needsUpdate) {
        setRenderedFormulas(prev => ({...prev, ...newRendered}));
      }
    };

    renderAllFormulas();
  }, [knowledgePoints, renderedFormulas]);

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
            location={{ pathname }}
            avatarProps={{
              src: 'https://gw.alipayobjects.com/zos/antfincdn/XAosXuNZyF/BiazfanxmamNRoxxVxka.png',
              size: 'small',
              title: username,
              render: (_, dom) => (
                <Dropdown
                  menu={{
                    items: [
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
              <SearchFormulas key="search" />,
              <QuestionCircleOutlined key="help" />,
              <UserOutlined key="user" />,
            ]}
            menuItemRender={(item, dom) => (
              <div onClick={() => {
                setPathname(item.path || '/welcome');
                // Update URL immediately when clicking menu items
                window.history.pushState(null, '', item.path || '/welcome');
              }}>
                {dom}
              </div>
            )}
            {...settings}
          >
            {pathname === '/welcome' ? (
              <LandingPage />
            ) : (
              <PageContainer
                extra={[
                  <Button key="practice">练习</Button>,
                  <Button key="quiz" type="primary">测验</Button>,
                ]}
                subTitle="数学公式与定理"
                footer={[
                  <Button key="reset">重置</Button>,
                  <Button key="submit" type="primary">
                    提交答案
                  </Button>,
                ]}
              >
                <ProCard loading={loading} direction="column" gutter={[0, 16]}>
                {Object.entries(knowledgePoints).map(([subcategory, points]) => (
                  <ProCard 
                    key={subcategory}
                    title={subcategory}
                    ghost={false}
                    collapsible
                    style={{ 
                      marginBottom: 4, 
                      width: '100%',
                    }}
                  >
                    <div style={{ display: 'flex', flexWrap: 'wrap' }}>
                      {points.map((point, index) => (
                        <ProCard 
                          key={index} 
                          layout="center" 
                          title={point.title} 
                          hoverable 
                          bordered 
                          headerBordered
                          extra={
                            <ProFormGroup>
                              <ProFormSwitch
                                name="Learnt"
                                noStyle
                                checkedChildren={'已学'}
                                unCheckedChildren={'未学'}
                              />
                            </ProFormGroup>
                          }
                          style={{ 
                            width: 'calc(33% - 16px)',
                            maxWidth: '600px',
                            margin: '0 4px 4px 0',
                            backgroundColor: 'rgba(0, 0, 0, 0.01)',
                            cursor: 'pointer'
                          }}
                          onClick={() => setSelectedKnowledge(point)}
                        >
                          {point.description && (
                            <div 
                              dangerouslySetInnerHTML={{ __html: renderedFormulas[point.id] || point.description }} 
                            />
                          )}
                        </ProCard>
                      ))}
                    </div>
                  </ProCard>
                ))}
                </ProCard>
              </PageContainer>
            )}

            <SettingDrawer
              pathname={pathname}
              enableDarkTheme
              settings={settings}
              onSettingChange={setSetting}
              disableUrlParams
            />
          </ProLayout>
        </ConfigProvider>
      </ProConfigProvider>
      {selectedKnowledge && (
        <KnowledgeDetailDrawer
          knowledgePoint={selectedKnowledge}
          onClose={() => setSelectedKnowledge(null)}
        />
      )}
    </div>
  );
};

export default MainPage;
