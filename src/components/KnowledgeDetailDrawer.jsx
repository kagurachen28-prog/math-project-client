import React, { useState, useEffect, useRef } from 'react';
import { Space, Button, Tabs, Card, Alert } from 'antd';
import { renderFormula } from './FormulaUtils';
import { useI18n } from '../i18n';
import BaseDrawer from './common/BaseDrawer';
import { useProgressTracking } from '../hooks/useProgressTracking';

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
  const startTimeRef = useRef(null);
  const knowledgeIdRef = useRef(null);
  const { updateKnowledgeProgress } = useProgressTracking();

  /**
   * Enhanced safe JSON parser with multiple fallback strategies
   * Specifically handles problematic LaTeX escaping in JSON strings
   */
  const safeJsonParse = (jsonString, fallback = null) => {
    if (!jsonString) return fallback;
    if (typeof jsonString !== 'string') return jsonString;
    
    // First attempt: Straight parsing
    try {
      return JSON.parse(jsonString);
    } catch (firstErr) {
      console.log("Initial JSON parse failed, starting repair process:", firstErr);
      
      // Enable this for detailed debugging if needed
      if (firstErr.message.includes('position')) {
        const posMatch = firstErr.message.match(/position (\d+)/);
        if (posMatch && posMatch[1]) {
          const pos = parseInt(posMatch[1], 10);
          const start = Math.max(0, pos - 30);
          const end = Math.min(jsonString.length, pos + 30);
          console.log(`JSON error context (position ${pos}):`);
          console.log(`...${jsonString.substring(start, pos)}👉${jsonString.substring(pos, pos+1)}👈${jsonString.substring(pos+1, end)}...`);
        }
      }
      
      // Second attempt: Pre-process the JSON string to fix common LaTeX/backslash issues
      try {
        // Pre-process to handle common LaTeX escaping issues
        const processedString = preprocessLaTeXInJSON(jsonString);
        return JSON.parse(processedString);
      } catch (secondErr) {
        console.error("Advanced repair failed:", secondErr);
        
        // Third attempt: Try direct extraction of examples array
        try {
          if (jsonString.startsWith('[') && jsonString.endsWith(']')) {
            return extractExamplesManually(jsonString);
          }
        } catch (thirdErr) {
          console.error("Manual array extraction failed:", thirdErr);
        }
        
        // Final fallback: Try direct parsing after full backslash normalization
        try {
          // Last-resort approach: Double all backslashes
          const fullyEscapedJson = jsonString.replace(/\\/g, '\\\\');
          return JSON.parse(fullyEscapedJson);
        } catch (finalErr) {
          console.error("All JSON repair attempts failed:", finalErr);
          setParseError(true);
          return fallback;
        }
      }
    }
  };

  /**
   * Pre-processes LaTeX commands in JSON to ensure proper escaping
   */
  const preprocessLaTeXInJSON = (jsonStr) => {
    let result = jsonStr;
    
    // Fix specific patterns in your examples
    // These specific replacements target the exact errors shown in your console
    
    // Fix \sqrt{\1 pattern which is causing the position 342/398/399 errors
    result = result.replace(/\\sqrt\{\\1/g, '\\\\sqrt{1');
    
    // Fix other specific LaTeX patterns from your examples
    result = result.replace(/\\sqrt\{/g, '\\\\sqrt{');
    result = result.replace(/\\left\(/g, '\\\\left(');
    result = result.replace(/\\right\)/g, '\\\\right)');
    result = result.replace(/\\circ\\\)/g, '\\\\circ)');
    result = result.replace(/\\circ\)/g, '\\\\circ)');
    result = result.replace(/\\boxed\{/g, '\\\\boxed{');
    
    // Fix single backslash trigonometric functions
    result = result.replace(/\\sin\(/g, '\\\\sin(');
    result = result.replace(/\\cos\(/g, '\\\\cos(');
    result = result.replace(/\\tan\(/g, '\\\\tan(');
    
    // Fix specific cases from your error logs at positions 22-24, 53, 76-77
    result = result.replace(/\\\frac/g, '\\\\frac');
    result = result.replace(/\\\left/g, '\\\\left');
    result = result.replace(/\\\right/g, '\\\\right');
    
    // Fix general LaTeX command escaping patterns
    result = result.replace(/\\([a-zA-Z]+|[\^_{}])/g, '\\\\$1');
    
    // Fix number escapes
    result = result.replace(/\\([0-9])/g, '$1');
    
    // Fix LaTeX math delimiters
    result = result.replace(/\\\[/g, '\\\\[');
    result = result.replace(/\\\]/g, '\\\\]');
    result = result.replace(/\\\(/g, '\\\\(');
    result = result.replace(/\\\)/g, '\\\\)');
    
    // Remove over-escaping 
    result = result.replace(/\\\\\\\\([a-zA-Z]+)/g, '\\\\$1');
    result = result.replace(/\\\\\\\\/g, '\\\\');
    
    return result;
  };

  /**
   * Extract examples by manually parsing the JSON array
   * This is a last-resort method for heavily corrupted JSON
   */
  const extractExamplesManually = (jsonStr) => {
    console.log("Attempting manual extraction of examples");
    const examples = [];
    
    // Track object boundaries and nesting
    let depth = 0;
    let startPos = 0;
    let inString = false;
    let escaping = false;
    let currentObjectText = '';
    
    // Skip the opening bracket
    for (let i = 1; i < jsonStr.length - 1; i++) {
      const char = jsonStr[i];
      
      // Handle string boundaries and escaping
      if (char === '"' && !escaping) {
        inString = !inString;
      }
      
      if (char === '\\' && !escaping) {
        escaping = true;
        continue;
      } else {
        escaping = false;
      }
      
      // Process structure when not inside a string
      if (!inString) {
        if (char === '{' && depth === 0) {
          // Start of a new object
          startPos = i;
          depth++;
        } else if (char === '{') {
          depth++;
        } else if (char === '}') {
          depth--;
          
          // End of an object - try to process it
          if (depth === 0) {
            try {
              currentObjectText = jsonStr.substring(startPos, i + 1);
              
              // Apply escaping fixes to this individual object
              currentObjectText = preprocessLaTeXInJSON(currentObjectText);
              
              // Try to parse the fixed object
              const exampleObj = JSON.parse(currentObjectText);
              examples.push(exampleObj);
            } catch (objErr) {
              console.error(`Error parsing example object: ${objErr.message}`);
              console.log(`Problematic object: ${currentObjectText.substring(0, 100)}...`);
              
              // Add a placeholder for failed examples
              examples.push({
                question: "Error: Could not parse this example",
                options: {},
                solution: "Data formatting error"
              });
            }
          }
        }
      }
    }
    
    console.log(`Manually extracted ${examples.length} examples`);
    return examples;
  };

  // Parse string props into JSON objects with useMemo and error handling
  const knowledgePoint = React.useMemo(() => {
    try {
      // Only parse examples, as that's what comes as a JSON string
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
  
  // Track when drawer opens/closes
  useEffect(() => {
    if (open && rawKnowledgePoint) {
      startTimeRef.current = Date.now();
      knowledgeIdRef.current = rawKnowledgePoint.id;
      
      // Mark as learning when opened
      if (rawKnowledgePoint.id) {
        updateKnowledgeProgress(rawKnowledgePoint.id, 'learning', 25, 0);
      }
    } else if (!open && startTimeRef.current && knowledgeIdRef.current) {
      // Update progress when closed
      const timeSpentMinutes = Math.round((Date.now() - startTimeRef.current) / 60000);
      if (timeSpentMinutes > 0) {
        updateKnowledgeProgress(knowledgeIdRef.current, 'learning', 50, timeSpentMinutes);
      }
      startTimeRef.current = null;
    }
  }, [open, rawKnowledgePoint, updateKnowledgeProgress]);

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
      
      // Process and render detailed description - already in plain text, just render formulas
      if (rawKnowledgePoint.detailed_description) {
        try {
          const rendered = await renderFormula(rawKnowledgePoint.detailed_description);
          setRenderedDescriptions({ [currentLanguage]: rendered });
        } catch (err) {
          console.error("Error rendering LaTeX in detailed description:", err);
          setRenderedDescriptions({ [currentLanguage]: rawKnowledgePoint.detailed_description });
        }
      }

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

  // 抽屉中的内容
  const drawerContent = (
    <>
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
    </>
  );

  return (
    <BaseDrawer
      title={rawKnowledgePoint.title || (locale === 'zh' ? '知识点详情' : 'Knowledge Point Details')}
      open={open}
      onClose={onClose}
      width={800}
    >
      {drawerContent}
    </BaseDrawer>
  );
};

export default KnowledgeDetailDrawer;
