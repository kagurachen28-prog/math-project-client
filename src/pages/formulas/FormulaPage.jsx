import React, { useState, useEffect } from 'react';
import { 
  Typography, Space, Tag, Divider, Button, message,
  Spin, Input, Select, Row, Col, Progress, Tooltip, Empty
} from 'antd';
import { 
  SearchOutlined, FilterOutlined, SortAscendingOutlined
} from '@ant-design/icons';
import KnowledgeDetailDrawer from '../../components/KnowledgeDetailDrawer';
import { renderFormula } from '../../components/FormulaUtils';
import { useLocation } from 'react-router-dom';
import KnowledgeService from '../../api/KnowledgeService';
import { useI18n } from '../../i18n';
import './FormulaPage.css';
import { PageContainer, ProCard } from '@ant-design/pro-components';
import { Form, Switch } from 'antd';

const { Title, Text } = Typography;
const { Search } = Input;

const FormulaPage = () => {
  const location = useLocation();
  const { locale } = useI18n();
  
  // State
  const [formulas, setFormulas] = useState([]);
  const [filteredFormulas, setFilteredFormulas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [renderedFormulas, setRenderedFormulas] = useState({});
  const [readStatusMap, setReadStatusMap] = useState({});
  const [selectedFormula, setSelectedFormula] = useState(null);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [loadingStates, setLoadingStates] = useState({});
  const [searchText, setSearchText] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // 'all', 'learned', 'unlearned'
  const [sortBy, setSortBy] = useState('default'); // 'default', 'difficulty', 'alphabetical'

  const getCurrentCategory = React.useCallback(() => {
    const pathParts = location.pathname.split('/');
    return pathParts[pathParts.length - 1];
  }, [location.pathname]);

  // Load formulas when component mounts or location changes
  useEffect(() => {
    fetchFormulas();
  }, [location.pathname, locale]);

  // Apply filters whenever dependencies change
  useEffect(() => {
    filterAndSortFormulas();
  }, [formulas, searchText, filterStatus, sortBy, readStatusMap]);

  const fetchFormulas = async () => {
    const category = getCurrentCategory();
    if (!category) return;
    
    try {
      setLoading(true);
      const response = await KnowledgeService.getKnowledgePointsPaginated(
        category, 
        { offset: 0, limit: 100, locale }
      );
      
      const formulaData = response.knowledgePoints.map(kp => ({
        id: kp.id,
        title: kp.title,
        description: kp.description,
        detailedDescription: kp.detailed_description,
        examples: kp.examples,
        difficulty: kp.difficulty || 'medium',
        tags: kp.tags || []
      }));
      
      setFormulas(formulaData);
      
      // Load read status
      if (formulaData.length > 0) {
        const ids = formulaData.map(f => f.id);
        const statusResult = await KnowledgeService.getBatchReadStatus(ids);
        
        const statusMap = {};
        if (statusResult.data) {
          statusResult.data.forEach(item => {
            // Server returns knowledgePointId and isRead (camelCase)
            statusMap[item.knowledgePointId] = item.isRead;
          });
        }
        setReadStatusMap(statusMap);
        
        // Pre-render all formulas
        await renderAllFormulas(formulaData);
      }
    } catch (error) {
      console.error('Error loading formulas:', error);
      message.error(locale === 'zh' ? '加载失败' : 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  const renderAllFormulas = async (formulaList) => {
    const rendered = {};
    for (const formula of formulaList) {
      try {
        if (formula.title) {
          rendered[`title_${formula.id}`] = await renderFormula(formula.title);
        }
        if (formula.description) {
          rendered[`desc_${formula.id}`] = await renderFormula(formula.description);
        }
        rendered[formula.id] = rendered[`desc_${formula.id}`] || formula.description;
      } catch (err) {
        console.error(`Error rendering formula ${formula.id}:`, err);
      }
    }
    setRenderedFormulas(rendered);
  };

  const filterAndSortFormulas = () => {
    if (!formulas || formulas.length === 0) {
      setFilteredFormulas([]);
      return;
    }

    let filtered = [...formulas];
    
    // Search filter
    if (searchText && searchText.trim()) {
      const searchLower = searchText.toLowerCase();
      filtered = filtered.filter(f => 
        f.title.toLowerCase().includes(searchLower) ||
        f.description.toLowerCase().includes(searchLower)
      );
    }
    
    // Status filter
    if (filterStatus === 'learned') {
      filtered = filtered.filter(f => readStatusMap[f.id] === true);
    } else if (filterStatus === 'unlearned') {
      filtered = filtered.filter(f => !readStatusMap[f.id]);
    }
    
    // Sorting
    if (sortBy === 'difficulty') {
      const difficultyOrder = { easy: 1, medium: 2, hard: 3 };
      filtered.sort((a, b) => 
        (difficultyOrder[a.difficulty] || 2) - (difficultyOrder[b.difficulty] || 2)
      );
    } else if (sortBy === 'alphabetical') {
      filtered.sort((a, b) => a.title.localeCompare(b.title));
    }
    
    setFilteredFormulas(filtered);
  };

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

  const prepareFormulaForDrawer = (formula) => {
    let processedDetailedDescription = formula.detailedDescription;
    
    if (typeof formula.detailedDescription === 'string' && formula.detailedDescription.startsWith('{')) {
      try {
        processedDetailedDescription = JSON.parse(formula.detailedDescription);
      } catch (err) {
        console.error("Error parsing detailedDescription JSON:", err);
        processedDetailedDescription = {
          Description: formula.detailedDescription
        };
      }
    } else if (!formula.detailedDescription) {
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

  const openDetailDrawer = async (formula) => {
    try {
      const fullKnowledgePoint = await KnowledgeService.getKnowledgePointById(formula.id);
      if (fullKnowledgePoint) {
        const processedKnowledgePoint = prepareFormulaForDrawer(fullKnowledgePoint);
        setSelectedFormula(processedKnowledgePoint);
        setDrawerVisible(true);
      } else {
        message.error(locale === 'zh' ? '无法获取知识点详情' : 'Could not get knowledge point details');
      }
    } catch (error) {
      console.error('Error loading knowledge point details:', error);
      message.error(locale === 'zh' ? '加载知识点详情失败' : 'Failed to load knowledge point details');
    }
  };

  const getProgress = () => {
    const total = formulas.length;
    const learned = Object.values(readStatusMap).filter(v => v).length;
    const percent = total > 0 ? (learned / total) * 100 : 0;
    
    return { percent, learned, total };
  };

  const progress = getProgress();

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <>
      <PageContainer 
        subTitle={`${getCurrentCategory()} Formulas`}
        content={
          <div style={{ marginTop: 8 }}>
            <Space size="large" style={{ width: '100%', justifyContent: 'space-between' }}>
              <Space size="large">
                <Progress 
                  type="circle" 
                  percent={Math.round(progress.percent)} 
                  size={60}
                  format={() => `${progress.learned}/${progress.total}`}
                />
                <div>
                  <Text strong>{locale === 'zh' ? '学习进度' : 'Progress'}</Text>
                  <br />
                  <Text type="secondary">
                    {locale === 'zh' 
                      ? `已学习 ${progress.learned} 个，还剩 ${progress.total - progress.learned} 个`
                      : `Learned ${progress.learned}, ${progress.total - progress.learned} remaining`
                    }
                  </Text>
                </div>
              </Space>
              
              {/* Search and Filter Controls */}
              <Space wrap>
                <Search
                  placeholder={locale === 'zh' ? '搜索公式...' : 'Search formulas...'}
                  allowClear
                  onChange={(e) => setSearchText(e.target.value)}
                  style={{ width: 200 }}
                />
                
                <Select
                  value={filterStatus}
                  onChange={setFilterStatus}
                  style={{ width: 120 }}
                  options={[
                    { value: 'all', label: locale === 'zh' ? '全部' : 'All' },
                    { value: 'learned', label: locale === 'zh' ? '已学习' : 'Learned' },
                    { value: 'unlearned', label: locale === 'zh' ? '未学习' : 'Not learned' }
                  ]}
                />
                
                <Select
                  value={sortBy}
                  onChange={setSortBy}
                  style={{ width: 120 }}
                  options={[
                    { value: 'default', label: locale === 'zh' ? '默认' : 'Default' },
                    { value: 'difficulty', label: locale === 'zh' ? '难度' : 'Difficulty' },
                    { value: 'alphabetical', label: locale === 'zh' ? '字母' : 'A-Z' }
                  ]}
                />
              </Space>
            </Space>
          </div>
        }
      >
        <ProCard loading={loading}>
          {filteredFormulas.length === 0 ? (
            <Empty 
              description={
                filterStatus === 'learned' 
                  ? (locale === 'zh' ? '暂无已学习的公式' : 'No learned formulas yet')
                  : filterStatus === 'unlearned'
                  ? (locale === 'zh' ? '太棒了！你已经学习了所有公式' : 'Great! You have learned all formulas')
                  : (locale === 'zh' ? '没有找到匹配的公式' : 'No matching formulas found')
              }
              style={{ marginTop: 50, marginBottom: 50 }}
            />
          ) : (
            <Row gutter={[16, 16]}>
              {filteredFormulas.map((formula) => (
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
                        <Switch
                          checked={readStatusMap[formula.id] || false}
                          loading={loadingStates[formula.id] || false}
                          onChange={(checked) => handleReadStatusChange(formula.id, checked)}
                          checkedChildren={locale === 'zh' ? '已学' : 'Learned'}
                          unCheckedChildren={locale === 'zh' ? '未学' : 'Not learned'}
                        />
                      </div>
                    }
                    style={{
                      width: '100%',
                      backgroundColor: readStatusMap[formula.id] ? 'rgba(82, 196, 26, 0.1)' : 'rgba(0, 0, 0, 0.01)',
                      cursor: 'pointer'
                    }}
                    onClick={() => openDetailDrawer(formula)}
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
          )}
        </ProCard>
      </PageContainer>
      
      {drawerVisible && (
        <KnowledgeDetailDrawer 
          open={drawerVisible}
          onClose={() => setDrawerVisible(false)}
          knowledgePoint={selectedFormula}
        />
      )}
    </>
  );
};

// Memoize the component to prevent unnecessary re-renders
// Formula rendering can be expensive, so this optimization is important
export default React.memo(FormulaPage);