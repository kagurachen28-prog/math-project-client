import React, { useCallback, useState, useEffect } from 'react';
import { Card, Tabs, Typography, Button, Spin, Image, Tag } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useKnowledgePointsUi } from '../../hooks/useKnowledgePointsI18n';
import { useFeatureFlags } from '../../context/FeatureFlagsContext';
import { useI18n } from '../../i18n';
import { renderFormula } from '../FormulaUtils';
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
  
  const [renderedTitle, setRenderedTitle] = useState('');
  const [renderedDescription, setRenderedDescription] = useState('');
  const [renderedDetailedDescription, setRenderedDetailedDescription] = useState({});
  const [renderedExamples, setRenderedExamples] = useState([]);
  const [loading, setLoading] = useState(false);
  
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

  // Render LaTeX in all fields
  useEffect(() => {
    const renderContent = async () => {
      setLoading(true);
      
      try {
        // Render title
        if (knowledgePoint.title) {
          const renderedTitleText = await renderFormula(knowledgePoint.title);
          setRenderedTitle(renderedTitleText);
        }
        
        // Render description
        if (knowledgePoint.description) {
          const renderedDescriptionText = await renderFormula(knowledgePoint.description);
          setRenderedDescription(renderedDescriptionText);
        }
        
        // Render detailed description
        const detailedDesc = parseDetailedDescription();
        const renderedDetailed = {};
        
        for (const [key, value] of Object.entries(detailedDesc)) {
          if (typeof value === 'string') {
            renderedDetailed[key] = await renderFormula(value);
          } else {
            renderedDetailed[key] = value;
          }
        }
        
        setRenderedDetailedDescription(renderedDetailed);
        
        // Render examples
        const examples = parseExamples();
        const rendered = [];
        
        for (const example of examples) {
          const renderedExample = { ...example };
          
          if (example.problem) {
            renderedExample.problem = await renderFormula(example.problem);
          }
          
          if (example.text) {
            renderedExample.text = await renderFormula(example.text);
          }
          
          if (example.solution) {
            renderedExample.solution = await renderFormula(example.solution);
          }
          
          if (example.answer) {
            renderedExample.answer = await renderFormula(example.answer);
          }
          
          rendered.push(renderedExample);
        }
        
        setRenderedExamples(rendered);
      } catch (err) {
        console.error('Error rendering LaTeX in knowledge point:', err);
      } finally {
        setLoading(false);
      }
    };
    
    renderContent();
  }, [knowledgePoint]);
  
  const detailedDescription = parseDetailedDescription();
  const examples = parseExamples();
  const relatedConcepts = parseRelatedConcepts();
  
  if (loading) {
    return (
      <div className={className} style={{ textAlign: 'center', padding: '40px', ...style }}>
        <Spin size="large" />
        <div style={{ marginTop: '16px' }}>Loading content...</div>
      </div>
    );
  }
  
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
        <Title level={3} dangerouslySetInnerHTML={{ __html: renderedTitle || knowledgePoint.title }} />
        <Paragraph dangerouslySetInnerHTML={{ __html: renderedDescription || knowledgePoint.description }} />
        
        <Tabs defaultActiveKey="details">
          <TabPane tab={ui.details} key="details">
            {Object.entries(renderedDetailedDescription).length > 0 ? 
              Object.entries(renderedDetailedDescription).map(([section, content]) => (
                <div key={section}>
                  <Title level={4}>{section}</Title>
                  <Paragraph dangerouslySetInnerHTML={{ __html: content }} />
                </div>
              ))
              :
              Object.entries(detailedDescription).map(([section, content]) => (
                <div key={section}>
                  <Title level={4}>{section}</Title>
                  <Paragraph>{content}</Paragraph>
                </div>
              ))
            }
            
            {/* If there are images, display them */}
            {knowledgePoint.images && knowledgePoint.images.map((image, index) => (
              <ImageContainer key={index}>
                <Image
                  src={image.url || `/api/images/${image.path}`}
                  alt={`${knowledgePoint.title} - ${index + 1}`}
                  style={{ maxWidth: '100%' }}
                  fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMIAAADDCAYAAADQvc6UAAABRWlDQ1BJQ0MgUHJvZmlsZQAAKJFjYGASSSwoyGFhYGDIzSspCnJ3UoiIjFJgf8LAwSDCIMogwMCcmFxc4BgQ4ANUwgCjUcG3awyMIPqyLsis7PPOq3QdDFcvjV3jOD1boQVTPQrgSkktTgbSf4A4LbmgqISBgTEFyFYuLykAsTuAbJEioKOA7DkgdjqEvQHEToKwj4DVhAQ5A9k3gGyB5IxEoBmML4BsnSQk8XQkNtReEOBxcfXxUQg1Mjc0dyHgXNJBSWpFCY"
                />
              </ImageContainer>
            ))}
            
            {/* If no sections and no images, show a message */}
            {Object.keys(renderedDetailedDescription).length === 0 && 
             Object.keys(detailedDescription).length === 0 && 
             (!knowledgePoint.images || knowledgePoint.images.length === 0) && (
              <Paragraph>No detailed information available.</Paragraph>
            )}
          </TabPane>
          
          <TabPane tab={ui.examples} key="examples">
            {renderedExamples.length > 0 ? (
              renderedExamples.map((example, index) => (
                <Card key={index} style={{ marginBottom: 16 }}>
                  <Title level={5}>{ui.examplePrefix} {index + 1}</Title>
                  <Paragraph>
                    <Text strong>{ui.problemLabel}: </Text>
                    <span dangerouslySetInnerHTML={{ __html: example.text || example.problem }} />
                  </Paragraph>
                  {(example.solution || example.answer) && (
                    <Paragraph>
                      <Text strong>{ui.solutionLabel}: </Text>
                      <span dangerouslySetInnerHTML={{ __html: example.solution || example.answer }} />
                    </Paragraph>
                  )}
                </Card>
              ))
            ) : (
              examples.length > 0 ? (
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
              )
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