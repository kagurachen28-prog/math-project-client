import React, { useState, useEffect } from 'react';
import { Table, Button, Tag, Space, Modal, Form, Input, Select, InputNumber, Tabs, Switch, Tooltip, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, CopyOutlined, EyeOutlined, ShareAltOutlined, LockOutlined, GlobalOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../i18n'; 
import ExamPermissionModal from './ExamPermissionModal';
import { 
  hasExamPermission, 
  getExams, 
  getExamById, 
  createExam, 
  updateExam, 
  deleteExam
} from '../api/examService';

const { Option } = Select;
const { TabPane } = Tabs;

const ExamsManager = () => {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('mock'); // Changed from 'official' to 'mock'
  const [competitions, setCompetitions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);
  const [permissionModalVisible, setPermissionModalVisible] = useState(false);
  const [selectedExam, setSelectedExam] = useState(null);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [examPermissions, setExamPermissions] = useState({});
  const [exams, setExams] = useState({
    official: [],
    mock: [],
    aiGenerated: []
  });
  const [createForm] = Form.useForm();
  const [editForm] = Form.useForm();
  
  // Fetch user info
  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        // Get user ID from localStorage or your auth service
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
        // Continue without user info
      }
    };
    
    fetchUserInfo();
  }, []);
  
  // Fetch competitions for select dropdown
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
  
  // Fetch exams when tab changes
  useEffect(() => {
    fetchExams(activeTab);
    
    // Also fetch available users for sharing (only needed for non-official exams)
    if (activeTab !== 'official') {
      fetchAvailableUsers();
    }
  }, [activeTab]);
  
  const fetchExams = async (examType) => {
    setLoading(true);
    
    try {
      // Convert from UI type to API type
      const apiExamType = examType === 'aiGenerated' ? 'ai_generated' : examType;
      
      // Use the new unified examService instead of axios
      const data = await getExams({
        type: apiExamType,
        user_id: user?.id, // Filter by user for non-official exams
        forceRefresh: true // Force a fresh fetch
      });
      
      setExams(prev => ({
        ...prev,
        [examType]: data
      }));
      
      // Pre-check permissions for loaded exams
      if (user) {
        prefetchExamPermissions(data, apiExamType);
      }
    } catch (error) {
      console.error(`Error fetching ${examType} exams:`, error);
      message.error(t('exams.fetchError'));
    } finally {
      setLoading(false);
    }
  };
  
  // Prefetch permissions for all exams to avoid checking per-row
  const prefetchExamPermissions = async (examsList, type) => {
    const permissions = {};
    
    for (const exam of examsList) {
      const examWithType = { ...exam, type };
      try {
        const canEdit = await hasExamPermission(examWithType, 'edit', user);
        const canDelete = await hasExamPermission(examWithType, 'delete', user);
        const canShare = await hasExamPermission(examWithType, 'share', user);
        
        permissions[exam.id] = { edit: canEdit, delete: canDelete, share: canShare };
      } catch (error) {
        console.error(`Error checking permissions for exam ${exam.id}:`, error);
        permissions[exam.id] = { edit: false, delete: false, share: false };
      }
    }
    
    setExamPermissions(prev => ({
      ...prev,
      ...permissions
    }));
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
  
  const handleTabChange = (key) => {
    setActiveTab(key);
  };
  
  const handleCreate = async () => {
    try {
      const values = await createForm.validateFields();
      setLoading(true);
      
      // Convert the UI tab type to API type
      const examType = activeTab === 'aiGenerated' ? 'ai_generated' : activeTab;
      
      // Add the exam type to the data
      const examData = {
        ...values,
        type: examType,
        user_id: user?.id
      };
      
      // Use the new unified createExam method
      const createdExam = await createExam(examData);
      
      message.success(t('exams.createSuccess'));
      
      // Update the exams list
      setExams(prev => ({
        ...prev,
        [activeTab]: [...prev[activeTab], createdExam]
      }));
      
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
      
      // Convert the UI tab type to API type
      const examType = activeTab === 'aiGenerated' ? 'ai_generated' : activeTab;
      
      // Add the exam type to the data
      const examData = {
        ...values,
        type: examType,
        id: selectedExam.id
      };
      
      // Use the new unified updateExam method
      const updatedExam = await updateExam(selectedExam.id, examData);
      
      message.success(t('exams.updateSuccess'));
      
      // Update the exams list
      setExams(prev => ({
        ...prev,
        [activeTab]: prev[activeTab].map(exam => 
          exam.id === selectedExam.id ? updatedExam : exam
        )
      }));
      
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
      
      // Convert the UI tab type to API type
      const examType = activeTab === 'aiGenerated' ? 'ai_generated' : activeTab;
      
      // Use the new unified deleteExam method
      await deleteExam(selectedExam.id, examType);
      
      message.success(t('exams.deleteSuccess'));
      
      // Update the exams list
      setExams(prev => ({
        ...prev,
        [activeTab]: prev[activeTab].filter(exam => exam.id !== selectedExam.id)
      }));
      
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
      
      // Convert the UI tab type to API type
      const examType = activeTab === 'aiGenerated' ? 'ai_generated' : activeTab;
      
      // Get the full exam data with all fields
      const fullExamData = await getExamById(exam.id, examType, { forceRefresh: true });
      
      // Set the form values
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
      type: activeTab === 'aiGenerated' ? 'ai_generated' : activeTab
    });
    setPermissionModalVisible(true);
  };
  
  const handlePermissionChanged = () => {
    // Refresh the exam list to update visibility states
    fetchExams(activeTab);
  };
  
  const handleViewExam = (exam) => {
    const examType = activeTab === 'aiGenerated' ? 'ai-generated' : activeTab;
    navigate(`/exams/${examType}/${exam.id}`);
  };
  
  const handleDuplicateExam = async (exam) => {
    try {
      setLoading(true);
      
      // Convert the UI tab type to API type
      const examType = activeTab === 'aiGenerated' ? 'ai_generated' : activeTab;
      
      // Get full exam details
      const fullExam = await getExamById(exam.id, examType);
      
      // Create a duplicate with a new title
      const duplicateData = {
        ...fullExam,
        title: `${fullExam.title} (${t('exams.copy')})`,
        user_id: user?.id,
        type: examType
      };
      
      // Remove the ID so a new one is created
      delete duplicateData.id;
      
      // Use the unified createExam method
      const createdExam = await createExam(duplicateData);
      
      message.success(t('exams.duplicateSuccess'));
      
      // Update the exams list
      setExams(prev => ({
        ...prev,
        [activeTab]: [...prev[activeTab], createdExam]
      }));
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
  
  // Common columns for all exam types
  const getCommonColumns = () => [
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
    }
  ];
  
  // Official exam specific columns
  const getOfficialColumns = () => [
    ...getCommonColumns(),
    {
      title: t('exams.paperType'),
      dataIndex: 'paper_type',
      key: 'paper_type',
    },
    {
      title: t('exams.actions'),
      key: 'action',
      render: (_, record) => (
        <Space size="small">
          {user?.roles?.includes('admin') && (
            <>
              <Tooltip title={t('exams.edit')}>
                <Button 
                  type="primary" 
                  size="small" 
                  icon={<EditOutlined />} 
                  onClick={() => handleOpenEditModal(record)} 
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
          
          {user && (
            <Tooltip title={t('exams.duplicate')}>
              <Button 
                type="default" 
                size="small" 
                icon={<CopyOutlined />} 
                onClick={() => handleDuplicateExam(record)} 
              />
            </Tooltip>
          )}
        </Space>
      ),
    }
  ];
  
  // Mock exam specific columns with permission control
  const getMockColumns = () => [
    ...getCommonColumns(),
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
              <Tooltip title={t('exams.edit')}>
                <Button 
                  type="primary" 
                  size="small" 
                  icon={<EditOutlined />} 
                  onClick={() => handleOpenEditModal(record)} 
                />
              </Tooltip>
            )}
            
            {(isOwner || isAdmin) && (
              <Tooltip title={t('exams.delete')}>
                <Button 
                  type="primary" 
                  danger
                  size="small" 
                  icon={<DeleteOutlined />} 
                  onClick={() => handleOpenDeleteConfirm(record)} 
                />
              </Tooltip>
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
  
  // AI-generated exam specific columns with permission control
  const getAIGeneratedColumns = () => [
    ...getCommonColumns(),
    {
      title: t('exams.model'),
      dataIndex: 'model_version',
      key: 'model_version',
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
              <Tooltip title={t('exams.edit')}>
                <Button 
                  type="primary" 
                  size="small" 
                  icon={<EditOutlined />} 
                  onClick={() => handleOpenEditModal(record)} 
                />
              </Tooltip>
            )}
            
            {(isOwner || isAdmin) && (
              <Tooltip title={t('exams.delete')}>
                <Button 
                  type="primary" 
                  danger
                  size="small" 
                  icon={<DeleteOutlined />} 
                  onClick={() => handleOpenDeleteConfirm(record)} 
                />
              </Tooltip>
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
  
  const renderExamForm = (form, isEdit = false) => {
    // Common form fields for all exam types
    const commonFields = (
      <>
        <Form.Item name="competition_id" label={t('exams.competition')} rules={[{ required: true }]}>
          <Select placeholder={t('exams.selectCompetition')}>
            {competitions.map(comp => (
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
      </>
    );
    
    // Official exam specific fields
    if (activeTab === 'official') {
      return (
        <>
          {commonFields}
          <Form.Item name="paper_type" label={t('exams.paperType')} rules={[{ required: true }]}>
            <Input placeholder="A, B, ..." />
          </Form.Item>
        </>
      );
    }
    
    // Mock exam specific fields
    if (activeTab === 'mock') {
      return (
        <>
          {commonFields}
          <Form.Item name="is_public" label={t('exams.visibility')} valuePropName="checked">
            <Switch checkedChildren={t('exams.public')} unCheckedChildren={t('exams.private')} />
          </Form.Item>
        </>
      );
    }
    
    // AI-generated exam specific fields
    return (
      <>
        {commonFields}
        <Form.Item name="prompt" label={t('exams.aiPrompt')}>
          <Input.TextArea rows={4} />
        </Form.Item>
        
        <Form.Item name="model_version" label={t('exams.aiModel')}>
          <Input placeholder="GPT-4" />
        </Form.Item>
        
        <Form.Item name="is_public" label={t('exams.visibility')} valuePropName="checked">
          <Switch checkedChildren={t('exams.public')} unCheckedChildren={t('exams.private')} />
        </Form.Item>
      </>
    );
  };
  
  return (
    <div className="exams-manager">
      <Tabs activeKey={activeTab} onChange={handleTabChange}>
        {/* Official exams tab removed as requested */}
        
        <TabPane tab={t('exams.mockExams')} key="mock">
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
            columns={getMockColumns()} 
            dataSource={exams.mock} 
            rowKey="id"
            loading={loading && activeTab === 'mock'}
          />
        </TabPane>
        
        <TabPane tab={t('exams.aiGeneratedExams')} key="aiGenerated">
          <div style={{ marginBottom: 16 }}>
            {user && (
              <Button 
                type="primary" 
                icon={<PlusOutlined />} 
                onClick={handleOpenCreateModal}
              >
                {t('exams.createAI')}
              </Button>
            )}
          </div>
          
          <Table 
            columns={getAIGeneratedColumns()} 
            dataSource={exams.aiGenerated} 
            rowKey="id"
            loading={loading && activeTab === 'aiGenerated'}
          />
        </TabPane>
      </Tabs>
      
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
            type="primary" 
            onClick={handleCreate}
            loading={loading}
          >
            {t('common.create')}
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
          {renderExamForm(createForm, false)}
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
          {renderExamForm(editForm, true)}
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

export default ExamsManager;