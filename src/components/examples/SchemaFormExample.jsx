/**
 * SchemaFormExample Component
 * 
 * Demonstrates using the SchemaForm component with a JSON schema.
 * This component serves as an example for developers.
 */

import React, { useState, useEffect } from 'react';
import { Container, Typography, Paper, Box, Alert, Button, Divider } from '@mui/material';
import SchemaForm from '../forms/SchemaForm';

// For demo purposes, we'll use a sample user schema
// In a real application, you would import your actual schema
const sampleUserSchema = {
  type: 'object',
  title: 'User Information',
  description: 'Please provide user information',
  required: ['email', 'name', 'provider'],
  properties: {
    name: {
      type: 'string',
      title: 'Full Name',
      description: 'Your full name',
      minLength: 2,
      maxLength: 50
    },
    email: {
      type: 'string',
      title: 'Email Address',
      description: 'Your email address',
      format: 'email'
    },
    phone: {
      type: 'string',
      title: 'Phone Number',
      description: 'Your phone number (optional)',
      format: 'tel'
    },
    provider: {
      type: 'string',
      title: 'Authentication Provider',
      description: 'Your login method',
      enum: ['local', 'google', 'apple', 'wechat'],
      ui: {
        presentation: 'radio'
      }
    },
    is_active: {
      type: 'boolean',
      title: 'Active User',
      description: 'Whether the user account is active',
      default: true
    },
    receive_notifications: {
      type: 'boolean',
      title: 'Receive Notifications',
      description: 'Opt in to receive notifications',
      ui: {
        presentation: 'switch'
      }
    },
    role: {
      type: 'string',
      title: 'User Role',
      description: 'Access level for the user',
      enum: ['admin', 'editor', 'viewer'],
      default: 'viewer'
    },
    login_count: {
      type: 'integer',
      title: 'Login Count',
      description: 'Number of times user has logged in',
      minimum: 0,
      default: 0
    },
    bio: {
      type: 'string',
      title: 'User Bio',
      description: 'Short description about the user (optional)',
      ui: {
        multiline: true
      },
      maxLength: 500
    }
  }
};

/**
 * SchemaFormExample Component
 * 
 * @returns {JSX.Element} SchemaFormExample component
 */
const SchemaFormExample = () => {
  // Track form submission data
  const [formData, setFormData] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  // Handle form submission
  const handleSubmit = (data) => {
    setSubmitting(true);
    
    // Simulate API call delay
    setTimeout(() => {
      setFormData(data);
      setSuccess(true);
      setSubmitting(false);
    }, 1000);
  };

  // Clear submission data
  const handleReset = () => {
    setFormData(null);
    setSuccess(false);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Schema Form Generator Example
        </Typography>
        <Typography variant="body1" gutterBottom>
          This example shows how to generate forms automatically from JSON Schema definitions.
          The form below is generated from a sample user schema, with validation rules applied.
        </Typography>
        <Divider sx={{ my: 2 }} />
      </Box>

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 4 }}>
        <Box sx={{ flex: 1 }}>
          <SchemaForm
            schema={sampleUserSchema}
            onSubmit={handleSubmit}
            onReset={handleReset}
            loading={submitting}
            title="User Registration Form"
            description="This form is automatically generated from a JSON schema"
            submitButtonText="Register User"
          />
        </Box>

        <Box sx={{ flex: 1 }}>
          <Paper elevation={3} sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Form Submission Result
            </Typography>
            
            {success && formData ? (
              <>
                <Alert severity="success" sx={{ mb: 2 }}>
                  Form submitted successfully!
                </Alert>
                <Typography variant="subtitle2" gutterBottom>
                  Submitted Data:
                </Typography>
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
                  {JSON.stringify(formData, null, 2)}
                </Box>
                <Button 
                  variant="outlined" 
                  color="primary" 
                  sx={{ mt: 2 }}
                  onClick={handleReset}
                >
                  Reset Form
                </Button>
              </>
            ) : (
              <Typography variant="body2" color="text.secondary">
                Submit the form to see the data here.
              </Typography>
            )}
          </Paper>
        </Box>
      </Box>

      <Box sx={{ mt: 6 }}>
        <Typography variant="h5" gutterBottom>
          How to Use the Schema Form Generator
        </Typography>
        
        <Paper elevation={1} sx={{ p: 3, bgcolor: '#f8f9fa' }}>
          <Typography variant="subtitle1" gutterBottom>
            Basic Implementation:
          </Typography>
          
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
{`import React from 'react';
import SchemaForm from '../components/forms/SchemaForm';
import userSchema from '../schemas/userSchema.json';

const UserForm = () => {
  const handleSubmit = (data) => {
    console.log('Form submitted:', data);
    // Handle form submission
  };

  return (
    <SchemaForm
      schema={userSchema}
      onSubmit={handleSubmit}
      title="User Information"
    />
  );
};

export default UserForm;`}
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default SchemaFormExample;