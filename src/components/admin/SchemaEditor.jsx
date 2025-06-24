import React, { useState, useEffect } from 'react';
import { 
  Card, 
  Select, 
  Button, 
  Space, 
  Typography, 
  Alert, 
  Spin, 
  message, 
  Tabs,
  Table,
  Tag,
  Modal,
  Form,
  Input,
  Radio,
  Switch,
  InputNumber,
  Divider,
  Tooltip,
  Row,
  Col
} from 'antd';
import { 
  DatabaseOutlined, 
  EditOutlined, 
  SaveOutlined, 
  ReloadOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  PlusOutlined,
  DeleteOutlined,
  CodeOutlined,
  FileTextOutlined
} from '@ant-design/icons';
import Editor from '@monaco-editor/react';
import { useI18n } from '../../i18n';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

const SchemaEditor = () => {
  const { t } = useI18n();
  const [loading, setLoading] = useState(false);
  const [schemas, setSchemas] = useState([]);
  const [selectedSchema, setSelectedSchema] = useState(null);
  const [schemaContent, setSchemaContent] = useState('');
  const [validationResult, setValidationResult] = useState(null);
  const [testData, setTestData] = useState('');
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [form] = Form.useForm();

  // Available schema types
  const schemaTypes = [
    { value: 'problems', label: t('admin.schemaEditor.problems') || 'Problems' },
    { value: 'exams', label: t('admin.schemaEditor.exams') || 'Exams' },
    { value: 'knowledge_points', label: t('admin.schemaEditor.knowledgePoints') || 'Knowledge Points' },
    { value: 'users', label: t('admin.schemaEditor.users') || 'Users' },
    { value: 'competitions', label: t('admin.schemaEditor.competitions') || 'Competitions' }
  ];

  // Fetch available schemas
  const fetchSchemas = async () => {
    try {
      setLoading(true);
      const authToken = localStorage.getItem('authToken');
      const response = await fetch('/api/schema-editor/schemas', {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setSchemas(data);
      } else {
        message.error(t('admin.schemaEditor.fetchError') || 'Failed to fetch schemas');
      }
    } catch (error) {
      console.error('Error fetching schemas:', error);
      message.error(t('admin.schemaEditor.fetchError') || 'Failed to fetch schemas');
    } finally {
      setLoading(false);
    }
  };

  // Load schema content
  const loadSchema = async (schemaName) => {
    try {
      setLoading(true);
      const authToken = localStorage.getItem('authToken');
      const response = await fetch(`/api/schema-editor/schemas/${schemaName}`, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setSelectedSchema(schemaName);
        setSchemaContent(JSON.stringify(data.content, null, 2));
        setValidationResult(null);
      } else {
        message.error(t('admin.schemaEditor.loadError') || 'Failed to load schema');
      }
    } catch (error) {
      console.error('Error loading schema:', error);
      message.error(t('admin.schemaEditor.loadError') || 'Failed to load schema');
    } finally {
      setLoading(false);
    }
  };

  // Save schema
  const saveSchema = async () => {
    try {
      // Validate JSON
      const parsedSchema = JSON.parse(schemaContent);
      
      setLoading(true);
      const authToken = localStorage.getItem('authToken');
      const response = await fetch(`/api/schema-editor/schemas/${selectedSchema}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ content: parsedSchema })
      });
      
      if (response.ok) {
        message.success(t('admin.schemaEditor.saveSuccess') || 'Schema saved successfully');
        fetchSchemas();
      } else {
        message.error(t('admin.schemaEditor.saveError') || 'Failed to save schema');
      }
    } catch (error) {
      if (error instanceof SyntaxError) {
        message.error(t('admin.schemaEditor.invalidJson') || 'Invalid JSON format');
      } else {
        console.error('Error saving schema:', error);
        message.error(t('admin.schemaEditor.saveError') || 'Failed to save schema');
      }
    } finally {
      setLoading(false);
    }
  };

  // Validate test data against schema
  const validateTestData = async () => {
    try {
      const parsedSchema = JSON.parse(schemaContent);
      const parsedData = JSON.parse(testData);
      
      setLoading(true);
      const authToken = localStorage.getItem('authToken');
      const response = await fetch('/api/schema-editor/validate', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          schema: parsedSchema,
          data: parsedData
        })
      });
      
      const result = await response.json();
      setValidationResult(result);
      
      if (result.valid) {
        message.success(t('admin.schemaEditor.validationSuccess') || 'Validation passed');
      } else {
        message.error(t('admin.schemaEditor.validationFailed') || 'Validation failed');
      }
    } catch (error) {
      if (error instanceof SyntaxError) {
        message.error(t('admin.schemaEditor.invalidJson') || 'Invalid JSON format');
      } else {
        console.error('Error validating data:', error);
        message.error(t('admin.schemaEditor.validationError') || 'Validation error');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchemas();
  }, []);

  const columns = [
    {
      title: t('admin.schemaEditor.schemaName') || 'Schema Name',
      dataIndex: 'name',
      key: 'name',
      render: (text) => <Text strong>{text}</Text>
    },
    {
      title: t('admin.schemaEditor.type') || 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (type) => <Tag color="blue">{type}</Tag>
    },
    {
      title: t('admin.schemaEditor.version') || 'Version',
      dataIndex: 'version',
      key: 'version',
      render: (version) => <Tag>{version || '1.0.0'}</Tag>
    },
    {
      title: t('admin.schemaEditor.lastModified') || 'Last Modified',
      dataIndex: 'lastModified',
      key: 'lastModified',
      render: (date) => date ? new Date(date).toLocaleString() : '-'
    },
    {
      title: t('admin.schemaEditor.actions') || 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => loadSchema(record.name)}
          >
            {t('admin.schemaEditor.edit') || 'Edit'}
          </Button>
        </Space>
      )
    }
  ];

  const tabItems = [
    {
      key: 'list',
      label: t('admin.schemaEditor.schemaList') || 'Schema List',
      icon: <DatabaseOutlined />,
      children: (
        <Card>
          <Table
            columns={columns}
            dataSource={schemas}
            rowKey="name"
            loading={loading}
            pagination={{ pageSize: 10 }}
          />
        </Card>
      )
    },
    {
      key: 'editor',
      label: t('admin.schemaEditor.editor') || 'Schema Editor',
      icon: <CodeOutlined />,
      disabled: !selectedSchema,
      children: selectedSchema && (
        <div>
          <Card
            title={
              <Space>
                <FileTextOutlined />
                <Text>{t('admin.schemaEditor.editing') || 'Editing'}: {selectedSchema}</Text>
              </Space>
            }
            extra={
              <Space>
                <Button
                  type="primary"
                  icon={<SaveOutlined />}
                  onClick={saveSchema}
                  loading={loading}
                >
                  {t('admin.schemaEditor.save') || 'Save'}
                </Button>
                <Button
                  icon={<ReloadOutlined />}
                  onClick={() => loadSchema(selectedSchema)}
                  loading={loading}
                >
                  {t('admin.schemaEditor.reload') || 'Reload'}
                </Button>
              </Space>
            }
            style={{ marginBottom: 16 }}
          >
            <Editor
              height="400px"
              defaultLanguage="json"
              value={schemaContent}
              onChange={setSchemaContent}
              theme="vs-dark"
              options={{
                minimap: { enabled: false },
                formatOnPaste: true,
                formatOnType: true
              }}
            />
          </Card>

          <Card title={t('admin.schemaEditor.testValidation') || 'Test Validation'}>
            <Space direction="vertical" style={{ width: '100%' }} size="large">
              <div>
                <Title level={5}>{t('admin.schemaEditor.testData') || 'Test Data'}</Title>
                <TextArea
                  rows={6}
                  value={testData}
                  onChange={(e) => setTestData(e.target.value)}
                  placeholder={t('admin.schemaEditor.enterTestData') || 'Enter test data in JSON format'}
                  style={{ fontFamily: 'monospace' }}
                />
              </div>

              <Button
                type="primary"
                icon={<CheckCircleOutlined />}
                onClick={validateTestData}
                disabled={!testData}
                loading={loading}
              >
                {t('admin.schemaEditor.validate') || 'Validate'}
              </Button>

              {validationResult && (
                <Alert
                  type={validationResult.valid ? 'success' : 'error'}
                  message={validationResult.valid 
                    ? t('admin.schemaEditor.validationPassed') || 'Validation Passed'
                    : t('admin.schemaEditor.validationFailed') || 'Validation Failed'
                  }
                  description={
                    !validationResult.valid && validationResult.errors && (
                      <ul>
                        {validationResult.errors.map((error, index) => (
                          <li key={index}>{error}</li>
                        ))}
                      </ul>
                    )
                  }
                  showIcon
                />
              )}
            </Space>
          </Card>
        </div>
      )
    },
    {
      key: 'docs',
      label: t('admin.schemaEditor.documentation') || 'Documentation',
      icon: <FileTextOutlined />,
      children: (
        <Card>
          <Title level={4}>{t('admin.schemaEditor.schemaDocTitle') || 'Schema Validation Documentation'}</Title>
          <Paragraph>
            {t('admin.schemaEditor.schemaDocDesc') || 'The schema editor allows you to manage JSON Schema definitions for different data types in the system.'}
          </Paragraph>
          
          <Divider />
          
          <Title level={5}>{t('admin.schemaEditor.supportedTypes') || 'Supported Schema Types'}</Title>
          <ul>
            <li><Text strong>Problems:</Text> {t('admin.schemaEditor.problemsDesc') || 'Defines structure for math problems'}</li>
            <li><Text strong>Exams:</Text> {t('admin.schemaEditor.examsDesc') || 'Defines structure for exam configurations'}</li>
            <li><Text strong>Knowledge Points:</Text> {t('admin.schemaEditor.knowledgeDesc') || 'Defines structure for knowledge point data'}</li>
            <li><Text strong>Users:</Text> {t('admin.schemaEditor.usersDesc') || 'Defines structure for user profiles'}</li>
            <li><Text strong>Competitions:</Text> {t('admin.schemaEditor.competitionsDesc') || 'Defines structure for competition data'}</li>
          </ul>

          <Divider />

          <Title level={5}>{t('admin.schemaEditor.commonFields') || 'Common Schema Fields'}</Title>
          <ul>
            <li><code>type</code>: {t('admin.schemaEditor.typeDesc') || 'Data type (string, number, object, array, boolean)'}</li>
            <li><code>required</code>: {t('admin.schemaEditor.requiredDesc') || 'Array of required field names'}</li>
            <li><code>properties</code>: {t('admin.schemaEditor.propertiesDesc') || 'Object properties definition'}</li>
            <li><code>minLength/maxLength</code>: {t('admin.schemaEditor.lengthDesc') || 'String length constraints'}</li>
            <li><code>minimum/maximum</code>: {t('admin.schemaEditor.rangeDesc') || 'Number range constraints'}</li>
            <li><code>enum</code>: {t('admin.schemaEditor.enumDesc') || 'Allowed values list'}</li>
            <li><code>pattern</code>: {t('admin.schemaEditor.patternDesc') || 'Regular expression pattern'}</li>
          </ul>
        </Card>
      )
    }
  ];

  return (
    <div>
      <Alert
        message={t('admin.schemaEditor.warning') || 'Schema Editor - Admin Only'}
        description={t('admin.schemaEditor.warningDesc') || 'Modifying schemas can affect data validation across the system. Please be careful when making changes.'}
        type="warning"
        showIcon
        icon={<WarningOutlined />}
        style={{ marginBottom: 16 }}
      />

      <Tabs
        defaultActiveKey="list"
        items={tabItems}
      />
    </div>
  );
};

export default SchemaEditor;