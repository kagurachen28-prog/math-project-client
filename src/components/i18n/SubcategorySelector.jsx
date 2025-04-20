import React from 'react';
import { Select, Spin } from 'antd';
import { useKnowledgeSubcategories, useKnowledgePointsUi } from '../../hooks/useKnowledgePointsI18n';
import { useFeatureFlags } from '../../context/FeatureFlagsContext';

/**
 * Subcategory Selector Component
 * Allows users to select a knowledge point subcategory for a given category
 */
const SubcategorySelector = ({ categoryKey, value, onChange, className, style }) => {
  const { subcategories, loading, error } = useKnowledgeSubcategories(categoryKey);
  const ui = useKnowledgePointsUi();
  const { enableKnowledgePointsI18n } = useFeatureFlags();
  
  // If no category is selected, show a placeholder
  if (!categoryKey) {
    return (
      <Select
        disabled
        placeholder={ui.noCategory}
        className={className}
        style={{ width: '100%', ...style }}
        data-testid="subcategory-selector-disabled"
      />
    );
  }
  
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
        Error loading subcategories: {error.message}
      </div>
    );
  }
  
  return (
    <Select
      value={value}
      onChange={onChange}
      placeholder={ui.selectSubcategory}
      className={className}
      style={{ width: '100%', ...style }}
      showSearch
      filterOption={(input, option) =>
        option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
      }
      data-testid="subcategory-selector"
    >
      {subcategories.map(subcategory => (
        <Select.Option 
          key={enableKnowledgePointsI18n ? subcategory.key : subcategory.subcategory} 
          value={enableKnowledgePointsI18n ? subcategory.key : subcategory.subcategory}
        >
          {enableKnowledgePointsI18n ? subcategory.name : subcategory.subcategory}
        </Select.Option>
      ))}
    </Select>
  );
};

export default SubcategorySelector;