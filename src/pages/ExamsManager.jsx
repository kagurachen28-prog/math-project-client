import React, { useState, useEffect } from 'react';
import { 
  Button, Table, Space, Modal, Form, Input, Select, message, Dropdown,
  Tabs, Tag, Tooltip, InputNumber, Switch, Menu, Alert, Slider 
} from 'antd';
import { 
  PlusOutlined, EditOutlined, DeleteOutlined, EllipsisOutlined, 
  ShareAltOutlined, GlobalOutlined, LockOutlined, EyeOutlined,
  CopyOutlined, BuildOutlined, TrophyOutlined, BarChartOutlined,
  DashboardOutlined, RobotOutlined, DownOutlined 
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import * as examService from '../api/examService';
import ExamPermissionModal from '../components/ExamPermissionModal';
import { useI18n } from '../i18n';

const { Option } = Select;

const ExamsManager = () => {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('aiGenerated');
  const [competitions, setCompetitions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);
  const [permissionModalVisible, setPermissionModalVisible] = useState(false);
  const [selectedExam, setSelectedExam] = useState(null);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [examPermissions, setExamPermissions] = useState({});
  const [pastPapers, setPastPapers] = useState([]);
  const [competitionRules, setCompetitionRules] = useState([]);
  const [aiGenerateModalVisible, setAiGenerateModalVisible] = useState(false);
  const [selectedRule, setSelectedRule] = useState(null);
  const [exams, setExams] = useState({
    official: [],
    aiGenerated: []
  });
  const [editForm] = Form.useForm();
  const [aiGenerateForm] = Form.useForm();

  // Function definitions first
  const fetchExams = async (examType) => {
    setLoading(true);
    
    try {
      const apiExamType = examType === 'aiGenerated' ? 'ai_generated' : examType;
      
      const data = await examService.getExams({
        type: apiExamType,
        user_id: user?.id,
        forceRefresh: true
      });
      
      setExams(prev => ({
        ...prev,
        [examType]: data
      }));
      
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

  const prefetchExamPermissions = async (examsList, type) => {
    const permissions = {};
    
    for (const exam of examsList) {
      const examWithType = { ...exam, type };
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

  const fetchPastPapers = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/past-papers/papers/list', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      // Ensure data is an array
      if (Array.isArray(data)) {
        setPastPapers(data);
      } else if (data && Array.isArray(data.papers)) {
        // Handle case where data might be wrapped in an object
        setPastPapers(data.papers);
      } else {
        console.error('Past papers response is not in expected format:', data);
        setPastPapers([]);
      }
    } catch (error) {
      console.error('Error fetching past papers:', error);
      message.error(t('pastPapers.fetchError'));
      setPastPapers([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCompetitionRules = async () => {
    try {
      const response = await fetch('/api/exam-ai-generator/competition-rules', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      // Ensure data is an array
      if (Array.isArray(data)) {
        setCompetitionRules(data);
      } else {
        console.error('Competition rules response is not an array:', data);
        setCompetitionRules([]);
      }
    } catch (error) {
      console.error('Error fetching competition rules:', error);
      setCompetitionRules([]);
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
    // 批量获取初始化数据，减少并发请求
    const fetchInitialData = async () => {
      try {
        // 并行获取竞赛列表和规则，减少串行请求时间
        const [competitionsResponse] = await Promise.all([
          fetch('/api/competitions'),
          fetchCompetitionRules() // 这个函数内部处理状态设置
        ]);
        
        const competitionsData = await competitionsResponse.json();
        setCompetitions(competitionsData);
      } catch (error) {
        console.error('Error fetching initial data:', error);
      }
    };
    
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (user) {
      fetchExams(activeTab);
      
      // 延迟加载用户列表，只有在需要时才获取
      // 避免在初始化时就获取用户列表
    }
  }, [activeTab, user]);

  // Handler functions
  const handleTabChange = (key) => {
    setActiveTab(key);
  };


  const handleEdit = async () => {
    try {
      const values = await editForm.validateFields();
      setLoading(true);
      
      const examType = activeTab === 'aiGenerated' ? 'ai_generated' : activeTab;
      const examData = {
        ...values,
        type: examType,
        id: selectedExam.id
      };
      
      const updatedExam = await examService.updateExam(selectedExam.id, examData);
      
      message.success(t('exams.updateSuccess'));
      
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
      
      const examType = activeTab === 'aiGenerated' ? 'ai_generated' : activeTab;
      await examService.deleteExam(selectedExam.id, examType);
      
      message.success(t('exams.deleteSuccess'));
      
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


  const handleOpenEditModal = async (exam) => {
    setSelectedExam(exam);
    
    try {
      setLoading(true);
      
      const examType = activeTab === 'aiGenerated' ? 'ai_generated' : activeTab;
      const fullExamData = await examService.getExamById(exam.id, examType, { forceRefresh: true });
      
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
    
    // 懒加载：只在打开分享模态框时才获取用户列表
    if (availableUsers.length === 0) {
      fetchAvailableUsers();
    }
    
    setPermissionModalVisible(true);
  };

  const handlePermissionChanged = () => {
    fetchExams(activeTab);
  };

  const handleViewExam = (exam) => {
    const examType = activeTab === 'aiGenerated' ? 'ai-generated' : activeTab;
    navigate(`/exams/${examType}/${exam.id}`);
  };

  const handleBuildExam = (exam) => {
    navigate(`/exams/builder/${exam.id}`);
  };

  const handleViewAnalytics = (exam) => {
    navigate(`/exams/analytics/${exam.id}`);
  };


  const handleDuplicateExam = async (exam) => {
    try {
      setLoading(true);
      
      const examType = activeTab === 'aiGenerated' ? 'ai_generated' : activeTab;
      const fullExam = await examService.getExamById(exam.id, examType);
      
      const duplicateData = {
        ...fullExam,
        title: `${fullExam.title} (${t('exams.copy')})`,
        user_id: user?.id,
        type: examType
      };
      
      delete duplicateData.id;
      
      const createdExam = await examService.createExam(duplicateData);
      
      message.success(t('exams.duplicateSuccess'));
      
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

  const handleAIGenerate = async () => {
    try {
      const values = await aiGenerateForm.validateFields();
      setLoading(true);
      
      const response = await fetch('/api/exam-ai-generator/generate', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          competitionRuleId: values.competitionRuleId,
          title: values.title,
          description: values.description,
          targetDifficulty: values.targetDifficulty,
          isPublic: values.isPublic || false
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        message.success(t('exams.aiGenerateSuccess'));
        setAiGenerateModalVisible(false);
        aiGenerateForm.resetFields();
        
        // Refresh AI generated exams
        if (activeTab === 'aiGenerated') {
          fetchExams('aiGenerated');
        }
        
        // Navigate to the exam
        navigate(`/exams/ai-generated/${result.exam.id}`);
      } else {
        message.error(result.message || t('exams.aiGenerateError'));
      }
    } catch (error) {
      console.error('Error generating AI exam:', error);
      message.error(t('exams.aiGenerateError'));
    } finally {
      setLoading(false);
    }
  };

  // Column definitions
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

  const getExamColumns = () => [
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

  const getAIGeneratedColumns = () => getExamColumns();

  const getPastPapersColumns = () => [
    {
      title: t('pastPapers.title'),
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: t('pastPapers.competition'),
      dataIndex: 'competition_name',
      key: 'competition_name',
    },
    {
      title: t('pastPapers.year'),
      dataIndex: 'year',
      key: 'year',
      sorter: (a, b) => a.year - b.year,
    },
    {
      title: t('pastPapers.paperType'),
      dataIndex: 'paper_type',
      key: 'paper_type',
    },
    {
      title: t('pastPapers.duration'),
      dataIndex: 'duration_minutes',
      key: 'duration_minutes',
      render: (text) => `${text} ${t('exams.minutes')}`
    },
    {
      title: t('pastPapers.actions'),
      key: 'action',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title={t('pastPapers.takeExam')}>
            <Button 
              type="primary" 
              size="small" 
              icon={<EditOutlined />} 
              onClick={() => navigate(`/past-papers/exam/${record.id}`)} 
            />
          </Tooltip>
          <Tooltip title={t('pastPapers.viewHistory')}>
            <Button 
              type="default" 
              size="small" 
              icon={<BarChartOutlined />} 
              onClick={() => navigate('/past-papers/history')} 
            />
          </Tooltip>
        </Space>
      ),
    }
  ];

  const renderExamForm = (form, isEdit = false) => {
    return (
      <>
        <Form.Item name="title" label={t('exams.title')} rules={[{ required: true }]}>
          <Input />
        </Form.Item>
        
        <Form.Item name="description" label={t('exams.description')}>
          <Input.TextArea rows={4} />
        </Form.Item>
        
        <Form.Item name="is_public" label={t('exams.visibility')} valuePropName="checked">
          <Switch checkedChildren={t('exams.public')} unCheckedChildren={t('exams.private')} />
        </Form.Item>
      </>
    );
  };

  return (
    <div className="exams-manager">
      <div style={{ marginBottom: 16, textAlign: 'right' }}>
        <Space>
          <Dropdown
            menu={{
              items: competitionRules && competitionRules.length > 0 
                ? competitionRules.map(rule => ({
                    key: rule.id,
                    label: `${rule.competition_abbreviation} - ${rule.rule_name}`,
                    onClick: () => {
                      setSelectedRule(rule);
                      aiGenerateForm.setFieldsValue({
                        competitionRuleId: rule.id,
                        title: `${rule.competition_abbreviation} ${rule.rule_name} - ${new Date().toLocaleDateString()}`
                      });
                      setAiGenerateModalVisible(true);
                    }
                  }))
                : [{
                    key: 'loading',
                    label: t('common.loading'),
                    disabled: true
                  }]
            }}
          >
            <Button type="primary" icon={<RobotOutlined />}>
              {t('exams.aiGenerator')} <DownOutlined />
            </Button>
          </Dropdown>
          <Button
            icon={<DashboardOutlined />}
            onClick={() => navigate('/welcome')}
          >
            {t('exams.viewDashboard')}
          </Button>
        </Space>
      </div>
      <Tabs 
        activeKey={activeTab} 
        onChange={handleTabChange}
        items={[
          {
            key: 'aiGenerated',
            label: t('exams.aiGeneratedExams'),
            children: (
              <>
                <div style={{ marginBottom: 16 }}>
            {user && (
              <Dropdown
                menu={{
                  items: competitionRules && competitionRules.length > 0 
                    ? competitionRules.map(rule => ({
                        key: rule.id,
                        label: `${rule.competition_abbreviation} - ${rule.rule_name}`,
                        onClick: () => {
                          setSelectedRule(rule);
                          aiGenerateForm.setFieldsValue({
                            competitionRuleId: rule.id,
                            title: `${rule.competition_abbreviation} ${rule.rule_name} - ${new Date().toLocaleDateString()}`
                          });
                          setAiGenerateModalVisible(true);
                        }
                      }))
                    : [{
                        key: 'loading',
                        label: t('common.loading'),
                        disabled: true
                      }]
                }}
              >
                <Button type="primary" icon={<RobotOutlined />}>
                  {t('exams.generateWithAI')} <DownOutlined />
                </Button>
              </Dropdown>
            )}
          </div>
          
                <Table 
                  columns={getAIGeneratedColumns()} 
                  dataSource={exams.aiGenerated} 
                  rowKey="id"
                  loading={loading && activeTab === 'aiGenerated'}
                />
              </>
            )
          }
        ]}
      />
      
      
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
      
      {/* AI Generate Exam Modal */}
      <Modal
        title={t('exams.aiGenerateTitle')}
        open={aiGenerateModalVisible}
        onCancel={() => {
          setAiGenerateModalVisible(false);
          setSelectedRule(null);
          aiGenerateForm.resetFields();
        }}
        footer={[
          <Button key="cancel" onClick={() => {
            setAiGenerateModalVisible(false);
            setSelectedRule(null);
            aiGenerateForm.resetFields();
          }}>
            {t('common.cancel')}
          </Button>,
          <Button 
            key="generate" 
            type="primary" 
            icon={<RobotOutlined />}
            onClick={handleAIGenerate}
            loading={loading}
          >
            {t('exams.generate')}
          </Button>
        ]}
      >
        <Form
          form={aiGenerateForm}
          layout="vertical"
          initialValues={{
            targetDifficulty: 3,
            isPublic: false
          }}
        >
          <Form.Item 
            name="competitionRuleId" 
            label={t('exams.competitionRule')}
            hidden
          >
            <Input />
          </Form.Item>
          
          {selectedRule && (
            <Alert
              message={`${selectedRule.competition_abbreviation} - ${selectedRule.rule_name}`}
              description={selectedRule.description}
              type="info"
              showIcon
              style={{ marginBottom: 16 }}
            />
          )}
          
          <Form.Item 
            name="title" 
            label={t('exams.title')} 
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>
          
          <Form.Item 
            name="description" 
            label={t('exams.description')}
          >
            <Input.TextArea rows={3} />
          </Form.Item>
          
          <Form.Item 
            name="targetDifficulty" 
            label={t('exams.targetDifficulty')}
          >
            <Slider 
              min={1} 
              max={5} 
              marks={{
                1: t('exams.difficulty.easy'),
                3: t('exams.difficulty.medium'),
                5: t('exams.difficulty.hard')
              }}
            />
          </Form.Item>
          
          <Form.Item 
            name="isPublic" 
            label={t('exams.visibility')} 
            valuePropName="checked"
          >
            <Switch 
              checkedChildren={t('exams.public')} 
              unCheckedChildren={t('exams.private')} 
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

// Memoize the component to prevent unnecessary re-renders
// This is especially important for pages with large data tables
export default React.memo(ExamsManager);