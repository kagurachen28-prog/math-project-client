import React, { useState, useEffect } from 'react';
import { 
  Button, Table, Space, Modal, Form, Input, Select, message, Tooltip,
  Tag, InputNumber, Switch
} from 'antd';
import { 
  PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined,
  CopyOutlined, BuildOutlined, TrophyOutlined, BarChartOutlined,
  ShareAltOutlined, GlobalOutlined, LockOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import * as examService from '../api/examService';
import ExamPermissionModal from './ExamPermissionModal';
import { useI18n } from '../i18n';

const { Option } = Select;

const MockTestsPage = () => {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [competitions, setCompetitions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);
  const [permissionModalVisible, setPermissionModalVisible] = useState(false);
  const [selectedExam, setSelectedExam] = useState(null);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [examPermissions, setExamPermissions] = useState({});
  const [exams, setExams] = useState([]);
  const [createForm] = Form.useForm();
  const [editForm] = Form.useForm();

  // Function definitions
  const fetchExams = async () => {
    setLoading(true);
    
    try {
      const data = await examService.getExams({
        type: 'mock',
        user_id: user?.id,
        forceRefresh: true
      });
      
      setExams(data || []);
      
      if (user) {
        prefetchExamPermissions(data || []);
      }
    } catch (error) {
      console.error('Error fetching mock exams:', error);
      message.error(t('exams.fetchError'));
      setExams([]);
    } finally {
      setLoading(false);
    }
  };

  const prefetchExamPermissions = async (examsList) => {
    const permissions = {};
    
    for (const exam of examsList) {
      const examWithType = { ...exam, type: 'mock' };
      try {
        const canEdit = await examService.hasExamPermission(examWithType, 'edit', user);
        const canDelete = await examService.hasExamPermission(examWithType, 'delete', user);
        const canShare = await examService.hasExamPermission(examWithType, 'share', user);
        
        permissions[exam.id] = { edit: canEdit, delete: canDelete, share: canShare };
      } catch (error) {
        console.error(`Error checking permissions for exam ${exam.id}:`, error);
        permissions[exam.id] = { edit: false, delete: false, share: false };
      }
    }
    
    setExamPermissions(permissions);
  };

  const fetchAvailableUsers = async () => {
    try {
      const response = await fetch('/api/users');
      const data = await response.json();
      setAvailableUsers(data);
    } catch (error) {
      console.error('Error fetching available users:', error);
    }
  };

  // Effects
  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const userId = localStorage.getItem('user_id');
        const userRoles = JSON.parse(localStorage.getItem('user_roles') || '[]');
        
        if (userId) {
          setUser({
            id: userId,
            roles: userRoles
          });
        }
      } catch (error) {
        console.error('Error fetching user info:', error);
      }
    };
    
    fetchUserInfo();
  }, []);

  useEffect(() => {
    const fetchCompetitions = async () => {
      try {
        const response = await fetch('/api/competitions');
        const data = await response.json();
        setCompetitions(data);
      } catch (error) {
        console.error('Error fetching competitions:', error);
      }
    };
    
    fetchCompetitions();
  }, []);

  useEffect(() => {
    if (user) {
      fetchExams();
      fetchAvailableUsers();
    }
  }, [user]);

  // Handler functions
  const handleCreate = async () => {
    try {
      const values = await createForm.validateFields();
      setLoading(true);
      
      const examData = {
        ...values,
        type: 'mock',
        user_id: user?.id
      };
      
      const createdExam = await examService.createExam(examData);
      
      message.success(t('exams.createSuccess'));
      
      setExams(prev => [...prev, createdExam]);
      
      setCreateModalVisible(false);
      createForm.resetFields();
    } catch (error) {
      console.error('Error creating exam:', error);
      message.error(t('exams.createError'));
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async () => {
    try {
      const values = await editForm.validateFields();
      setLoading(true);
      
      const examData = {
        ...values,
        type: 'mock',
        id: selectedExam.id
      };
      
      const updatedExam = await examService.updateExam(selectedExam.id, examData);
      
      message.success(t('exams.updateSuccess'));
      
      setExams(prev => prev.map(exam => 
        exam.id === selectedExam.id ? updatedExam : exam
      ));
      
      setEditModalVisible(false);
      setSelectedExam(null);
    } catch (error) {
      console.error('Error updating exam:', error);
      message.error(t('exams.updateError'));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedExam) return;
    
    try {
      setLoading(true);
      
      await examService.deleteExam(selectedExam.id, 'mock');
      
      message.success(t('exams.deleteSuccess'));
      
      setExams(prev => prev.filter(exam => exam.id !== selectedExam.id));
      
      setDeleteConfirmVisible(false);
      setSelectedExam(null);
    } catch (error) {
      console.error('Error deleting exam:', error);
      message.error(t('exams.deleteError'));
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreateModal = () => {
    setSelectedExam(null);
    createForm.resetFields();
    createForm.setFieldsValue({
      year: new Date().getFullYear(),
      is_public: false
    });
    setCreateModalVisible(true);
  };

  const handleOpenEditModal = async (exam) => {
    setSelectedExam(exam);
    
    try {
      setLoading(true);
      
      const fullExamData = await examService.getExamById(exam.id, 'mock', { forceRefresh: true });
      
      editForm.setFieldsValue({
        ...fullExamData,
        competition_id: fullExamData.competition_id,
        is_public: fullExamData.is_public || false
      });
      
      setEditModalVisible(true);
    } catch (error) {
      console.error('Error fetching exam details:', error);
      message.error(t('exams.fetchError'));
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDeleteConfirm = (exam) => {
    setSelectedExam(exam);
    setDeleteConfirmVisible(true);
  };

  const handleShareExam = (exam) => {
    setSelectedExam({
      ...exam,
      type: 'mock'
    });
    setPermissionModalVisible(true);
  };

  const handlePermissionChanged = () => {
    fetchExams();
  };

  const handleViewExam = (exam) => {
    navigate(`/exams/mock/${exam.id}`);
  };

  const handleBuildExam = (exam) => {
    navigate(`/exams/builder/${exam.id}`);
  };

  const handleViewAnalytics = (exam) => {
    navigate(`/exams/analytics/${exam.id}`);
  };

  const handleCreateAndBuild = async () => {
    try {
      const values = await createForm.validateFields();
      setLoading(true);
      
      const examData = {
        ...values,
        type: 'mock',
        user_id: user?.id
      };
      
      const createdExam = await examService.createExam(examData);
      
      message.success(t('exams.createSuccess'));
      navigate(`/exams/builder/${createdExam.id}`);
      
      setCreateModalVisible(false);
      createForm.resetFields();
    } catch (error) {
      console.error('Error creating exam:', error);
      message.error(t('exams.createError'));
    } finally {
      setLoading(false);
    }
  };

  const handleDuplicateExam = async (exam) => {
    try {
      setLoading(true);
      
      const fullExam = await examService.getExamById(exam.id, 'mock');
      
      const duplicateData = {
        ...fullExam,
        title: `${fullExam.title} (${t('exams.copy')})`,
        user_id: user?.id,
        type: 'mock'
      };
      
      delete duplicateData.id;
      
      const createdExam = await examService.createExam(duplicateData);
      
      message.success(t('exams.duplicateSuccess'));
      
      setExams(prev => [...prev, createdExam]);
    } catch (error) {
      console.error('Error duplicating exam:', error);
      message.error(t('exams.duplicateError'));
    } finally {
      setLoading(false);
    }
  };

  const getCurrentYear = () => {
    return new Date().getFullYear();
  };

  // Column definitions
  const columns = [
    {
      title: t('exams.title'),
      dataIndex: 'title',
      key: 'title',
      render: (text, record) => (
        <Button type="link" onClick={() => handleViewExam(record)}>
          {text}
        </Button>
      )
    },
    {
      title: t('exams.competition'),
      dataIndex: 'competition_name',
      key: 'competition_name',
    },
    {
      title: t('exams.year'),
      dataIndex: 'year',
      key: 'year',
      sorter: (a, b) => a.year - b.year,
    },
    {
      title: t('exams.questionCount'),
      dataIndex: 'question_count',
      key: 'question_count',
    },
    {
      title: t('exams.duration'),
      dataIndex: 'duration_minutes',
      key: 'duration_minutes',
      render: (text) => `${text} ${t('exams.minutes')}`
    },
    {
      title: t('exams.creator'),
      dataIndex: 'creator_name',
      key: 'creator_name',
    },
    {
      title: t('exams.visibility'),
      dataIndex: 'is_public',
      key: 'is_public',
      render: (isPublic) => (
        <Tag color={isPublic ? 'green' : 'orange'} icon={isPublic ? <GlobalOutlined /> : <LockOutlined />}>
          {isPublic ? t('exams.public') : t('exams.private')}
        </Tag>
      )
    },
    {
      title: t('exams.actions'),
      key: 'action',
      render: (_, record) => {
        const permissions = examPermissions[record.id] || { edit: false, delete: false, share: false };
        const isOwner = user?.id === record.user_id;
        const isAdmin = user?.roles?.includes('admin');
        
        return (
          <Space size="small">
            {(permissions.edit || isOwner || isAdmin) && (
              <>
                <Tooltip title={t('exams.build')}>
                  <Button 
                    type="primary" 
                    size="small" 
                    icon={<BuildOutlined />} 
                    onClick={() => handleBuildExam(record)} 
                  />
                </Tooltip>
                <Tooltip title={t('exams.edit')}>
                  <Button 
                    type="default" 
                    size="small" 
                    icon={<EditOutlined />} 
                    onClick={() => handleOpenEditModal(record)} 
                  />
                </Tooltip>
              </>
            )}
            
            {(isOwner || isAdmin) && (
              <>
                <Tooltip title={t('exams.analytics')}>
                  <Button 
                    type="default" 
                    size="small" 
                    icon={<BarChartOutlined />} 
                    onClick={() => handleViewAnalytics(record)} 
                  />
                </Tooltip>
                <Tooltip title={t('exams.delete')}>
                  <Button 
                    type="primary" 
                    danger
                    size="small" 
                    icon={<DeleteOutlined />} 
                    onClick={() => handleOpenDeleteConfirm(record)} 
                  />
                </Tooltip>
              </>
            )}
            
            <Tooltip title={t('exams.view')}>
              <Button 
                type="default" 
                size="small" 
                icon={<EyeOutlined />} 
                onClick={() => handleViewExam(record)} 
              />
            </Tooltip>
            
            {(isOwner || isAdmin) && (
              <Tooltip title={t('exams.duplicate')}>
                <Button 
                  type="default" 
                  size="small" 
                  icon={<CopyOutlined />} 
                  onClick={() => handleDuplicateExam(record)} 
                />
              </Tooltip>
            )}
            
            {(permissions.share || isOwner || isAdmin) && (
              <Tooltip title={t('exams.permissions.share')}>
                <Button 
                  type="default" 
                  size="small" 
                  icon={<ShareAltOutlined />} 
                  onClick={() => handleShareExam(record)} 
                />
              </Tooltip>
            )}
          </Space>
        );
      },
    }
  ];

  const renderExamForm = (form) => (
    <>
      <Form.Item name="competition_id" label={t('exams.competition')} rules={[{ required: true }]}>
        <Select placeholder={t('exams.selectCompetition')}>
          {competitions && Array.isArray(competitions) && competitions.map(comp => (
            <Option key={comp.id} value={comp.id}>{comp.name}</Option>
          ))}
        </Select>
      </Form.Item>
      
      <Form.Item name="year" label={t('exams.year')} rules={[{ required: true }]}>
        <InputNumber min={2000} max={2100} defaultValue={getCurrentYear()} />
      </Form.Item>
      
      <Form.Item name="title" label={t('exams.title')} rules={[{ required: true }]}>
        <Input />
      </Form.Item>
      
      <Form.Item name="duration_minutes" label={t('exams.duration')} rules={[{ required: true }]}>
        <InputNumber min={1} addonAfter={t('exams.minutes')} />
      </Form.Item>
      
      <Form.Item name="description" label={t('exams.description')}>
        <Input.TextArea rows={4} />
      </Form.Item>
      
      <Form.Item name="is_public" label={t('exams.visibility')} valuePropName="checked">
        <Switch checkedChildren={t('exams.public')} unCheckedChildren={t('exams.private')} />
      </Form.Item>
    </>
  );

  return (
    <div className="mock-tests-page">
      <h1>{t('menu.mockTests')}</h1>
      
      <div style={{ marginBottom: 16 }}>
        {user && (
          <Button 
            type="primary" 
            icon={<PlusOutlined />} 
            onClick={handleOpenCreateModal}
          >
            {t('exams.createMock')}
          </Button>
        )}
      </div>
      
      <Table 
        columns={columns} 
        dataSource={exams} 
        rowKey="id"
        loading={loading}
      />
      
      {/* Create Exam Modal */}
      <Modal
        title={t('exams.createExam')}
        open={createModalVisible}
        onCancel={() => setCreateModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setCreateModalVisible(false)}>
            {t('common.cancel')}
          </Button>,
          <Button 
            key="create" 
            onClick={handleCreate}
            loading={loading}
          >
            {t('common.create')}
          </Button>,
          <Button 
            key="createAndBuild" 
            type="primary" 
            icon={<BuildOutlined />}
            onClick={handleCreateAndBuild}
            loading={loading}
          >
            {t('exams.createAndBuild')}
          </Button>
        ]}
      >
        <Form
          form={createForm}
          layout="vertical"
          initialValues={{
            year: getCurrentYear(),
            is_public: false,
            duration_minutes: 75
          }}
        >
          {renderExamForm(createForm)}
        </Form>
      </Modal>
      
      {/* Edit Exam Modal */}
      <Modal
        title={t('exams.editExam')}
        open={editModalVisible}
        onCancel={() => setEditModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setEditModalVisible(false)}>
            {t('common.cancel')}
          </Button>,
          <Button 
            key="save" 
            type="primary" 
            onClick={handleEdit}
            loading={loading}
          >
            {t('common.save')}
          </Button>
        ]}
      >
        <Form
          form={editForm}
          layout="vertical"
        >
          {renderExamForm(editForm)}
        </Form>
      </Modal>
      
      {/* Delete Confirmation Modal */}
      <Modal
        title={t('exams.confirmDelete.title')}
        open={deleteConfirmVisible}
        onCancel={() => setDeleteConfirmVisible(false)}
        onOk={handleDelete}
        okText={t('common.delete')}
        okType="danger"
        cancelText={t('common.cancel')}
        confirmLoading={loading}
      >
        <p>{t('exams.confirmDelete.content')}</p>
        {selectedExam && (
          <p><strong>{selectedExam.title}</strong></p>
        )}
      </Modal>
      
      {/* Exam Permission Modal */}
      {selectedExam && (
        <ExamPermissionModal
          visible={permissionModalVisible}
          exam={selectedExam}
          onClose={() => setPermissionModalVisible(false)}
          onPermissionChanged={handlePermissionChanged}
          availableUsers={availableUsers}
        />
      )}
    </div>
  );
};

export default MockTestsPage;