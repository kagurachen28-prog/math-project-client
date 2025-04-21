import React, { useState } from 'react';
import { List, Card, Spin, Empty, Button, Pagination } from 'antd';
import { useKnowledgePoints, useKnowledgePointsUi } from '../../hooks/useKnowledgePointsI18n';
import { useFeatureFlags } from '../../context/FeatureFlagsContext';
import styled from 'styled-components';

const StyledList = styled(List)`
  .ant-list-item {
    margin-bottom: 16px;
    border-radius: 4px;
    overflow: hidden;
    transition: transform 0.3s, box-shadow 0.3s;
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }
  }
`;

const StyledCard = styled(Card)`
  height: 100%;
  cursor: pointer;
`;

/**
 * Knowledge Points List Component
 * Displays a list of knowledge points for a selected category and subcategory
 */
const KnowledgePointsList = ({
  categoryKey,
  subcategoryKey,
  onSelectKnowledgePoint,
  className,
  style
}) => {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  
  // Convert page to start index (0-based)
  const start = (page - 1) * pageSize;
  
  const { 
    knowledgePoints, 
    pagination, 
    loading, 
    error, 
    loadMore 
  } = useKnowledgePoints(categoryKey, subcategoryKey, { start, limit: pageSize });
  
  const ui = useKnowledgePointsUi();
  const { enableKnowledgePointsI18n } = useFeatureFlags();
  
  // Handle page change
  const handlePageChange = (newPage, newPageSize) => {
    setPage(newPage);
    setPageSize(newPageSize);
  };
  
  // If no category or subcategory is selected, show a placeholder
  if (!categoryKey || !subcategoryKey) {
    return (
      <Empty
        description={!categoryKey ? ui.noCategory : ui.noSubcategory}
        className={className}
        style={style}
      />
    );
  }
  
  // Handle loading state
  if (loading) {
    return (
      <div className={className} style={{ textAlign: 'center', padding: '40px', ...style }}>
        <Spin size="large" />
        <div style={{ marginTop: '16px' }}>{ui.loadingKnowledgePoints}</div>
      </div>
    );
  }
  
  // Handle error state
  if (error) {
    return (
      <div className={className} style={{ color: 'red', padding: '20px', ...style }}>
        Error loading knowledge points: {error.message}
      </div>
    );
  }
  
  // Handle no results
  if (!knowledgePoints || knowledgePoints.length === 0) {
    return (
      <Empty
        description={ui.noKnowledgePoints}
        className={className}
        style={style}
      />
    );
  }
  
  return (
    <>
      <StyledList
        className={className}
        style={style}
        dataSource={knowledgePoints}
        renderItem={item => (
          <List.Item key={enableKnowledgePointsI18n ? item.id : item.id}>
            <StyledCard
              title={item.title}
              onClick={() => onSelectKnowledgePoint(item)}
              hoverable
            >
              <p>{item.description}</p>
              <Button type="link" onClick={(e) => {
                e.stopPropagation();
                onSelectKnowledgePoint(item);
              }}>
                {ui.details}
              </Button>
            </StyledCard>
          </List.Item>
        )}
        data-testid="knowledge-points-list"
      />
      <Pagination
        current={page}
        pageSize={pageSize}
        total={pagination.total}
        onChange={handlePageChange}
        style={{ textAlign: 'center', marginTop: '16px' }}
      />
    </>
  );
};

export default KnowledgePointsList;