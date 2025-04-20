import React from 'react';
import { Select, Spin } from 'antd';
import { useKnowledgeCategories, useKnowledgePointsUi } from '../../hooks/useKnowledgePointsI18n';
import { useFeatureFlags } from '../../context/FeatureFlagsContext';

/**
 * Category Selector Component
 * Allows users to select a knowledge point category
 */
const CategorySelector = ({ value, onChange, className, style }) => {
  const { categories, loading, error } = useKnowledgeCategories();
  const ui = useKnowledgePointsUi();
  const { enableKnowledgePointsI18n } = useFeatureFlags();
  
  // Handle loading state
  if (loading) {
    return (
      <div className={className} style={style}>
        <Spin size="small" /> {ui.loadingKnowledgePoints}
      </div>
    );
  }
  
  // Handle error state
  if (error) {
    return (
      <div className={className} style={{ color: 'red', ...style }}>
        Error loading categories: {error.message}
      </div>
    );
  }
  
  return (
    <Select
      value={value}
      onChange={onChange}
      placeholder={ui.selectCategory}
      className={className}
      style={{ width: '100%', ...style }}
      showSearch
      filterOption={(input, option) =>
        option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
      }
      data-testid="category-selector"
    >
      {categories.map(category => (
        <Select.Option 
          key={enableKnowledgePointsI18n ? category.key : category.category} 
          value={enableKnowledgePointsI18n ? category.key : category.category}
        >
          {enableKnowledgePointsI18n ? category.name : category.category}
        </Select.Option>
      ))}
    </Select>
  );
};

export default CategorySelector;