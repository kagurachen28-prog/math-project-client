import React from 'react';
import AceEditor from 'react-ace';

// Import ace editor themes and modes
import 'ace-builds/src-noconflict/mode-json';
import 'ace-builds/src-noconflict/theme-github';
import 'ace-builds/src-noconflict/ext-language_tools';

/**
 * JSON编辑器组件，提供语法高亮和格式化功能
 */
const JsonEditor = ({ value, onChange, height = '300px', readOnly = false }) => {
  // 处理编辑器内容变更
  const handleChange = (newValue) => {
    if (onChange) {
      onChange(newValue);
    }
  };

  // 自动格式化JSON
  const formatJson = () => {
    try {
      const parsed = JSON.parse(value);
      const formatted = JSON.stringify(parsed, null, 2);
      onChange(formatted);
    } catch (e) {
      // 如果JSON解析失败，不进行格式化
      console.error('JSON parse error:', e);
    }
  };

  return (
    <AceEditor
      mode="json"
      theme="github"
      onChange={handleChange}
      name="json-editor"
      value={value || ''}
      fontSize={14}
      width="100%"
      height={height}
      showPrintMargin={false}
      showGutter={true}
      highlightActiveLine={true}
      readOnly={readOnly}
      setOptions={{
        enableBasicAutocompletion: true,
        enableLiveAutocompletion: true,
        enableSnippets: true,
        showLineNumbers: true,
        tabSize: 2,
      }}
    />
  );
};

export default JsonEditor;