import React, { useState } from 'react';
import { Drawer, Space, Button, Tabs, Card } from 'antd';

const KnowledgeDetailDrawer = ({ knowledgePoint: rawKnowledgePoint, onClose }) => {
  const [activeTab, setActiveTab] = useState('en');
  const [exampleActiveTab, setExampleActiveTab] = useState(0);

  // Parse string props into JSON objects
  const knowledgePoint = {
    ...rawKnowledgePoint,
    detailedDescription: typeof rawKnowledgePoint.detailedDescription === 'string' 
      ? JSON.parse(rawKnowledgePoint.detailedDescription)
      : rawKnowledgePoint.detailedDescription,
    examples: typeof rawKnowledgePoint.examples === 'string'
      ? JSON.parse(rawKnowledgePoint.examples)
      : rawKnowledgePoint.examples
  };
  
  const renderDescription = () => {
    const description = knowledgePoint.detailedDescription?.find?.(d => d.language === activeTab)?.content || '';
    return (
      <div style={{ 
        lineHeight: '1.6',
        fontSize: '16px',
        padding: '16px 0'
      }}>
        {description.split('\n').map((paragraph, i) => (
          <p key={i} dangerouslySetInnerHTML={{ __html: paragraph }} />
        ))}
      </div>
    );
  };

  const renderExamples = () => {
    if (!knowledgePoint.examples?.length) return null;
    const example = knowledgePoint.examples[exampleActiveTab];
    return (
      <Card style={{ marginBottom: 16 }}>
        <h4>{example.question}</h4>
        <div>
          {Object.entries(example.options).map(([key, value]) => (
            <p key={key}>{key}: {value}</p>
          ))}
        </div>
        <div dangerouslySetInnerHTML={{ __html: example.solution }} />
      </Card>
    );
  };

  return (
    <Drawer
      title={knowledgePoint.title}
      placement="right"
      size="large"
      onClose={onClose}
      open={true}
      extra={
        <Space>
          <Button type="primary" onClick={onClose}>关闭</Button>
        </Space>
      }
    >
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={[
          {
            key: 'en',
            label: 'English',
          },
          {
            key: 'cn',
            label: '中文',
          },
        ]}
      />
      
      {renderDescription()}
      
      {knowledgePoint.examples?.some(e => e.language === activeTab) && (
        <div style={{ marginTop: 24 }}>
          <h3>Examples</h3>
          {renderExamples()}
        </div>
      )}
    </Drawer>
  );
};

export default KnowledgeDetailDrawer;
