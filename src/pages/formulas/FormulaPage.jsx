import React, { useState, useEffect } from 'react';
import { 
  Typography, Space, Tag, Divider, Button, Dropdown, message,
  Spin, Tabs, Empty, Card, Popover, Tooltip, Row, Col
} from 'antd';
import KnowledgeDetailDrawer from '../../components/KnowledgeDetailDrawer';
// Import directly from the module with named imports
import { FormulaItem, renderFormula } from '../../components/FormulaUtils';
import { useLocation } from 'react-router-dom';
import KnowledgeService from '../../api/KnowledgeService';
import { useI18n } from '../../i18n';
// Import CSS file for formula page styling
import './FormulaPage.css';

// Add PageContainer and other components you need
import { PageContainer, ProCard, ProFormGroup, ProFormSwitch } from '@ant-design/pro-components';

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
        const knowledgePoints = await KnowledgeService.getKnowledgePoints(category, locale);
        
        // Map the knowledge points to the expected formula structure
        const formulaData = knowledgePoints.map(kp => ({
          id: kp.id,
          title: kp.title,
          description: kp.description,
          detailedDescription: kp.detailed_description,
          examples: kp.examples
        }));
        
        setFormulas(formulaData);
        
        // Pre-render formulas with improved LaTeX rendering
        const rendered = {};
        for (const formula of formulaData) {
          // Render descriptions
          if (formula.description) {
            try {
              rendered[formula.id] = await renderFormula(formula.description);
            } catch (err) {
              console.error(`Error rendering formula ${formula.id}:`, err);
              rendered[formula.id] = formula.description;
            }
          }
          
          // Pre-render titles as well for better performance
          if (formula.title) {
            try {
              rendered[`title_${formula.id}`] = await renderFormula(formula.title);
            } catch (err) {
              console.error(`Error rendering title for formula ${formula.id}:`, err);
              rendered[`title_${formula.id}`] = formula.title;
            }
          }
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

  // Pre-process selected formula to ensure proper rendering in KnowledgeDetailDrawer
  const prepareFormulaForDrawer = (formula) => {
    // Make sure detailedDescription is properly formatted
    let processedDetailedDescription = formula.detailedDescription;
    
    // Handle the case where detailedDescription is a JSON string
    if (typeof formula.detailedDescription === 'string' && formula.detailedDescription.startsWith('{')) {
      try {
        processedDetailedDescription = JSON.parse(formula.detailedDescription);
      } catch (err) {
        console.error("Error parsing detailedDescription JSON:", err);
        // Create a simple object with the description as fallback
        processedDetailedDescription = {
          Description: formula.detailedDescription
        };
      }
    } else if (!formula.detailedDescription) {
      // If no detailed description, use the regular description as fallback
      processedDetailedDescription = {
        Description: formula.description
      };
    }
    
    return {
      ...formula,
      detailedDescription: processedDetailedDescription,
      examples: formula.examples || []
    };
  };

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
                    title={
                      <span dangerouslySetInnerHTML={{ 
                        __html: renderedFormulas[`title_${formula.id}`] || formula.title 
                      }} />
                    }
                    hoverable
                    bordered
                    headerBordered
                    className="formula-card"
                    extra={
                      <ProFormGroup>
                        <ProFormSwitch
                          name="Learnt"
                          noStyle
                          checkedChildren={locale === 'zh' ? '已学' : 'Learned'}
                          unCheckedChildren={locale === 'zh' ? '未学' : 'Not learned'}
                        />
                      </ProFormGroup>
                    }
                    style={{
                      width: '100%',
                      backgroundColor: 'rgba(0, 0, 0, 0.01)',
                      cursor: 'pointer'
                    }}
                    onClick={() => {
                      const knowledgePoint = prepareFormulaForDrawer(formula);
                      setSelectedFormula(knowledgePoint);
                      setDrawerVisible(true);
                    }}
                  >
                    {formula.description && (
                      <div 
                        dangerouslySetInnerHTML={{ __html: renderedFormulas[formula.id] || formula.description }} 
                        className="formula-card-content"
                      />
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
