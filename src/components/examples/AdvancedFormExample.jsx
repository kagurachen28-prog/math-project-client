import React, { useState } from 'react';
import { Card, message, Divider, Typography, Switch, Radio, Space, Tag } from 'antd';
import { SchemaFormGenerator } from '../forms';
import { Controller } from 'react-hook-form';
import examResultSchema from '../../schemas/examResultSchema.json';
import { useI18n } from '../../i18n';

const { Title, Text, Paragraph } = Typography;

/**
 * Example component demonstrating advanced features of SchemaFormGenerator:
 * - Working with complex/nested schemas
 * - Custom field components
 * - Conditional form fields
 * - Form state management
 */
const AdvancedFormExample = () => {
  const { t } = useI18n();
  const [loading, setLoading] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);
  const [formType, setFormType] = useState('simple');
  
  // Use a subset of the exam result schema for demonstration
  const simpleSchema = {
    type: 'object',
    required: ['exam_id', 'status', 'start_time'],
    properties: {
      exam_id: examResultSchema.properties.exam_id,
      user_id: examResultSchema.properties.user_id,
      status: examResultSchema.properties.status,
      start_time: examResultSchema.properties.start_time,
      submit_time: examResultSchema.properties.submit_time
    }
  };
  
  // Full schema with metadata
  const fullSchema = {
    type: 'object',
    required: ['exam_id', 'status', 'start_time'],
    properties: {
      exam_id: examResultSchema.properties.exam_id,
      user_id: examResultSchema.properties.user_id,
      status: examResultSchema.properties.status,
      start_time: examResultSchema.properties.start_time,
      submit_time: examResultSchema.properties.submit_time,
      metadata: {
        type: 'object',
        properties: {
          problem_results: {
            type: 'array',
            title: t('exam_result.problem_results'),
            description: t('exam_result.problem_results_description'),
            items: {
              type: 'object',
              properties: {
                problem_id: {
                  type: 'string',
                  title: t('exam_result.problem_id'),
                },
                user_answer: {
                  type: 'string',
                  title: t('exam_result.user_answer'),
                },
                score: {
                  type: 'number',
                  minimum: 0,
                  title: t('exam_result.score'),
                }
              }
            }
          },
          time_spent_seconds: {
            type: 'integer',
            minimum: 0,
            title: t('exam_result.time_spent_seconds'),
          },
        }
      }
    }
  };
  
  // Initial form values
  const initialValues = {
    exam_id: '',
    user_id: 123, // Default user ID
    status: 'submitted',
    // Generate current date for start_time
    start_time: new Date().toISOString(),
    metadata: {
      time_spent_seconds: 0,
      problem_results: []
    }
  };
  
  // Custom component for the status field
  const StatusFieldComponent = ({ name, control, schema, required, disabled }) => {
    return (
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Radio.Group 
            {...field} 
            buttonStyle="solid"
            disabled={disabled}
          >
            <Space direction="vertical">
              {schema.enum.map(value => (
                <Radio.Button key={value} value={value}>
                  <Space>
                    {value}
                    {getStatusTag(value)}
                  </Space>
                </Radio.Button>
              ))}
            </Space>
          </Radio.Group>
        )}
      />
    );
  };
  
  // Get status tag for visual indication
  const getStatusTag = (status) => {
    switch (status) {
      case 'started':
        return <Tag color="blue">{t('exam_result.status_started')}</Tag>;
      case 'submitted':
        return <Tag color="orange">{t('exam_result.status_submitted')}</Tag>;
      case 'graded':
        return <Tag color="green">{t('exam_result.status_graded')}</Tag>;
      case 'abandoned':
        return <Tag color="red">{t('exam_result.status_abandoned')}</Tag>;
      default:
        return null;
    }
  };
  
  // Handle form submission
  const handleSubmit = async (data) => {
    setLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Store submitted data for display
      setSubmittedData(data);
      
      // Show success message
      message.success(t('form.submit_success'));
    } catch (error) {
      message.error(t('form.submit_error'));
      throw error; // This will be caught by the form component
    } finally {
      setLoading(false);
    }
  };
  
  // Get the active schema based on form type
  const activeSchema = formType === 'simple' ? simpleSchema : fullSchema;
  
  // Custom components map
  const customComponents = {
    status: StatusFieldComponent
  };

  return (
    <div className="advanced-form-example">
      <Title level={3}>{t('exam_result.form_title')}</Title>
      <Text type="secondary">{t('exam_result.form_description')}</Text>
      
      <Divider />
      
      <div style={{ marginBottom: 16 }}>
        <Paragraph>
          <Space>
            <Text strong>{t('form.form_complexity')}:</Text>
            <Radio.Group
              value={formType}
              onChange={(e) => setFormType(e.target.value)}
              optionType="button"
              buttonStyle="solid"
            >
              <Radio.Button value="simple">{t('form.simple')}</Radio.Button>
              <Radio.Button value="advanced">{t('form.advanced')}</Radio.Button>
            </Radio.Group>
          </Space>
        </Paragraph>
      </div>
      
      <div style={{ display: 'flex', gap: '20px' }}>
        {/* Schema-generated Form */}
        <div style={{ flex: 1 }}>
          <SchemaFormGenerator
            schema={activeSchema}
            initialValues={initialValues}
            onSubmit={handleSubmit}
            customComponents={customComponents}
            loading={loading}
            submitText={t('exam_result.submit_button')}
            options={{
              title: t('exam_result.form_section_title'),
              description: t('exam_result.form_section_description'),
              showReset: true,
              resetText: t('exam_result.reset_button')
            }}
          />
        </div>
        
        {/* Display submitted data */}
        {submittedData && (
          <div style={{ flex: 1 }}>
            <Card title={t('exam_result.submitted_data')} bordered={true}>
              <pre>{JSON.stringify(submittedData, null, 2)}</pre>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdvancedFormExample;