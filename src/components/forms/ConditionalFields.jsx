import React from 'react';
import { useWatch } from 'react-hook-form';
import SchemaFormField from './SchemaFormField';

/**
 * ConditionalFields
 * 
 * A component that conditionally renders form fields based on the values of other fields.
 * 
 * @param {Object} props - Component props
 * @param {Object} props.control - React Hook Form control object
 * @param {Array} props.conditions - Array of condition objects
 * @param {Object} props.fields - Fields to render when conditions are met
 * @param {Object} props.errors - Form errors
 * @param {Function} props.setValue - Function to set field value
 * @param {boolean} props.disabled - Whether fields are disabled
 */
const ConditionalFields = ({
  control,
  conditions = [],
  fields = {},
  errors = {},
  setValue,
  disabled = false
}) => {
  // Watch for changes in the dependent fields
  const watchFields = conditions.map(condition => condition.field);
  const watchedValues = useWatch({
    control,
    name: watchFields,
    defaultValue: {}
  });
  
  // Check if all conditions are met
  const conditionsMet = conditions.every(condition => {
    const { field, operator, value } = condition;
    const fieldValue = watchedValues[field];
    
    switch (operator) {
      case '==':
        return fieldValue === value;
      case '!=':
        return fieldValue !== value;
      case '>':
        return fieldValue > value;
      case '>=':
        return fieldValue >= value;
      case '<':
        return fieldValue < value;
      case '<=':
        return fieldValue <= value;
      case 'in':
        return Array.isArray(value) && value.includes(fieldValue);
      case 'notIn':
        return Array.isArray(value) && !value.includes(fieldValue);
      case 'contains':
        return typeof fieldValue === 'string' && fieldValue.includes(value);
      case 'startsWith':
        return typeof fieldValue === 'string' && fieldValue.startsWith(value);
      case 'endsWith':
        return typeof fieldValue === 'string' && fieldValue.endsWith(value);
      case 'isEmpty':
        return !fieldValue || 
          (Array.isArray(fieldValue) && fieldValue.length === 0) ||
          (typeof fieldValue === 'object' && Object.keys(fieldValue).length === 0);
      case 'isNotEmpty':
        return fieldValue && 
          !(Array.isArray(fieldValue) && fieldValue.length === 0) &&
          !(typeof fieldValue === 'object' && Object.keys(fieldValue).length === 0);
      default:
        return false;
    }
  });
  
  // If conditions are not met, don't render any fields
  if (!conditionsMet) {
    return null;
  }
  
  // Render the conditional fields
  return (
    <>
      {Object.entries(fields).map(([name, fieldConfig]) => (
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
      ))}
    </>
  );
};

export default ConditionalFields;