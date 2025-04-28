import React, { useState, useEffect } from 'react';
import { Drawer, Row, Col, Card, Divider, Spin, Button, Typography, Switch } from 'antd';
import { renderFormula } from '../FormulaUtils';
import { useI18n } from '../../i18n';

const { Title, Paragraph, Text } = Typography;

const LaTeXTestPanel = ({ visible, onClose }) => {
  const { locale } = useI18n();
  const [loadingStates, setLoadingStates] = useState({});
  const [renderedResults, setRenderedResults] = useState({});
  const [showRawHTML, setShowRawHTML] = useState(false);

  // Test cases
  const testCases = [
    {
      id: 'case1',
      name: 'Basic Formula',
      latex: '$$ \\text{Mean} = \\text{average of all terms} = \\frac{\\text{sum of all terms}}{\\text{number of terms}} $$'
    },
    {
      id: 'case2',
      name: 'Square Brackets Notation',
      latex: '[  \\text{Mean} = \\frac{\\text{Sum of all values}}{\\text{Number of values}}  ]'
    },
    {
      id: 'case3',
      name: 'Inline Parentheses',
      latex: '对于一组包含 ( n ) 个数据的有序数列'
    },
    {
      id: 'case4',
      name: 'Complex Formula with parentheses',
      latex: '如果 ( n ) 为奇数，则中位数为第 (\\left( \\frac{n+1}{2} \\right)) 个数。'
    },
    {
      id: 'case5',
      name: 'Multi-line Expressions',
      latex: '\\begin{align} f(x) &= x^2 + 2x + 1 \\\\ &= (x + 1)^2 \\end{align}'
    },
    {
      id: 'case6',
      name: 'Matrix',
      latex: '$$ \\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix} \\cdot \\begin{bmatrix} e & f \\\\ g & h \\end{bmatrix} = \\begin{bmatrix} ae+bg & af+bh \\\\ ce+dg & cf+dh \\end{bmatrix} $$'
    },
    {
      id: 'case7',
      name: 'Mixed Text and Math',
      latex: 'The quadratic formula is $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$ where $a$, $b$, and $c$ are coefficients.'
    },
    {
      id: 'case8',
      name: 'Summation',
      latex: '$$ \\sum_{i=1}^{n} i = \\frac{n(n+1)}{2} $$'
    },
    {
      id: 'case9',
      name: 'Complex Formula with Multiple Elements',
      latex: '如果 ( n ) 为偶数，则中位数为第 (\\frac{n}{2}) 和第 (\\left( \\frac{n}{2}+1 \\right)) 个数的平均值。用数学表达式表示为：\n$$\\text{中位数} = \\frac{x_{\\left( \\frac{n}{2} \\right)} + x_{\\left( \\frac{n}{2}+1 \\right)}}{2} $$'
    },
    {
      id: 'case10',
      name: 'Nested Math Expressions',
      latex: '使用二项式展开: $$(x+y)^n = \\sum_{k=0}^{n} \\binom{n}{k} x^{n-k} y^k$$，其中 $$\\binom{n}{k} = \\frac{n!}{k!(n-k)!}$$'
    },
    {
      id: 'case11',
      name: 'Median Formula with Condition',
      latex: '(formula: \\( \\text{Median} = \\frac{x_{\\frac{n}{2}} + x_{\\frac{n}{2}+1}}{2}\\) for even \\( n \\)).'
    },
    {
      id: 'case12',
      name: 'Arithmetic Sequence Formula',
      latex: '\\(a_n = a_1 + (n-1)d\\)'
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
    testCases.forEach(test => {
      newLoadingStates[test.id] = true;
    });
    setLoadingStates(newLoadingStates);
    
    // Process each test case
    for (const test of testCases) {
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
    
    const test = testCases.find(t => t.id === testId);
    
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

  return (
    <Drawer
      title={locale === 'zh' ? "LaTeX 渲染测试" : "LaTeX Rendering Test"}
      placement="right"
      width={900}
      onClose={onClose}
      open={visible}
      extra={
        <Switch 
          checkedChildren="HTML" 
          unCheckedChildren="Rendered" 
          checked={showRawHTML}
          onChange={setShowRawHTML}
          style={{ marginRight: 16 }}
        />
      }
    >
      <div style={{ marginBottom: 16 }}>
        <Paragraph>
          {locale === 'zh' 
            ? "此面板显示各种LaTeX公式的渲染结果，用于测试renderFormula函数的功能。" 
            : "This panel displays rendered LaTeX formulas to test the renderFormula function."}
        </Paragraph>
        <Button 
          type="primary" 
          onClick={renderAllFormulas}
          style={{ marginBottom: 16 }}
        >
          {locale === 'zh' ? "重新渲染所有公式" : "Re-render All Formulas"}
        </Button>
      </div>

      {testCases.map((test) => (
        <Card 
          key={test.id} 
          title={test.name}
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
            <Col span={12}>
              <Title level={5}>{locale === 'zh' ? "原始LaTeX" : "Original LaTeX"}</Title>
              <div style={{ 
                background: '#f5f5f5', 
                padding: 16, 
                borderRadius: 4,
                fontFamily: 'monospace',
                whiteSpace: 'pre-wrap',
                overflowWrap: 'break-word'
              }}>
                {test.latex}
              </div>
            </Col>
            <Col span={12}>
              <Title level={5}>{locale === 'zh' ? "渲染结果" : "Rendered Result"}</Title>
              {loadingStates[test.id] ? (
                <div style={{ textAlign: 'center', padding: 20 }}>
                  <Spin />
                </div>
              ) : (
                showRawHTML ? (
                  <div style={{ 
                    background: '#f5f5f5', 
                    padding: 16, 
                    borderRadius: 4,
                    fontFamily: 'monospace',
                    whiteSpace: 'pre-wrap',
                    overflowWrap: 'break-word'
                  }}>
                    {renderedResults[test.id]}
                  </div>
                ) : (
                  <div style={{ 
                    background: '#fff', 
                    padding: 16, 
                    borderRadius: 4,
                    border: '1px solid #f0f0f0'
                  }}
                  dangerouslySetInnerHTML={{ __html: renderedResults[test.id] || '' }}
                  />
                )
              )}
            </Col>
          </Row>
        </Card>
      ))}
    </Drawer>
  );
};

export default LaTeXTestPanel;