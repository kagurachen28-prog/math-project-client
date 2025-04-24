/**
 * SchemaForm Component
 * 
 * A reusable form component that generates form fields based on JSON Schema.
 * This component uses the schemaFormGenerator utility to create dynamic forms.
 */

import React from 'react';
import PropTypes from 'prop-types';
import { Paper, Typography, Box, CircularProgress } from '@mui/material';
import { useForm } from 'react-hook-form';
import { createSchemaForm, generateDefaultValues } from '../../utils/schemaFormGenerator';

/**
 * SchemaForm Component
 * 
 * @param {Object} props - Component props
 * @returns {JSX.Element} SchemaForm component
 */
const SchemaForm = ({ 
  schema, 
  onSubmit, 
  onCancel,
  onReset,
  initialValues = {},
  title,
  description,
  submitButtonText = 'Submit',
  cancelButtonText = 'Cancel',
  resetButtonText = 'Reset',
  showResetButton = true,
  loading = false,
  layout = 'vertical',
  fieldLayout = { xs: 12, sm: 12, md: 6, lg: 4 },
  customComponents = {},
  formStyles = {}
}) => {
  // Generate the form component dynamically from the schema
  const DynamicForm = React.useMemo(() => {
    if (!schema) return null;
    
    return createSchemaForm(schema, {
      submitButtonText,
      cancelButtonText,
      resetButtonText,
      showResetButton,
      layout,
      fieldLayout,
      formTitle: title,
      formDescription: description,
      fieldComponents: customComponents,
      formStyles
    });
  }, [schema, submitButtonText, cancelButtonText, resetButtonText, 
      showResetButton, layout, fieldLayout, title, description, 
      customComponents, formStyles]);

  // If we're still loading or have no schema, show a loading indicator
  if (loading || !DynamicForm) {
    return (
      <Paper elevation={3} sx={{ padding: 3, ...formStyles }}>
        {title && (
          <Typography variant="h5" component="h2" gutterBottom>
            {title}
          </Typography>
        )}
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
          <CircularProgress />
        </Box>
      </Paper>
    );
  }

  // Render the dynamic form
  return (
    <DynamicForm
      initialValues={initialValues}
      onSubmit={onSubmit}
      onCancel={onCancel}
      onReset={onReset}
    />
  );
};

SchemaForm.propTypes = {
  schema: PropTypes.object.isRequired,
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func,
  onReset: PropTypes.func,
  initialValues: PropTypes.object,
  title: PropTypes.string,
  description: PropTypes.string,
  submitButtonText: PropTypes.string,
  cancelButtonText: PropTypes.string,
  resetButtonText: PropTypes.string,
  showResetButton: PropTypes.bool,
  loading: PropTypes.bool,
  layout: PropTypes.oneOf(['vertical', 'horizontal']),
  fieldLayout: PropTypes.object,
  customComponents: PropTypes.object,
  formStyles: PropTypes.object
};

export default SchemaForm;