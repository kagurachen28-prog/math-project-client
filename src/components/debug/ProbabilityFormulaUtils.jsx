import React, { useState } from 'react';
import { CopyOutlined, CheckOutlined } from '@ant-design/icons';
import { message, Button, Tooltip } from 'antd';

/**
 * A specialized utility for rendering the probability formula with Omega character
 * that provides multiple reliable rendering options
 */

// Direct render method for the probability formula
export const renderProbabilityFormula = () => {
  // Return the pre-rendered HTML for maximum reliability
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

// A component that provides a copyable probability formula with different notations
export const ProbabilityFormulaDisplay = ({ useDollarNotation = true }) => {
  const [copied, setCopied] = useState(false);
  
  // Determine which notation to use
  const formula = useDollarNotation 
    ? '$$ P(A) = \\frac{L(A)}{L(\\Omega)} $$'
    : '\\[ P(A) = \\frac{L(A)}{L(\\Omega)} \\]';
  
  const handleCopy = () => {
    navigator.clipboard.writeText(formula)
      .then(() => {
        message.success('Formula copied to clipboard');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {
        message.error('Failed to copy formula');
      });
  };
  
  return (
    <div style={{ padding: 16, border: '1px solid #f0f0f0', position: 'relative' }}>
      <div dangerouslySetInnerHTML={{ __html: renderProbabilityFormula() }} />
      <Tooltip title="Copy formula">
        <Button
          icon={copied ? <CheckOutlined /> : <CopyOutlined />}
          size="small"
          type="text"
          onClick={handleCopy}
          style={{ 
            position: 'absolute', 
            top: 8, 
            right: 8,
            opacity: 0.7,
            transition: 'opacity 0.3s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
          onMouseLeave={(e) => e.currentTarget.style.opacity = 0.7}
        />
      </Tooltip>
    </div>
  );
};

// Fix probability formula with Omega character
export const fixProbabilityFormula = (formulaText) => {
  if (!formulaText) return '';
  
  // Check if this is the probability formula with Omega
  const isProbabilityFormula = formulaText.includes('P(A)') && 
                              formulaText.includes('frac') && 
                              formulaText.includes('Omega');
  
  if (!isProbabilityFormula) return formulaText;
  
  // Return the pre-rendered formula
  return renderProbabilityFormula();
};

// Create a formula component with rendered result
export const StaticProbabilityFormula = ({ className, style }) => {
  return (
    <div 
      className={className} 
      style={{ 
        display: 'inline-block',
        ...style 
      }}
      dangerouslySetInnerHTML={{ 
        __html: renderProbabilityFormula() 
      }}
    />
  );
};