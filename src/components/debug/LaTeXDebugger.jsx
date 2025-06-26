import React, { useState } from 'react';
import { Card, Input, Button, Typography, Space, Divider, Alert, Tabs } from 'antd';
import { renderFormula } from '../FormulaUtils';
import { useI18n } from '../../i18n';

const { Title, Paragraph, Text } = Typography;
const { TabPane } = Tabs;
const { TextArea } = Input;

/**
 * A debugging component for testing and fixing LaTeX rendering issues
 * Especially focused on probability formulas with fractions and special characters
 */
const LaTeXDebugger = () => {
  const { locale } = useI18n();
  const [inputFormula, setInputFormula] = useState('\\[ P(A) = \\frac{L(A)}{L(\\Omega)} \\]');
  const [renderedOutput, setRenderedOutput] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fixedFormula, setFixedFormula] = useState('');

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

  // Handle formula rendering
  const renderLatexFormula = async () => {
    setLoading(true);
    setError('');
    
    try {
      const result = await renderFormula(inputFormula);
      setRenderedOutput(result);
      
      // Attempt to fix common issues with the formula
      fixFormula(inputFormula);
    } catch (err) {
      setError(err.message || 'Error rendering formula');
      console.error('LaTeX rendering error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fix common formula issues
  const fixFormula = (formula) => {
    let fixed = formula;
    
    // Fix probability formula with \Omega issues
    if (formula.includes('P(A)') && formula.includes('\\frac') && formula.includes('\\Omega')) {
      // Convert to a more reliable format with dollar signs
      fixed = formula.replace(/\\\[(.+?)\\\]/g, '$$$$1$$')
                    .replace(/\\Omega/g, '\\Omega '); // Add space after Omega
      
      // Ensure proper nesting of fractions
      if (fixed.includes('\\frac{L(A)}{L(\\Omega)}')) {
        // Already well-formed, just ensure delimiters
        if (!fixed.includes('$$')) {
          fixed = `$$ ${fixed.trim()} $$`;
        }
      }
      setFixedFormula(fixed);
    } 
    // Fix nested fractions
    else if (formula.includes('\\frac') && (formula.match(/\\frac/g) || []).length > 1) {
      // Ensure proper delimiters
      if (formula.includes('\\[') && formula.includes('\\]')) {
        fixed = formula.replace(/\\\[(.+?)\\\]/g, '$$$$1$$');
      } else if (!formula.includes('$$')) {
        fixed = `$$ ${formula.trim()} $$`;
      }
      setFixedFormula(fixed);
    }
    // Other fixes
    else {
      setFixedFormula('');
    }
  };

  // Apply the fixed formula
  const applyFix = () => {
    if (fixedFormula) {
      setInputFormula(fixedFormula);
      renderLatexFormula();
    }
  };

  return (
    <Card 
      title={locale === 'zh' ? "LaTeX 公式调试器" : "LaTeX Formula Debugger"}
      style={{ marginBottom: 16 }}
      bodyStyle={{ padding: 16 }}
    >
      <Tabs defaultActiveKey="editor">
        <TabPane tab={locale === 'zh' ? "公式编辑器" : "Formula Editor"} key="editor">
          <Space direction="vertical" style={{ width: '100%' }}>
            <Paragraph>
              {locale === 'zh' 
                ? "输入LaTeX公式进行测试，或选择一个常见问题公式："
                : "Enter a LaTeX formula to test, or select a common problematic formula:"}
            </Paragraph>

            <div style={{ marginBottom: 16 }}>
              {exampleFormulas.map((formula, index) => (
                <Button
                  key={index}
                  size="small"
                  style={{ marginRight: 8, marginBottom: 8 }}
                  onClick={() => setInputFormula(formula.value)}
                >
                  {formula.label}
                </Button>
              ))}
            </div>

            <TextArea
              value={inputFormula}
              onChange={(e) => setInputFormula(e.target.value)}
              placeholder={locale === 'zh' ? "在此输入LaTeX公式..." : "Enter LaTeX formula here..."}
              autoSize={{ minRows: 4, maxRows: 8 }}
            />

            <div style={{ textAlign: 'right' }}>
              <Button 
                type="primary" 
                onClick={renderLatexFormula} 
                loading={loading}
                style={{ marginTop: 8 }}
              >
                {locale === 'zh' ? "渲染公式" : "Render Formula"}
              </Button>
            </div>

            {error && (
              <Alert
                message={locale === 'zh' ? "渲染错误" : "Rendering Error"}
                description={error}
                type="error"
                showIcon
              />
            )}

            {fixedFormula && (
              <Alert
                message={locale === 'zh' ? "建议的修复" : "Suggested Fix"}
                description={
                  <div>
                    <Paragraph>
                      {locale === 'zh' 
                        ? "检测到可能的语法问题。建议使用以下修复版本："
                        : "Potential syntax issues detected. Suggested fixed version:"}
                    </Paragraph>
                    <code style={{ whiteSpace: 'pre-wrap', display: 'block', background: '#f5f5f5', padding: 8 }}>
                      {fixedFormula}
                    </code>
                    <Button 
                      type="primary" 
                      size="small" 
                      onClick={applyFix}
                      style={{ marginTop: 8 }}
                    >
                      {locale === 'zh' ? "应用修复" : "Apply Fix"}
                    </Button>
                  </div>
                }
                type="info"
                showIcon
              />
            )}

            <Divider />

            <div>
              <Title level={5}>{locale === 'zh' ? "渲染结果" : "Rendered Output"}</Title>
              {renderedOutput ? (
                <div 
                  style={{ 
                    border: '1px solid #f0f0f0', 
                    padding: 16, 
                    minHeight: 100,
                    background: '#fafafa',
                    borderRadius: 4
                  }}
                >
                  <div dangerouslySetInnerHTML={{ __html: renderedOutput }} />
                </div>
              ) : (
                <Text type="secondary">
                  {locale === 'zh' ? '点击"渲染公式"按钮查看结果' : "Click 'Render Formula' to see results"}
                </Text>
              )}
            </div>
          </Space>
        </TabPane>
        
        <TabPane tab={locale === 'zh' ? "常见问题" : "Common Issues"} key="help">
          <div style={{ padding: '0 8px' }}>
            <Title level={4}>{locale === 'zh' ? "常见LaTeX渲染问题" : "Common LaTeX Rendering Issues"}</Title>
            
            <Title level={5}>1. {locale === 'zh' ? "概率测量公式问题" : "Probability Measure Formula Issues"}</Title>
            <Paragraph>
              {locale === 'zh' 
                ? "当使用 \\Omega 字符时，特别是在分数中，可能会出现解析错误。建议使用美元符号分隔符 $$ 而不是方括号 \\[ \\]，并在 \\Omega 后添加空格。"
                : "When using the \\Omega character, especially in fractions, parsing errors may occur. It's recommended to use dollar sign delimiters $$ instead of brackets \\[ \\], and add a space after \\Omega."}
            </Paragraph>
            
            <Title level={5}>2. {locale === 'zh' ? "分隔符不匹配" : "Mismatched Delimiters"}</Title>
            <Paragraph>
              {locale === 'zh' 
                ? "确保所有 LaTeX 分隔符都正确配对：$...$, $$...$$, \\[...\\], \\(...\\)"
                : "Ensure all LaTeX delimiters are properly paired: $...$, $$...$$, \\[...\\], \\(...\\)"}
            </Paragraph>
            
            <Title level={5}>3. {locale === 'zh' ? "嵌套结构" : "Nested Structures"}</Title>
            <Paragraph>
              {locale === 'zh' 
                ? "嵌套分数、矩阵和其他复杂结构可能需要更清晰的格式。确保大括号和括号配对正确。"
                : "Nested fractions, matrices, and other complex structures may need more explicit formatting. Ensure braces and parentheses are paired correctly."}
            </Paragraph>
            
            <Title level={5}>4. {locale === 'zh' ? "特殊字符" : "Special Characters"}</Title>
            <Paragraph>
              {locale === 'zh' 
                ? "像 \\Omega 这样的希腊字母和特殊字符需要特别注意，尤其是它们出现在分数或其他结构中时。"
                : "Greek letters and special characters like \\Omega require special attention, especially when they appear in fractions or other structures."}
            </Paragraph>
          </div>
        </TabPane>
      </Tabs>
    </Card>
  );
};

export default LaTeXDebugger;