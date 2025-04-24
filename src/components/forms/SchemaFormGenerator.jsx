import React from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { joiResolver } from '@hookform/resolvers/joi';
import { Form, Button, Typography, Row, Col, Divider, Space, Spin } from 'antd';
import SchemaFormField from './SchemaFormField';
import SectionedForm from './SectionedForm';
import ConditionalFields from './ConditionalFields';
import { useI18n } from '../../i18n';
import { generateValidationSchema, generateDefaultValues } from '../../utils/schemaValidation';

/**
 * SchemaFormGenerator
 * 
 * A component that automatically generates a form from a JSON schema.
 * Supports conditional fields, form sections, custom components, and more.
 * 
 * @param {Object} props - Component props
 * @param {Object} props.schema - JSON Schema definition for the form
 * @param {Object} props.initialValues - Initial form values
 * @param {Function} props.onSubmit - Form submission handler
 * @param {Object} props.customComponents - Custom field components mapping
 * @param {Object} props.errorMessages - Custom validation error messages
 * @param {String} props.submitText - Text for submit button
 * @param {Boolean} props.disabled - Disables all form fields
 * @param {Boolean} props.loading - Shows loading state on submit button
 * @param {Object} props.options - Additional form options
 * @param {Array} props.conditionalFields - Conditional field configurations
 * @param {Array} props.sections - Form section configurations
 */
const SchemaFormGenerator = ({
  schema,
  initialValues = {},
  onSubmit,
  customComponents = {},
  errorMessages = {},
  submitText,
  disabled = false,
  loading = false,
  options = {},
  conditionalFields = [],
  sections = []
}) => {
  const { t } = useI18n();
  
  // Extract form options
  const formOptions = {
    title: options.title || '',
    description: options.description || '',
    layout: options.layout || 'vertical',
    size: options.size || 'middle',
    showReset: options.showReset || false,
    resetText: options.resetText || t('form.reset', { defaultValue: 'Reset' }),
    validationMode: options.validationMode || 'onBlur',
    locale: options.locale,
    sectionLayout: options.sectionLayout || 'tabs'
  };
  
  // Generate validation schema from JSON Schema
  const validationSchema = generateValidationSchema(schema, { errorMessages });
  
  // Generate default values from JSON Schema
  const defaultValues = {
    ...generateDefaultValues(schema),
    ...initialValues
  };
  
  // Setup react-hook-form
  const methods = useForm({
    defaultValues,
    resolver: joiResolver(validationSchema),
    mode: formOptions.validationMode
  });
  
  const {
    handleSubmit,
    control,
    formState: { errors },
    reset,
    setValue,
    watch
  } = methods;
  
  // Check if we should use sections
  const useSections = sections && sections.length > 0;
  
  // Handle form submit
  const onFormSubmit = (data) => {
    onSubmit(data);
  };
  
  // Handle form reset
  const onFormReset = () => {
    reset(defaultValues);
  };
  
  // Render regular form fields (when not using sections)
  const renderFormFields = () => {
    if (!schema.properties) return null;
    
    return Object.entries(schema.properties).map(([fieldName, fieldSchema]) => {
      const isRequired = schema.required && schema.required.includes(fieldName);
      
      return (
        <SchemaFormField
          key={fieldName}
          name={fieldName}
          control={control}
          schema={fieldSchema}
          required={isRequired}
          disabled={disabled}
          errors={errors}
          setValue={setValue}
          customComponents={customComponents}
        />
      );
    });
  };
  
  // Render conditional fields
  const renderConditionalFields = () => {
    if (!conditionalFields || conditionalFields.length === 0) return null;
    
    return conditionalFields.map((conditionalField, index) => (
      <ConditionalFields
        key={`conditional-${index}`}
        control={control}
        conditions={conditionalField.conditions}
        fields={conditionalField.fields}
        errors={errors}
        setValue={setValue}
        disabled={disabled}
        customComponents={customComponents}
        watch={watch}
      />
    ));
  };
  
  return (
    <FormProvider {...methods}>
      <Form
        layout={formOptions.layout}
        size={formOptions.size}
        className="schema-form-generator"
      >
        {formOptions.title && (
          <Typography.Title level={4} className="schema-form-title">
            {formOptions.title}
          </Typography.Title>
        )}
        
        {formOptions.description && (
          <Typography.Paragraph className="schema-form-description">
            {formOptions.description}
          </Typography.Paragraph>
        )}
        
        <form onSubmit={handleSubmit(onFormSubmit)}>
          {useSections ? (
            <SectionedForm
              control={control}
              sections={sections}
              layoutType={formOptions.sectionLayout}
              errors={errors}
              setValue={setValue}
              disabled={disabled}
              customComponents={customComponents}
              watch={watch}
            />
          ) : (
            <>
              {renderFormFields()}
              {renderConditionalFields()}
            </>
          )}
          
          <Divider />
          
          <Row gutter={16} justify="end">
            <Col>
              <Space>
                {formOptions.showReset && (
                  <Button onClick={onFormReset} disabled={loading}>
                    {formOptions.resetText}
                  </Button>
                )}
                <Button type="primary" htmlType="submit" loading={loading} disabled={disabled}>
                  {submitText || t('form.submit', { defaultValue: 'Submit' })}
                </Button>
              </Space>
            </Col>
          </Row>
        </form>
      </Form>
    </FormProvider>
  );
};

export default SchemaFormGenerator;