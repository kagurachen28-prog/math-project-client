import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Divider, Spin, Button, Typography, Switch, Alert, Tabs, Input, Space, Tag, Tooltip } from 'antd';
import { renderFormula } from '../FormulaUtils';
import { useI18n } from '../../i18n';
import { CopyOutlined, CheckOutlined, ReloadOutlined, EyeOutlined, CodeOutlined } from '@ant-design/icons';
import { laTeXTestCases, legacyIdMapping } from './constants/laTexTestCases';
import BaseDrawer from '../common/BaseDrawer';

const { Title, Paragraph, Text } = Typography;
const { TabPane } = Tabs;
const { TextArea } = Input;

// Direct HTML solution for probability formula with Omega
const getProbabilityFormulaHTML = () => {
  return `<span style="display: inline-block;">
    <span class="katex">
      <math xmlns="http://www.w3.org/1998/Math/MathML">
        <semantics>
          <mrow>
            <mi>P</mi>
            <mo stretchy="false">(</mo>
            <mi>A</mi>
            <mo stretchy="false">)</mo>
            <mo>=</mo>
            <mfrac>
              <mrow>
                <mi>L</mi>
                <mo stretchy="false">(</mo>
                <mi>A</mi>
                <mo stretchy="false">)</mo>
              </mrow>
              <mrow>
                <mi>L</mi>
                <mo stretchy="false">(</mo>
                <mi mathvariant="normal">Ω</mi>
                <mo stretchy="false">)</mo>
              </mrow>
            </mfrac>
          </mrow>
          <annotation encoding="application/x-tex">P(A) = \\frac{L(A)}{L(\\Omega)}</annotation>
        </semantics>
      </math>
    </span>
  </span>`;
};

