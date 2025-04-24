import React, { useState } from 'react';
import { Controller } from 'react-hook-form';
import { Tabs, Card } from 'antd';
import ReactMarkdown from 'react-markdown';
import TextArea from 'antd/lib/input/TextArea';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';

/**
 * SchemaMarkdownField
 * 
 * A specialized component for editing markdown content with live preview.
 * Supports math equations via KaTeX.
 * 
 * @param {Object} props - Component props
 * @param {string} props.name - Field name
 * @param {Object} props.control - React Hook Form control object
 * @param {Object} props.schema - JSON Schema for this field
 * @param {boolean} props.required - Whether the field is required
 * @param {boolean} props.disabled - Whether the field is disabled
 */
const SchemaMarkdownField = ({
  name,
  control,
  schema,
  required = false,
  disabled = false
}) => {
  // State to track active tab
  const [activeTab, setActiveTab] = useState('edit');
  
  // Extract UI customization options
  const uiOptions = schema.ui || {};
  const editorHeight = uiOptions.editorHeight || 200;
  
  // Available toolbar items
  const defaultToolbarItems = [
    { key: 'heading', label: 'Heading', prefix: '# ' },
    { key: 'bold', label: 'Bold', prefix: '**', suffix: '**' },
    { key: 'italic', label: 'Italic', prefix: '_', suffix: '_' },
    { key: 'link', label: 'Link', prefix: '[', suffix: '](url)' },
    { key: 'image', label: 'Image', prefix: '![alt text](', suffix: ')' },
    { key: 'code', label: 'Code', prefix: '`', suffix: '`' },
    { key: 'codeblock', label: 'Code Block', prefix: '```\n', suffix: '\n```' },
    { key: 'bulletList', label: 'Bullet List', prefix: '- ' },
    { key: 'numberList', label: 'Number List', prefix: '1. ' },
    { key: 'blockquote', label: 'Quote', prefix: '> ' },
    { key: 'horizontalRule', label: 'Horizontal Rule', prefix: '\n---\n' },
    { key: 'math', label: 'Math', prefix: '$', suffix: '$' },
    { key: 'mathBlock', label: 'Math Block', prefix: '$$\n', suffix: '\n$$' },
  ];
  
  // Filter toolbar items based on configuration
  const toolbarItems = uiOptions.toolbarItems 
    ? defaultToolbarItems.filter(item => uiOptions.toolbarItems.includes(item.key))
    : defaultToolbarItems;
  
  // Insert markdown formatting at cursor position
  const insertFormatting = (textarea, prefix, suffix = '') => {
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const value = textarea.value;
    
    const selectedText = value.substring(start, end);
    const formattedText = prefix + selectedText + suffix;
    
    const newValue = value.substring(0, start) + formattedText + value.substring(end);
    const newCursorPos = end + prefix.length + suffix.length;
    
    return {
      value: newValue,
      cursorPos: selectedText ? end + prefix.length : start + prefix.length
    };
  };
  
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => {
        // Handle toolbar item click
        const handleToolbarItemClick = (item, textAreaRef) => {
          if (!textAreaRef) return;
          
          const { prefix, suffix = '' } = item;
          const { value, cursorPos } = insertFormatting(textAreaRef, prefix, suffix);
          
          field.onChange(value);
          
          // Set focus back to the textarea and restore cursor position
          setTimeout(() => {
            textAreaRef.focus();
            textAreaRef.setSelectionRange(cursorPos, cursorPos);
          }, 0);
        };
        
        return (
          <div className="schema-markdown-field">
            <Tabs
              activeKey={activeTab}
              onChange={setActiveTab}
              type="card"
              items={[
                {
                  key: 'edit',
                  label: 'Edit',
                  children: (
                    <div>
                      {toolbarItems.length > 0 && (
                        <Card 
                          size="small" 
                          className="markdown-toolbar"
                          bodyStyle={{ 
                            display: 'flex', 
                            flexWrap: 'wrap', 
                            gap: '4px',
                            padding: '4px'
                          }}
                        >
                          {toolbarItems.map(item => (
                            <button
                              key={item.key}
                              type="button"
                              className="markdown-toolbar-button"
                              disabled={disabled}
                              onClick={(e) => {
                                e.preventDefault();
                                handleToolbarItemClick(item, field.ref.current);
                              }}
                              style={{
                                background: 'none',
                                border: '1px solid #d9d9d9',
                                borderRadius: '2px',
                                padding: '4px 8px',
                                cursor: disabled ? 'not-allowed' : 'pointer',
                                fontSize: '12px'
                              }}
                            >
                              {item.label}
                            </button>
                          ))}
                        </Card>
                      )}
                      <TextArea
                        {...field}
                        autoSize={{ minRows: 6, maxRows: 20 }}
                        style={{ height: editorHeight }}
                        placeholder={schema.placeholder || "Enter markdown content..."}
                        disabled={disabled}
                        status={error ? 'error' : undefined}
                      />
                    </div>
                  )
                },
                {
                  key: 'preview',
                  label: 'Preview',
                  children: (
                    <Card 
                      className="markdown-preview" 
                      style={{ 
                        minHeight: editorHeight,
                        maxHeight: editorHeight * 1.5,
                        overflow: 'auto'
                      }}
                    >
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm, remarkMath]}
                        rehypePlugins={[rehypeKatex]}
                        className="markdown-content"
                      >
                        {field.value || '*No content to preview*'}
                      </ReactMarkdown>
                    </Card>
                  )
                }
              ]}
            />
            {error && (
              <div style={{ color: '#ff4d4f', fontSize: '14px', lineHeight: '1.5715', margin: '5px 0' }}>
                {error.message}
              </div>
            )}
          </div>
        );
      }}
    />
  );
};

export default SchemaMarkdownField;