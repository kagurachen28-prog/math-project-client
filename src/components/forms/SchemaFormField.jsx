import React from 'react';
import { Controller } from 'react-hook-form';
import { 
  Input, 
  InputNumber,
  Select,
  Checkbox,
  DatePicker,
  TimePicker,
  Switch,
  Radio,
  Slider,
  Typography,
  Form
} from 'antd';
import SchemaMarkdownField from './SchemaMarkdownField';
import SchemaArrayField from './SchemaArrayField';
import { useI18n } from '../../i18n';

/**
 * SchemaFormField
 * 
 * Renders the appropriate form field based on the schema type
 * 
 * @param {Object} props - Component props
 * @param {string} props.name - Field name
 * @param {Object} props.control - React Hook Form control object
 * @param {Object} props.schema - JSON Schema for this field
 * @param {boolean} props.required - Whether the field is required
 * @param {boolean} props.disabled - Whether the field is disabled
 * @param {Object} props.errors - Form errors
 * @param {Function} props.setValue - Function to set a form value
 * @param {Object} props.customComponents - Custom field components
 */
const SchemaFormField = ({
  name,
  control,
  schema,
  required = false,
  disabled = false,
  errors = {},
  setValue,
  customComponents = {}
}) => {
  const { t } = useI18n();
  
  // Return nothing if schema is not defined
  if (!schema) return null;
  
  // Get field error
  const fieldError = errors[name];
  
  // Get field label and description
  const label = schema.title || name;
  const description = schema.description || '';
  
  // Get field type
  const fieldType = schema.type || 'string';
  const format = schema.format || '';
  const enumValues = schema.enum || [];
  const enumNames = schema.enumNames || [];
  
  // Get UI options if available
  const uiSchema = schema.ui || {};
  const widget = uiSchema.widget || '';
  const placeholder = uiSchema.placeholder || '';
  
  // Check if a custom component is specified for this field
  if (widget && customComponents[widget]) {
    const CustomComponent = customComponents[widget];
    return (
      <Form.Item
        label={label}
        validateStatus={fieldError ? 'error' : undefined}
        help={fieldError ? fieldError.message : description}
        required={required}
      >
        <CustomComponent
          name={name}
          control={control}
          schema={schema}
          required={required}
          disabled={disabled}
          setValue={setValue}
        />
      </Form.Item>
    );
  }
  
  // Render based on field type
  let fieldComponent;
  
  switch (fieldType) {
    case 'string':
      // Handle different string formats
      if (format === 'date') {
        fieldComponent = (
          <Controller
            name={name}
            control={control}
            render={({ field }) => (
              <DatePicker
                {...field}
                style={{ width: '100%' }}
                placeholder={placeholder || t('form.selectDate', { defaultValue: 'Select date' })}
                disabled={disabled}
                value={field.value ? field.value : null}
              />
            )}
          />
        );
      } else if (format === 'time') {
        fieldComponent = (
          <Controller
            name={name}
            control={control}
            render={({ field }) => (
              <TimePicker
                {...field}
                style={{ width: '100%' }}
                placeholder={placeholder || t('form.selectTime', { defaultValue: 'Select time' })}
                disabled={disabled}
                value={field.value ? field.value : null}
              />
            )}
          />
        );
      } else if (format === 'date-time') {
        fieldComponent = (
          <Controller
            name={name}
            control={control}
            render={({ field }) => (
              <DatePicker
                {...field}
                showTime
                style={{ width: '100%' }}
                placeholder={placeholder || t('form.selectDateTime', { defaultValue: 'Select date and time' })}
                disabled={disabled}
                value={field.value ? field.value : null}
              />
            )}
          />
        );
      } else if (format === 'markdown') {
        fieldComponent = (
          <SchemaMarkdownField
            name={name}
            control={control}
            schema={schema}
            required={required}
            disabled={disabled}
          />
        );
      } else if (format === 'email') {
        fieldComponent = (
          <Controller
            name={name}
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                type="email"
                placeholder={placeholder || t('form.enterEmail', { defaultValue: 'Enter email' })}
                disabled={disabled}
              />
            )}
          />
        );
      } else if (format === 'password') {
        fieldComponent = (
          <Controller
            name={name}
            control={control}
            render={({ field }) => (
              <Input.Password
                {...field}
                placeholder={placeholder || t('form.enterPassword', { defaultValue: 'Enter password' })}
                disabled={disabled}
              />
            )}
          />
        );
      } else if (format === 'url') {
        fieldComponent = (
          <Controller
            name={name}
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                placeholder={placeholder || t('form.enterUrl', { defaultValue: 'Enter URL' })}
                disabled={disabled}
              />
            )}
          />
        );
      } else if (format === 'textarea') {
        fieldComponent = (
          <Controller
            name={name}
            control={control}
            render={({ field }) => (
              <Input.TextArea
                {...field}
                rows={uiSchema.rows || 4}
                placeholder={placeholder || t('form.enterText', { defaultValue: 'Enter text' })}
                disabled={disabled}
              />
            )}
          />
        );
      } else if (enumValues && enumValues.length > 0) {
        // Render select for enum values
        fieldComponent = (
          <Controller
            name={name}
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                style={{ width: '100%' }}
                placeholder={placeholder || t('form.select', { defaultValue: 'Select' })}
                disabled={disabled}
                allowClear={!required}
                options={enumValues.map((value, index) => ({
                  value,
                  label: enumNames[index] || value
                }))}
              />
            )}
          />
        );
      } else {
        // Default to text input
        fieldComponent = (
          <Controller
            name={name}
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                placeholder={placeholder || t('form.enterText', { defaultValue: 'Enter text' })}
                disabled={disabled}
              />
            )}
          />
        );
      }
      break;
    
    case 'number':
    case 'integer':
      fieldComponent = (
        <Controller
          name={name}
          control={control}
          render={({ field }) => (
            <InputNumber
              {...field}
              style={{ width: '100%' }}
              min={schema.minimum}
              max={schema.maximum}
              step={schema.multipleOf || 1}
              placeholder={placeholder || t('form.enterNumber', { defaultValue: 'Enter number' })}
              disabled={disabled}
            />
          )}
        />
      );
      break;
    
    case 'boolean':
      if (widget === 'radio') {
        fieldComponent = (
          <Controller
            name={name}
            control={control}
            render={({ field }) => (
              <Radio.Group 
                {...field} 
                disabled={disabled}
                options={[
                  { label: t('form.yes', { defaultValue: 'Yes' }), value: true },
                  { label: t('form.no', { defaultValue: 'No' }), value: false }
                ]}
              />
            )}
          />
        );
      } else if (widget === 'checkbox') {
        fieldComponent = (
          <Controller
            name={name}
            control={control}
            render={({ field }) => (
              <Checkbox
                checked={field.value}
                onChange={(e) => field.onChange(e.target.checked)}
                disabled={disabled}
              >
                {uiSchema.checkboxLabel || ''}
              </Checkbox>
            )}
          />
        );
      } else {
        // Default to switch
        fieldComponent = (
          <Controller
            name={name}
            control={control}
            render={({ field }) => (
              <Switch
                checked={field.value}
                onChange={(checked) => field.onChange(checked)}
                disabled={disabled}
              />
            )}
          />
        );
      }
      break;
    
    case 'array':
      fieldComponent = (
        <SchemaArrayField
          name={name}
          control={control}
          schema={schema}
          required={required}
          disabled={disabled}
          errors={errors}
          setValue={setValue}
          customComponents={customComponents}
        />
      );
      break;
      
    case 'object':
      if (widget === 'nested') {
        // Handle nested object fields
        fieldComponent = (
          <div className="nested-object-fields">
            {Object.entries(schema.properties || {}).map(([subFieldName, subFieldSchema]) => {
              const isRequired = schema.required && schema.required.includes(subFieldName);
              const fullFieldName = `${name}.${subFieldName}`;
              
              return (
                <SchemaFormField
                  key={fullFieldName}
                  name={fullFieldName}
                  control={control}
                  schema={subFieldSchema}
                  required={isRequired}
                  disabled={disabled}
                  errors={errors}
                  setValue={setValue}
                  customComponents={customComponents}
                />
              );
            })}
          </div>
        );
      } else {
        // Complex object - render as JSON textarea for now
        fieldComponent = (
          <Controller
            name={name}
            control={control}
            render={({ field }) => (
              <Input.TextArea
                {...field}
                rows={8}
                placeholder={placeholder || t('form.enterJson', { defaultValue: 'Enter JSON' })}
                disabled={disabled}
                value={typeof field.value === 'object' ? JSON.stringify(field.value, null, 2) : field.value}
                onChange={(e) => {
                  try {
                    field.onChange(JSON.parse(e.target.value));
                  } catch (error) {
                    field.onChange(e.target.value);
                  }
                }}
              />
            )}
          />
        );
      }
      break;
      
    default:
      fieldComponent = (
        <Typography.Text type="danger">
          {t('form.unsupportedType', { defaultValue: `Unsupported field type: ${fieldType}` })}
        </Typography.Text>
      );
  }
  
  return (
    <Form.Item
      label={label}
      validateStatus={fieldError ? 'error' : undefined}
      help={fieldError ? fieldError.message : description}
      required={required}
    >
      {fieldComponent}
    </Form.Item>
  );
};

export default SchemaFormField;