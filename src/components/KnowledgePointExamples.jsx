import React from 'react';
import { Card, Typography, Alert } from 'antd';
import { MathJax, MathJaxContext } from 'better-react-mathjax';
import { useProcessedKnowledgeData } from './KnowledgePointProcessor';

const { Title, Text, Paragraph } = Typography;

/**
 * Component to display a knowledge point's examples with properly parsed LaTeX formulas
 * Uses our new parsing utilities to handle examples that come as raw JSON strings
 */
const KnowledgePointExamples = ({ knowledgePoint }) => {
  // Process the knowledge point data to parse examples
  const processedKnowledgePoint = useProcessedKnowledgeData(knowledgePoint);
  
  if (!processedKnowledgePoint) {
    return <div>Loading...</div>;
  }
  
  const { title, examples = [] } = processedKnowledgePoint;
  
  // Math rendering config
  const mathJaxConfig = {
    tex: {
      inlineMath: [['$', '$'], ['\\(', '\\)']],
      displayMath: [['$$', '$$'], ['\\[', '\\]']],
      processEscapes: true
    }
  };
  
  return (
    <MathJaxContext config={mathJaxConfig}>
      <Card title={<Title level={4}>{title}</Title>}>
        <Title level={5}>Examples</Title>
        
        {examples.length === 0 ? (
          <Alert type="info" message="No examples available for this knowledge point." />
        ) : (
          examples.map((example, index) => (
            <Card 
              key={index}
              type="inner" 
              title={`Example ${index + 1}`} 
              style={{ marginBottom: 16 }}
            >
              {example.problem && (
                <div className="example-problem">
                  <Text strong>Problem:</Text>
                  <Paragraph>
                    <MathJax>{example.problem}</MathJax>
                  </Paragraph>
                </div>
              )}
              
              {example.solution && (
                <div className="example-solution">
                  <Text strong>Solution:</Text>
                  <Paragraph>
                    <MathJax>{example.solution}</MathJax>
                  </Paragraph>
                </div>
              )}
            </Card>
          ))
        )}
      </Card>
    </MathJaxContext>
  );
};

export default KnowledgePointExamples;