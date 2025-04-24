# Schema Form Generator API Documentation

## Overview

The Schema Form Generator is a powerful system that automatically generates React forms from JSON Schema definitions. It supports advanced features including array management, conditional logic, sectioned forms, and specialized field types.

## Core Components

### SchemaFormGenerator

The main component that renders a complete form based on a JSON Schema.

```jsx
import { SchemaFormGenerator } from '../components/forms';

<SchemaFormGenerator
  schema={mySchema}
  initialValues={initialData}
  onSubmit={handleSubmit}
  customComponents={customFieldComponents}
  errorMessages={customErrorMessages}
  submitText="Submit"
  disabled={false}
  loading={isLoading}
  options={{
    title: 'My Form',
    description: 'Fill out the form',
    layout: 'vertical',
    showReset: true
  }}
  conditionalFields={conditionalFieldsConfig}
  sections={formSectionsConfig}
/>
```

#### Props

| Prop | Type | Required | Description |
|------|------|:--------:|-------------|
| `schema` | Object | ✓ | JSON Schema definition for the form |
| `initialValues` | Object | | Initial form values |
| `onSubmit` | Function | ✓ | Form submission handler |
| `customComponents` | Object | | Custom field components mapping |
| `errorMessages` | Object | | Custom validation error messages |
| `submitText` | String | | Text for submit button |
| `disabled` | Boolean | | Disables all form fields |
| `loading` | Boolean | | Shows loading state on submit button |
| `options` | Object | | Additional form options |
| `conditionalFields` | Array | | Conditional field configurations |
| `sections` | Array | | Form section configurations |

#### Options Object

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `title` | String | | Form title |
| `description` | String | | Form description |
| `layout` | String | 'vertical' | Form layout ('vertical', 'horizontal', 'inline') |
| `size` | String | 'middle' | Form size ('small', 'middle', 'large') |
| `showReset` | Boolean | false | Whether to show reset button |
| `resetText` | String | 'Reset' | Text for reset button |
| `validationMode` | String | 'onBlur' | When to validate ('onChange', 'onBlur', 'onSubmit') |
| `locale` | String | | Locale for error messages |
| `sectionLayout` | String | 'tabs' | Layout for sections ('tabs' or 'collapse') |

### SchemaFormField

Renders individual form fields based on the schema type.

```jsx
import { SchemaFormField } from '../components/forms';

<SchemaFormField
  name="email"
  control={control}
  schema={schema.properties.email}
  required={true}
  disabled={false}
  errors={errors}
  setValue={setValue}
/>
```

### SchemaArrayField

Manages array fields with add, remove, and reorder functionality.

```jsx
import { SchemaArrayField } from '../components/forms';

<SchemaArrayField
  name="items"
  control={control}
  schema={schema.properties.items}
  required={true}
  disabled={false}
  errors={errors}
  setValue={setValue}
/>
```

### ConditionalFields

Conditionally renders form fields based on the values of other fields.

```jsx
import { ConditionalFields } from '../components/forms';

<ConditionalFields
  control={control}
  conditions={[
    { field: 'userType', operator: '==', value: 'business' }
  ]}
  fields={{
    'companyName': {
      schema: schema.properties.companyName,
      required: true
    }
  }}
  errors={errors}
  setValue={setValue}
  disabled={false}
/>
```

### SectionedForm

Organizes form fields into tabs or collapsible sections.

```jsx
import { SectionedForm } from '../components/forms';

<SectionedForm
  control={control}
  sections={[
    {
      title: 'Basic Info',
      fields: {
        'firstName': {
          schema: schema.properties.firstName,
          required: true
        },
        'lastName': {
          schema: schema.properties.lastName,
          required: true
        }
      }
    }
  ]}
  layoutType="tabs"
  errors={errors}
  setValue={setValue}
  disabled={false}
/>
```

## Schema Extensions

The system supports several extensions to standard JSON Schema:

### UI Properties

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

### Conditional Rules

```json
{
  "type": "object",
  "properties": {
    "userType": {
      "type": "string",
      "enum": ["personal", "business"]
    },
    "companyName": {
      "type": "string",
      "ui": {
        "dependsOn": [
          { "field": "userType", "value": "business" }
        ]
      }
    }
  }
}
```

## Field Types and Widgets

