import React, { useState } from 'react';
import { Tabs, Collapse, Card, Typography } from 'antd';
import SchemaFormField from './SchemaFormField';
import { useI18n } from '../../i18n';

const { Panel } = Collapse;
const { Title } = Typography;

/**
 * SectionedForm
 * 
 * A component that renders form fields in sections, either as tabs or collapsible panels.
 * 
 * @param {Object} props - Component props
 * @param {Object} props.control - React Hook Form control object
 * @param {Array} props.sections - Array of section configurations
 * @param {string} props.layoutType - 'tabs' or 'collapse'
 * @param {Object} props.errors - Form errors
 * @param {Function} props.setValue - Function to set field value
 * @param {boolean} props.disabled - Whether fields are disabled
 */
const SectionedForm = ({
  control,
  sections = [],
  layoutType = 'tabs',
  errors = {},
  setValue,
  disabled = false
}) => {
  const { t } = useI18n();
  const [activeKey, setActiveKey] = useState('0');
  
  // Helper function to render fields for a section
  const renderSectionFields = (section) => {
    return Object.entries(section.fields || {}).map(([name, fieldConfig]) => (
      <SchemaFormField
        key={name}
        name={name}
        control={control}
        schema={fieldConfig.schema}
        required={fieldConfig.required}
        errors={errors}
        setValue={setValue}
        disabled={disabled || fieldConfig.disabled}
        customComponent={fieldConfig.customComponent}
      />
    ));
  };
  
  // Render as Tabs
  if (layoutType === 'tabs') {
    const tabItems = sections.map((section, index) => ({
      key: String(index),
      label: section.title,
      children: (
        <Card 
          title={section.subtitle} 
          bordered={false}
          style={{ marginBottom: 16 }}
        >
          {section.description && (
            <Typography.Paragraph type="secondary">
              {section.description}
            </Typography.Paragraph>
          )}
          {renderSectionFields(section)}
        </Card>
      )
    }));
    
    return (
      <Tabs
        activeKey={activeKey}
        onChange={setActiveKey}
        type="card"
        items={tabItems}
      />
    );
  }
  
  // Render as Collapse
  return (
    <Collapse
      defaultActiveKey={['0']}
      onChange={(keys) => setActiveKey(keys.length > 0 ? keys[keys.length - 1] : null)}
    >
      {sections.map((section, index) => (
        <Panel 
          key={String(index)} 
          header={
            <div>
              <Title level={5} style={{ margin: 0 }}>{section.title}</Title>
              {section.subtitle && (
                <Typography.Text type="secondary">
                  {section.subtitle}
                </Typography.Text>
              )}
            </div>
          }
        >
          {section.description && (
            <Typography.Paragraph type="secondary">
              {section.description}
            </Typography.Paragraph>
          )}
          {renderSectionFields(section)}
        </Panel>
      ))}
    </Collapse>
  );
};

export default SectionedForm;