/**
 * ValidationForm Component
 * 
 * A form component that uses JSON Schema for validation with internationalized error messages.
 * This component integrates our schema-to-form utility with React Hook Form.
 */

import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useForm } from 'react-hook-form';
import { Box, Button, Grid, Typography, Alert, CircularProgress } from '@mui/material';
import FormField from '../FormField';
import { createSchemaResolver, generateDefaultValues, generateFormConfig } from '../../../utils/schemaToForm';

/**
 * ValidationForm Component
 * 
 * @param {Object} props - Component props
 * @returns {JSX.Element} ValidationForm component
 */
const ValidationForm = ({
  schema,
  onSubmit,
  onCancel,
  initialValues = {},
  title,
  description,
  submitButtonText = 'Submit',
  cancelButtonText = 'Cancel',
  loading = false,
  generalError = null,
  successMessage = null,
  locale = 'en-US',
  gridSpacing = 2,
  variant = 'outlined',
  size = 'medium',
  fullWidth = true,
  customFields = {},
  formConfig = null,
  gridLayout = { xs: 12, sm: 6, md: 4 }
}) => {
  // Create resolver from schema
  const resolver = createSchemaResolver(schema, { locale });
  
  // Generate default values from schema
  const defaultValues = {
    ...generateDefaultValues(schema),
    ...initialValues
  };
  
  // Initialize form with React Hook Form
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting, isSubmitSuccessful },
    reset,
    setError
  } = useForm({
    resolver,
    defaultValues
  });
  
  // Generate form configuration from schema
  const [fieldConfig, setFieldConfig] = useState(formConfig || generateFormConfig(schema));
  
  // Reset form when initialValues changes
  useEffect(() => {
    if (initialValues && Object.keys(initialValues).length > 0) {
      reset({ ...defaultValues, ...initialValues });
    }
  }, [JSON.stringify(initialValues)]);
  
  // Handle form submission
  const handleFormSubmit = async (data) => {
    try {
      // Call the onSubmit callback with form data
      await onSubmit(data);
    } catch (error) {
      // If there's an error with a field name, set it as a field error
      if (error.fieldErrors && typeof error.fieldErrors === 'object') {
        Object.entries(error.fieldErrors).forEach(([field, message]) => {
          setError(field, { type: 'manual', message });
        });
      } else {
        // Otherwise just log the error
        console.error('Form submission error:', error);
      }
      return false;
    }
  };
  
  return (
    <Box>
      {title && (
        <Typography variant="h5" component="h2" gutterBottom>
          {title}
        </Typography>
      )}
      
      {description && (
        <Typography variant="body1" color="text.secondary" paragraph>
          {description}
        </Typography>
      )}
      
      {generalError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {generalError}
        </Alert>
      )}
      
      {successMessage && isSubmitSuccessful && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {successMessage}
        </Alert>
      )}
      
      <form onSubmit={handleSubmit(handleFormSubmit)}>
        <Grid container spacing={gridSpacing}>
          {fieldConfig.map((field) => {
            // Check if there's a custom component for this field
            const CustomField = customFields[field.name];
            
            if (CustomField) {
              return (
                <Grid item key={field.name} {...gridLayout}>
                  <CustomField
                    control={control}
                    error={errors[field.name]}
                    {...field}
                  />
                </Grid>
              );
            }
            
            // For regular fields, use FormField component
            return (
              <Grid item key={field.name} {...gridLayout}>
                <FormField
                  name={field.name}
                  control={control}
                  type={field.type}
                  label={field.label}
                  helperText={field.description}
                  required={field.required}
                  fullWidth={fullWidth}
                  options={field.options}
                  multiline={field.multiline}
                  rows={field.rows}
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  size={size}
                  isArray={field.isArray}
                  arrayFieldTemplate={field.arrayFieldTemplate}
                />
              </Grid>
            );
          })}
          
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
              {onCancel && (
                <Button
                  variant={variant === 'outlined' ? 'text' : 'outlined'}
                  color="primary"
                  onClick={onCancel}
                  disabled={isSubmitting || loading}
                >
                  {cancelButtonText}
                </Button>
              )}
              
              <Button
                type="submit"
                variant={variant === 'text' ? 'outlined' : variant}
                color="primary"
                disabled={isSubmitting || loading}
                startIcon={
                  (isSubmitting || loading) && <CircularProgress size={20} color="inherit" />
                }
              >
                {submitButtonText}
              </Button>
            </Box>
          </Grid>
        </Grid>
      </form>
    </Box>
  );
};

ValidationForm.propTypes = {
  schema: PropTypes.object.isRequired,
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func,
  initialValues: PropTypes.object,
  title: PropTypes.string,
  description: PropTypes.string,
  submitButtonText: PropTypes.string,
  cancelButtonText: PropTypes.string,
  loading: PropTypes.bool,
  generalError: PropTypes.string,
  successMessage: PropTypes.string,
  locale: PropTypes.string,
  gridSpacing: PropTypes.number,
  variant: PropTypes.oneOf(['text', 'outlined', 'contained']),
  size: PropTypes.oneOf(['small', 'medium', 'large']),
  fullWidth: PropTypes.bool,
  customFields: PropTypes.object,
  formConfig: PropTypes.array,
  gridLayout: PropTypes.object
};

export default ValidationForm;