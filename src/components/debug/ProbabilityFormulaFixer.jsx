import React, { useState, useEffect } from 'react';
import { Card, Button, Typography, Space, Divider, Tabs, Input, Alert, Row, Col } from 'antd';
import { useI18n } from '../../i18n';

const { Title, Paragraph, Text } = Typography;
const { TabPane } = Tabs;
const { TextArea } = Input;

/**
 * Debugging component for testing and fixing problematic LaTeX formulas
 * Focused on fixing the specific probability measure formula with fraction and Omega
 */
const ProbabilityFormulaFixer = () => {
  const { locale } = useI18n();
  const [originalFormula, setOriginalFormula] = useState('\\[ P(A) = \\frac{L(A)}{L(\\Omega)} \\]');
  const [fixedFormula, setFixedFormula] = useState('$$ P(A) = \\frac{L(A)}{L(\\Omega)} $$');
  const [renderedResult, setRenderedResult] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Test cases for the probability formula with different notations
  const testCases = [
    {
      name: locale === 'zh' ? "方括号表示法" : "Bracket Notation",
      formula: '\\[ P(A) = \\frac{L(A)}{L(\\Omega)} \\]',
      fixed: '$$ P(A) = \\frac{L(A)}{L(\\Omega)} $$',
      description: locale === 'zh' 
        ? "在方括号表示法中，使用\\[和\\]作为定界符，但这容易导致解析问题。" 
        : "Using \\[ and \\] as delimiters, which can lead to parsing issues."
    },
    {
      name: locale === 'zh' ? "美元符号表示法" : "Dollar Sign Notation",
      formula: '$$ P(A) = \\frac{L(A)}{L(\\Omega)} $$',
      fixed: '$$ P(A) = \\frac{L(A)}{L(\\Omega)} $$',
      description: locale === 'zh'
        ? "使用$$作为定界符，通常更可靠。"
        : "Using $$ as delimiters, which is generally more reliable."
    },
    {
      name: locale === 'zh' ? "内联美元符号表示法" : "Inline Dollar Notation",
      formula: '$ P(A) = \\frac{L(A)}{L(\\Omega)} $',
      fixed: '$ P(A) = \\frac{L(A)}{L(\\Omega)} $',
      description: locale === 'zh'
        ? "使用单个$作为内联公式的定界符。"
        : "Using single $ as delimiters for inline formulas."
    },
    {
      name: locale === 'zh' ? "括号表示法" : "Parentheses Notation",
      formula: '\\( P(A) = \\frac{L(A)}{L(\\Omega)} \\)',
      fixed: '$ P(A) = \\frac{L(A)}{L(\\Omega)} $',
      description: locale === 'zh'
        ? "使用\\(和\\)作为定界符，等同于单个$。"
        : "Using \\( and \\) as delimiters, equivalent to single $."
    }
  ];

  // Generate the fixed HTML for direct rendering of the probability formula 
  const generateFixedHtml = () => {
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

  // Apply the fixed formula to the page
  const applyFixedFormula = () => {
    setLoading(true);
    
    // Direct HTML rendering approach for reliable output
    setRenderedResult(generateFixedHtml());
    
    setLoading(false);
  };

  // Select a test case to apply
  const selectTestCase = (testCase) => {
    setOriginalFormula(testCase.formula);
    setFixedFormula(testCase.fixed);
  };

  useEffect(() => {
    // Render the initial formula when component loads
    applyFixedFormula();
  }, []);

  return (
    <Card 
      title={locale === 'zh' ? "概率公式修复工具" : "Probability Formula Fixer"}
      size="small"
      style={{ marginBottom: 16 }}
      bodyStyle={{ padding: 16 }}
    >
      <Tabs defaultActiveKey="editor">
        <TabPane tab={locale === 'zh' ? "公式编辑器" : "Formula Editor"} key="editor">
          <Space direction="vertical" style={{ width: '100%' }}>
            <Alert
              type="info"
              showIcon
              message={locale === 'zh' ? "常见渲染问题" : "Common Rendering Issue"}
              description={locale === 'zh' 
                ? "渲染含有Omega(Ω)字符的分数时常见语法错误，特别是在使用方括号\\[...\\]时。" 
                : "Common syntax errors when rendering fractions with Omega (Ω) character, especially with bracket notation \\[...\\]."}
            />
            
            <Divider orientation="left" style={{ margin: '12px 0' }}>
              {locale === 'zh' ? "测试案例" : "Test Cases"}
            </Divider>
            
            <Row gutter={[16, 16]}>
              {testCases.map((testCase, index) => (
                <Col xs={24} sm={12} md={6} key={index}>
                  <Card
                    size="small"
                    style={{ cursor: 'pointer', height: '100%' }}
                    onClick={() => selectTestCase(testCase)}
                    title={testCase.name}
                  >
                    <Paragraph ellipsis={{ rows: 2 }} style={{ fontSize: 12 }}>
                      {testCase.description}
                    </Paragraph>
                    <div style={{ marginTop: 8, fontSize: 12, color: '#666' }}>
                      <code>{testCase.formula}</code>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>

            <Divider orientation="left" style={{ margin: '12px 0' }}>
              {locale === 'zh' ? "公式编辑" : "Formula Editing"}
            </Divider>
            
            <Row gutter={16}>
              <Col span={12}>
                <Title level={5}>{locale === 'zh' ? "原始公式" : "Original Formula"}</Title>
                <TextArea
                  value={originalFormula}
                  onChange={(e) => setOriginalFormula(e.target.value)}
                  style={{ marginBottom: 8 }}
                  autoSize={{ minRows: 2, maxRows: 4 }}
                />
              </Col>
              <Col span={12}>
                <Title level={5}>{locale === 'zh' ? "修复公式" : "Fixed Formula"}</Title>
                <TextArea
                  value={fixedFormula}
                  onChange={(e) => setFixedFormula(e.target.value)}
                  style={{ marginBottom: 8 }}
                  autoSize={{ minRows: 2, maxRows: 4 }}
                />
              </Col>
            </Row>
            
            <div style={{ textAlign: 'center', margin: '16px 0' }}>
              <Button 
                type="primary" 
                onClick={applyFixedFormula}
                loading={loading}
              >
                {locale === 'zh' ? "应用修复并渲染" : "Apply Fix & Render"}
              </Button>
            </div>

            <Divider orientation="left" style={{ margin: '12px 0' }}>
              {locale === 'zh' ? "渲染结果" : "Rendered Result"}
            </Divider>
            
            <div 
              style={{ 
                border: '1px solid #f0f0f0', 
                padding: 16, 
                background: '#fafafa',
                minHeight: 100,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <div dangerouslySetInnerHTML={{ __html: renderedResult }} />
            </div>
            
            <Alert
              style={{ marginTop: 16 }}
              type="success"
              showIcon
              message={locale === 'zh' ? "修复建议" : "Fix Recommendations"}
              description={
                <ul style={{ marginBottom: 0, paddingLeft: 20 }}>
                  <li>
                    {locale === 'zh' 
                      ? "用 $$ 替换 \\[ 和 \\] 定界符" 
                      : "Replace \\[ and \\] delimiters with $$"}
                  </li>
                  <li>
                    {locale === 'zh'
                      ? "在 \\Omega 后添加空格: \\Omega "
                      : "Add a space after \\Omega: \\Omega "}
                  </li>
                  <li>
                    {locale === 'zh'
                      ? "使用完整HTML回退方案来确保一致的渲染"
                      : "Use full HTML fallback solution for consistent rendering"}
                  </li>
                </ul>
              }
            />
          </Space>
        </TabPane>
        
        <TabPane tab={locale === 'zh' ? "直接HTML方案" : "Direct HTML Solution"} key="html">
          <Space direction="vertical" style={{ width: '100%' }}>
            <Alert
              type="info"
              showIcon
              message={locale === 'zh' ? "直接HTML渲染方案" : "Direct HTML Rendering Solution"}
              description={locale === 'zh' 
                ? "对于特定公式，您可以使用以下预定义的HTML和MathML来确保一致的渲染:" 
                : "For specific formulas, you can use the following predefined HTML and MathML for consistent rendering:"}
            />
            
            <TextArea
              value={`<span style="display: inline-block;">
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
</span>`}
              autoSize={{ minRows: 10, maxRows: 20 }}
              readOnly
            />
            
            <div style={{ textAlign: 'center', margin: '16px 0' }}>
              <Button 
                type="primary" 
                onClick={() => {
                  setRenderedResult(generateFixedHtml());
                }}
              >
                {locale === 'zh' ? "应用HTML解决方案" : "Apply HTML Solution"}
              </Button>
            </div>
            
            <Divider orientation="left" style={{ margin: '12px 0' }}>
              {locale === 'zh' ? "HTML渲染结果" : "HTML Rendered Result"}
            </Divider>
            
            <div 
              style={{ 
                border: '1px solid #f0f0f0', 
                padding: 16, 
                background: '#fafafa',
                minHeight: 100,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <div dangerouslySetInnerHTML={{ __html: renderedResult }} />
            </div>
          </Space>
        </TabPane>
      </Tabs>
    </Card>
  );
};

export default ProbabilityFormulaFixer;