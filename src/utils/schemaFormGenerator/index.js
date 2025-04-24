/**
 * Schema Form Generator
 * 
 * This utility automatically generates React form components from JSON Schema definitions.
 * It integrates with React Hook Form for validation and form state management.
 */

import React from 'react';
import { TextField, Checkbox, MenuItem, FormControl, FormControlLabel, 
         InputLabel, Select, FormHelperText, Switch, Slider, Radio,
         RadioGroup, Typography, Box, Paper } from '@mui/material';
import { Controller } from 'react-hook-form';
import { createSchemaResolver } from '../schemaValidation';

/**
 * Generate a form component from a JSON schema
 * 
 * @param {Object} schema - JSON Schema object
 * @param {Object} options - Configuration options
 * @returns {Function} A React component that renders a form based on the schema
 */
export function createSchemaForm(schema, options = {}) {
  // Validate schema
  if (!schema || typeof schema !== 'object') {
    throw new Error('Invalid schema: Schema must be a valid object');
  }
  
  if (!schema.properties || typeof schema.properties !== 'object') {
    throw new Error('Invalid schema: Schema must have properties object');
  }
  
  // Create a react hook form resolver from the schema
  const resolver = createSchemaResolver(schema);
  
  // Default options
  const defaultOptions = {
    submitButtonText: 'Submit',
    cancelButtonText: 'Cancel',
    showResetButton: true,
    resetButtonText: 'Reset',
    layout: 'vertical', // 'vertical' or 'horizontal'
    fieldLayout: {
      xs: 12,   // Default to full width on extra small screens
      sm: 12,   // Default to full width on small screens
      md: 6,    // Default to half width on medium screens
      lg: 4     // Default to 1/3 width on large screens
    },
    submitHandler: null,
    cancelHandler: null,
    formTitle: '',
    formDescription: '',
    fieldComponents: {},  // Custom field components
    formStyles: {}        // Custom form styles
  };
  
  // Merge options
  const mergedOptions = { ...defaultOptions, ...options };
  
  // Return a functional component that renders the form
  return function SchemaForm(props) {
    const { useForm } = require('react-hook-form');
    const { Button, Grid, Container, Divider } = require('@mui/material');
    
    // Merge component props with options
    const componentOptions = { ...mergedOptions, ...props };
    
    // Extract options
    const { 
      submitButtonText, cancelButtonText, showResetButton, resetButtonText,
      layout, fieldLayout, submitHandler, cancelHandler, formStyles,
      formTitle, formDescription, fieldComponents
    } = componentOptions;
    
    // Initialize form with resolver and default values
    const defaultValues = generateDefaultValues(schema);
    const { 
      control, handleSubmit, formState: { errors }, reset
    } = useForm({
      resolver,
      defaultValues: { ...defaultValues, ...props.initialValues }
    });
    
    // Handle form submission
    const onSubmit = data => {
      if (submitHandler) {
        submitHandler(data);
      }
      
      // Allow parent components to handle submit via props
      if (props.onSubmit) {
        props.onSubmit(data);
      }
    };
    
    // Handle cancellation
    const onCancel = () => {
      if (cancelHandler) {
        cancelHandler();
      }
      
      // Allow parent components to handle cancel via props
      if (props.onCancel) {
        props.onCancel();
      }
    };
    
    // Handle form reset
    const onReset = () => {
      reset(defaultValues);
      
      // Allow parent components to handle reset via props
      if (props.onReset) {
        props.onReset();
      }
    };
    
    return (
      <Paper elevation={3} sx={{ padding: 3, ...formStyles }}>
        {formTitle && (
          <Typography variant="h5" component="h2" gutterBottom>
            {formTitle}
          </Typography>
        )}
        
        {formDescription && (
          <Typography variant="body1" gutterBottom sx={{ mb: 3 }}>
            {formDescription}
          </Typography>
        )}
        
        {formTitle && <Divider sx={{ mb: 3 }} />}
        
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={3}>
            {Object.entries(schema.properties).map(([name, property]) => (
              <Grid item key={name} {...fieldLayout}>
                {renderField({
                  name,
                  property,
                  control,
                  errors,
                  isRequired: schema.required?.includes(name),
                  customComponents: fieldComponents
                })}
              </Grid>
            ))}
            
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3, gap: 2 }}>
                {showResetButton && (
                  <Button 
                    variant="outlined" 
                    color="secondary"
                    onClick={onReset}
                    type="button"
                  >
                    {resetButtonText}
                  </Button>
                )}
                
                {cancelHandler && (
                  <Button 
                    variant="outlined" 
                    color="primary"
                    onClick={onCancel}
                    type="button"
                  >
                    {cancelButtonText}
                  </Button>
                )}
                
                <Button 
                  variant="contained" 
                  color="primary" 
                  type="submit"
                >
                  {submitButtonText}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    );
  };
}

