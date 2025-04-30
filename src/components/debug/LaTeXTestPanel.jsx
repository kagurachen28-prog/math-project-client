import React, { useState, useEffect } from 'react';
import { Drawer, Row, Col, Card, Divider, Spin, Button, Typography, Switch, Alert, Tabs } from 'antd';
import { renderFormula } from '../FormulaUtils';
import { useI18n } from '../../i18n';
import { CopyOutlined, CheckOutlined } from '@ant-design/icons';
import { Tooltip, Space } from 'antd';
import { laTeXTestCases, legacyIdMapping } from './constants/laTexTestCases';

const { Title, Paragraph, Text } = Typography;
const { TabPane } = Tabs;

const LaTeXTestPanel = ({ visible, onClose }) => {
  const { locale } = useI18n();
  const [loadingStates, setLoadingStates] = useState({});
  const [renderedResults, setRenderedResults] = useState({});
  const [showRawHTML, setShowRawHTML] = useState(false);
  const [copyStates, setCopyStates] = useState({});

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

  return (
    <Drawer
      title={locale === 'zh' ? "LaTeX 渲染测试" : "LaTeX Rendering Test"}
      placement="right"
      width={900}
      onClose={onClose}
      open={visible}
      extra={
        <Space>
          <Button 
            type="primary" 
            size="small"
            onClick={renderAllFormulas}
          >
            {locale === 'zh' ? "刷新全部" : "Refresh All"}
          </Button>
          <Switch 
            checkedChildren="HTML" 
            unCheckedChildren="Rendered" 
            checked={showRawHTML}
            onChange={setShowRawHTML}
          />
        </Space>
      }
      bodyStyle={{ padding: '12px', overflowY: 'auto' }}
    >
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
    </Drawer>
  );
};

export default LaTeXTestPanel;