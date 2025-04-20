import React, { useState } from 'react';
import { Row, Col, Card, Space, Layout, Typography, Switch, Tooltip, Select } from 'antd';
import { TranslationOutlined } from '@ant-design/icons';
import CategorySelector from './CategorySelector';
import SubcategorySelector from './SubcategorySelector';
import KnowledgePointsList from './KnowledgePointsList';
import KnowledgePointDetail from './KnowledgePointDetail';
import { useKnowledgePointsUi } from '../../hooks/useKnowledgePointsI18n';
import { useFeatureFlags } from '../../context/FeatureFlagsContext';
import { useI18n } from '../../i18n';
import styled from 'styled-components';

const { Header, Content } = Layout;
const { Title } = Typography;
const { Option } = Select;

const StyledHeader = styled(Header)`
  background-color: white;
  border-bottom: 1px solid #f0f0f0;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const StyledContent = styled(Content)`
  padding: 24px;
  background-color: #f5f5f5;
  min-height: 85vh;
`;

const StyledSelect = styled(Select)`
  width: 120px;
  margin-left: 16px;
`;

/**
 * Knowledge Points Browser Component
 * A complete interface for browsing knowledge points with i18n support
 */
const KnowledgePointsBrowser = () => {
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSubcategory, setSelectedSubcategory] = useState('');
  const [selectedKnowledgePoint, setSelectedKnowledgePoint] = useState(null);
  const ui = useKnowledgePointsUi();
  const { enableKnowledgePointsI18n, toggleFeature } = useFeatureFlags();
  const { locale, setLocale, allLocales } = useI18n();
  
  // Handle category change
  const handleCategoryChange = (value) => {
    setSelectedCategory(value);
    setSelectedSubcategory('');
    setSelectedKnowledgePoint(null);
  };
  
  // Handle subcategory change
  const handleSubcategoryChange = (value) => {
    setSelectedSubcategory(value);
    setSelectedKnowledgePoint(null);
  };
  
  // Handle knowledge point selection
  const handleKnowledgePointSelection = (knowledgePoint) => {
    setSelectedKnowledgePoint(knowledgePoint);
  };
  
  // Handle back button click
  const handleBackClick = () => {
    setSelectedKnowledgePoint(null);
  };
  
  // Toggle i18n feature
  const handleToggleI18n = (checked) => {
    toggleFeature('enableKnowledgePointsI18n', checked);
  };
  
  // Language display names
  const languageNames = {
    en: 'English',
    zh: '中文'
  };
  
  return (
    <Layout>
      <StyledHeader>
        <Title level={3} style={{ margin: 0 }}>
          {ui.title}
        </Title>
        <Space>
          <Tooltip title="Toggle i18n support">
            <Switch
              checkedChildren={<TranslationOutlined />}
              unCheckedChildren={<TranslationOutlined />}
              checked={enableKnowledgePointsI18n}
              onChange={handleToggleI18n}
            />
          </Tooltip>
          
          {/* Using existing i18n system instead of a separate LanguageSwitcher component */}
          {enableKnowledgePointsI18n && (
            <StyledSelect
              value={locale}
              onChange={setLocale}
              data-testid="language-switcher"
            >
              {allLocales.map(lang => (
                <Option key={lang} value={lang}>
                  {languageNames[lang] || lang}
                </Option>
              ))}
            </StyledSelect>
          )}
        </Space>
      </StyledHeader>
      
      <StyledContent>
        <Row gutter={[16, 16]}>
          {!selectedKnowledgePoint ? (
            // Show category, subcategory selectors and knowledge points list
            <>
              <Col xs={24} md={6}>
                <Card title={ui.categories}>
                  <CategorySelector
                    value={selectedCategory}
                    onChange={handleCategoryChange}
                  />
                </Card>
              </Col>
              
              <Col xs={24} md={6}>
                <Card title={ui.subcategories}>
                  <SubcategorySelector
                    categoryKey={selectedCategory}
                    value={selectedSubcategory}
                    onChange={handleSubcategoryChange}
                  />
                </Card>
              </Col>
              
              <Col xs={24} md={12}>
                <KnowledgePointsList
                  categoryKey={selectedCategory}
                  subcategoryKey={selectedSubcategory}
                  onSelectKnowledgePoint={handleKnowledgePointSelection}
                />
              </Col>
            </>
          ) : (
            // Show knowledge point detail view
            <Col xs={24}>
              <KnowledgePointDetail
                knowledgePoint={selectedKnowledgePoint}
                onBack={handleBackClick}
              />
            </Col>
          )}
        </Row>
      </StyledContent>
    </Layout>
  );
};

export default KnowledgePointsBrowser;