| Schema Type | Format | Widget | Component |
|-------------|--------|--------|-----------|
| `string` | | `text` | Input |
| `string` | `email` | `email` | Input[type="email"] |
| `string` | `uri` | `url` | Input[type="url"] |
| `string` | `password` | `password` | Input.Password |
| `string` | `markdown` | `markdown` | SchemaMarkdownField |
| `string` | | `textarea` | TextArea |
| `string` (with enum) | | `select` | Select |
| `number`/`integer` | | `number` | InputNumber |
| `boolean` | | `checkbox` | Checkbox |
| `array` (with items.enum) | | `multiselect` | Select[mode="multiple"] |
| `array` | | `array` | SchemaArrayField |
| `object` | | `object` | Nested fields |

## Usage Examples

### Basic Form

```jsx
import { SchemaFormGenerator } from '../components/forms';

const schema = {
  type: 'object',
  required: ['name', 'email'],
  properties: {
    name: {
      type: 'string',
      title: 'Name'
    },
    email: {
      type: 'string',
      format: 'email',
      title: 'Email'
    }
  }
};

function MyForm() {
  const handleSubmit = (data) => {
    console.log('Form data:', data);
  };
  
  return (
    <SchemaFormGenerator
      schema={schema}
      onSubmit={handleSubmit}
      submitText="Submit"
    />
  );
}
```

### With Conditional Fields

```jsx
import { SchemaFormGenerator } from '../components/forms';

function ConditionalForm() {
  const schema = {
    type: 'object',
    properties: {
      paymentType: {
        type: 'string',
        title: 'Payment Type',
        enum: ['credit', 'bank', 'paypal']
      },
      // Other fields...
    }
  };

  const conditionalFields = [
    {
      conditions: [
        { field: 'paymentType', operator: '==', value: 'credit' }
      ],
      fields: {
        'cardNumber': {
          schema: {
            type: 'string',
            title: 'Card Number',
            pattern: '^[0-9]{16}$'
          },
          required: true
        },
        'expiryDate': {
          schema: {
            type: 'string',
            title: 'Expiry Date',
            format: 'date'
          },
          required: true
        }
      }
    },
    {
      conditions: [
        { field: 'paymentType', operator: '==', value: 'bank' }
      ],
      fields: {
        'accountNumber': {
          schema: {
            type: 'string',
            title: 'Account Number'
          },
          required: true
        }
      }
    }
  ];

  return (
    <SchemaFormGenerator
      schema={schema}
      conditionalFields={conditionalFields}
      onSubmit={handleSubmit}
    />
  );
}
```

### With Sections

```jsx
import { SchemaFormGenerator } from '../components/forms';

function SectionedForm() {
  const schema = {
    type: 'object',
    properties: {
      firstName: { type: 'string', title: 'First Name' },
      lastName: { type: 'string', title: 'Last Name' },
      email: { type: 'string', format: 'email', title: 'Email' },
      street: { type: 'string', title: 'Street' },
      city: { type: 'string', title: 'City' },
      zipCode: { type: 'string', title: 'Zip Code' }
    }
  };

  const sections = [
    {
      title: 'Personal Information',
      subtitle: 'Basic details',
      description: 'Enter your name and contact information',
      fieldNames: ['firstName', 'lastName', 'email']
    },
    {
      title: 'Address',
      subtitle: 'Where you live',
      fieldNames: ['street', 'city', 'zipCode']
    }
  ];

  return (
    <SchemaFormGenerator
      schema={schema}
      sections={sections}
      options={{
        sectionLayout: 'tabs',
        title: 'User Registration'
      }}
      onSubmit={handleSubmit}
    />
  );
}
```

## Advanced Features

### Array Management

The system provides comprehensive array management with:
- Add/remove items
- Reorder with drag-and-drop or up/down buttons
- Item validation
- Support for simple and complex array items

### Specialized Field Types

Custom field renderers for specific data types:
- Markdown editor with preview
- Rich text editor
- Code editor
- Color picker
- Date/time with various formats

### Form Validation

- JSON Schema validation
- Custom error messages
- Real-time validation
- Server-side error mapping

### Accessibility

All form components are designed with accessibility in mind:
- Proper ARIA attributes
- Keyboard navigation
- Focus management
- Screen reader support