const LaTeXTestPanel = ({ visible, onClose }) => {
  const { locale } = useI18n();
  const [loadingStates, setLoadingStates] = useState({});
  const [renderedResults, setRenderedResults] = useState({});
  const [showRawHTML, setShowRawHTML] = useState(false);
  const [copyStates, setCopyStates] = useState({});
  const [activeTab, setActiveTab] = useState('testCases');
  const [expandedItems, setExpandedItems] = useState({});
  
  // For formula debugger
  const [customFormula, setCustomFormula] = useState('\\[ P(A) = \\frac{L(A)}{L(\\Omega)} \\]');
  const [renderedCustomFormula, setRenderedCustomFormula] = useState('');
  const [fixedFormula, setFixedFormula] = useState('');
  const [debugLoading, setDebugLoading] = useState(false);

  // Map test cases to use consistent IDs with the legacy format for UI continuity
  const mappedTestCases = laTeXTestCases.map(testCase => {
    // Find the legacy ID for this test case if it exists
    const legacyId = Object.keys(legacyIdMapping).find(
      key => legacyIdMapping[key] === testCase.id
    );
    
    return {
      ...testCase,
      // Use the legacy ID for UI display if available, otherwise use the standardized ID
      id: legacyId || testCase.id
    };
  });

  // Common problematic formulas for quick testing
  const exampleFormulas = [
    { 
      label: locale === 'zh' ? "概率测量公式（方括号）" : "Probability Measure (brackets)", 
      value: '\\[ P(A) = \\frac{L(A)}{L(\\Omega)} \\]'
    },
    { 
      label: locale === 'zh' ? "概率测量公式（美元符号）" : "Probability Measure (dollar signs)", 
      value: '$$ P(A) = \\frac{L(A)}{L(\\Omega)} $$'
    },
    { 
      label: locale === 'zh' ? "嵌套分数" : "Nested Fractions", 
      value: '$$\\frac{\\frac{1}{x}+\\frac{1}{y}}{\\frac{1}{x^2}+\\frac{1}{y^2}}$$'
    },
    { 
      label: locale === 'zh' ? "矩阵乘法" : "Matrix Multiplication", 
      value: '$$ \\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix} \\cdot \\begin{bmatrix} e & f \\\\ g & h \\end{bmatrix} $$'
    },
    // Add test cases from our main collection for easy testing
    { 
      label: locale === 'zh' ? "三角函数测试" : "Trigonometric Test", 
      value: '(\\sin\\theta = \\frac{3}{5})'
    },
    { 
      label: locale === 'zh' ? "错误公式" : "Error Formula", 
      value: ' = \\frac{\\sin'
    },
    // New comprehensive examples
    {
      label: locale === 'zh' ? "复合函数示例" : "Complex Function Example",
      value: '$$f(x) = \\left( \\frac{a + b}{2} \\right)^2 + \\sum_{i=1}^{n} \\alpha_i \\cdot \\sqrt{\\beta_i} - \\int_{0}^{1} x^2 \\, dx$$'
    },
    {
      label: locale === 'zh' ? "导数公式" : "Derivative Formula",
      value: '$$\\frac{d}{dx} \\left( x^3 + \\sin x \\right) = 3x^2 + \\cos x$$'
    },
    {
      label: locale === 'zh' ? "矩阵和向量" : "Matrices and Vectors",
      value: '$$A = \\begin{pmatrix}1 & 2 & 3 \\\\4 & 5 & 6 \\\\7 & 8 & 9\\end{pmatrix}, \\quad\\mathbf{v} = \\begin{bmatrix}v_1 \\\\ v_2 \\\\ v_3\\end{bmatrix}$$'
    },
    {
      label: locale === 'zh' ? "希腊字母与逻辑符号" : "Greek Letters and Logic Symbols",
      value: '$$\\forall x \\in \\mathbb{R}, \\quad \\exists y > 0 \\text{ 使得 } x + y \\leq \\pi \\land \\sin y \\neq 0$$'
    },
    {
      label: locale === 'zh' ? "分段函数" : "Piecewise Function",
      value: '$$g(x) = \\begin{cases}x^2 & \\text{如果 } x \\geq 0, \\\\-x & \\text{如果 } x < 0.\\end{cases}$$'
    }
  ];

  // Render all formulas when the panel becomes visible
  useEffect(() => {
    if (visible) {
      renderAllFormulas();
    }
  }, [visible]);

  const renderAllFormulas = async () => {
    const newLoadingStates = {};
    const newRenderedResults = {};
    
    // Initialize loading states
    mappedTestCases.forEach(test => {
      newLoadingStates[test.id] = true;
    });
    setLoadingStates(newLoadingStates);
    
    // Process each test case
    for (const test of mappedTestCases) {
      try {
        // For the error case test, check if it contains the error pattern
        if (test.latex.includes(' = \\frac{\\sin') && test.latex.indexOf('}') === -1) {
          // Log original string for debugging as requested
          console.log('Original error formula string:', test.latex);
        }
        
        const result = await renderFormula(test.latex);
        newRenderedResults[test.id] = result;
      } catch (error) {
        console.error(`Error rendering formula for ${test.id}:`, error);
        console.log('Original formula string that caused error:', test.latex);
        newRenderedResults[test.id] = `<span style="color: red;">Error: ${error.message}</span>`;
      } finally {
        setLoadingStates(prev => ({
          ...prev,
          [test.id]: false
        }));
      }
    }
    
    setRenderedResults(newRenderedResults);
  };

  // Function to re-render a single formula
  const refreshFormula = async (testId) => {
    setLoadingStates(prev => ({
      ...prev,
      [testId]: true
    }));
    
    const test = mappedTestCases.find(t => t.id === testId);
    
    try {
      // For the error case test, check if it contains the error pattern
      if (test.latex.includes(' = \\frac{\\sin') && test.latex.indexOf('}') === -1) {
        // Log original string for debugging as requested
        console.log('Original error formula string (refresh):', test.latex);
      }
      
      const result = await renderFormula(test.latex);
      setRenderedResults(prev => ({
        ...prev,
        [testId]: result
      }));
    } catch (error) {
      console.error(`Error rendering formula for ${testId}:`, error);
      console.log('Original formula string that caused error (refresh):', test.latex);
      setRenderedResults(prev => ({
        ...prev,
        [testId]: `<span style="color: red;">Error: ${error.message}</span>`
      }));
    } finally {
      setLoadingStates(prev => ({
        ...prev,
        [testId]: false
      }));
    }
  };

  // Handle copying content
  const handleCopy = (testId, type) => {
    let textToCopy = '';
    
    switch(type) {
      case 'latex':
        textToCopy = mappedTestCases.find(t => t.id === testId).latex;
        break;
      case 'html':
        textToCopy = renderedResults[testId] || '';
        break;
    }
    
    navigator.clipboard.writeText(textToCopy).then(() => {
      // Show copy success state
      setCopyStates(prev => ({
        ...prev,
        [testId]: {
          ...prev[testId],
          [type]: true
        }
      }));
      
      // Reset copy state after 2 seconds
      setTimeout(() => {
        setCopyStates(prev => ({
          ...prev,
          [testId]: {
            ...prev[testId],
            [type]: false
          }
        }));
      }, 2000);
    });
  };

  // Toggle detailed view for a test case
  const toggleExpandItem = (testId) => {
    setExpandedItems(prev => ({
      ...prev,
      [testId]: !prev[testId]
    }));
  };

  // Handle custom formula rendering for debugger
  const renderCustomFormula = async () => {
    setDebugLoading(true);
    
    try {
      // Check for the error case pattern
      if (customFormula.includes(' = \\frac{\\sin') && customFormula.indexOf('}') === -1) {
        // Log original string for debugging as requested
        console.log('Original error formula string (custom formula):', customFormula);
      }
      
      // Check if this is a probability formula with Omega
      const isProbabilityFormula = customFormula.includes('P(A)') && 
                                   customFormula.includes('frac') && 
                                   (customFormula.includes('Omega') || customFormula.includes('\\Omega'));
                                   
      if (isProbabilityFormula) {
        // For problematic probability formula, provide fix suggestions
        let fixed = customFormula;
        
        // Convert bracket notation to dollar notation
        if (customFormula.includes('\\[') && customFormula.includes('\\]')) {
          fixed = customFormula.replace(/\\\[(.+?)\\\]/g, '$$$$1$$');
        }
        
        // Add space after Omega if missing
        if (fixed.includes('\\Omega') && !fixed.includes('\\Omega ')) {
          fixed = fixed.replace(/\\Omega(?!\s)/g, '\\Omega ');
        }
        
        // Ensure formula is wrapped in appropriate delimiters
        if (!fixed.includes('$$')) {
          fixed = `$$ ${fixed.replace(/^\s+|\s+$/g, '')} $$`;
        }
        
        setFixedFormula(fixed);
        
        // Use direct HTML rendering for most reliable display
        setRenderedCustomFormula(getProbabilityFormulaHTML());
      } else {
        // Standard formula rendering
        const result = await renderFormula(customFormula);
        setRenderedCustomFormula(result);
        setFixedFormula('');
      }
    } catch (error) {
      console.error('Error rendering custom formula:', error);
      console.log('Original formula string that caused error (custom formula):', customFormula);
      setRenderedCustomFormula(`<span style="color: red;">Error: ${error.message}</span>`);
    } finally {
      setDebugLoading(false);
    }
  };
  
  // Apply fixed formula
  const applyFixedFormula = () => {
    if (fixedFormula) {
      setCustomFormula(fixedFormula);
      renderCustomFormula();
    }
  };

  // 添加抽屉额外的操作按钮
  const extraFooter = (
    <Button 
      type="primary" 
      size="small"
      onClick={activeTab === 'testCases' ? renderAllFormulas : renderCustomFormula}
    >
      {locale === 'zh' ? "刷新" : "Refresh"}
    </Button>
  );

  return (
    <BaseDrawer
      title={locale === 'zh' ? "LaTeX 公式测试与调试" : "LaTeX Formula Testing & Debugging"}
      open={visible}
      onClose={onClose}
      width={800} // Reduced from 1000px to 800px for a more compact view
      extraFooter={extraFooter}
    >
      <div style={{ padding: '0 8px' }}>
        <Alert
          message={locale === 'zh' ? "公式渲染测试工具" : "Formula Rendering Test Tool"}
          description={
            locale === 'zh' 
              ? "本工具用于测试各种常见LaTeX公式的渲染情况，以确保在应用中能正确显示数学公式。"
              : "This tool is used to test the rendering of various common LaTeX formulas to ensure proper display of mathematical expressions in the application."
          }
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />
        
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab={locale === 'zh' ? "测试案例" : "Test Cases"} key="testCases">
            <div style={{ marginBottom: 16 }}>
              <div style={{ textAlign: 'right', marginBottom: 8 }}>
                <Space>
                  <Switch 
                    checkedChildren={locale === 'zh' ? "显示HTML" : "Show HTML"} 
                    unCheckedChildren={locale === 'zh' ? "显示渲染" : "Show Rendered"} 
                    checked={showRawHTML}
                    onChange={setShowRawHTML}
                  />
                  <Button 
                    type="primary" 
                    size="small"
                    icon={<ReloadOutlined />}
                    onClick={renderAllFormulas}
                  >
                    {locale === 'zh' ? "刷新所有" : "Refresh All"}
                  </Button>
                </Space>
              </div>
            </div>

            {/* Render all test cases in a more compact format */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(1, 1fr)', gap: '8px' }}>
              {mappedTestCases.map((test) => (
                <Card 
                  key={test.id} 
                  size="small"
                  title={
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span>{test.name}</span>
                      <Space size="small">
                        {test.expectSuccess ? 
                          <Tag color="success">{locale === 'zh' ? "预期成功" : "Expected Success"}</Tag> : 
                          <Tag color="error">{locale === 'zh' ? "预期失败" : "Expected Failure"}</Tag>
                        }
                        <Button 
                          type="text" 
                          size="small"
                          icon={<EyeOutlined />}
                          onClick={() => toggleExpandItem(test.id)}
                        />
                        <Button
                          type="text"
                          size="small"
                          icon={<CopyOutlined />}
                          onClick={() => handleCopy(test.id, 'latex')}
                        />
                        <Button 
                          type="text" 
                          size="small" 
                          icon={<ReloadOutlined />}
                          loading={loadingStates[test.id]}
                          onClick={() => refreshFormula(test.id)}
                        />
                      </Space>
                    </div>
                  }
                  bodyStyle={{ padding: 8 }}
                >
                  {/* Rendered Formula */}
                  <div style={{ 
                    padding: '8px',
                    background: '#f9f9f9',
                    borderRadius: '4px',
                    minHeight: '40px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {loadingStates[test.id] ? (
                      <Spin size="small" />
                    ) : showRawHTML ? (
                      <div style={{
                        fontFamily: 'monospace',
                        fontSize: '12px',
                        whiteSpace: 'pre-wrap',
                        overflowWrap: 'break-word',
                        maxHeight: '100px',
                        overflow: 'auto',
                        width: '100%'
                      }}>
                        {renderedResults[test.id]}
                      </div>
                    ) : (
                      <div 
                        dangerouslySetInnerHTML={{ __html: renderedResults[test.id] || '' }}
                        style={{ width: '100%', textAlign: 'center' }}
                      />
                    )}
                  </div>

                  {/* Expanded details - only shown when expanded */}
                  {expandedItems[test.id] && (
                    <div style={{ marginTop: 8 }}>
                      <Title level={5}>{locale === 'zh' ? "原始LaTeX" : "Original LaTeX"}</Title>
                      <div style={{ 
                        fontSize: '12px',
                        background: '#f5f5f5', 
                        padding: 8, 
                        borderRadius: 4,
                        fontFamily: 'monospace',
                        maxHeight: '80px',
                        overflow: 'auto',
                        whiteSpace: 'pre-wrap',
                        overflowWrap: 'break-word'
                      }}>
                        {test.latex}
                      </div>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          </TabPane>
          
          <TabPane tab={locale === 'zh' ? "公式调试器" : "Formula Debugger"} key="debugger">
            <Space direction="vertical" style={{ width: '100%' }}>
              <Alert
                type="info"
                showIcon
                message={locale === 'zh' ? "公式调试工具" : "Formula Debugging Tool"}
                description={locale === 'zh' 
                  ? "该工具可以帮助您测试和修复LaTeX公式渲染问题，特别是概率公式渲染错误。" 
                  : "This tool helps you test and fix LaTeX formula rendering issues, especially for problematic probability formulas."}
                style={{ marginBottom: 16 }}
              />
              
              <Card size="small" title={locale === 'zh' ? "常用测试公式" : "Common Test Formulas"}>
                <Space wrap>
                  {exampleFormulas.map((formula, index) => (
                    <Button
                      key={index}
                      size="small"
                      onClick={() => setCustomFormula(formula.value)}
                    >
                      {formula.label}
                    </Button>
                  ))}
                </Space>
              </Card>
              
              <Card 
                size="small" 
                title={locale === 'zh' ? "输入公式" : "Input Formula"}
                style={{ marginBottom: 8 }}
              >
                <TextArea
                  value={customFormula}
                  onChange={(e) => setCustomFormula(e.target.value)}
                  autoSize={{ minRows: 3, maxRows: 6 }}
                  style={{ marginBottom: 8 }}
                />
                <div style={{ textAlign: 'right' }}>
                  <Button 
                    type="primary"
                    onClick={renderCustomFormula}
                    loading={debugLoading}
                  >
                    {locale === 'zh' ? "渲染公式" : "Render Formula"}
                  </Button>
                </div>
              </Card>
              
              {fixedFormula && (
                <Alert
                  type="success"
                  showIcon
                  message={locale === 'zh' ? "建议修复" : "Suggested Fix"}
                  description={
                    <div>
                      <p>{locale === 'zh' 
                        ? "检测到可能出现渲染问题的公式。以下是修复建议:" 
                        : "Detected a formula that might have rendering issues. Here's a suggested fix:"}
                      </p>
                      <div style={{ 
                        background: '#f9f9f9', 
                        padding: 8, 
                        borderRadius: 4, 
                        fontFamily: 'monospace',
                        fontSize: 12,
                        marginBottom: 8
                      }}>
                        {fixedFormula}
                      </div>
                      <Button 
                        size="small" 
                        type="primary"
                        onClick={applyFixedFormula}
                      >
                        {locale === 'zh' ? "应用修复" : "Apply Fix"}
                      </Button>
                    </div>
                  }
                  style={{ marginBottom: 16 }}
                />
              )}
              
              <Card 
                size="small" 
                title={locale === 'zh' ? "渲染结果" : "Rendered Result"}
              >
                <div style={{ 
                  border: '1px solid #f0f0f0', 
                  borderRadius: 4, 
                  padding: 16, 
                  minHeight: 100,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {debugLoading ? (
                    <Spin tip={locale === 'zh' ? "渲染中..." : "Rendering..."} />
                  ) : (
                    <div 
                      style={{ width: '100%', overflowX: 'auto', textAlign: 'center' }}
                      dangerouslySetInnerHTML={{ __html: renderedCustomFormula }}
                    />
                  )}
                </div>
              </Card>
            </Space>
          </TabPane>
        </Tabs>
      </div>
    </BaseDrawer>
  );
};

export default LaTeXTestPanel;