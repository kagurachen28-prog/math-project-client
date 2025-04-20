import React, { useCallback } from 'react';
import { Card, Tabs, Typography, Button, Spin, Image, Tag } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useKnowledgePointsUi } from '../../hooks/useKnowledgePointsI18n';
import { useFeatureFlags } from '../../context/FeatureFlagsContext';
import { useI18n } from '../../i18n';
import styled from 'styled-components';

const { Title, Paragraph, Text } = Typography;
const { TabPane } = Tabs;

const StyledCard = styled(Card)`
  margin-bottom: 24px;
`;

const ImageContainer = styled.div`
  margin: 16px 0;
  text-align: center;
`;

const RelatedTag = styled(Tag)`
  margin-bottom: 8px;
  cursor: pointer;
`;

/**
 * Knowledge Point Detail Component
 * Displays detailed information about a selected knowledge point
 */
const KnowledgePointDetail = ({
  knowledgePoint,
  onBack,
  onRelatedClick,
  className,
  style
}) => {
  const ui = useKnowledgePointsUi();
  const { enableKnowledgePointsI18n } = useFeatureFlags();
  const { t } = useI18n();
  
  // Handle no knowledge point selected
  if (!knowledgePoint) {
    return null;
  }
  
  // Parse detailed description (contains JSON structure with sections)
  const parseDetailedDescription = () => {
    try {
      // If it's already an object, return it
      if (typeof knowledgePoint.detailedDescription === 'object') {
        return knowledgePoint.detailedDescription;
      }
      
      // Otherwise try to parse it as JSON
      return knowledgePoint.detailedDescription ? 
        JSON.parse(knowledgePoint.detailedDescription) : {};
    } catch (e) {
      console.error('Error parsing detailed description:', e);
      return {};
    }
  };
  
  // Parse examples (contains JSON array of examples)
  const parseExamples = () => {
    try {
      // If it's already an array, return it
      if (Array.isArray(knowledgePoint.examples)) {
        return knowledgePoint.examples;
      }
      
      // Otherwise try to parse it as JSON
      return knowledgePoint.examples ? 
        JSON.parse(knowledgePoint.examples) : [];
    } catch (e) {
      console.error('Error parsing examples:', e);
      return [];
    }
  };
  
  // Parse related concepts
  const parseRelatedConcepts = () => {
    try {
      if (Array.isArray(knowledgePoint.relatedConcepts)) {
        return knowledgePoint.relatedConcepts;
      }
      
      return knowledgePoint.relatedConcepts ? 
        JSON.parse(knowledgePoint.relatedConcepts) : [];
    } catch (e) {
      console.error('Error parsing related concepts:', e);
      return [];
    }
  };
  
  // Handler for clicking on a related concept
  const handleRelatedClick = useCallback((conceptKey) => {
    if (onRelatedClick) {
      onRelatedClick(conceptKey);
    }
  }, [onRelatedClick]);
  
  const detailedDescription = parseDetailedDescription();
  const examples = parseExamples();
  const relatedConcepts = parseRelatedConcepts();
  
  return (
    <div className={className} style={style}>
      <Button 
        type="text"
        icon={<ArrowLeftOutlined />}
        onClick={onBack}
        style={{ marginBottom: 16 }}
      >
        {ui.backToList}
      </Button>
      
      <StyledCard>
        <Title level={3}>{knowledgePoint.title}</Title>
        <Paragraph>{knowledgePoint.description}</Paragraph>
        
        <Tabs defaultActiveKey="details">
          <TabPane tab={ui.details} key="details">
            {Object.entries(detailedDescription).map(([section, content]) => (
              <div key={section}>
                <Title level={4}>{section}</Title>
                <Paragraph>{content}</Paragraph>
              </div>
            ))}
            
            {/* If there are images, display them */}
            {knowledgePoint.images && knowledgePoint.images.map((image, index) => (
              <ImageContainer key={index}>
                <Image
                  src={image.url || `/api/images/${image.path}`}
                  alt={`${knowledgePoint.title} - ${index + 1}`}
                  style={{ maxWidth: '100%' }}
                  fallback="data:image/png;base64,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"
                />
              </ImageContainer>
            ))}
            
            {/* If no sections and no images, show a message */}
            {Object.keys(detailedDescription).length === 0 && 
             (!knowledgePoint.images || knowledgePoint.images.length === 0) && (
              <Paragraph>No detailed information available.</Paragraph>
            )}
          </TabPane>
          
          <TabPane tab={ui.examples} key="examples">
            {examples.length > 0 ? (
              examples.map((example, index) => (
                <Card key={index} style={{ marginBottom: 16 }}>
                  <Title level={5}>{ui.examplePrefix} {index + 1}</Title>
                  <Paragraph>
                    <Text strong>{ui.problemLabel}: </Text>
                    {example.text || example.problem}
                  </Paragraph>
                  {(example.solution || example.answer) && (
                    <Paragraph>
                      <Text strong>{ui.solutionLabel}: </Text>
                      {example.solution || example.answer}
                    </Paragraph>
                  )}
                </Card>
              ))
            ) : (
              <Paragraph>{ui.noExamples}</Paragraph>
            )}
          </TabPane>
          
          {relatedConcepts && relatedConcepts.length > 0 && (
            <TabPane tab={ui.relatedConcepts} key="related">
              <div>
                {relatedConcepts.map((concept, index) => {
                  // For i18n system, concept will be a key
                  const conceptKey = typeof concept === 'string' ? concept : concept.key;
                  const conceptTitle = typeof concept === 'string' ? 
                    (enableKnowledgePointsI18n ? 
                      t(`knowledgePointsContent.${concept}.title`) : concept) : 
                    concept.title;
                    
                  return (
                    <RelatedTag 
                      key={index} 
                      color="blue"
                      onClick={() => handleRelatedClick(conceptKey)}
                    >
                      {conceptTitle}
                    </RelatedTag>
                  );
                })}
              </div>
            </TabPane>
          )}
        </Tabs>
      </StyledCard>
    </div>
  );
};

export default KnowledgePointDetail;