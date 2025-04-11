import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Button, Dropdown, Tag, Drawer } from 'antd';
import ProblemDetailDrawer from './ProblemDetailDrawer';
import { ProTable } from '@ant-design/pro-components';
import { getProblemsByCategory } from '../api/mathService';
import { PageContainer, ProCard, ProFormGroup, ProFormSwitch } from '@ant-design/pro-components';
import { renderFormula } from './FormulaUtils';
import {
  EllipsisOutlined
} from '@ant-design/icons';


const ProblemsPage = () => {
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [renderedProblems, setRenderedProblems] = useState({});
  const [problems, setProblems] = useState([]);
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [drawerVisible, setDrawerVisible] = useState(false);

  // Extract category from path (e.g. /problem/algebra -> algebra)
  const getCurrentCategory = () => {
    const pathParts = location.pathname.split('/');
    return pathParts[pathParts.length - 1];
  };

  useEffect(() => {
    const fetchProblems = async () => {
      const category = getCurrentCategory();
      if (!category) return;
      
      try {
        setLoading(true);
        const problemsData = await getProblemsByCategory(category);
        setProblems(problemsData);

        // Pre-render formulas
        const rendered = {};
        for (const problem of problemsData) {
          rendered[problem.id] = await renderFormula(problem.question);
        }
        setRenderedProblems(rendered);
      } catch (error) {
        console.error('Error loading problems:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProblems();
  }, [location.pathname]);

    const handleOptionChange = (e) => {
      //TBD
    };

  return (
    <>
      <div style={{ display: 'flex', height: '100%' }}>
        {/* Main Content - full width since sidebar is handled by ProLayout */}
        <div style={{ flex: 1, padding: 16 }}>
          <PageContainer subTitle={`${getCurrentCategory()} Problems`}>
            <ProCard loading={loading}>
              <ProTable
                rowKey="id"
                dataSource={problems}
                columns={[
                  {
                    title: '编号',
                    dataIndex: 'problem_index',
                    width: 80,
                  },
                  {
                    title: '题目',
                    dataIndex: 'question',
                    render: (_, record) => (
                      <div 
                        style={{ cursor: 'pointer' }}
                        onClick={() => {
                          setSelectedProblem(record);
                          setDrawerVisible(true);
                        }}
                        dangerouslySetInnerHTML={{ __html: renderedProblems[record.id] || record.question }} 
                      />
                    ),
                  },
                  {
                    title: '难度',
                    dataIndex: 'difficulty',
                    width: 120,
                    sorter: (a, b) => a.difficulty - b.difficulty,
                    render: (difficulty) => {
                      // Predefined colors for every 0.25 step from 1 to 5
                      const colors = [
                        '#52c41a', // 1.00
                        '#5acc33', // 1.25
                        '#63d52d', // 1.50
                        '#6bdd26', // 1.75
                        '#73d13d', // 2.00
                        '#7fd645', // 2.25
                        '#8bdb4d', // 2.50
                        '#97e055', // 2.75
                        '#95de64', // 3.00
                        '#a5e46c', // 3.25
                        '#b5ea74', // 3.50
                        '#c5f07c', // 3.75
                        '#ffa940', // 4.00
                        '#ff9a35', // 4.25
                        '#ff8b2a', // 4.50
                        '#ff7c1f', // 4.75
                        '#ff4d4f'  // 5.00
                      ];
                      
                      // Calculate index (0-16) based on difficulty (1-5)
                      const index = Math.min(
                        Math.max(0, Math.floor((difficulty - 1) * 4)),
                        16
                      );
                      
                      return (
                        <Tag color={colors[index]}>
                          {difficulty.toFixed(2)}
                        </Tag>
                      );
                    },
                  },
                  {
                    title: '操作',
                    width: 120,
                    render: () => (
                      <ProFormGroup>
                        <ProFormSwitch
                          name="Solved"
                          noStyle
                          checkedChildren={'已解'}
                          unCheckedChildren={'未解'}
                        />
                      </ProFormGroup>
                    ),
                  },
                ]}
                toolBarRender={() => [
                  <Dropdown
                    key="menu"
                    menu={{
                      items: [
                        {
                          label: '已经解决',
                          key: 'solved',
                        },
                        {
                          label: '尚未解决',
                          key: 'unsolved',
                        },
                      ],
                    }}
                  >
                    <Button>
                      <EllipsisOutlined />
                    </Button>
                  </Dropdown>,
                ]}
                search={false}
                options={false}
                pagination={{
                  pageSize: 10,
                }}
                cardProps={{
                  bodyStyle: {
                    padding: 0,
                  },
                }}
              />
            </ProCard>
          </PageContainer>
        </div>
      </div>

      { drawerVisible &&
      <Drawer
        width={600}
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        destroyOnClose
      >
        {selectedProblem && (
          <ProblemDetailDrawer 
            problem={selectedProblem} 
            onClose={() => setDrawerVisible(false)}
          />
        )}
      </Drawer>
      }
    </>
  );
};

export default ProblemsPage;
