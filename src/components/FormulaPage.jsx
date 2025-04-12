import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import KnowledgeDetailDrawer from './KnowledgeDetailDrawer';
import { getFormulaList } from '../api/mathService';
import { Button, Row, Col } from 'antd';
import { PageContainer, ProCard, ProFormGroup, ProFormSwitch } from '@ant-design/pro-components';
import { renderFormula } from './FormulaUtils';

const FormulaPage = () => {
  const location = useLocation();
  const [formulas, setFormulas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [renderedFormulas, setRenderedFormulas] = useState({});
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedFormula, setSelectedFormula] = useState(null);

  // Extract category from path (e.g. /formulas/algebra -> algebra)
  const getCurrentCategory = React.useCallback(() => {
    const pathParts = location.pathname.split('/');
    return pathParts[pathParts.length - 1];
  }, [location.pathname]);

  useEffect(() => {
    const fetchFormulas = async () => {
      const category = getCurrentCategory();
      if (!category) return;
      
      try {
        setLoading(true);
        const formulaData = await getFormulaList(category);
        setFormulas(formulaData);
        
        // Pre-render formulas
        const rendered = {};
        for (const formula of formulaData) {
          rendered[formula.id] = await renderFormula(formula.description);
        }
        setRenderedFormulas(rendered);
      } catch (error) {
        console.error('Error loading formulas:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFormulas();
  }, [location.pathname, getCurrentCategory]);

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
          subTitle="数学公式与定理"
          footer={[
            <Button key="reset">重置</Button>,
            <Button key="submit" type="primary">
              提交答案
            </Button>,
          ]}
        >
          <ProCard loading={loading} title={`${getCurrentCategory()} Formulas`}>
            <Row gutter={[16, 16]}>
              {formulas.map((formula) => (
                <Col
                  key={formula.id}
                  xs={24}
                  sm={12}
                  md={8}
                  lg={8}
                >
                  <ProCard
                    layout="center"
                    title={formula.title}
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
                      width: '100%',
                      backgroundColor: 'rgba(0, 0, 0, 0.01)',
                      cursor: 'pointer'
                    }}
                    onClick={() => {
                      const knowledgePoint = {
                        ...formula,
                        detailedDescription: formula.detailedDescription || [{
                          language: 'en',
                          content: formula.description
                        }],
                        examples: formula.examples || []
                      };
                      setSelectedFormula(knowledgePoint);
                      setDrawerVisible(true);
                    }}
                  >
                    {formula.description && (
                      <div dangerouslySetInnerHTML={{ __html: renderedFormulas[formula.id] || formula.description }} />
                    )}
                  </ProCard>
                </Col>
              ))}
            </Row>
          </ProCard>
        </PageContainer>
      </div>
      </div>
      {drawerVisible && <KnowledgeDetailDrawer 
        open={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        knowledgePoint={selectedFormula}
      />}
    </>
  );
};

export default FormulaPage;
