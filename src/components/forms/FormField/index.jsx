/**
 * FormField Component
 * 
 * A reusable form field component that displays validation errors with proper styling.
 * This component integrates with React Hook Form and works with the localized validation system.
 */

import React from 'react';
import PropTypes from 'prop-types';
import { Controller } from 'react-hook-form';
import { TextField, FormControl, FormHelperText, InputLabel, Select, MenuItem,
         FormControlLabel, Checkbox, Switch, RadioGroup, Radio, Typography,
         Slider, Box } from '@mui/material';
import { formatFieldLabel } from '../../utils/validationErrorFormatter';

/**
 * FormField Component
 * 
 * @param {Object} props - Component props
 * @returns {JSX.Element} FormField component
 */
const FormField = ({
  name,
  control,
  rules = {},
  label,
  type = 'text',
  options = [],
  defaultValue = '',
  helperText = '',
  required = false,
  fullWidth = true,
  size = 'medium',
  disabled = false,
  readOnly = false,
  multiline = false,
  rows = 4,
  min,
  max,
  step,
  isArray = false,
  arrayFieldTemplate,
  valueAsNumber = false,
  valueAsDate = false,
  customProps = {}
}) => {
  // Format label if not provided
  const fieldLabel = label || formatFieldLabel(name);
  
  // Determine if we're using a controlled component
  const isControlled = control !== undefined;
  
  // Determine input type based on type prop
  const renderField = ({ field, fieldState }) => {
    const { error } = fieldState || {};
    const errorMessage = error?.message || '';
    
    // Common props for all input types
    const commonProps = {
      ...field,
      id: name,
      disabled,
      InputProps: {
        readOnly,
        ...customProps.InputProps
      },
      size,
      ...customProps
    };

    // Render appropriate field based on type
    switch (type) {
      case 'select':
        return (
          <FormControl fullWidth={fullWidth} error={!!error} required={required} size={size}>
            <InputLabel id={`${name}-label`}>{fieldLabel}</InputLabel>
            <Select
              {...commonProps}
              labelId={`${name}-label`}
              label={fieldLabel}
            >
              {options.map(option => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
            <FormHelperText>
              {errorMessage || helperText}
            </FormHelperText>
          </FormControl>
        );

      case 'checkbox':
        return (
          <FormControl error={!!error} required={required}>
            <FormControlLabel
              control={
                <Checkbox
                  {...commonProps}
                  checked={field.value || false}
                  onChange={(e) => field.onChange(e.target.checked)}
                />
              }
              label={fieldLabel}
            />
            {(errorMessage || helperText) && (
              <FormHelperText>
                {errorMessage || helperText}
              </FormHelperText>
            )}
          </FormControl>
        );

      case 'switch':
        return (
          <FormControl error={!!error} required={required}>
            <FormControlLabel
              control={
                <Switch
                  {...commonProps}
                  checked={field.value || false}
                  onChange={(e) => field.onChange(e.target.checked)}
                />
              }
              label={fieldLabel}
            />
            {(errorMessage || helperText) && (
              <FormHelperText>
                {errorMessage || helperText}
              </FormHelperText>
            )}
          </FormControl>
        );

      case 'radio':
        return (
          <FormControl component="fieldset" error={!!error} required={required}>
            <Typography variant="subtitle1" component="legend" gutterBottom>
              {fieldLabel}
            </Typography>
            <RadioGroup 
              {...commonProps}
              row={customProps.row}
            >
              {options.map(option => (
                <FormControlLabel
                  key={option.value}
                  value={option.value}
                  control={<Radio />}
                  label={option.label}
                />
              ))}
            </RadioGroup>
            {(errorMessage || helperText) && (
              <FormHelperText>
                {errorMessage || helperText}
              </FormHelperText>
            )}
          </FormControl>
        );

      case 'slider':
        return (
          <FormControl fullWidth={fullWidth} error={!!error} required={required}>
            <Typography id={`${name}-slider-label`} gutterBottom>
              {fieldLabel}: {field.value}
            </Typography>
            <Slider
              {...commonProps}
              aria-labelledby={`${name}-slider-label`}
              min={min}
              max={max}
              step={step}
              valueLabelDisplay="auto"
              onChange={(_, value) => field.onChange(value)}
            />
            {(errorMessage || helperText) && (
              <FormHelperText>
                {errorMessage || helperText}
              </FormHelperText>
            )}
          </FormControl>
        );
        
      // Default to text field
      default:
        return (
          <TextField
            {...commonProps}
            label={fieldLabel}
            type={type}
            multiline={multiline}
            rows={rows}
            fullWidth={fullWidth}
            error={!!error}
            helperText={errorMessage || helperText}
            required={required}
            InputLabelProps={{
              shrink: type === 'date' || type === 'datetime-local' || type === 'time',
              ...customProps.InputLabelProps
            }}
          />
        );
    }
  };

  // If using React Hook Form, render with Controller
  if (isControlled) {
    return (
      <Controller
        name={name}
        control={control}
        rules={rules}
        defaultValue={defaultValue}
        render={renderField}
      />
    );
  }
  
  // Otherwise render as standalone (not typically used, but available)
  return renderField({ field: { name, value: defaultValue } });
};

FormField.propTypes = {
  name: PropTypes.string.isRequired,
  control: PropTypes.object,
  rules: PropTypes.object,
  label: PropTypes.string,
  type: PropTypes.oneOf([
    'text', 'email', 'password', 'number', 'tel', 'url', 
    'date', 'time', 'datetime-local', 'select', 'checkbox', 
    'radio', 'switch', 'slider', 'textarea'
  ]),
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.oneOfType([PropTypes.string, PropTypes.number, PropTypes.bool]).isRequired,
      label: PropTypes.string.isRequired
    })
  ),
  defaultValue: PropTypes.any,
  helperText: PropTypes.string,
  required: PropTypes.bool,
  fullWidth: PropTypes.bool,
  size: PropTypes.oneOf(['small', 'medium', 'large']),
  disabled: PropTypes.bool,
  readOnly: PropTypes.bool,
  multiline: PropTypes.bool,
  rows: PropTypes.number,
  min: PropTypes.number,
  max: PropTypes.number,
  step: PropTypes.number,
  isArray: PropTypes.bool,
  arrayFieldTemplate: PropTypes.func,
  valueAsNumber: PropTypes.bool,
  valueAsDate: PropTypes.bool,
  customProps: PropTypes.object
};

export default FormField;