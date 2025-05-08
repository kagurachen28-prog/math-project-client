import React, { useState } from 'react';
import { 
  Checkbox, 
  Button, 
  Card, 
  Space, 
  Typography, 
  message, 
  Alert, 
  Divider, 
  List 
} from 'antd';
import { DeleteOutlined, QuestionCircleOutlined, SyncOutlined } from '@ant-design/icons';
import { useI18n } from '../../i18n';
import BaseDrawer from '../common/BaseDrawer';
import { clearCache, getApiCache } from '../../api/mathService';

const { Title, Text, Paragraph } = Typography;

/**
 * 缓存清理面板组件
 * 允许用户清理特定类型的API数据缓存
 */
const CacheClearPanel = ({ visible, onClose }) => {
  const { t, locale } = useI18n();
  const [selectedCaches, setSelectedCaches] = useState([]);
  const [cacheStats, setCacheStats] = useState(null);
  const [loading, setLoading] = useState(false);

  // 获取缓存信息
  const fetchCacheStats = () => {
    setLoading(true);
    try {
      const stats = getApiCache();
      setCacheStats(stats);
    } catch (error) {
      console.error('Error fetching cache stats:', error);
    } finally {
      setLoading(false);
    }
  };

  // 当面板显示时获取缓存信息
  React.useEffect(() => {
    if (visible) {
      fetchCacheStats();
    } else {
      // 关闭面板时重置选择
      setSelectedCaches([]);
    }
  }, [visible]);

  // 缓存选项列表
  const cacheOptions = [
    { 
      value: 'problems', 
      label: t('debug.cache.problemsCache'),
      description: t('debug.cache.problemsCacheDesc')
    },
    { 
      value: 'knowledgeAggregate', 
      label: t('debug.cache.knowledgeCache'),
      description: t('debug.cache.knowledgeCacheDesc')
    },
    { 
      value: 'competitions', 
      label: t('debug.cache.competitionsCache'),
      description: t('debug.cache.competitionsCacheDesc')
    },
    { 
      value: 'formulaLists', 
      label: t('debug.cache.formulaListsCache'),
      description: t('debug.cache.formulaListsCacheDesc')
    }
  ];
  
  // 检查是否选中某个选项
  const isChecked = (value) => selectedCaches.includes(value);
  
  // 处理复选框变化
  const toggleSelection = (value) => {
    if (isChecked(value)) {
      setSelectedCaches(selectedCaches.filter(item => item !== value));
    } else {
      setSelectedCaches([...selectedCaches, value]);
    }
  };
  
  // 处理清除缓存
  const handleClearCache = () => {
    if (selectedCaches.length === 0) {
      message.info(t('debug.cache.pleaseSelectCache'));
      return;
    }
    
    // 如果选择了所有选项，直接调用clearCache()清除所有缓存
    if (selectedCaches.length === cacheOptions.length) {
      clearCache();
      message.success(t('debug.cache.allCacheCleared'));
    } else {
      // 否则逐个清除选中的缓存
      selectedCaches.forEach(cacheKey => {
        clearCache(cacheKey);
      });
      
      message.success(t('debug.cache.selectedCacheCleared', { count: selectedCaches.length }));
    }
    
    // 重新获取缓存统计
    setTimeout(fetchCacheStats, 500);
    
    // 清空选择
    setSelectedCaches([]);
  };
  
  // 选择全部或取消全部
  const selectAll = () => {
    setSelectedCaches(cacheOptions.map(option => option.value));
  };
  
  const selectNone = () => {
    setSelectedCaches([]);
  };
  
  // 额外的底部按钮
  const extraFooter = (
    <Button
      type="primary"
      danger
      icon={<DeleteOutlined />}
      onClick={handleClearCache}
      disabled={selectedCaches.length === 0}
    >
      {t('debug.cache.clearSelectedCache')}
    </Button>
  );
  
  // 渲染缓存统计信息
  const renderCacheStats = () => {
    if (!cacheStats) return null;
    
    const statsItems = [
      {
        label: t('debug.cache.knowledgeCache'),
        value: cacheStats.knowledgeAggregate ? t('debug.cache.cached') : t('debug.cache.notCached'),
        status: cacheStats.knowledgeAggregate ? 'success' : 'default'
      },
      {
        label: t('debug.cache.problemsCachedCount'),
        value: Object.keys(cacheStats.problems || {}).length,
        status: Object.keys(cacheStats.problems || {}).length > 0 ? 'success' : 'default'
      },
      {
        label: t('debug.cache.competitionsCachedCount'),
        value: cacheStats.competitionsSize || 0,
        status: (cacheStats.competitionsSize || 0) > 0 ? 'success' : 'default'
      },
      {
        label: t('debug.cache.formulaListsCachedCount'),
        value: Object.keys(cacheStats.formulaLists || {}).length,
        status: Object.keys(cacheStats.formulaLists || {}).length > 0 ? 'success' : 'default'
      }
    ];
    
    return (
      <Card 
        title={t('debug.cache.currentCacheStatus')}
        size="small"
        extra={
          <Button
            icon={<SyncOutlined />}
            size="small"
            onClick={fetchCacheStats}
            loading={loading}
          >
            {t('common.refresh')}
          </Button>
        }
      >
        <List
          size="small"
          dataSource={statsItems}
          renderItem={item => (
            <List.Item>
              <Text>{item.label}: </Text>
              <Text type={item.status === 'success' ? 'success' : 'secondary'}>
                {item.value}
              </Text>
            </List.Item>
          )}
        />
      </Card>
    );
  };
  
  return (
    <BaseDrawer
      title={t('debug.cache.cacheManagement')}
      open={visible}
      onClose={onClose}
      width={600}
      extraFooter={extraFooter}
    >
      <Space direction="vertical" style={{ width: '100%' }}>
        <Alert
          message={t('debug.cache.instructions')}
          description={t('debug.cache.instructionsDesc')}
          type="info"
          showIcon
          icon={<QuestionCircleOutlined />}
        />
        
        {renderCacheStats()}
        
        <Divider>{t('debug.cache.selectCacheToClear')}</Divider>
        
        <div style={{ marginBottom: 16 }}>
          <Space>
            <Button size="small" onClick={selectAll}>
              {t('common.selectAll')}
            </Button>
            <Button size="small" onClick={selectNone}>
              {t('common.selectNone')}
            </Button>
          </Space>
        </div>
        
        <List
          bordered
          dataSource={cacheOptions}
          renderItem={option => (
            <List.Item 
              key={option.value}
              onClick={() => toggleSelection(option.value)}
              style={{ cursor: 'pointer' }}
            >
              <Checkbox
                checked={isChecked(option.value)}
                onChange={() => toggleSelection(option.value)}
              >
                <div>
                  <Text strong>{option.label}</Text>
                  <div>
                    <Text type="secondary">{option.description}</Text>
                  </div>
                </div>
              </Checkbox>
            </List.Item>
          )}
        />
        
        <Divider />
        
        <Button 
          type="primary" 
          danger 
          block
          icon={<DeleteOutlined />}
          onClick={handleClearCache}
          disabled={selectedCaches.length === 0}
        >
          {t('debug.cache.clearSelectedCacheCount', { count: selectedCaches.length })}
        </Button>
      </Space>
    </BaseDrawer>
  );
};

export default CacheClearPanel;