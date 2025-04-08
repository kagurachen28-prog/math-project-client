import React from 'react';
import { CalculatorOutlined, SearchOutlined, PlusOutlined } from '@ant-design/icons';
import { Input } from 'antd';
import { theme } from 'antd';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkMath from 'remark-math';
import remarkRehype from 'remark-rehype';
import rehypeKatex from 'rehype-katex';
import rehypeStringify from 'rehype-stringify';

const { useToken } = theme;

export const FormulaItem = (props) => {
  const { token } = useToken();
  return (
    <div
      style={{
        color: token.colorTextSecondary,
        fontSize: 14,
        cursor: 'pointer',
        lineHeight: '22px',
        marginBottom: 8,
        width: '33.33%',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.color = token.colorPrimary)}
      onMouseLeave={(e) => (e.currentTarget.style.color = token.colorTextSecondary)}
    >
      {props.children}
      <CalculatorOutlined style={{ marginLeft: 4 }} />
    </div>
  );
};

export const SearchFormulas = () => {
  const { token } = useToken();
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        marginRight: 24,
      }}
    >
      <Input
        style={{
          borderRadius: 4,
          marginRight: 12,
          backgroundColor: token.colorBgTextHover,
        }}
        prefix={
          <SearchOutlined style={{ color: token.colorTextLightSolid }} />
        }
        placeholder="搜索数学公式"
        variant="borderless"
      />
      <PlusOutlined
        style={{
          color: token.colorPrimary,
          fontSize: 24,
        }}
      />
    </div>
  );
};

export const renderFormula = async (formulaText) => {
  // Skip processing if content doesn't contain LaTeX
  if (!formulaText.includes('$') && !formulaText.includes('\\[') && !formulaText.includes('\\(')) {
    return formulaText;
  }
  
  try {
    // Handle both $$...$$ and \[...\] delimiters
    const processedText = formulaText
      .replace(/^\$\$(.*)\$\$$/, '$1')
      .replace(/^\\\[(.*)\\\]$/, '$1');
      
    const result = await unified()
      .use(remarkParse)
      .use(remarkMath)
      .use(remarkRehype)
      .use(rehypeKatex, { 
        strict: false,
        output: 'mathml',
        trust: true,
        macros: {
          "\\binom": "\\genfrac{(}{)}{0pt}{}{#1}{#2}"
        }
      })
      .use(rehypeStringify)
      .process(processedText);
    return result.toString();
  } catch (err) {
    console.error('Error rendering LaTeX:', err);
    return formulaText;
  }
};