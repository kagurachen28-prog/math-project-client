import React, { useState } from 'react';
import { Modal, Checkbox, Button, Space, Typography } from 'antd';
import { PrinterOutlined } from '@ant-design/icons';
import PrintableExam from './PrintableExam';
import { useI18n } from '../i18n';

const { Title, Text } = Typography;

const PrintExamModal = ({ visible, onClose, examData, questions }) => {
  const { t, locale } = useI18n();
  const [printOptions, setPrintOptions] = useState({
    includeQuestions: true,
    includeAnswers: true,
    includeSolutions: true,
  });

  const handlePrintOptionsChange = (key, checked) => {
    setPrintOptions(prev => ({
      ...prev,
      [key]: checked
    }));
  };

  const handlePrint = () => {
    // Create a hidden div to render the print content
    const printContainer = document.createElement('div');
    printContainer.style.position = 'absolute';
    printContainer.style.left = '-9999px';
    printContainer.style.top = '-9999px';
    printContainer.id = 'print-container';
    document.body.appendChild(printContainer);

    // Render the PrintableExam component
    const ReactDOM = require('react-dom/client');
    const root = ReactDOM.createRoot(printContainer);
    
    root.render(
      <PrintableExam
        examData={examData}
        questions={questions}
        printOptions={printOptions}
      />
    );

    // Wait for rendering and then print
    setTimeout(() => {
      // Create print-specific styles
      const printStyles = document.createElement('style');
      printStyles.innerHTML = `
        @media print {
          body * {
            visibility: hidden;
          }
          
          #print-container, #print-container * {
            visibility: visible;
          }
          
          #print-container {
            position: absolute;
            left: 0;
            top: 0;
          }
          
          /* Print-specific styles */
          body {
            margin: 0;
            padding: 20px;
            font-family: Arial, sans-serif;
          }
          
          .page-break {
            page-break-after: always;
          }
          
          .no-print {
            display: none !important;
          }
          
          .print-only {
            display: block !important;
          }
          
          /* Ensure proper formatting */
          h1, h2, h3 {
            page-break-after: avoid;
          }
          
          .question-item {
            page-break-inside: avoid;
          }
          
          /* Hide interactive elements */
          button, .ant-modal, .ant-drawer {
            display: none !important;
          }
          
          /* Print container styles */
          .print-container {
            max-width: 800px;
            margin: 0 auto;
          }
          
          .title-page {
            text-align: center;
            padding: 100px 20px;
            page-break-after: always;
          }
          
          .title-page h1 {
            font-size: 32px;
            margin-bottom: 40px;
          }
          
          .title-page .info {
            font-size: 18px;
            color: #666;
            margin: 10px 0;
          }
          
          .questions-section {
            padding: 20px 0;
          }
          
          .question-item {
            margin-bottom: 40px;
            page-break-inside: avoid;
          }
          
          .question-number {
            font-weight: bold;
            font-size: 18px;
            margin-bottom: 10px;
          }
          
          .question-content {
            margin-bottom: 20px;
            line-height: 1.6;
          }
          
          .question-options {
            margin-left: 20px;
          }
          
          .question-options .option {
            margin: 10px 0;
            line-height: 1.5;
          }
          
          .answers-section {
            page-break-before: always;
            padding: 20px 0;
          }
          
          .answers-section h2 {
            font-size: 24px;
            margin-bottom: 20px;
            text-align: center;
          }
          
          .answer-item {
            margin: 10px 0;
            font-size: 16px;
          }
          
          .solutions-section {
            page-break-before: always;
            padding: 20px 0;
          }
          
          .solutions-section h2 {
            font-size: 24px;
            margin-bottom: 20px;
            text-align: center;
          }
          
          .solution-item {
            margin-bottom: 40px;
            page-break-inside: avoid;
          }
          
          .solution-item .question-ref {
            font-weight: bold;
            margin-bottom: 10px;
          }
          
          .solution-content {
            margin-left: 20px;
            line-height: 1.6;
          }
        }
      `;
      
      document.head.appendChild(printStyles);
      
      // Print
      window.print();
      
      // Clean up
      setTimeout(() => {
        root.unmount();
        document.body.removeChild(printContainer);
        document.head.removeChild(printStyles);
      }, 100);
    }, 500);
  };

  return (
    <Modal
      title={locale === 'zh' ? '打印试卷' : 'Print Exam'}
      open={visible}
      onCancel={onClose}
      footer={[
        <Button key="cancel" onClick={onClose}>
          {t('common.cancel')}
        </Button>,
        <Button
          key="print"
          type="primary"
          icon={<PrinterOutlined />}
          onClick={handlePrint}
          disabled={!printOptions.includeQuestions && !printOptions.includeAnswers && !printOptions.includeSolutions}
        >
          {locale === 'zh' ? '打印' : 'Print'}
        </Button>
      ]}
    >
      <Space direction="vertical" style={{ width: '100%' }}>
        <Title level={5}>
          {locale === 'zh' ? '选择打印内容' : 'Select Print Content'}
        </Title>
        
        <Checkbox
          checked={printOptions.includeQuestions}
          onChange={e => handlePrintOptionsChange('includeQuestions', e.target.checked)}
        >
          {locale === 'zh' ? '题目' : 'Questions'}
        </Checkbox>
        
        <Checkbox
          checked={printOptions.includeAnswers}
          onChange={e => handlePrintOptionsChange('includeAnswers', e.target.checked)}
        >
          {locale === 'zh' ? '答案' : 'Answers'}
        </Checkbox>
        
        <Checkbox
          checked={printOptions.includeSolutions}
          onChange={e => handlePrintOptionsChange('includeSolutions', e.target.checked)}
        >
          {locale === 'zh' ? '详细解答' : 'Detailed Solutions'}
        </Checkbox>
        
        <div style={{ marginTop: 16, padding: 12, background: '#f0f0f0', borderRadius: 4 }}>
          <Text type="secondary">
            {locale === 'zh' 
              ? '打印格式：第一页为试卷标题和生成时间，第二页开始为题目内容。答案和解答将分别在独立页面显示。'
              : 'Print format: First page shows exam title and generation time, questions start from second page. Answers and solutions will be displayed on separate pages.'}
          </Text>
        </div>
      </Space>
    </Modal>
  );
};

export default PrintExamModal;