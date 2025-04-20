import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import KnowledgeDetailDrawer from './KnowledgeDetailDrawer';
import { Button, Row, Col } from 'antd';
import { PageContainer, ProCard, ProFormGroup, ProFormSwitch } from '@ant-design/pro-components';
import { renderFormula } from './FormulaUtils';
import KnowledgeService from '../api/KnowledgeService';
import { useI18n } from '../i18n';

const FormulaPage = () => {
  const location = useLocation();
  const [formulas, setFormulas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [renderedFormulas, setRenderedFormulas] = useState({});
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedFormula, setSelectedFormula] = useState(null);
  const { locale } = useI18n();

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
        // Use the new internationalized KnowledgeService with the subcategory 'formulas'
        const knowledgePoints = await KnowledgeService.getKnowledgePoints(category, 'formulas', locale);
        
        // Map the knowledge points to the expected formula structure
        const formulaData = knowledgePoints.map(kp => ({
          id: kp.id,
          title: kp.title,
          description: kp.description,
          detailedDescription: kp.detailed_description,
          examples: kp.examples
        }));
        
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
  }, [location.pathname, getCurrentCategory, locale]); // Add locale to dependency array

  return (
    <>
      <div style={{ display: 'flex', height: '100%' }}>
      {/* Main Content - full width since sidebar is handled by ProLayout */}
      <div style={{ flex: 1, padding: 16 }}>
        <PageContainer subTitle={`${getCurrentCategory()} Formulas`}>
          <ProCard loading={loading}>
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
                          language: locale,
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
