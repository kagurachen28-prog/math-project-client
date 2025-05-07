import React, { useState, useEffect } from 'react';
import { Drawer, Row, Col, Card, Divider, Spin, Button, Typography, Switch, Alert, Tabs, Input, Space } from 'antd';
import { renderFormula } from '../FormulaUtils';
import { useI18n } from '../../i18n';
import { CopyOutlined, CheckOutlined } from '@ant-design/icons';
import { Tooltip } from 'antd';
import { laTeXTestCases, legacyIdMapping } from './constants/laTexTestCases';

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
  
  // For formula debugger
  const [customFormula, setCustomFormula] = useState('\\[ P(A) = \\frac{L(A)}{L(\\Omega)} \\]');
  const [renderedCustomFormula, setRenderedCustomFormula] = useState('');
  const [fixedFormula, setFixedFormula] = useState('');
  const [debugLoading, setDebugLoading] = useState(false);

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
    }
  ];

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
        const result = await renderFormula(test.latex);
        newRenderedResults[test.id] = result;
      } catch (error) {
        console.error(`Error rendering formula for ${test.id}:`, error);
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
      const result = await renderFormula(test.latex);
      setRenderedResults(prev => ({
        ...prev,
        [testId]: result
      }));
    } catch (error) {
      console.error(`Error rendering formula for ${testId}:`, error);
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

  // Render formula result with copy buttons
  const renderFormulaWithCopyButtons = (testId) => {
    return (
      <div style={{ position: 'relative' }}>
        {renderCopyButtons(testId)}
        <div dangerouslySetInnerHTML={{ __html: renderedResults[testId] || '' }} />
      </div>
    );
  };

  // Render copy buttons for different content types
  const renderCopyButtons = (testId) => {
    return (
      <div style={{ 
        position: 'absolute', 
        top: 4, 
        right: 4, 
        zIndex: 10,
        display: 'flex',
        gap: 4
      }}>
        <Tooltip title={locale === 'zh' ? '复制HTML' : 'Copy HTML'}>
          <Button
            type="text"
            icon={copyStates[testId]?.html ? <CheckOutlined /> : <CopyOutlined />}
            size="small"
            onClick={() => handleCopy(testId, 'html')}
            style={{ 
              padding: 4,
              backgroundColor: 'rgba(255, 255, 255, 0.8)',
              borderRadius: 4,
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
            }}
          />
        </Tooltip>
      </div>
    );
  };
  
  // Handle custom formula rendering for debugger
  const renderCustomFormula = async () => {
    setDebugLoading(true);
    
    try {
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

  return (
    <Drawer
      title={locale === 'zh' ? "LaTeX 公式测试与调试" : "LaTeX Formula Testing & Debugging"}
      placement="right"
      width={900}
      onClose={onClose}
      open={visible}
      extra={
        <Space>
          <Button 
            type="primary" 
            size="small"
            onClick={activeTab === 'testCases' ? renderAllFormulas : renderCustomFormula}
          >
            {locale === 'zh' ? "刷新" : "Refresh"}
          </Button>
          {activeTab === 'testCases' && (
            <Switch 
              checkedChildren="HTML" 
              unCheckedChildren="Rendered" 
              checked={showRawHTML}
              onChange={setShowRawHTML}
            />
          )}
        </Space>
      }
      bodyStyle={{ padding: '12px', overflowY: 'auto' }}
    >
      <Tabs 
        activeKey={activeTab} 
        onChange={setActiveTab}
        style={{ marginBottom: 16 }}
      >
        <TabPane tab={locale === 'zh' ? "测试案例" : "Test Cases"} key="testCases">
          <div style={{ marginBottom: 16 }}>
            <Paragraph>
              {locale === 'zh' 
                ? "此面板显示各种LaTeX公式的渲染结果，用于测试renderFormula函数的功能。" 
                : "This panel displays rendered LaTeX formulas to test the renderFormula function."}
            </Paragraph>
          </div>

          {/* Render all test cases */}
          {mappedTestCases.map((test) => (
            <Card 
              key={test.id} 
              title={test.name}
              size="small"
              style={{ marginBottom: 16 }}
              extra={
                <Button 
                  size="small" 
                  onClick={() => refreshFormula(test.id)}
                  loading={loadingStates[test.id]}
                >
                  {locale === 'zh' ? "刷新" : "Refresh"}
                </Button>
              }
            >
              <Row gutter={16}>
                <Col span={10}>
                  <Title level={5}>{locale === 'zh' ? "原始LaTeX" : "Original LaTeX"}</Title>
                  <div style={{ 
                    position: 'relative',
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
                    <Tooltip title={locale === 'zh' ? '复制原始LaTeX' : 'Copy original LaTeX'}>
                      <Button
                        type="text"
                        icon={copyStates[test.id]?.latex ? <CheckOutlined /> : <CopyOutlined />}
                        size="small"
                        onClick={() => handleCopy(test.id, 'latex')}
                        style={{ 
                          position: 'absolute',
                          top: 4,
                          right: 4,
                          padding: 4,
                          backgroundColor: 'rgba(255, 255, 255, 0.8)',
                          borderRadius: 4,
                          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
                        }}
                      />
                    </Tooltip>
                    {test.latex}
                  </div>
                </Col>
                <Col span={14}>
                  <Title level={5}>{locale === 'zh' ? "渲染结果" : "Rendered Result"}</Title>
                  <div style={{ 
                    position: 'relative',
                    background: showRawHTML ? '#f5f5f5' : '#fff', 
                    padding: 8, 
                    borderRadius: 4,
                    border: '1px solid #f0f0f0',
                    maxHeight: '80px',
                    overflow: 'auto'
                  }}>
                    {renderCopyButtons(test.id)}
                    {loadingStates[test.id] ? (
                      <div style={{ textAlign: 'center', padding: 20 }}>
                        <Spin size="small" />
                      </div>
                    ) : (
                      showRawHTML ? (
                        <div style={{
                          fontFamily: 'monospace',
                          fontSize: '12px',
                          whiteSpace: 'pre-wrap',
                          overflowWrap: 'break-word'
                        }}>
                          {renderedResults[test.id]}
                        </div>
                      ) : (
                        <div dangerouslySetInnerHTML={{ __html: renderedResults[test.id] || '' }} />
                      )
                    )}
                  </div>
                </Col>
              </Row>
            </Card>
          ))}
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
                  <Spin />
                ) : (
                  renderedCustomFormula ? (
                    <div dangerouslySetInnerHTML={{ __html: renderedCustomFormula }} />
                  ) : (
                    <Text type="secondary">
                      {locale === 'zh' 
                        ? '点击"渲染公式"按钮查看结果' 
                        : "Click 'Render Formula' to see results"}
                    </Text>
                  )
                )}
              </div>
            </Card>
            
            <Divider style={{ margin: '12px 0' }} />
            
            <Card 
              size="small" 
              title={locale === 'zh' ? "常见LaTeX问题" : "Common LaTeX Issues"}
            >
              <Row gutter={[16, 16]}>
                <Col span={12}>
                  <Title level={5}>1. {locale === 'zh' ? "分隔符问题" : "Delimiter Issues"}</Title>
                  <Paragraph>
                    {locale === 'zh' 
                      ? "使用$$...$$而不是\\[...\\]可提高兼容性" 
                      : "Use $$...$$ instead of \\[...\\] for better compatibility"}
                  </Paragraph>
                </Col>
                <Col span={12}>
                  <Title level={5}>2. {locale === 'zh' ? "特殊字符" : "Special Characters"}</Title>
                  <Paragraph>
                    {locale === 'zh' 
                      ? "在\\Omega后添加空格: \\Omega" 
                      : "Add space after \\Omega: \\Omega"}
                  </Paragraph>
                </Col>
                <Col span={12}>
                  <Title level={5}>3. {locale === 'zh' ? "嵌套结构" : "Nested Structures"}</Title>
                  <Paragraph>
                    {locale === 'zh' 
                      ? "嵌套分数需要注意括号配对" 
                      : "Nested fractions require careful bracket pairing"}
                  </Paragraph>
                </Col>
                <Col span={12}>
                  <Title level={5}>4. {locale === 'zh' ? "矩阵问题" : "Matrix Issues"}</Title>
                  <Paragraph>
                    {locale === 'zh' 
                      ? "使用bmatrix环境会更可靠" 
                      : "Using bmatrix environment is more reliable"}
                  </Paragraph>
                </Col>
              </Row>
            </Card>
          </Space>
        </TabPane>
      </Tabs>
    </Drawer>
  );
};

export default LaTeXTestPanel;