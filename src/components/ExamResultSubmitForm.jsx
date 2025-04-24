import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Form, Input, Button, Select, DatePicker, InputNumber, Card, Divider, Typography } from 'antd';
import { v4 as uuidv4 } from 'uuid';
import examResultSchema from '../schemas/examResultSchema.json';
import { createSchemaResolver, generateDefaultValues } from '../utils/schemaValidation';
import { useI18n } from '../i18n';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

/**
 * Exam Result Submit Form Component
 * 
 * A form component for submitting exam results with validation
 * based on the exam_result JSON schema.
 */
const ExamResultSubmitForm = ({ examId, userId, onFinish, initialData = {} }) => {
  const { t } = useI18n();
  
  // Create a resolver using the exam result schema
  const resolver = createSchemaResolver(examResultSchema, {
    errorMessages: {
      user_id: {
        required: t('exam_result.user_id_required'),
        type: t('exam_result.user_id_type')
      },
      exam_id: {
        required: t('exam_result.exam_id_required'),
        format: t('exam_result.exam_id_format')
      },
      status: {
        required: t('exam_result.status_required'),
        enum: t('exam_result.status_enum')
      },
      start_time: {
        required: t('exam_result.start_time_required'),
        format: t('exam_result.start_time_format')
      }
    }
  });
  
  // Generate default values from schema and merge with props
  const defaultValues = {
    ...generateDefaultValues(examResultSchema),
    id: uuidv4(), // Generate a UUID for new results
    exam_id: examId,
    user_id: userId,
    status: 'completed',
    start_time: new Date().toISOString(),
    submit_time: new Date().toISOString(),
    metadata: {
      problem_results: [],
      time_spent_seconds: 0
    },
    ...initialData
  };
  
  // Initialize React Hook Form
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch
  } = useForm({
    resolver,
    defaultValues,
    mode: 'onBlur'
  });
  
  // Watch status field to conditionally show fields
  const status = watch('status');
  
  // Submit handler
  const handleFormSubmit = (data) => {
    if (onFinish) {
      onFinish(data);
    }
  };
  
  return (
    <Form layout="vertical" onFinish={handleSubmit(handleFormSubmit)}>
      <Card>
        <Title level={4}>{t('exam_result.submission_title')}</Title>
        <Divider />
        
        <Form.Item 
          label={t('exam_result.status')}
          validateStatus={errors.status ? 'error' : ''}
          help={errors.status?.message}
        >
          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <Select {...field} style={{ width: '100%' }}>
                <Option value="in_progress">{t('exam_result.status_in_progress')}</Option>
                <Option value="completed">{t('exam_result.status_completed')}</Option>
                <Option value="graded">{t('exam_result.status_graded')}</Option>
                <Option value="expired">{t('exam_result.status_expired')}</Option>
              </Select>
            )}
          />
        </Form.Item>
        
        <Form.Item 
          label={t('exam_result.start_time')}
          validateStatus={errors.start_time ? 'error' : ''}
          help={errors.start_time?.message}
        >
          <Controller
            name="start_time"
            control={control}
            render={({ field }) => (
              <DatePicker 
                showTime 
                style={{ width: '100%' }}
                onChange={(date, dateString) => {
                  // Convert to ISO string for schema validation
                  const isoString = date ? date.toISOString() : null;
                  field.onChange(isoString);
                }}
                value={field.value ? new Date(field.value) : null}
              />
            )}
          />
        </Form.Item>
        
        <Form.Item 
          label={t('exam_result.submit_time')}
          validateStatus={errors.submit_time ? 'error' : ''}
          help={errors.submit_time?.message}
        >
          <Controller
            name="submit_time"
            control={control}
            render={({ field }) => (
              <DatePicker 
                showTime 
                style={{ width: '100%' }}
                onChange={(date, dateString) => {
                  // Convert to ISO string for schema validation
                  const isoString = date ? date.toISOString() : null;
                  field.onChange(isoString);
                }}
                value={field.value ? new Date(field.value) : null}
              />
            )}
          />
        </Form.Item>
        
        {/* Only show score fields if status is 'graded' */}
        {status === 'graded' && (
          <>
            <Form.Item 
              label={t('exam_result.total_score')}
              validateStatus={errors.total_score ? 'error' : ''}
              help={errors.total_score?.message}
            >
              <Controller
                name="total_score"
                control={control}
                render={({ field }) => (
                  <InputNumber
                    {...field}
                    min={0}
                    step={0.5}
                    style={{ width: '100%' }}
                  />
                )}
              />
            </Form.Item>
            
            <Form.Item 
              label={t('exam_result.passing_score')}
              validateStatus={errors.passing_score ? 'error' : ''}
              help={errors.passing_score?.message}
            >
              <Controller
                name="passing_score"
                control={control}
                render={({ field }) => (
                  <InputNumber
                    {...field}
                    min={0}
                    step={0.5}
                    style={{ width: '100%' }}
                  />
                )}
              />
            </Form.Item>
            
            <Form.Item 
              label={t('exam_result.is_passed')}
              validateStatus={errors.is_passed ? 'error' : ''}
              help={errors.is_passed?.message}
            >
              <Controller
                name="is_passed"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    style={{ width: '100%' }}
                  >
                    <Option value={true}>{t('exam_result.passed')}</Option>
                    <Option value={false}>{t('exam_result.failed')}</Option>
                  </Select>
                )}
              />
            </Form.Item>
            
            <Form.Item 
              label={t('exam_result.teacher_comments')}
              validateStatus={errors.metadata?.teacher_comments ? 'error' : ''}
              help={errors.metadata?.teacher_comments?.message}
            >
              <Controller
                name="metadata.teacher_comments"
                control={control}
                render={({ field }) => (
                  <TextArea
                    {...field}
                    rows={4}
                    placeholder={t('exam_result.teacher_comments_placeholder')}
                  />
                )}
              />
            </Form.Item>
          </>
        )}
        
        {/* Time spent field */}
        <Form.Item 
          label={t('exam_result.time_spent')}
          validateStatus={errors.metadata?.time_spent_seconds ? 'error' : ''}
          help={errors.metadata?.time_spent_seconds?.message}
        >
          <Controller
            name="metadata.time_spent_seconds"
            control={control}
            render={({ field }) => (
              <InputNumber
                {...field}
                min={0}
                step={1}
                style={{ width: '100%' }}
                addonAfter={t('exam_result.seconds')}
              />
            )}
          />
        </Form.Item>
        
        <Divider />
        
        <Form.Item>
          <Button 
            type="primary" 
            htmlType="submit" 
            loading={isSubmitting}
            block
          >
            {status === 'graded' ? t('exam_result.submit_grading') : t('exam_result.submit_result')}
          </Button>
        </Form.Item>
      </Card>
    </Form>
  );
};

export default ExamResultSubmitForm;