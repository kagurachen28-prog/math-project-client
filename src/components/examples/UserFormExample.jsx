import React, { useState } from 'react';
import { Card, message, Divider, Typography } from 'antd';
import { SchemaFormGenerator } from '../forms';
import userSchema from '../../schemas/userSchema.json';
import { useI18n } from '../../i18n';

const { Title, Text } = Typography;

/**
 * Example component demonstrating how to use the SchemaFormGenerator
 * with a user schema to create a fully functional form.
 */
const UserFormExample = () => {
  const { t } = useI18n();
  const [loading, setLoading] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  // Custom error messages for validation
  const errorMessages = {
    email: {
      format: t('user.email_format_error'),
      required: t('user.email_required')
    },
    name: {
      required: t('user.name_required')
    },
    provider: {
      enum: t('user.provider_invalid')
    }
  };

  // Handle form submission
  const handleSubmit = async (data) => {
    setLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Store submitted data for display
      setSubmittedData(data);
      
      // Show success message
      message.success(t('form.submit_success'));
    } catch (error) {
      message.error(t('form.submit_error'));
      throw error; // This will be caught by the form component
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="user-form-example">
      <Title level={3}>{t('user.form_title')}</Title>
      <Text type="secondary">{t('user.form_description')}</Text>
      
      <Divider />
      
      <div style={{ display: 'flex', gap: '20px' }}>
        {/* Schema-generated Form */}
        <div style={{ flex: 1 }}>
          <SchemaFormGenerator
            schema={userSchema}
            onSubmit={handleSubmit}
            errorMessages={errorMessages}
            loading={loading}
            submitText={t('user.submit_button')}
            options={{
              title: t('user.form_section_title'),
              description: t('user.form_section_description'),
              showReset: true,
              resetText: t('user.reset_button')
            }}
          />
        </div>
        
        {/* Display submitted data */}
        {submittedData && (
          <div style={{ flex: 1 }}>
            <Card title={t('user.submitted_data')} bordered={true}>
              <pre>{JSON.stringify(submittedData, null, 2)}</pre>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserFormExample;