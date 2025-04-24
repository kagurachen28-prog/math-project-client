# Schema-Based Form Generation

This documentation explains how to use the schema-based form generation system to automatically create React forms from JSON Schema definitions.

## Overview

The schema-based form generation system provides a way to automatically generate forms based on JSON Schema definitions. This approach offers several advantages:

1. **Single Source of Truth**: Use the same schema for both validation and form generation
2. **Consistency**: Ensure forms match your data model and validation rules
3. **Efficiency**: Reduce boilerplate code and development time
4. **Maintainability**: When your schema changes, your forms automatically adapt

## Components

The system consists of several components:

1. `SchemaFormGenerator`: The main component that generates a form from a JSON Schema
2. `SchemaFormField`: A component that renders individual form fields based on schema types
3. `SchemaArrayField`: A component for managing array fields with add/remove/reorder functions
4. `SchemaMarkdownField`: A specialized component for editing markdown content
5. `ConditionalFields`: A component for conditionally showing/hiding fields based on other values
6. `SectionedForm`: A component for organizing forms into tabs or collapsible sections

## Basic Usage

```jsx
import React from 'react';
import { SchemaFormGenerator } from '../components/forms';
import mySchema from '../schemas/mySchema.json';

const MyForm = () => {
  const handleSubmit = (data) => {
    console.log('Form submitted:', data);
    // Process form data...
  };

  return (
    <SchemaFormGenerator
      schema={mySchema}
      onSubmit={handleSubmit}
      submitText="Submit"
    />
  );
};
```

## Props Reference

### SchemaFormGenerator Props

| Prop | Type | Description |
|------|------|-------------|
| `schema` | Object | JSON Schema definition for the form |
| `initialValues` | Object | Initial values for form fields (optional) |
| `onSubmit` | Function | Form submission handler |
| `customComponents` | Object | Map of field names to custom components (optional) |
| `errorMessages` | Object | Custom validation error messages (optional) |
| `submitText` | String | Text for submit button (optional) |
| `disabled` | Boolean | Disables all form fields (optional) |
| `loading` | Boolean | Shows loading state on submit button (optional) |
| `options` | Object | Additional form options (optional) |
| `conditionalFields` | Array | Configurations for conditional fields (optional) |
| `sections` | Array | Form section configurations (optional) |

#### Options Object

| Option | Type | Description |
|--------|------|-------------|
| `title` | String | Form title |
| `description` | String | Form description |
| `layout` | String | Form layout (default: 'vertical') |
| `size` | String | Form size (default: 'middle') |
| `showReset` | Boolean | Whether to show reset button |
| `resetText` | String | Text for reset button |
| `validationMode` | String | When to validate (default: 'onBlur') |
| `locale` | String | Locale for error messages |
| `sectionLayout` | String | Layout for sections ('tabs' or 'collapse') |

## Schema Extensions

The system supports several extensions to the standard JSON Schema to control the UI:

### Field UI Properties

Add a `ui` object to a schema field to customize its appearance:

```json
{
  "type": "string",
  "title": "Description",
  "ui": {
    "widget": "textarea",
    "rows": 4,
    "placeholder": "Enter description here..."
  }
}
```

### Supported UI Widgets

| Widget | Description |
|--------|-------------|
| `text` | Standard text input |
| `textarea` | Multi-line text input |
| `password` | Password input |
| `email` | Email input |
| `url` | URL input |
| `number` | Number input |
| `select` | Single select dropdown |
| `multiselect` | Multi-select dropdown |
| `checkbox` | Checkbox for boolean values |
| `radio` | Radio button group |
| `date` | Date picker |
| `daterange` | Date range picker |
| `upload` | File upload input |
| `markdown` | Markdown editor with preview |
| `array` | Array field with management UI |

## Custom Field Components

You can provide custom components for specific fields:

```jsx
const CustomField = ({ name, control, schema, required, disabled }) => (
  <Controller
    name={name}
    control={control}
    render={({ field }) => (
      <MyCustomComponent
        {...field}
        required={required}
        disabled={disabled}
      />
    )}
  />
);

// In your form component
<SchemaFormGenerator
  schema={schema}
  customComponents={{
    myField: CustomField
  }}
  onSubmit={handleSubmit}
/>
```

## Array Field Management

The system provides built-in array field management with add, remove, and reorder capabilities:

```json
{
  "type": "array",
  "title": "Items",
  "items": {
    "type": "object",
    "properties": {
      "name": {
        "type": "string",
        "title": "Name"
      },
      "quantity": {
        "type": "integer",
        "title": "Quantity"
      }
    }
  },
  "minItems": 1,
  "maxItems": 10
}
```

The array field component supports:
- Adding new items with default values
- Removing items (if above minItems)
- Reordering items with up/down buttons
- Nested object fields within array items

## Conditional Form Logic

You can show or hide fields based on the values of other fields using the `conditionalFields` prop:

```jsx
<SchemaFormGenerator
  schema={schema}
  conditionalFields={[
    {
      conditions: [
        { field: 'userType', operator: '==', value: 'business' }
      ],
      fields: {
        'companyName': {
          schema: schema.properties.companyName,
          required: true
        },
        'taxId': {
          schema: schema.properties.taxId,
          required: true
        }
      }
    }
  ]}
  onSubmit={handleSubmit}
/>
```

### Supported Condition Operators

| Operator | Description |
|----------|-------------|
| `==` | Equals |
| `!=` | Not equals |
| `>` | Greater than |
| `>=` | Greater than or equal |
| `<` | Less than |
| `<=` | Less than or equal |
| `in` | Value is in array |
| `notIn` | Value is not in array |
| `contains` | String contains value |
| `startsWith` | String starts with value |
| `endsWith` | String ends with value |
| `isEmpty` | Value is empty |
| `isNotEmpty` | Value is not empty |

## Form Sections

For complex forms, you can organize fields into tabs or collapsible sections:

```jsx
<SchemaFormGenerator
  schema={schema}
  sections={[
    {
      title: 'Basic Information',
      subtitle: 'Personal details',
      description: 'Enter your personal information',
      fieldNames: ['firstName', 'lastName', 'email', 'phone']
    },
    {
      title: 'Address',
      subtitle: 'Contact address',
      fieldNames: ['street', 'city', 'state', 'zipCode', 'country']
    },
    {
      title: 'Preferences',
      fieldNames: ['notifications', 'theme', 'language']
    }
  ]}
  options={{
    sectionLayout: 'tabs' // or 'collapse'
  }}
  onSubmit={handleSubmit}
/>
```

## Specialized Field Types

### Markdown Editor

For rich content editing, use the markdown field type:

```json
{
  "type": "string",
  "title": "Content",
  "format": "markdown",
  "ui": {
    "editorHeight": 300,
    "toolbarItems": ["heading", "bold", "italic", "link", "bulletList"]
  }
}
```

## Error Handling

The form generator automatically displays validation errors from your schema. You can customize error messages:

```jsx
<SchemaFormGenerator
  schema={schema}
  errorMessages={{
    email: {
      format: "Please enter a valid email address",
      required: "Email is required"
    }
  }}
  onSubmit={handleSubmit}
/>
```

## Examples

See the example components in `/src/components/examples/` for more detailed usage examples:

1. `UserFormExample.jsx`: Basic form generation example
2. `AdvancedFormExample.jsx`: Advanced example with custom components and nested schemas