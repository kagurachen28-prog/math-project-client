import React, { useState, useEffect } from 'react';
import { 
  Typography, Space, Tag, Divider, Button, Dropdown, message,
  Spin, Tabs, Empty, Card, Popover, Tooltip, Row, Col, Pagination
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
  const [readStatusMap, setReadStatusMap] = useState({});
  const [loadingStates, setLoadingStates] = useState({});
  const { locale } = useI18n();
  
  // Pagination state
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 12,
    total: 0
  });

  // Extract category from path (e.g. /formulas/algebra -> algebra)
  const getCurrentCategory = React.useCallback(() => {
    const pathParts = location.pathname.split('/');
    return pathParts[pathParts.length - 1];
  }, [location.pathname]);

  // Handle pagination change
  const handlePageChange = (page, pageSize) => {
    setPagination({
      ...pagination,
      current: page,
      pageSize: pageSize
    });
  };

  useEffect(() => {
    const fetchFormulas = async () => {
      const category = getCurrentCategory();
      if (!category) return;
      
      try {
        setLoading(true);
        
        // Calculate offset based on pagination
        const offset = (pagination.current - 1) * pagination.pageSize;
        
        // Get paginated knowledge points
        const response = await KnowledgeService.getKnowledgePointsPaginated(
          category, 
          {
            offset,
            limit: pagination.pageSize,
            locale
          }
        );
        
        // Update total count for pagination
        setPagination(prev => ({
          ...prev,
          total: response.total || 0
        }));
        
        // Map the knowledge points to the expected formula structure
        const formulaData = response.knowledgePoints.map(kp => ({
          id: kp.id,
          title: kp.title,
          description: kp.description,
          detailedDescription: kp.detailed_description,
          examples: kp.examples
        }));
        
        setFormulas(formulaData);
        
        // Fetch read status for all formulas
        if (formulaData.length > 0) {
          try {
            const ids = formulaData.map(f => f.id);
            const statusResult = await KnowledgeService.getBatchReadStatus(ids);
            
            const statusMap = {};
            if (statusResult.data) {
              statusResult.data.forEach(item => {
                statusMap[item.knowledge_point_id] = item.is_read;
              });
            }
            setReadStatusMap(statusMap);
          } catch (error) {
            console.error('Failed to fetch read status:', error);
          }
        }
        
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
        message.error(locale === 'zh' ? '加载知识点失败' : 'Failed to load knowledge points');
      } finally {
        setLoading(false);
      }
    };

    fetchFormulas();
  }, [location.pathname, getCurrentCategory, locale, pagination.current, pagination.pageSize]); // Add pagination to dependency array

  // Handle read status change
  const handleReadStatusChange = async (knowledgePointId, checked) => {
    setLoadingStates(prev => ({ ...prev, [knowledgePointId]: true }));
    
    try {
      const result = await KnowledgeService.updateReadStatus(knowledgePointId, checked);
      
      if (result.success) {
        setReadStatusMap(prev => ({ ...prev, [knowledgePointId]: checked }));
        message.success(checked 
          ? (locale === 'zh' ? '已标记为已学' : 'Marked as learned')
          : (locale === 'zh' ? '已标记为未学' : 'Marked as not learned')
        );
      } else {
        message.error(result.message || (locale === 'zh' ? '更新失败' : 'Update failed'));
      }
    } catch (error) {
      console.error('Error updating read status:', error);
      message.error(locale === 'zh' ? '更新失败，请重试' : 'Update failed, please try again');
    } finally {
      setLoadingStates(prev => ({ ...prev, [knowledgePointId]: false }));
    }
  };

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
        <PageContainer 
          subTitle={`${getCurrentCategory()} Formulas`}
          content={
            <div style={{ marginTop: 8 }}>
              {locale === 'zh' 
                ? `共 ${pagination.total} 个知识点` 
                : `Total ${pagination.total} knowledge points`}
            </div>
          }
        >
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
                      <div onClick={(e) => e.stopPropagation()}>
                        <ProFormSwitch
                          name={`learned_${formula.id}`}
                          noStyle
                          fieldProps={{
                            checked: readStatusMap[formula.id] || false,
                            loading: loadingStates[formula.id] || false,
                            onChange: (checked) => handleReadStatusChange(formula.id, checked)
                          }}
                          checkedChildren={locale === 'zh' ? '已学' : 'Learned'}
                          unCheckedChildren={locale === 'zh' ? '未学' : 'Not learned'}
                        />
                      </div>
                    }
                    style={{
                      width: '100%',
                      backgroundColor: 'rgba(0, 0, 0, 0.01)',
                      cursor: 'pointer'
                    }}
                    onClick={async () => {
                      try {
                        setLoading(true);
                        // 获取完整的知识点详情，而不是使用列表中的简化数据
                        const fullKnowledgePoint = await KnowledgeService.getKnowledgePointById(formula.id);
                        if (fullKnowledgePoint) {
                          // 对获取到的完整数据进行预处理
                          const processedKnowledgePoint = prepareFormulaForDrawer(fullKnowledgePoint);
                          setSelectedFormula(processedKnowledgePoint);
                          setDrawerVisible(true);
                        } else {
                          message.error(locale === 'zh' ? '无法获取知识点详情' : 'Could not get knowledge point details');
                        }
                      } catch (error) {
                        console.error('Error loading knowledge point details:', error);
                        message.error(locale === 'zh' ? '加载知识点详情失败' : 'Failed to load knowledge point details');
                      } finally {
                        setLoading(false);
                      }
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
            
            {/* Pagination component */}
            <div style={{ textAlign: 'center', marginTop: 24 }}>
              <Pagination
                current={pagination.current}
                pageSize={pagination.pageSize}
                total={pagination.total}
                onChange={handlePageChange}
                showSizeChanger
                pageSizeOptions={['12', '24', '36', '48']}
                showTotal={(total, range) => 
                  locale === 'zh' 
                    ? `${range[0]}-${range[1]} / ${total}个项目` 
                    : `${range[0]}-${range[1]} of ${total} items`
                }
              />
            </div>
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
