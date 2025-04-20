import React from 'react';
import { useTranslation } from 'react-i18next';
import { Card, Typography, Divider, List, Tag } from 'antd';
import zhUtils from '../i18n/locales/zh-utils';

const { Title, Paragraph, Text } = Typography;

/**
 * Component to demonstrate Chinese language formatting for dates, numbers, and mathematical terms
 */
const ChineseFormattingDemo = () => {
  const { t, i18n } = useTranslation();
  const isChineseActive = i18n.language === 'zh';
  
  // Sample date for demonstration
  const currentDate = new Date();
  const exampleNumber = 1234567.89;
  const examplePercent = 0.8526;
  
  return (
    <Card title={t('knowledgePoints.ui.languageSpecificFormatting')} style={{ maxWidth: 800, margin: '0 auto' }}>
      <Paragraph>
        {isChineseActive ? 
          '此组件演示了中文环境下的日期、数字和数学术语的格式化。' : 
          'This component demonstrates date, number, and mathematical term formatting in Chinese environment.'}
      </Paragraph>
      
      <Divider orientation="left">{t('knowledgePoints.ui.dateFormats')}</Divider>
      <List
        size="small"
        bordered
        dataSource={[
          { 
            label: t('knowledgePoints.ui.shortDateFormat'), 
            value: isChineseActive ? zhUtils.formatDate(currentDate, 'shortDate') : currentDate.toLocaleDateString() 
          },
          { 
            label: t('knowledgePoints.ui.longDateFormat'), 
            value: isChineseActive ? zhUtils.formatDate(currentDate, 'longDate') : currentDate.toLocaleDateString(undefined, { dateStyle: 'long' }) 
          },
          { 
            label: t('knowledgePoints.ui.fullDateFormat'), 
            value: isChineseActive ? zhUtils.formatDate(currentDate, 'fullDate') : currentDate.toLocaleDateString(undefined, { dateStyle: 'full' }) 
          },
          { 
            label: t('knowledgePoints.ui.timeFormat'), 
            value: isChineseActive ? currentDate.toLocaleTimeString('zh-CN', zhUtils.dateTimeFormats.time) : currentDate.toLocaleTimeString() 
          }
        ]}
        renderItem={item => (
          <List.Item>
            <Text strong>{item.label}:</Text> {item.value}
          </List.Item>
        )}
      />
      
      <Divider orientation="left">{t('knowledgePoints.ui.numberFormats')}</Divider>
      <List
        size="small"
        bordered
        dataSource={[
          { 
            label: t('knowledgePoints.ui.decimalFormat'), 
            value: isChineseActive ? zhUtils.formatNumber(exampleNumber, 'decimal') : exampleNumber.toLocaleString() 
          },
          { 
            label: t('knowledgePoints.ui.currencyFormat'), 
            value: isChineseActive ? zhUtils.formatNumber(exampleNumber, 'currency') : exampleNumber.toLocaleString(undefined, { style: 'currency', currency: 'USD' }) 
          },
          { 
            label: t('knowledgePoints.ui.percentFormat'), 
            value: isChineseActive ? zhUtils.formatNumber(examplePercent, 'percent') : examplePercent.toLocaleString(undefined, { style: 'percent' }) 
          },
          { 
            label: t('knowledgePoints.ui.unitExample'), 
            value: isChineseActive ? zhUtils.formatUnit(125.5, 'meter') : `125.5 meters` 
          }
        ]}
        renderItem={item => (
          <List.Item>
            <Text strong>{item.label}:</Text> {item.value}
          </List.Item>
        )}
      />
      
      <Divider orientation="left">{t('knowledgePoints.ui.mathTerms')}</Divider>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {Object.entries(zhUtils.mathTerms).map(([key, value]) => (
          <Tag key={key} color="blue">
            {isChineseActive ? value : key}: {key === 'pi' ? 'π' : 
              key === 'infinity' ? '∞' : 
              key === 'squareRoot' ? '√' : 
              key === 'cubicRoot' ? '∛' : ''}
          </Tag>
        ))}
      </div>
    </Card>
  );
};

export default ChineseFormattingDemo;