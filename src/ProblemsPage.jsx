import React, { useState, useEffect } from 'react';
import { Row, Col, Menu, Button, Typography, message } from 'antd';
import { getProblemCategoriesList, getProblemsByCategory } from './api/problemsService';
import { PageContainer, ProCard, ProFormGroup, ProFormSwitch } from '@ant-design/pro-components';
import { theme } from 'antd';

const { useToken } = theme;
const { Title, Text } = Typography;

const ProblemsPage = () => {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const categoryData = await getProblemCategoriesList();
        setCategories(categoryData);
        if (categoryData.length > 0) {
          setSelectedCategory(categoryData[0]);
        }
      } catch (error) {
        console.error('Error loading categories:', error);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchProblemsWrapper = async () => {
      if (!selectedCategory) return;
      
      try {
        setLoading(true);
        await fetchProblems(selectedCategory);
      } catch (error) {
        console.error('Error loading problems:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProblemsWrapper();
  }, [selectedCategory]);


  const fetchProblems = async (category) => {
    setLoading(true);
    try {
      const problems = await getProblemsByCategory(category, 0, 100);
      setProblems(problems);
    } catch (error) {
      message.error('Failed to load problems');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div style={{ display: 'flex', height: '100%' }}>
        {/* Left Sidebar */}
        <div style={{ width: 200, borderRight: '1px solid #f0f0f0', padding: 16 }}>
          <h3>Categories</h3>
          <Menu
            mode="inline"
            selectedKeys={[selectedCategory]}
            onClick={({ key }) => setSelectedCategory(key)}
          >
            {categories.map(category => (
              <Menu.Item key={category}>{category}</Menu.Item>
            ))}
          </Menu>
        </div>

        {/* Main Content */}
        <div style={{ flex: 1, padding: 16 }}>
          <PageContainer
            extra={[
              <Button key="practice">练习</Button>,
              <Button key="quiz" type="primary">测验</Button>,
            ]}
            subTitle="数学问题库"
            footer={[
              <Button key="reset">重置</Button>,
              <Button key="submit" type="primary">
                提交答案
              </Button>,
            ]}
          >
            <ProCard loading={loading}>
              <Row gutter={[16, 16]}>
                {problems.map((problem) => (
                  <Col
                    key={problem.id}
                    xs={24}
                    sm={12}
                    md={8}
                    lg={8}
                  >
                    <ProCard
                      layout="center"
                      title={`Problem ${problem.problem_index}`}
                      hoverable
                      bordered
                      headerBordered
                      extra={
                        <>
                          <Text type="secondary">Difficulty: {problem.difficulty}</Text>
                          <ProFormGroup>
                            <ProFormSwitch
                              name="Solved"
                              noStyle
                              checkedChildren={'已解'}
                              unCheckedChildren={'未解'}
                            />
                          </ProFormGroup>
                        </>
                      }
                      style={{
                        width: '100%',
                        backgroundColor: 'rgba(0, 0, 0, 0.01)',
                        cursor: 'pointer'
                      }}
                    >
                      <div dangerouslySetInnerHTML={{ __html: problem.question }} />
                      <div style={{ marginTop: 16 }}>
                        {Object.entries(problem.options).map(([key, value]) => (
                          <div key={key}>
                            <Text strong>{key}: </Text>
                            <span dangerouslySetInnerHTML={{ __html: value }} />
                          </div>
                        ))}
                      </div>
                    </ProCard>
                  </Col>
                ))}
              </Row>
            </ProCard>
          </PageContainer>
        </div>
      </div>
    </>
  );
};

export default ProblemsPage;
