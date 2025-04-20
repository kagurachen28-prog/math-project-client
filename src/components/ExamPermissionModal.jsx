import React, { useState, useEffect } from 'react';
import { Modal, Form, Select, Button, Table, Tag, Switch, Input, message, Space } from 'antd';
import { PlusOutlined, DeleteOutlined, UserOutlined, LockOutlined, GlobalOutlined } from '@ant-design/icons';
import { getExamSharing, shareExam, updateExamVisibility } from '../api/examService';
import { useI18n } from '../i18n';

const { Option } = Select;

/**
 * Modal component for managing exam permissions and sharing
 */
const ExamPermissionModal = ({ 
  visible, 
  exam, 
  onClose, 
  onPermissionChanged,
  availableUsers = []
}) => {
  const { t } = useI18n();
  const [form] = Form.useForm();
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [sharedUsers, setSharedUsers] = useState([]);
  const [isPublic, setIsPublic] = useState(false);
  const [loading, setLoading] = useState(false);

  // Load shared users when modal opens
  useEffect(() => {
    if (visible && exam) {
      setIsPublic(exam.is_public || false);
      fetchSharedUsers();
    }
  }, [visible, exam]);

  const fetchSharedUsers = async () => {
    if (!exam) return;
    
    setLoadingUsers(true);
    try {
      const sharingData = await getExamSharing(exam.id, exam.type);
      setSharedUsers(sharingData);
    } catch (error) {
      console.error('Failed to fetch sharing info:', error);
      message.error(t('exams.permissions.errorFetchingSharing'));
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleAddUser = async () => {
    try {
      const values = await form.validateFields();
      
      // Check if user is already in the list
      if (sharedUsers.some(user => user.user_id === values.user_id)) {
        message.warning(t('exams.permissions.userAlreadyAdded'));
        return;
      }
      
      setLoading(true);
      
      // Add to local state first for immediate feedback
      const newUser = {
        user_id: values.user_id,
        user_name: availableUsers.find(u => u.id === values.user_id)?.name || values.user_id,
        permissions: values.permissions
      };
      
      const updatedUsers = [...sharedUsers, newUser];
      
      // Call API to update
      await shareExam(exam.id, exam.type, [{
        user_id: values.user_id,
        permissions: values.permissions
      }]);
      
      // Update the UI
      setSharedUsers(updatedUsers);
      message.success(t('exams.permissions.userAddedSuccess'));
      
      // Reset form
      form.resetFields();
    } catch (error) {
      console.error('Failed to add user:', error);
      message.error(t('exams.permissions.errorAddingUser'));
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveUser = async (userId) => {
    try {
      setLoading(true);
      
      // Remove from local state first for immediate feedback
      const updatedUsers = sharedUsers.filter(user => user.user_id !== userId);
      
      // Call API to update (sending empty permissions array removes the user)
      await shareExam(exam.id, exam.type, [{
        user_id: userId,
        permissions: []
      }]);
      
      // Update the UI
      setSharedUsers(updatedUsers);
      message.success(t('exams.permissions.userRemovedSuccess'));
    } catch (error) {
      console.error('Failed to remove user:', error);
      message.error(t('exams.permissions.errorRemovingUser'));
      // Revert local state
      fetchSharedUsers();
    } finally {
      setLoading(false);
    }
  };

  const handleVisibilityChange = async (newPublicState) => {
    try {
      setLoading(true);
      
      // Update locally first for immediate feedback
      setIsPublic(newPublicState);
      
      // Call API to update visibility
      await updateExamVisibility(exam.id, exam.type, newPublicState);
      
      message.success(
        newPublicState 
          ? t('exams.permissions.examMadePublic') 
          : t('exams.permissions.examMadePrivate')
      );
      
      // Notify parent component that permissions have changed
      if (onPermissionChanged) {
        onPermissionChanged();
      }
    } catch (error) {
      console.error('Failed to update visibility:', error);
      message.error(t('exams.permissions.errorUpdatingVisibility'));
      // Revert local state
      setIsPublic(!newPublicState);
    } finally {
      setLoading(false);
    }
  };

  const handleModalClose = () => {
    if (onClose) {
      onClose();
    }
    // Notify parent component that permissions might have changed
    if (onPermissionChanged) {
      onPermissionChanged();
    }
  };

  const columns = [
    {
      title: t('exams.permissions.userName'),
      dataIndex: 'user_name',
      key: 'user_name',
    },
    {
      title: t('exams.permissions.userPermissions'),
      dataIndex: 'permissions',
      key: 'permissions',
      render: (permissions) => (
        <>
          {permissions.includes('view') && (
            <Tag color="blue">{t('exams.permissions.view')}</Tag>
          )}
          {permissions.includes('edit') && (
            <Tag color="green">{t('exams.permissions.edit')}</Tag>
          )}
          {permissions.includes('share') && (
            <Tag color="purple">{t('exams.permissions.share')}</Tag>
          )}
        </>
      ),
    },
    {
      title: t('common.actions'),
      key: 'actions',
      render: (_, record) => (
        <Button 
          type="text" 
          danger 
          icon={<DeleteOutlined />}
          onClick={() => handleRemoveUser(record.user_id)}
          disabled={loading}
        />
      ),
    },
  ];

  return (
    <Modal
      title={t('exams.permissions.modalTitle')}
      open={visible}
      onCancel={handleModalClose}
      footer={[
        <Button key="close" onClick={handleModalClose}>
          {t('common.close')}
        </Button>
      ]}
      width={600}
    >
      <div className="visibility-section" style={{ marginBottom: 24 }}>
        <h3>{t('exams.permissions.visibilityTitle')}</h3>
        <Space>
          <Switch
            checked={isPublic}
            onChange={handleVisibilityChange}
            disabled={loading}
          />
          <span>
            {isPublic ? (
              <><GlobalOutlined style={{ marginRight: 8 }} />{t('exams.permissions.public')}</>
            ) : (
              <><LockOutlined style={{ marginRight: 8 }} />{t('exams.permissions.private')}</>
            )}
          </span>
        </Space>
        <p className="description">
          {isPublic 
            ? t('exams.permissions.publicDescription') 
            : t('exams.permissions.privateDescription')}
        </p>
      </div>

      <div className="share-section">
        <h3>{t('exams.permissions.shareWithUsers')}</h3>
        
        <Form
          form={form}
          layout="inline"
          style={{ marginBottom: 16 }}
        >
          <Form.Item
            name="user_id"
            rules={[{ required: true, message: t('exams.permissions.selectUserRequired') }]}
            style={{ width: '40%' }}
          >
            <Select
              placeholder={t('exams.permissions.selectUser')}
              showSearch
              filterOption={(input, option) =>
                option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
              }
            >
              {availableUsers.map(user => (
                <Option key={user.id} value={user.id}>{user.name}</Option>
              ))}
            </Select>
          </Form.Item>
          
          <Form.Item
            name="permissions"
            initialValue={['view']}
            style={{ width: '40%' }}
          >
            <Select
              mode="multiple"
              placeholder={t('exams.permissions.selectPermissions')}
            >
              <Option value="view">{t('exams.permissions.view')}</Option>
              <Option value="edit">{t('exams.permissions.edit')}</Option>
              <Option value="share">{t('exams.permissions.share')}</Option>
            </Select>
          </Form.Item>
          
          <Form.Item>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAddUser}
              loading={loading}
            >
              {t('exams.permissions.addUser')}
            </Button>
          </Form.Item>
        </Form>
        
        <Table
          columns={columns}
          dataSource={sharedUsers}
          rowKey="user_id"
          pagination={false}
          loading={loadingUsers}
          locale={{ emptyText: t('exams.permissions.noSharedUsers') }}
        />
      </div>
    </Modal>
  );
};

export default ExamPermissionModal;