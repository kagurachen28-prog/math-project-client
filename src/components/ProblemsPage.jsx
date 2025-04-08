import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Row, Col, Menu, Button, Typography, message } from 'antd';
import { getProblemCategoriesList, getProblemsByCategory } from '../api/problemsService';
import { PageContainer, ProCard, ProFormGroup, ProFormSwitch } from '@ant-design/pro-components';
import { renderFormula } from './FormulaUtils';

const { Text } = Typography;

const ProblemsPage = () => {
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [renderedProblems, setRenderedProblems] = useState({});
  const [problems, setProblems] = useState([]);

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
          rendered[problem.id] = await renderFormula(problem.description);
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
            <ProCard loading={loading} title={`${getCurrentCategory()} Problems`}>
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
                      title={`Difficulty: ${problem.difficulty}`}
                      hoverable
                      bordered
                      headerBordered
                      extra={
                        <>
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
                { false &&
                      <div style={{ marginTop: 16 }}>
                        {Object.entries(problem.options).map(([key, value]) => {
                          const renderedValue = problem.options?.[key] || value;
                          return (
                            <div key={key} style={{ marginBottom: 8 }}>
                              <input
                                type="radio"
                                id={`option-${key}`}
                                name="problem-options"
                                value={key}
                                checked={false}//{selectedOption === key}
                                onChange={handleOptionChange}
                              />
                              <label htmlFor={`option-${key}`} style={{ marginLeft: 8 }}>
                                <span dangerouslySetInnerHTML={{ __html: renderedValue }} />
                              </label>
                            </div>
                          );
                        })}
                      </div>
                }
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
