import React from 'react';
import { Controller, useFieldArray } from 'react-hook-form';
import { Form, Button, Card, Space, Divider, Typography, Row, Col } from 'antd';
import { PlusOutlined, DeleteOutlined, ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';
import SchemaFormField from './SchemaFormField';
import { useI18n } from '../../i18n';
import { generateDefaultValues } from '../../utils/schemaValidation';

/**
 * SchemaArrayField
 * 
 * A component for managing array fields with add, remove, and reorder functionality.
 * Supports complex nested objects within array items.
 * 
 * @param {Object} props - Component props
 * @param {string} props.name - Field name
 * @param {Object} props.control - React Hook Form control object
 * @param {Object} props.schema - JSON Schema for this field
 * @param {boolean} props.required - Whether the field is required
 * @param {boolean} props.disabled - Whether the field is disabled
 * @param {Object} props.errors - Form errors
 * @param {Function} props.setValue - Function to set form values
 */
const SchemaArrayField = ({
  name,
  control,
  schema,
  required = false,
  disabled = false,
  errors = {},
  setValue
}) => {
  const { t } = useI18n();
  
  // Use fieldArray hook to manage the array
  const { fields, append, remove, swap, update } = useFieldArray({
    control,
    name
  });
  
  // Generate a default item for the array
  const generateDefaultItem = () => {
    if (!schema.items) return {};
    
    // If items is an object schema, generate default values from it
    if (schema.items.type === 'object') {
      return generateDefaultValues(schema.items);
    }
    
    // For primitive types, return a simple default
    switch (schema.items.type) {
      case 'string':
        return '';
      case 'number':
      case 'integer':
        return 0;
      case 'boolean':
        return false;
      case 'array':
        return [];
      default:
        return null;
    }
  };
  
  // Add a new item to the array
  const handleAddItem = () => {
    append(generateDefaultItem());
  };
  
  // Remove an item from the array
  const handleRemoveItem = (index) => {
    remove(index);
  };
  
  // Move an item up in the array
  const handleMoveUp = (index) => {
    if (index > 0) {
      swap(index, index - 1);
    }
  };
  
  // Move an item down in the array
  const handleMoveDown = (index) => {
    if (index < fields.length - 1) {
      swap(index, index + 1);
    }
  };
  
  // Get min and max items constraints
  const minItems = schema.minItems || 0;
  const maxItems = schema.maxItems || Infinity;
  
  // Check if we can add more items
  const canAddItems = fields.length < maxItems;
  
  // Check if we can remove items
  const canRemoveItems = fields.length > minItems;
  
  // Render array items
  const renderArrayItems = () => {
    // If there are no items, show a message
    if (fields.length === 0) {
      return (
        <Typography.Text type="secondary">
          {t('form.array_empty', { defaultValue: 'No items. Click "Add" to create one.' })}
        </Typography.Text>
      );
    }
    
    // Determine how to render each item based on the schema
    return fields.map((field, index) => {
      // Build the field name with the array index
      const itemName = `${name}[${index}]`;
      
      // Get the item schema from the array schema
      const itemSchema = schema.items;
      
      // Get any errors for this item
      const itemErrors = errors[name] && errors[name][index] ? errors[name][index] : {};
      
      // For primitive types (non-objects), render a single field
      if (itemSchema.type !== 'object') {
        return (
          <Card 
            key={field.id} 
            size="small" 
            style={{ marginBottom: 8 }}
            title={`${schema.title || name} #${index + 1}`}
            extra={
              <Space>
                {fields.length > 1 && (
                  <>
                    <Button 
                      icon={<ArrowUpOutlined />} 
                      disabled={index === 0 || disabled} 
                      onClick={() => handleMoveUp(index)}
                      size="small"
                    />
                    <Button 
                      icon={<ArrowDownOutlined />} 
                      disabled={index === fields.length - 1 || disabled} 
                      onClick={() => handleMoveDown(index)}
                      size="small"
                    />
                  </>
                )}
                {canRemoveItems && (
                  <Button 
                    danger 
                    icon={<DeleteOutlined />} 
                    disabled={disabled} 
                    onClick={() => handleRemoveItem(index)}
                    size="small"
                  />
                )}
              </Space>
            }
          >
            <SchemaFormField
              name={itemName}
              control={control}
              schema={itemSchema}
              required={required}
              disabled={disabled}
              errors={itemErrors}
              setValue={setValue}
            />
          </Card>
        );
      }
      
      // For objects, render multiple fields for each property
      return (
        <Card 
          key={field.id} 
          size="small" 
          style={{ marginBottom: 8 }}
          title={`${schema.title || name} #${index + 1}`}
          extra={
            <Space>
              {fields.length > 1 && (
                <>
                  <Button 
                    icon={<ArrowUpOutlined />} 
                    disabled={index === 0 || disabled} 
                    onClick={() => handleMoveUp(index)}
                    size="small"
                  />
                  <Button 
                    icon={<ArrowDownOutlined />} 
                    disabled={index === fields.length - 1 || disabled} 
                    onClick={() => handleMoveDown(index)}
                    size="small"
                  />
                </>
              )}
              {canRemoveItems && (
                <Button 
                  danger 
                  icon={<DeleteOutlined />} 
                  disabled={disabled} 
                  onClick={() => handleRemoveItem(index)}
                  size="small"
                />
              )}
            </Space>
          }
        >
          {itemSchema.properties && (
            Object.entries(itemSchema.properties).map(([propName, propSchema]) => {
              const fieldName = `${itemName}.${propName}`;
              const isRequired = itemSchema.required && itemSchema.required.includes(propName);
              
              return (
                <SchemaFormField
                  key={propName}
                  name={fieldName}
                  control={control}
                  schema={propSchema}
                  required={isRequired}
                  disabled={disabled}
                  errors={itemErrors}
                  setValue={setValue}
                />
              );
            })
          )}
        </Card>
      );
    });
  };
  
  return (
    <div className="schema-array-field">
      {renderArrayItems()}
      
      {canAddItems && (
        <Row justify="center" style={{ marginTop: 8 }}>
          <Col>
            <Button 
              type="dashed" 
              onClick={handleAddItem} 
              icon={<PlusOutlined />}
              disabled={disabled}
            >
              {schema.ui?.addButtonText || t('form.add_item')}
            </Button>
          </Col>
        </Row>
      )}
      
      {/* Show a warning if minimum items not met */}
      {fields.length < minItems && (
        <Typography.Text type="danger" style={{ display: 'block', marginTop: 8 }}>
          {t('form.min_items_warning', { count: minItems })}
        </Typography.Text>
      )}
    </div>
  );
};

export default SchemaArrayField;