/**
 * Render a form field based on schema property
 * 
 * @param {Object} options - Field options 
 * @returns {JSX.Element} Rendered form field
 */
function renderField({ name, property, control, errors, isRequired, customComponents }) {
  // Check if there's a custom component for this field
  if (customComponents[name]) {
    const CustomComponent = customComponents[name];
    return <CustomComponent 
      name={name} 
      property={property} 
      control={control} 
      errors={errors} 
      isRequired={isRequired}
    />;
  }
  
  // Get field label
  const label = property.title || formatFieldLabel(name);
  
  // Determine field type based on schema property
  const fieldType = determineFieldType(property);
  
  // Render appropriate field based on type
  switch (fieldType) {
    case 'text':
    case 'email':
    case 'password':
    case 'number':
    case 'url':
    case 'tel':
    case 'date':
    case 'datetime-local':
    case 'time':
      return renderTextField({ name, property, control, errors, isRequired, label, fieldType });
      
    case 'textarea':
      return renderTextArea({ name, property, control, errors, isRequired, label });
      
    case 'select':
      return renderSelect({ name, property, control, errors, isRequired, label });
      
    case 'radio':
      return renderRadioGroup({ name, property, control, errors, isRequired, label });
      
    case 'checkbox':
      return renderCheckbox({ name, property, control, errors, isRequired, label });
      
    case 'switch':
      return renderSwitch({ name, property, control, errors, isRequired, label });
      
    case 'slider':
      return renderSlider({ name, property, control, errors, isRequired, label });
      
    default:
      return renderTextField({ name, property, control, errors, isRequired, label, fieldType: 'text' });
  }
}

/**
 * Render a text field
 */
function renderTextField({ name, property, control, errors, isRequired, label, fieldType }) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <TextField
          {...field}
          fullWidth
          label={label}
          type={fieldType}
          variant="outlined"
          error={!!errors[name]}
          helperText={errors[name]?.message || property.description || ''}
          required={isRequired}
          placeholder={property.example || ''}
          InputLabelProps={{ 
            shrink: fieldType === 'date' || fieldType === 'datetime-local' || fieldType === 'time'
          }}
        />
      )}
    />
  );
}

/**
 * Render a text area
 */
function renderTextArea({ name, property, control, errors, isRequired, label }) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <TextField
          {...field}
          fullWidth
          label={label}
          multiline
          rows={property.rows || 4}
          variant="outlined"
          error={!!errors[name]}
          helperText={errors[name]?.message || property.description || ''}
          required={isRequired}
          placeholder={property.example || ''}
        />
      )}
    />
  );
}

/**
 * Render a select field
 */
function renderSelect({ name, property, control, errors, isRequired, label }) {
  const options = property.enum || [];
  
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <FormControl fullWidth error={!!errors[name]} required={isRequired}>
          <InputLabel id={`${name}-label`}>{label}</InputLabel>
          <Select
            {...field}
            labelId={`${name}-label`}
            label={label}
          >
            {options.map(option => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </Select>
          <FormHelperText>
            {errors[name]?.message || property.description || ''}
          </FormHelperText>
        </FormControl>
      )}
    />
  );
}

/**
 * Render a radio group
 */
function renderRadioGroup({ name, property, control, errors, isRequired, label }) {
  const options = property.enum || [];
  
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <FormControl component="fieldset" error={!!errors[name]} required={isRequired}>
          <Typography variant="subtitle1" component="legend" gutterBottom>
            {label}
          </Typography>
          <RadioGroup {...field} row={property.layout === 'horizontal'}>
            {options.map(option => (
              <FormControlLabel
                key={option}
                value={option}
                control={<Radio />}
                label={option}
              />
            ))}
          </RadioGroup>
          <FormHelperText>
            {errors[name]?.message || property.description || ''}
          </FormHelperText>
        </FormControl>
      )}
    />
  );
}

/**
 * Render a checkbox
 */
function renderCheckbox({ name, property, control, errors, isRequired, label }) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <FormControl error={!!errors[name]} required={isRequired}>
          <FormControlLabel
            control={
              <Checkbox
                {...field}
                checked={field.value}
                onChange={(e) => field.onChange(e.target.checked)}
              />
            }
            label={label}
          />
          <FormHelperText>
            {errors[name]?.message || property.description || ''}
          </FormHelperText>
        </FormControl>
      )}
    />
  );
}

/**
 * Render a switch
 */
function renderSwitch({ name, property, control, errors, isRequired, label }) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <FormControl error={!!errors[name]} required={isRequired}>
          <FormControlLabel
            control={
              <Switch
                {...field}
                checked={field.value}
                onChange={(e) => field.onChange(e.target.checked)}
              />
            }
            label={label}
          />
          <FormHelperText>
            {errors[name]?.message || property.description || ''}
          </FormHelperText>
        </FormControl>
      )}
    />
  );
}

/**
 * Render a slider
 */
function renderSlider({ name, property, control, errors, isRequired, label }) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <FormControl fullWidth error={!!errors[name]} required={isRequired}>
          <Typography id={`${name}-slider-label`} gutterBottom>
            {label}: {field.value}
          </Typography>
          <Slider
            {...field}
            aria-labelledby={`${name}-slider-label`}
            min={property.minimum || 0}
            max={property.maximum || 100}
            step={property.multipleOf || 1}
            valueLabelDisplay="auto"
            onChange={(_, value) => field.onChange(value)}
          />
          <FormHelperText>
            {errors[name]?.message || property.description || ''}
          </FormHelperText>
        </FormControl>
      )}
    />
  );
}

/**
 * Format a field name into a human-readable label
 * 
 * @param {string} name - Field name 
 * @returns {string} Formatted label
 */
function formatFieldLabel(name) {
  return name
    .replace(/_/g, ' ')
    .replace(/([A-Z])/g, ' $1')
    .replace(/\b\w/g, c => c.toUpperCase());
}

/**
 * Determine form field type based on schema property
 * 
 * @param {Object} property - Schema property
 * @returns {string} Field type
 */
function determineFieldType(property) {
  // Check for explicit UI field type
  if (property.ui?.widget) {
    return property.ui.widget;
  }
  
  // Determine type based on property attributes
  if (property.type === 'string') {
    if (property.enum) {
      return property.ui?.presentation === 'radio' ? 'radio' : 'select';
    }
    
    if (property.format) {
      switch (property.format) {
        case 'email': return 'email';
        case 'uri': return 'url';
        case 'date-time': return 'datetime-local';
        case 'date': return 'date';
        case 'time': return 'time';
        case 'password': return 'password';
        case 'tel': return 'tel';
        default: return 'text';
      }
    }
    
    // Check for multiline text
    if (property.ui?.multiline || 
        (property.maxLength && property.maxLength > 100)) {
      return 'textarea';
    }
    
    return 'text';
  }
  
  if (property.type === 'number' || property.type === 'integer') {
    if (property.enum) {
      return 'select';
    }
    
    // Use slider for ranges with defined min/max
    if (property.minimum !== undefined && 
        property.maximum !== undefined && 
        property.ui?.presentation === 'slider') {
      return 'slider';
    }
    
    return 'number';
  }
  
  if (property.type === 'boolean') {
    return property.ui?.presentation === 'switch' ? 'switch' : 'checkbox';
  }
  
  // Default to text input
  return 'text';
}

/**
 * Generate default values from schema
 * 
 * @param {Object} schema - JSON Schema
 * @returns {Object} Default values object
 */
export function generateDefaultValues(schema) {
  if (!schema || !schema.properties) {
    return {};
  }
  
  const defaultValues = {};
  
  Object.entries(schema.properties).forEach(([key, property]) => {
    // Use default value from schema if available
    if (property.default !== undefined) {
      defaultValues[key] = property.default;
      return;
    }
    
    // Otherwise generate sensible defaults based on type
    switch (property.type) {
      case 'string':
        defaultValues[key] = '';
        break;
      case 'number':
      case 'integer':
        defaultValues[key] = property.minimum !== undefined ? property.minimum : 0;
        break;
      case 'boolean':
        defaultValues[key] = false;
        break;
      case 'array':
        defaultValues[key] = [];
        break;
      case 'object':
        defaultValues[key] = {};
        break;
      default:
        defaultValues[key] = null;
    }
  });
  
  return defaultValues;
}

/**
 * Create a schema form component with a custom hook
 * 
 * @param {Object} schema - JSON Schema
 * @param {Object} options - Form options
 * @returns {Object} Form component and hook
 */
export function createSchemaFormWithHook(schema, options = {}) {
  const FormComponent = createSchemaForm(schema, options);
  
  // Create a custom hook for form operations
  const useSchemaForm = (customOptions = {}) => {
    const { useForm } = require('react-hook-form');
    const resolver = createSchemaResolver(schema);
    const defaultValues = generateDefaultValues(schema);
    
    const formMethods = useForm({
      resolver,
      defaultValues: { ...defaultValues, ...customOptions.initialValues }
    });
    
    return {
      ...formMethods,
      FormComponent,
      defaultValues
    };
  };
  
  return {
    FormComponent,
    useSchemaForm
  };
}

export default {
  createSchemaForm,
  createSchemaFormWithHook,
  generateDefaultValues
};