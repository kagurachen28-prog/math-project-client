import React, { useState, useEffect } from 'react';
import { 
  Typography, Space, Tag, Divider, Button, message,
  Spin, Tabs, Empty, Card, Row, Col, Progress, Input, Select,
  List, Switch, Tooltip, Layout
} from 'antd';
import { 
  SearchOutlined, FilterOutlined, SortAscendingOutlined,
  AppstoreOutlined, UnorderedListOutlined, CheckCircleOutlined,
  ExpandOutlined, BookOutlined, BulbOutlined
} from '@ant-design/icons';
import KnowledgeDetailDrawer from '../../components/KnowledgeDetailDrawer';
import { renderFormula } from '../../components/FormulaUtils';
import { useLocation } from 'react-router-dom';
import KnowledgeService from '../../api/KnowledgeService';
import { useI18n } from '../../i18n';
import './FormulaPage.css';
import { PageContainer } from '@ant-design/pro-components';

const { Title, Text, Paragraph } = Typography;
const { Search } = Input;
const { Content } = Layout;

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
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [searchText, setSearchText] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // 'all', 'learned', 'unlearned'
  const [sortBy, setSortBy] = useState('default'); // 'default', 'difficulty', 'alphabetical'

  const getCurrentCategory = React.useCallback(() => {
    const pathParts = location.pathname.split('/');
    return pathParts[pathParts.length - 1];
  }, [location.pathname]);

  useEffect(() => {
    fetchFormulas();
  }, [location.pathname, locale]);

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
            statusMap[item.knowledge_point_id] = item.is_read;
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
        if (formula.detailedDescription) {
          if (typeof formula.detailedDescription === 'string') {
            rendered[`detail_${formula.id}`] = await renderFormula(formula.detailedDescription);
          }
        }
      } catch (err) {
        console.error(`Error rendering formula ${formula.id}:`, err);
      }
    }
    setRenderedFormulas(rendered);
  };

  const filterAndSortFormulas = () => {
    let filtered = [...formulas];
    
    // Search filter
    if (searchText) {
      filtered = filtered.filter(f => 
        f.title.toLowerCase().includes(searchText.toLowerCase()) ||
        f.description.toLowerCase().includes(searchText.toLowerCase())
      );
    }
    
    // Status filter
    if (filterStatus === 'learned') {
      filtered = filtered.filter(f => readStatusMap[f.id]);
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

  const handleReadStatusChange = async (formulaId, checked) => {
    try {
      const result = await KnowledgeService.updateReadStatus(formulaId, checked);
      if (result.success) {
        setReadStatusMap(prev => ({ ...prev, [formulaId]: checked }));
        message.success(
          checked 
            ? (locale === 'zh' ? '已标记为已学习' : 'Marked as learned')
            : (locale === 'zh' ? '已取消学习标记' : 'Unmarked as learned')
        );
      }
    } catch (error) {
      message.error(locale === 'zh' ? '操作失败' : 'Operation failed');
    }
  };

  const openDetailDrawer = async (formula) => {
    try {
      setLoading(true);
      const fullKnowledgePoint = await KnowledgeService.getKnowledgePointById(formula.id);
      if (fullKnowledgePoint) {
        setSelectedFormula(fullKnowledgePoint);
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
  };

  const getProgress = () => {
    const total = formulas.length;
    const learned = Object.values(readStatusMap).filter(v => v).length;
    return { percent: total > 0 ? (learned / total) * 100 : 0, learned, total };
  };

  const progress = getProgress();

  const renderFormulaCard = (formula) => {
    const isLearned = readStatusMap[formula.id];
    
    return (
      <Card
        key={formula.id}
        className={`formula-card ${isLearned ? 'learned' : ''}`}
        hoverable
        actions={[
          <Tooltip title={locale === 'zh' ? '查看详情' : 'View Details'}>
            <Button 
              type="text" 
              icon={<ExpandOutlined />}
              onClick={() => openDetailDrawer(formula)}
            />
          </Tooltip>,
          <Tooltip title={isLearned ? (locale === 'zh' ? '已学习' : 'Learned') : (locale === 'zh' ? '标记为已学习' : 'Mark as learned')}>
            <Switch
              checked={isLearned}
              onChange={(checked) => handleReadStatusChange(formula.id, checked)}
              checkedChildren={<CheckCircleOutlined />}
              unCheckedChildren={<CheckCircleOutlined />}
            />
          </Tooltip>
        ]}
      >
        <Card.Meta
          title={
            <div className="card-title">
              <span dangerouslySetInnerHTML={{ 
                __html: renderedFormulas[`title_${formula.id}`] || formula.title 
              }} />
              {isLearned && (
                <CheckCircleOutlined style={{ color: '#52c41a', marginLeft: 8 }} />
              )}
            </div>
          }
          description={
            <div>
              <div 
                className="formula-preview"
                dangerouslySetInnerHTML={{ 
                  __html: renderedFormulas[`desc_${formula.id}`] || formula.description 
                }}
              />
              <Space style={{ marginTop: 8 }}>
                <Tag color={
                  formula.difficulty === 'easy' ? 'green' : 
                  formula.difficulty === 'hard' ? 'red' : 'orange'
                }>
                  {formula.difficulty}
                </Tag>
                {formula.tags?.map((tag, idx) => (
                  <Tag key={idx}>{tag}</Tag>
                ))}
              </Space>
            </div>
          }
        />
      </Card>
    );
  };

  const renderListItem = (formula) => {
    const isLearned = readStatusMap[formula.id];
    
    return (
      <List.Item
        key={formula.id}
        className={`formula-list-item ${isLearned ? 'learned' : ''}`}
        actions={[
          <Button 
            type="primary" 
            ghost
            onClick={() => openDetailModal(formula)}
          >
            {locale === 'zh' ? '查看详情' : 'View Details'}
          </Button>,
          <Switch
            checked={isLearned}
            onChange={(checked) => handleReadStatusChange(formula.id, checked)}
          />
        ]}
      >
        <List.Item.Meta
          avatar={
            isLearned ? 
            <CheckCircleOutlined style={{ fontSize: 24, color: '#52c41a' }} /> :
            <BookOutlined style={{ fontSize: 24, color: '#999' }} />
          }
          title={
            <span dangerouslySetInnerHTML={{ 
              __html: renderedFormulas[`title_${formula.id}`] || formula.title 
            }} />
          }
          description={
            <div>
              <Paragraph 
                ellipsis={{ rows: 2 }}
                dangerouslySetInnerHTML={{ 
                  __html: renderedFormulas[`desc_${formula.id}`] || formula.description 
                }}
              />
              <Space>
                <Tag color={
                  formula.difficulty === 'easy' ? 'green' : 
                  formula.difficulty === 'hard' ? 'red' : 'orange'
                }>
                  {formula.difficulty}
                </Tag>
              </Space>
            </div>
          }
        />
      </List.Item>
    );
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <PageContainer>
      {/* Header Section */}
      <div className="page-header">
        <div className="header-info">
          <Title level={2}>
            {getCurrentCategory()} {locale === 'zh' ? '数学公式' : 'Math Formulas'}
          </Title>
          <Space size="large">
            <Progress 
              type="circle" 
              percent={Math.round(progress.percent)} 
              width={80}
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
        </div>
        
        {/* Controls */}
        <div className="header-controls">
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
            
            <Button.Group>
              <Tooltip title={locale === 'zh' ? '网格视图' : 'Grid View'}>
                <Button 
                  type={viewMode === 'grid' ? 'primary' : 'default'}
                  icon={<AppstoreOutlined />}
                  onClick={() => setViewMode('grid')}
                />
              </Tooltip>
              <Tooltip title={locale === 'zh' ? '列表视图' : 'List View'}>
                <Button 
                  type={viewMode === 'list' ? 'primary' : 'default'}
                  icon={<UnorderedListOutlined />}
                  onClick={() => setViewMode('list')}
                />
              </Tooltip>
            </Button.Group>
          </Space>
        </div>
      </div>

      <Divider />

      {/* Content Area */}
      {filteredFormulas.length === 0 ? (
        <Empty 
          description={locale === 'zh' ? '没有找到匹配的公式' : 'No formulas found'} 
          style={{ marginTop: 50 }}
        />
      ) : viewMode === 'grid' ? (
        <Row gutter={[16, 16]}>
          {filteredFormulas.map((formula) => (
            <Col key={formula.id} xs={24} sm={12} md={8} lg={6}>
              {renderFormulaCard(formula)}
            </Col>
          ))}
        </Row>
      ) : (
        <List
          itemLayout="horizontal"
          dataSource={filteredFormulas}
          renderItem={renderListItem}
          pagination={{
            pageSize: 10,
            showTotal: (total) => locale === 'zh' ? `共 ${total} 项` : `Total ${total} items`
          }}
        />
      )}

      {/* Knowledge Detail Drawer */}
      {drawerVisible && (
        <KnowledgeDetailDrawer 
          open={drawerVisible}
          onClose={() => setDrawerVisible(false)}
          knowledgePoint={selectedFormula}
        />
      )}
    </PageContainer>
  );
};

export default FormulaPage;