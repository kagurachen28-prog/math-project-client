import React from 'react';
import { CalculatorOutlined } from '@ant-design/icons';
import { theme } from 'antd';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkMath from 'remark-math';
import remarkRehype from 'remark-rehype';
import rehypeKatex from 'rehype-katex';
import rehypeStringify from 'rehype-stringify';
import { visit } from 'unist-util-visit';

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

export const renderFormula = async (formulaText) => {
  if (!formulaText) return '';

  // Pre-process text to wrap LaTeX-like notations in math delimiters if they aren't already
  let processedText = formulaText;

  // Check if content has LaTeX-like notation but isn't already properly delimited
  const hasLaTeXLikeNotation = (
    processedText.includes('\\{') || 
    processedText.includes('\\}') ||
    /\\[a-zA-Z]+/.test(processedText)  // LaTeX commands like \frac, \sum, etc.
  );

  // Process LaTeX notations that are outside math delimiters
  if (hasLaTeXLikeNotation) {
    // Protect existing math environments
    const mathPlaceholders = [];
    
    // Save existing math environments and replace with placeholders
    processedText = processedText.replace(/(\$\$[\s\S]*?\$\$|\$[\s\S]*?\$|\\begin\{.*?\}[\s\S]*?\\end\{.*?\}|\\[[\s\S]*?\\]|\\([\s\S]*?\\))/g, 
      (match) => {
        mathPlaceholders.push(match);
        return `__MATH_PLACEHOLDER_${mathPlaceholders.length - 1}__`;
      }
    );

    // Handle set notation like \{1, 2, 3\}
    processedText = processedText.replace(/\\{([^}]*)\\}/g, '$\\{$1\\}$');
    
    // Handle other LaTeX commands not in math mode
    processedText = processedText.replace(/(?<!\$|\\)\\([a-zA-Z]+)(?!\$|\\|[a-zA-Z])/g, '$\\$1$');
    
    // Restore math environments
    mathPlaceholders.forEach((value, index) => {
      processedText = processedText.replace(`__MATH_PLACEHOLDER_${index}__`, value);
    });
  }

  // Skip processing if content doesn't contain any LaTeX after our pre-processing
  if (!processedText.includes('$') && !processedText.includes('\\[') && !processedText.includes('\\(') && !hasLaTeXLikeNotation) {
    return formulaText;
  }

  const replaceRootParagraphWithSpan = () => {
    return (tree) => {
      visit(tree, 'root', (rootNode) => {
        if (rootNode.children?.[0]?.type === 'element' && rootNode.children[0].tagName === 'p') {
          const pNode = rootNode.children[0];
          pNode.tagName = 'span'; // 修改标签名
          pNode.properties = { ...pNode.properties, style: 'display: inline-block;' }; // 可选：添加内联样式
        }
      });
    };
  };

  try {
    // Handle both $$...$$ and \[...\] delimiters
    const mathText = processedText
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
      .use(replaceRootParagraphWithSpan) // 应用自定义插件
      .use(rehypeStringify)
      .process(mathText);
    return result.toString();
  } catch (err) {
    console.error('Error rendering LaTeX:', err);
    return formulaText;
  }
};