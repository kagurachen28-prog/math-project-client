import React, { useState, useEffect } from 'react';
import { Drawer, Space, Button, Tabs, Card, Alert } from 'antd';
import { renderFormula } from './FormulaUtils';
import { useI18n } from '../i18n';

const KnowledgeDetailDrawer = ({ knowledgePoint: rawKnowledgePoint, open, onClose }) => {
  // Get the current locale from the website's language setting
  const { locale } = useI18n();
  const currentLanguage = locale === 'zh' ? 'cn' : 'en'; // Map 'zh' to 'cn' for database compatibility
  
  const [mainActiveTab, setMainActiveTab] = useState('description'); // Default tab is description
  const [exampleActiveTab, setExampleActiveTab] = useState(0);
  const [renderedDescriptions, setRenderedDescriptions] = useState({});
  const [renderedExamples, setRenderedExamples] = useState({});
  const [loading, setLoading] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [parseError, setParseError] = useState(false);
  const [renderedTitle, setRenderedTitle] = useState('');
  const [renderedDescription, setRenderedDescription] = useState('');

  // Safely parse JSON with error handling
  const safeJsonParse = (jsonString, fallback = null) => {
    if (!jsonString) return fallback;
    if (typeof jsonString !== 'string') return jsonString;
    
    try {
      return JSON.parse(jsonString);
    } catch (err) {
      console.error("JSON Parse Error:", err);
      setParseError(true);
      return fallback;
    }
  };

  // Parse string props into JSON objects with useMemo and error handling
  const knowledgePoint = React.useMemo(() => {
    try {
      // Only do synchronous operations in useMemo
      return {
        ...rawKnowledgePoint,
        examples: safeJsonParse(rawKnowledgePoint.examples, [])
      };
    } catch (err) {
      console.error("Error processing knowledge point data:", err);
      setParseError(true);
      return {
        ...rawKnowledgePoint,
        examples: []
      };
    }
  }, [rawKnowledgePoint]);
  
  useEffect(() => {
    const renderAllContent = async () => {
      setLoading(true);
      
      // Render the title with LaTeX
      if (rawKnowledgePoint.title) {
        try {
          const renderedTitleText = await renderFormula(rawKnowledgePoint.title);
          setRenderedTitle(renderedTitleText);
        } catch (err) {
          console.error("Error rendering formula in title:", err);
          setRenderedTitle(rawKnowledgePoint.title);
        }
      } else {
        setRenderedTitle(locale === 'zh' ? "知识点" : "Knowledge Point");
      }
      
      // Render the description field
      if (rawKnowledgePoint.description) {
        try {
          const renderedDescriptionText = await renderFormula(rawKnowledgePoint.description);
          setRenderedDescription(renderedDescriptionText);
        } catch (err) {
          console.error("Error rendering formula in description:", err);
          setRenderedDescription(rawKnowledgePoint.description);
        }
      }
      
      // Process and render detailed description
      const newRenderedDescriptions = {};
      if (knowledgePoint.detailedDescription) {
        // Handle JSON object with Description field
        if (typeof knowledgePoint.detailedDescription === 'object' && knowledgePoint.detailedDescription.Description) {
          try {
            const descriptionText = knowledgePoint.detailedDescription.Description;
            const rendered = await renderFormula(descriptionText);
            newRenderedDescriptions[currentLanguage] = rendered;
          } catch (err) {
            console.error("Error rendering LaTeX in description:", err);
            newRenderedDescriptions[currentLanguage] = knowledgePoint.detailedDescription.Description;
          }
        }
        // Handle string format for detailedDescription
        else if (typeof knowledgePoint.detailedDescription === 'string') {
          try {
            const rendered = await renderFormula(knowledgePoint.detailedDescription);
            newRenderedDescriptions[currentLanguage] = rendered;
          } catch (err) {
            console.error("Error rendering LaTeX in description string:", err);
            newRenderedDescriptions[currentLanguage] = knowledgePoint.detailedDescription;
          }
        } 
        // Keep backwards compatibility with older formats
        else if (Array.isArray(knowledgePoint.detailedDescription)) {
          // Handle array format
          for (const desc of knowledgePoint.detailedDescription) {
            if (desc && desc.content) {
              try {
                const rendered = await renderFormula(desc.content);
                newRenderedDescriptions[desc.language] = rendered;
              } catch (err) {
                console.error("Error rendering LaTeX in array description:", err);
                newRenderedDescriptions[desc.language] = desc.content;
              }
            }
          }
        } else if (typeof knowledgePoint.detailedDescription === 'object') {
          // Handle object format with section keys
          for (const [section, content] of Object.entries(knowledgePoint.detailedDescription)) {
            if (typeof content === 'string') {
              try {
                const rendered = await renderFormula(content);
                newRenderedDescriptions[section] = rendered;
              } catch (err) {
                console.error("Error rendering LaTeX in object description:", err);
                newRenderedDescriptions[section] = content;
              }
            }
          }
        }
      }
      setRenderedDescriptions(newRenderedDescriptions);

      // Render examples - ensure all LaTeX content is properly processed
      const newRenderedExamples = {};
      if (Array.isArray(knowledgePoint.examples)) {
        for (let i = 0; i < knowledgePoint.examples.length; i++) {
          const example = knowledgePoint.examples[i];
          if (!example) continue;
          
          // Process question text
          let renderedQuestion = '';
          try {
            renderedQuestion = example.question ? await renderFormula(example.question) : '';
          } catch (err) {
            console.error(`Error rendering LaTeX in example ${i} question:`, err);
            renderedQuestion = example.question || '';
          }
          
          // Process solution text
          let renderedSolution = '';
          try {
            renderedSolution = example.solution ? await renderFormula(example.solution) : '';
          } catch (err) {
            console.error(`Error rendering LaTeX in example ${i} solution:`, err);
            renderedSolution = example.solution || '';
          }
          
          // Create new example entry with rendered content
          newRenderedExamples[i] = {
            question: renderedQuestion,
            options: {},
            solution: renderedSolution
          };
          
          // Process each option if they exist
          if (example.options && typeof example.options === 'object') {
            for (const [key, value] of Object.entries(example.options)) {
              try {
                newRenderedExamples[i].options[key] = await renderFormula(value);
              } catch (err) {
                console.error(`Error rendering LaTeX in example ${i} option ${key}:`, err);
                newRenderedExamples[i].options[key] = value;
              }
            }
          }
        }
      }
      setRenderedExamples(newRenderedExamples);

      setLoading(false);
    };

    renderAllContent();
  }, [knowledgePoint, rawKnowledgePoint, currentLanguage, locale]);

  const renderDescription = () => {
    if (loading) return <div>{locale === 'zh' ? '加载中...' : 'Loading...'}</div>;
    const description = renderedDescriptions[currentLanguage] || '';
    
    if (!description) {
      return <Alert message={locale === 'zh' ? '没有详细描述' : 'No detailed description available'} type="info" />;
    }
    
    return (
      <div 
        style={{ 
          lineHeight: '1.6',
          fontSize: '16px',
          padding: '16px 0'
        }}
        dangerouslySetInnerHTML={{ __html: description }}
      />
    );
  };

  // Reset selection when example changes
  useEffect(() => {
    setSelectedOption(null);
    setSubmitted(false);
  }, [exampleActiveTab]);

  const renderExamples = () => {
    if (loading) return <div>{locale === 'zh' ? '加载中...' : 'Loading...'}</div>;
    
    if (!Array.isArray(knowledgePoint.examples) || knowledgePoint.examples.length === 0) {
      return <Alert message={locale === 'zh' ? '没有例题' : 'No examples available'} type="info" />;
    }
    
    const example = knowledgePoint.examples[exampleActiveTab];
    if (!example) return <Alert message={locale === 'zh' ? '例题数据缺失' : 'Example data is missing'} type="warning" />;
    
    const renderedExample = renderedExamples[exampleActiveTab] || {};

    const handleSubmit = () => {
      setSubmitted(true);
    };

    const handleOptionChange = (e) => {
      setSelectedOption(e.target.value);
      setSubmitted(false);
    };

    return (
      <Card style={{ marginBottom: 16 }}>
        <div dangerouslySetInnerHTML={{ __html: 
          renderedExample.question || example.question || (locale === 'zh' ? "暂无例题" : "Example question not available")
        }} />
        
        {example.options && typeof example.options === 'object' && Object.keys(example.options).length > 0 ? (
          <div style={{ margin: '16px 0' }}>
            {Object.entries(example.options).map(([key, value]) => {
              const renderedValue = renderedExample.options?.[key] || value;
              return (
                <div key={key} style={{ marginBottom: 8 }}>
                  <input
                    type="radio"
                    id={`option-${key}`}
                    name="example-options"
                    value={key}
                    checked={selectedOption === key}
                    onChange={handleOptionChange}
                  />
                  <label htmlFor={`option-${key}`} style={{ marginLeft: 8 }}>
                    <span dangerouslySetInnerHTML={{ __html: renderedValue }} />
                  </label>
                </div>
              );
            })}
          </div>
        ) : (
          <Alert message={locale === 'zh' ? '此例题没有选项' : 'No options available for this example'} type="info" style={{ margin: '16px 0' }} />
        )}

        {example.options && typeof example.options === 'object' && Object.keys(example.options).length > 0 && (
          <Button 
            type="primary" 
            onClick={handleSubmit}
            disabled={!selectedOption}
            style={{ marginBottom: 16 }}
          >
            {locale === 'zh' ? '提交答案' : 'Submit Answer'}
          </Button>
        )}

        {(submitted || !example.options) && (
          <div className="solution" style={{ marginTop: 16, padding: 16, background: '#f6f6f6' }}>
            <h4>{locale === 'zh' ? '解答' : 'Solution'}</h4>
            <div dangerouslySetInnerHTML={{ __html: 
              renderedExample.solution || example.solution || (locale === 'zh' ? "暂无解答" : "No solution available")
            }} />
          </div>
        )}
      </Card>
    );
  };

  const renderExamplesSection = () => {
    return (
      <div>
        {Array.isArray(knowledgePoint.examples) && knowledgePoint.examples.length > 0 ? (
          <>
            <Tabs
              activeKey={String(exampleActiveTab)}
              onChange={(key) => setExampleActiveTab(Number(key))}
              items={knowledgePoint.examples.map((example, index) => ({
                key: String(index),
                label: locale === 'zh' ? `例题 ${index + 1}` : `Example ${index + 1}`,
              }))}
            />
            {renderExamples()}
          </>
        ) : (
          <Alert message={locale === 'zh' ? '没有例题' : 'No examples available'} type="info" />
        )}
      </div>
    );
  };

  return (
    <Drawer
      title={renderedTitle || (locale === 'zh' ? '知识点详情' : 'Knowledge Point Details')}
      open={open}
      onClose={onClose}
      width={800}
      styles={{
        body: { 
          paddingBottom: 80 
        }
      }}
      footer={
        <Space>
          <Button onClick={onClose}>
            {locale === 'zh' ? '关闭' : 'Close'}
          </Button>
        </Space>
      }
    >
      {parseError && (
        <Alert
          message={locale === 'zh' ? '数据格式错误' : 'Data Format Error'}
          description={locale === 'zh' ? '解析内容时出现错误，某些功能可能无法正常显示。' : 'There was an error parsing the content. Some features may not display correctly.'}
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}
      
      {/* Main TabGroup for Description and Examples */}
      <Tabs
        activeKey={mainActiveTab}
        onChange={setMainActiveTab}
        items={[
          {
            key: 'description',
            label: locale === 'zh' ? '详细描述' : 'Description',
            children: renderDescription()
          },
          {
            key: 'examples',
            label: locale === 'zh' ? '例题' : 'Examples',
            children: renderExamplesSection()
          }
        ]}
      />
    </Drawer>
  );
};

export default KnowledgeDetailDrawer;
