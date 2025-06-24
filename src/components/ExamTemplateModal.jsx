import React, { useState, useEffect } from 'react';
import {
  Modal, Form, Input, Select, Button, Table, Tag, Space, message,
  Card, Row, Col, Divider, Tooltip, Popconfirm, Empty, Spin, Checkbox,
  InputNumber, Typography
} from 'antd';
import {
  SaveOutlined, FileTextOutlined, DeleteOutlined, EditOutlined,
  CopyOutlined, CalendarOutlined, ClockCircleOutlined, BookOutlined,
  PlusOutlined, StarOutlined, StarFilled, QuestionCircleOutlined
} from '@ant-design/icons';
import { useI18n } from '../i18n';

const { Option } = Select;
const { TextArea } = Input;
const { Text } = Typography;

const ExamTemplateModal = ({ 
  visible, 
  onClose, 
  onSelectTemplate,
  examData = null, // If provided, allows saving current exam as template
  competitions = []
}) => {
  const { t } = useI18n();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [activeTab, setActiveTab] = useState('select'); // 'select' or 'save'
  const [editingTemplate, setEditingTemplate] = useState(null);

  useEffect(() => {
    if (visible) {
      fetchTemplates();
      setActiveTab(examData ? 'save' : 'select');
    }
  }, [visible, examData]);

  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/exam-templates');
      const data = await response.json();
      setTemplates(data);
    } catch (error) {
      console.error('Error fetching templates:', error);
      message.error(t('templates.fetchError'));
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTemplate = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const templateData = {
        ...values,
        exam_data: examData,
        is_public: values.is_public || false
      };

      const response = await fetch('/api/exam-templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(templateData)
      });

      if (!response.ok) throw new Error('Failed to save template');

      message.success(t('templates.saveSuccess'));
      form.resetFields();
      fetchTemplates();
      setActiveTab('select');
    } catch (error) {
      console.error('Error saving template:', error);
      message.error(t('templates.saveError'));
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTemplate = async (templateId) => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      const response = await fetch(`/api/exam-templates/${templateId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values)
      });

      if (!response.ok) throw new Error('Failed to update template');

      message.success(t('templates.updateSuccess'));
      setEditingTemplate(null);
      form.resetFields();
      fetchTemplates();
    } catch (error) {
      console.error('Error updating template:', error);
      message.error(t('templates.updateError'));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTemplate = async (templateId) => {
    try {
      setLoading(true);

      const response = await fetch(`/api/exam-templates/${templateId}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Failed to delete template');

      message.success(t('templates.deleteSuccess'));
      fetchTemplates();
    } catch (error) {
      console.error('Error deleting template:', error);
      message.error(t('templates.deleteError'));
    } finally {
      setLoading(false);
    }
  };

  const handleSelectTemplate = (template) => {
    if (onSelectTemplate) {
      onSelectTemplate(template);
      onClose();
    }
  };

  const handleToggleFavorite = async (template) => {
    try {
      const response = await fetch(`/api/exam-templates/${template.id}/favorite`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_favorite: !template.is_favorite })
      });

      if (!response.ok) throw new Error('Failed to toggle favorite');

      message.success(template.is_favorite ? t('templates.removedFromFavorites') : t('templates.addedToFavorites'));
      fetchTemplates();
    } catch (error) {
      console.error('Error toggling favorite:', error);
      message.error(t('templates.favoriteError'));
    }
  };

  const renderTemplateCard = (template) => (
    <Card
      key={template.id}
      hoverable
      className="template-card"
      actions={[
        <Tooltip title={t('templates.useTemplate')}>
          <Button
            type="link"
            icon={<FileTextOutlined />}
            onClick={() => handleSelectTemplate(template)}
          >
            {t('templates.use')}
          </Button>
        </Tooltip>,
        <Tooltip title={t('templates.edit')}>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => {
              setEditingTemplate(template);
              form.setFieldsValue(template);
              setActiveTab('save');
            }}
          />
        </Tooltip>,
        <Tooltip title={template.is_favorite ? t('templates.removeFromFavorites') : t('templates.addToFavorites')}>
          <Button
            type="link"
            icon={template.is_favorite ? <StarFilled style={{ color: '#faad14' }} /> : <StarOutlined />}
            onClick={() => handleToggleFavorite(template)}
          />
        </Tooltip>,
        <Popconfirm
          title={t('templates.confirmDelete')}
          onConfirm={() => handleDeleteTemplate(template.id)}
          okText={t('common.yes')}
          cancelText={t('common.no')}
        >
          <Button
            type="link"
            danger
            icon={<DeleteOutlined />}
          />
        </Popconfirm>
      ]}
    >
      <Card.Meta
        title={
          <Space>
            {template.name}
            {template.is_public && <Tag color="blue">{t('templates.public')}</Tag>}
          </Space>
        }
        description={template.description}
      />
      <Divider />
      <Space direction="vertical" size="small" style={{ width: '100%' }}>
        <Row>
          <Col span={12}>
            <Space>
              <BookOutlined />
              <Text type="secondary">{template.competition_name}</Text>
            </Space>
          </Col>
          <Col span={12}>
            <Space>
              <ClockCircleOutlined />
              <Text type="secondary">{template.duration_minutes} {t('minutes')}</Text>
            </Space>
          </Col>
        </Row>
        <Row>
          <Col span={12}>
            <Space>
              <QuestionCircleOutlined />
              <Text type="secondary">{template.problem_count || 0} {t('problems')}</Text>
            </Space>
          </Col>
          <Col span={12}>
            <Space>
              <CalendarOutlined />
              <Text type="secondary">{new Date(template.created_at).toLocaleDateString()}</Text>
            </Space>
          </Col>
        </Row>
      </Space>
    </Card>
  );

  const renderSaveForm = () => (
    <Form
      form={form}
      layout="vertical"
      initialValues={editingTemplate || {
        name: examData?.title || '',
        description: examData?.description || '',
        competition_id: examData?.competition_id,
        duration_minutes: examData?.duration_minutes || 75,
        is_public: false
      }}
    >
      <Form.Item
        name="name"
        label={t('templates.templateName')}
        rules={[{ required: true, message: t('templates.nameRequired') }]}
      >
        <Input placeholder={t('templates.namePlaceholder')} />
      </Form.Item>

      <Form.Item
        name="description"
        label={t('templates.description')}
        rules={[{ required: true, message: t('templates.descriptionRequired') }]}
      >
        <TextArea
          rows={4}
          placeholder={t('templates.descriptionPlaceholder')}
        />
      </Form.Item>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="competition_id"
            label={t('templates.competition')}
            rules={[{ required: true, message: t('templates.competitionRequired') }]}
          >
            <Select placeholder={t('templates.selectCompetition')}>
              {competitions.map(comp => (
                <Option key={comp.id} value={comp.id}>{comp.name}</Option>
              ))}
            </Select>
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="duration_minutes"
            label={t('templates.duration')}
            rules={[{ required: true, message: t('templates.durationRequired') }]}
          >
            <InputNumber
              min={1}
              style={{ width: '100%' }}
              addonAfter={t('minutes')}
            />
          </Form.Item>
        </Col>
      </Row>

      <Form.Item
        name="tags"
        label={t('templates.tags')}
      >
        <Select
          mode="tags"
          placeholder={t('templates.tagsPlaceholder')}
          tokenSeparators={[',']}
        />
      </Form.Item>

      <Form.Item
        name="is_public"
        valuePropName="checked"
      >
        <Checkbox>
          {t('templates.makePublic')}
        </Checkbox>
      </Form.Item>
    </Form>
  );

  return (
    <Modal
      title={t('templates.modalTitle')}
      open={visible}
      onCancel={onClose}
      width={800}
      footer={
        activeTab === 'save' ? [
          <Button key="cancel" onClick={() => {
            setActiveTab('select');
            setEditingTemplate(null);
            form.resetFields();
          }}>
            {t('common.cancel')}
          </Button>,
          <Button
            key="save"
            type="primary"
            icon={<SaveOutlined />}
            loading={loading}
            onClick={() => editingTemplate ? handleUpdateTemplate(editingTemplate.id) : handleSaveTemplate()}
          >
            {editingTemplate ? t('templates.update') : t('templates.save')}
          </Button>
        ] : [
          <Button key="close" onClick={onClose}>
            {t('common.close')}
          </Button>
        ]
      }
    >
      {activeTab === 'select' ? (
        <>
          <div style={{ marginBottom: 16 }}>
            <Space>
              {examData && (
                <Button
                  icon={<PlusOutlined />}
                  onClick={() => setActiveTab('save')}
                >
                  {t('templates.saveCurrentAsTemplate')}
                </Button>
              )}
            </Space>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: 50 }}>
              <Spin />
            </div>
          ) : templates.length === 0 ? (
            <Empty
              description={t('templates.noTemplates')}
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            >
              {examData && (
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={() => setActiveTab('save')}
                >
                  {t('templates.createFirst')}
                </Button>
              )}
            </Empty>
          ) : (
            <Row gutter={[16, 16]}>
              {templates.map(template => (
                <Col xs={24} sm={12} lg={8} key={template.id}>
                  {renderTemplateCard(template)}
                </Col>
              ))}
            </Row>
          )}
        </>
      ) : (
        renderSaveForm()
      )}
    </Modal>
  );
};

export default ExamTemplateModal;