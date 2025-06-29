import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Progress, Card, Row, Col, Spin, Typography, Badge, List, Tag } from 'antd';
import { fetchKnowledgeProgress } from '../../redux/slices/knowledgeProgressSlice';
import { 
  selectKnowledgeProgressItems,
  selectKnowledgeProgressStatistics,
  selectKnowledgeProgressStatus,
  selectKnowledgeProgressError,
  selectOverallProgressPercentage,
  selectCategoriesWithProgress
} from '../../redux/selectors';

const { Title, Text } = Typography;

/**
 * Knowledge Progress Dashboard Component
 * 
 * Displays a summary of the user's knowledge point progress with statistics
 * Optimized with memoized selectors to prevent unnecessary re-renders
 * 
 * @param {Object} props - Component props
 * @param {number} props.userId - User ID to fetch progress for
 */
const KnowledgeProgressDashboard = ({ userId }) => {
  const dispatch = useDispatch();
  
  // Use memoized selectors instead of direct state access
  const items = useSelector(selectKnowledgeProgressItems);
  const statistics = useSelector(selectKnowledgeProgressStatistics);
  const status = useSelector(selectKnowledgeProgressStatus);
  const error = useSelector(selectKnowledgeProgressError);
  const overallProgress = useSelector(selectOverallProgressPercentage);
  const categoriesWithProgress = useSelector(selectCategoriesWithProgress);
  
  useEffect(() => {
    if (userId) {
      dispatch(fetchKnowledgeProgress(userId));
    }
  }, [userId, dispatch]);
  
  // Status badge color mapping
  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'green';
      case 'in_progress': return 'blue';
      case 'not_started': return 'default';
      default: return 'default';
    }
  };
  
  // Status text mapping
  const getStatusText = (status) => {
    switch (status) {
      case 'completed': return '已完成';
      case 'in_progress': return '学习中';
      case 'not_started': return '未开始';
      default: return '未知';
    }
  };
  
  if (status === 'loading') {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <Spin size="large" />
        <p>加载知识点学习进度...</p>
      </div>
    );
  }
  
  if (status === 'failed') {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <Typography.Text type="danger">
          加载失败: {error}
        </Typography.Text>
      </div>
    );
  }
  
  if (!statistics || !statistics.total) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <Typography.Text>
          暂无知识点学习进度数据
        </Typography.Text>
      </div>
    );
  }
  
  // Calculate overall progress percentage
  const totalPoints = statistics.total.total;
  const completedPoints = statistics.total.completed;
  const inProgressPoints = statistics.total.in_progress;
  const notStartedPoints = statistics.total.not_started;
  
  const totalProgressPercent = Math.round(
    ((completedPoints + (inProgressPoints * 0.5)) / totalPoints) * 100
  );
  
  return (
    <div className="knowledge-progress-dashboard">
      <Title level={2}>知识点学习进度</Title>
      
      {/* Overall Progress Card */}
      <Card style={{ marginBottom: 20 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} md={12}>
            <Title level={4}>总体进度</Title>
            <Progress 
              percent={totalProgressPercent} 
              status="active"
              strokeColor={{
                '0%': '#108ee9',
                '100%': '#87d068',
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
              <Text>已完成: {completedPoints} ({Math.round((completedPoints / totalPoints) * 100)}%)</Text>
              <Text>学习中: {inProgressPoints} ({Math.round((inProgressPoints / totalPoints) * 100)}%)</Text>
              <Text>未开始: {notStartedPoints} ({Math.round((notStartedPoints / totalPoints) * 100)}%)</Text>
            </div>
          </Col>
          <Col xs={24} md={12}>
            <Title level={4}>知识点总数</Title>
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
              <Title style={{ margin: 0 }}>{totalPoints}</Title>
            </div>
          </Col>
        </Row>
      </Card>
      
      {/* Progress by Category */}
      <Title level={3}>按类别统计</Title>
      <Row gutter={[16, 16]}>
        {statistics.by_category && Object.entries(statistics.by_category).map(([category, stats]) => {
          const categoryProgressPercent = Math.round(
            ((stats.completed + (stats.in_progress * 0.5)) / stats.total) * 100
          );
          
          return (
            <Col xs={24} md={12} lg={8} key={category}>
              <Card title={category} style={{ marginBottom: 16 }}>
                <Progress 
                  percent={categoryProgressPercent} 
                  size="small" 
                  status={categoryProgressPercent === 100 ? 'success' : 'active'}
                />
                <Row style={{ marginTop: 10 }}>
                  <Col span={8}>
                    <Badge color="green" text={`已完成: ${stats.completed}`} />
                  </Col>
                  <Col span={8}>
                    <Badge color="blue" text={`学习中: ${stats.in_progress}`} />
                  </Col>
                  <Col span={8}>
                    <Badge color="gray" text={`未开始: ${stats.not_started}`} />
                  </Col>
                </Row>
              </Card>
            </Col>
          );
        })}
      </Row>
      
      {/* Recently Updated Knowledge Points */}
      <Title level={3}>最近更新</Title>
      <Card>
        <List
          dataSource={items.slice(0, 5)} // Display only the 5 most recent items
          renderItem={item => (
            <List.Item>
              <List.Item.Meta
                title={`知识点 ID: ${item.knowledge_point_id}`}
                description={`最后更新: ${new Date(item.updated_at).toLocaleString()}`}
              />
              <Tag color={getStatusColor(item.status)}>
                {getStatusText(item.status)}
              </Tag>
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
};

// Memoize the component to prevent unnecessary re-renders
// Component will only re-render if userId prop changes
export default React.memo(KnowledgeProgressDashboard); 