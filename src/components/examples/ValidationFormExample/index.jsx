/**
 * ValidationForm Example Component
 * 
 * This component demonstrates how to use the ValidationForm with JSON Schema validation,
 * including internationalized error messages and real-time validation.
 */

import React, { useState } from 'react';
import { Container, Paper, Box, Typography, Divider, Button, FormControl, 
         InputLabel, Select, MenuItem, Grid, Alert } from '@mui/material';
import ValidationForm from '../../forms/ValidationForm';

// Sample user schema for demonstration
const userSchema = {
  "type": "object",
  "title": "User Registration",
  "description": "User registration form with validation",
  "required": ["username", "email", "password", "role"],
  "properties": {
    "username": {
      "type": "string",
      "title": "Username",
      "description": "Your unique username",
      "minLength": 3,
      "maxLength": 20,
      "pattern": "^[a-zA-Z0-9_]+$"
    },
    "email": {
      "type": "string",
      "title": "Email Address",
      "description": "Your email address",
      "format": "email"
    },
    "password": {
      "type": "string",
      "title": "Password",
      "description": "Your secure password",
      "format": "password",
      "minLength": 8,
      "maxLength": 50
    },
    "confirm_password": {
      "type": "string",
      "title": "Confirm Password",
      "description": "Retype your password",
      "format": "password"
    },
    "first_name": {
      "type": "string",
      "title": "First Name",
      "description": "Your first name"
    },
    "last_name": {
      "type": "string",
      "title": "Last Name",
      "description": "Your last name"
    },
    "role": {
      "type": "string",
      "title": "User Role",
      "description": "Select your user role",
      "enum": ["admin", "editor", "viewer"],
      "default": "viewer"
    },
    "is_active": {
      "type": "boolean",
      "title": "Active Account",
      "description": "Whether your account is active",
      "default": true
    },
    "receive_newsletter": {
      "type": "boolean",
      "title": "Subscribe to Newsletter",
      "description": "Receive our newsletter",
      "ui": {
        "presentation": "switch"
      },
      "default": false
    },
    "age": {
      "type": "integer",
      "title": "Age",
      "description": "Your age",
      "minimum": 13,
      "maximum": 120
    },
    "bio": {
      "type": "string",
      "title": "Biography",
      "description": "Tell us about yourself",
      "ui": {
        "multiline": true,
        "rows": 3
      },
      "maxLength": 500
    }
  }
};

/**
 * ValidationFormExample Component
 * 
 * @returns {JSX.Element} ValidationFormExample component
 */
const ValidationFormExample = () => {
  // State for language selection
  const [locale, setLocale] = useState('en-US');
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);
  const [error, setError] = useState(null);
  
  // Handle locale change
  const handleLocaleChange = (event) => {
    setLocale(event.target.value);
  };
  
  // Handle form submission
  const handleSubmit = (data) => {
    // Check if passwords match (example of custom validation)
    if (data.password !== data.confirm_password) {
      // Throw error with field errors to show validation messages
      throw {
        fieldErrors: {
          confirm_password: 'Passwords do not match'
        }
      };
    }
    
    // In a real app, you would send the data to your API
    console.log('Form submitted:', data);
    
    // For demonstration, save the submitted data
    setSubmittedData(data);
    setFormSubmitted(true);
    setError(null);
    
    // Return a promise (simulating an API call)
    return new Promise((resolve) => {
      setTimeout(resolve, 500);
    });
  };
  
  // Handle form submission errors
  const handleError = (err) => {
    console.error('Form error:', err);
    setError('An error occurred while submitting the form.');
  };
  
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        ValidationForm Example with Schema Validation
      </Typography>
      
      <Typography variant="body1" paragraph>
        This example demonstrates using JSON Schema for form validation with 
        internationalized error messages. Try submitting the form with invalid 
        data to see the validation in action.
      </Typography>
      
      <Box sx={{ mb: 4 }}>
        <FormControl variant="outlined" sx={{ minWidth: 200 }}>
          <InputLabel id="locale-label">Language</InputLabel>
          <Select
            labelId="locale-label"
            value={locale}
            onChange={handleLocaleChange}
            label="Language"
          >
            <MenuItem value="en-US">English</MenuItem>
            <MenuItem value="zh-CN">中文 (Chinese)</MenuItem>
          </Select>
        </FormControl>
      </Box>
      
      <Divider sx={{ mb: 4 }} />
      
      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <ValidationForm
              schema={userSchema}
              onSubmit={handleSubmit}
              title="User Registration Form"
              description="Please fill out all required fields."
              submitButtonText="Register"
              locale={locale}
              generalError={error}
              successMessage={formSubmitted ? "Registration successful!" : null}
              variant="contained"
              gridSpacing={3}
              gridLayout={{ xs: 12, sm: 12, md: 12 }}
            />
          </Paper>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Submitted Data
            </Typography>
            
            {submittedData ? (
              <>
                <Alert severity="success" sx={{ mb: 2 }}>
                  Form submitted successfully!
                </Alert>
                
                <Box 
                  component="pre" 
                  sx={{ 
                    bgcolor: '#f5f5f5', 
                    p: 2, 
                    borderRadius: 1,
                    overflowX: 'auto',
                    fontSize: '0.875rem'
                  }}
                >
                  {JSON.stringify(submittedData, null, 2)}
                </Box>
                
                <Button 
                  variant="outlined"
                  color="primary"
                  onClick={() => {
                    setFormSubmitted(false);
                    setSubmittedData(null);
                  }}
                  sx={{ mt: 2 }}
                >
                  Reset Example
                </Button>
              </>
            ) : (
              <Typography variant="body2" color="text.secondary">
                Fill out and submit the form to see the data here. Try the following:
                <ul>
                  <li>Submit with empty required fields</li>
                  <li>Enter an invalid email format</li>
                  <li>Enter a short password (less than 8 characters)</li>
                  <li>Enter different values in Password and Confirm Password</li>
                  <li>Switch between English and Chinese to see localized messages</li>
                </ul>
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>
      
      <Box sx={{ mt: 6 }}>
        <Typography variant="h5" gutterBottom>
          Implementation Details
        </Typography>
        
        <Typography variant="body1" paragraph>
          This example demonstrates the following features:
        </Typography>
        
        <ul>
          <li>JSON Schema validation with React Hook Form</li>
          <li>Internationalized validation error messages (English and Chinese)</li>
          <li>Automatic form field generation from schema properties</li>
          <li>Custom validation rules (password matching)</li>
          <li>Form submission handling with error feedback</li>
          <li>Success and error messaging</li>
        </ul>
        
        <Typography variant="body1" paragraph sx={{ mt: 2 }}>
          The JSON Schema defines the form structure, field types, and validation rules.
          The ValidationForm component generates the appropriate form fields and 
          handles validation using the schema.
        </Typography>
      </Box>
    </Container>
  );
};

export default ValidationFormExample;