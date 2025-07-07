import React, { useState, useEffect } from 'react';
import { 
  Button, Table, Space, Modal, Form, Input, message, Tooltip,
  Tag, Dropdown, Alert, Slider, Switch
} from 'antd';
import { 
  RobotOutlined, EditOutlined, DeleteOutlined, EyeOutlined,
  CopyOutlined, BarChartOutlined, ShareAltOutlined, 
  GlobalOutlined, LockOutlined, DownOutlined, PrinterOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import * as examService from '../api/examService';
import ExamPermissionModal from './ExamPermissionModal';
import PrintExamModal from './PrintExamModal';
import { useI18n } from '../i18n';

const AIGeneratedExamsPage = () => {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);
  const [permissionModalVisible, setPermissionModalVisible] = useState(false);
  const [selectedExam, setSelectedExam] = useState(null);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [examPermissions, setExamPermissions] = useState({});
  const [competitionRules, setCompetitionRules] = useState([]);
  const [aiGenerateModalVisible, setAiGenerateModalVisible] = useState(false);
  const [selectedRule, setSelectedRule] = useState(null);
  const [exams, setExams] = useState([]);
  const [aiGenerateForm] = Form.useForm();
  const [printModalVisible, setPrintModalVisible] = useState(false);
  const [printExamData, setPrintExamData] = useState(null);
  const [printQuestions, setPrintQuestions] = useState([]);

  // Function definitions
  const fetchExams = async () => {
    setLoading(true);
    
    try {
      const data = await examService.getExams({
        type: 'ai_generated',
        user_id: user?.id,
        forceRefresh: true
      });
      
      setExams(data || []);
      
      if (user) {
        prefetchExamPermissions(data || []);
      }
    } catch (error) {
      console.error('Error fetching AI generated exams:', error);
      message.error(t('exams.fetchError'));
      setExams([]);
    } finally {
      setLoading(false);
    }
  };

  const prefetchExamPermissions = async (examsList) => {
    const permissions = {};
    
    for (const exam of examsList) {
      const examWithType = { ...exam, type: 'ai_generated' };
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
    fetchCompetitionRules();
  }, []);

  useEffect(() => {
    if (user) {
      fetchExams();
      fetchAvailableUsers();
    }
  }, [user]);

  // Handler functions
  const handleDelete = async () => {
    if (!selectedExam) return;
    
    try {
      setLoading(true);
      
      await examService.deleteExam(selectedExam.id, 'ai_generated');
      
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

  const handleOpenDeleteConfirm = (exam) => {
    setSelectedExam(exam);
    setDeleteConfirmVisible(true);
  };

  const handleShareExam = (exam) => {
    setSelectedExam({
      ...exam,
      type: 'ai_generated'
    });
    setPermissionModalVisible(true);
  };

  const handlePermissionChanged = () => {
    fetchExams();
  };

  const handleViewExam = (exam) => {
    navigate(`/exams/ai-generated/${exam.id}`);
  };

  const handleViewAnalytics = (exam) => {
    navigate(`/exams/analytics/${exam.id}`);
  };

  const handleDuplicateExam = async (exam) => {
    try {
      setLoading(true);
      
      const fullExam = await examService.getExamById(exam.id, 'ai_generated');
      
      const duplicateData = {
        ...fullExam,
        title: `${fullExam.title} (${t('exams.copy')})`,
        user_id: user?.id,
        type: 'ai_generated'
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

  const handlePrintExam = async (exam) => {
    try {
      setLoading(true);
      
      // Fetch full exam data including questions
      const fullExam = await examService.getExamById(exam.id, 'ai_generated');
      
      setPrintExamData(fullExam);
      setPrintQuestions(fullExam.problems || []);
      setPrintModalVisible(true);
    } catch (error) {
      console.error('Error loading exam for printing:', error);
      message.error(t('exams.printError'));
    } finally {
      setLoading(false);
    }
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
        fetchExams();
        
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
            
            <Tooltip title={t('exams.print')}>
              <Button 
                type="default" 
                size="small" 
                icon={<PrinterOutlined />} 
                onClick={() => handlePrintExam(record)} 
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

  return (
    <div className="ai-generated-exams-page">
      <h1>{t('menu.aiGenerated')}</h1>
      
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
        columns={columns} 
        dataSource={exams} 
        rowKey="id"
        loading={loading}
      />
      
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
      
      {/* Print Modal */}
      <PrintExamModal
        visible={printModalVisible}
        onClose={() => setPrintModalVisible(false)}
        examData={printExamData}
        questions={printQuestions}
      />
    </div>
  );
};

export default AIGeneratedExamsPage;