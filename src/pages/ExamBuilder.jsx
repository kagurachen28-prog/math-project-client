import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Layout, Row, Col, Card, Button, Input, Select, Table, Space, Spin, message,
  Typography, Tag, Divider, InputNumber, Modal, Drawer, Tabs, Badge, Empty,
  Tooltip, Alert, Dropdown, Menu, Checkbox
} from 'antd';
import {
  ArrowLeftOutlined, PlusOutlined, DeleteOutlined, SaveOutlined,
  SearchOutlined, FilterOutlined, SettingOutlined, EyeOutlined,
  DragOutlined, ClockCircleOutlined, QuestionCircleOutlined,
  BookOutlined, TrophyOutlined, CalendarOutlined, FileTextOutlined
} from '@ant-design/icons';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import * as examService from '../api/examService';
import ProblemPreview from '../components/ProblemPreview';
import ExamTemplateModal from '../components/ExamTemplateModal';
import { useI18n } from '../i18n';
import './ExamBuilder.css';

const { Content, Sider } = Layout;
const { Title, Text } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;
const { Search } = Input;

// Sortable problem item component
const SortableProblemItem = ({ id, problem, index, onRemove, onPreview }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <Card
        size="small"
        className="exam-problem-item"
        style={{ marginBottom: 8, cursor: 'move' }}
      >
        <Row align="middle" gutter={16}>
          <Col span={1}>
            <div {...listeners} style={{ cursor: 'grab' }}>
              <DragOutlined />
            </div>
          </Col>
          <Col span={2}>
            <Text strong>#{index + 1}</Text>
          </Col>
          <Col span={14}>
            <Space direction="vertical" size={0} style={{ width: '100%' }}>
              <Text>{problem.title || `Problem ${problem.problem_id}`}</Text>
              <Space size="small">
                <Tag color="blue">{problem.competition_name}</Tag>
                <Tag color="green">{problem.year}</Tag>
                {problem.difficulty && <Tag color="orange">Difficulty: {problem.difficulty}</Tag>}
              </Space>
            </Space>
          </Col>
          <Col span={4}>
            <Space>
              <Tag icon={<ClockCircleOutlined />}>{problem.points || 1} pts</Tag>
            </Space>
          </Col>
          <Col span={3}>
            <Space>
              <Button
                size="small"
                icon={<EyeOutlined />}
                onClick={() => onPreview(problem)}
              />
              <Button
                size="small"
                danger
                icon={<DeleteOutlined />}
                onClick={() => onRemove(problem.problem_id)}
              />
            </Space>
          </Col>
        </Row>
      </Card>
    </div>
  );
};

const ExamBuilder = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const { t } = useI18n();
  
  // State management
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [exam, setExam] = useState(null);
  const [examProblems, setExamProblems] = useState([]);
  const [availableProblems, setAvailableProblems] = useState([]);
  const [filteredProblems, setFilteredProblems] = useState([]);
  const [selectedProblems, setSelectedProblems] = useState([]);
  const [competitions, setCompetitions] = useState([]);
  const [knowledgePoints, setKnowledgePoints] = useState([]);
  
  // Filter states
  const [searchText, setSearchText] = useState('');
  const [selectedCompetition, setSelectedCompetition] = useState(null);
  const [selectedYear, setSelectedYear] = useState(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState(null);
  const [selectedKnowledgePoints, setSelectedKnowledgePoints] = useState([]);
  
  // UI states
  const [previewProblem, setPreviewProblem] = useState(null);
  const [previewModalVisible, setPreviewModalVisible] = useState(false);
  const [problemDrawerVisible, setProblemDrawerVisible] = useState(false);
  const [templateModalVisible, setTemplateModalVisible] = useState(false);
  
  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Fetch exam details and problems
  useEffect(() => {
    fetchExamData();
    fetchCompetitions();
    fetchKnowledgePoints();
  }, [examId]);

  const fetchExamData = async () => {
    try {
      setLoading(true);
      
      // Fetch exam details
      const examData = await examService.getExamById(examId, 'mock');
      setExam(examData);
      
      // Fetch problems already in the exam
      const response = await fetch(`/api/exams/${examId}/problems?type=mock`);
      const problems = await response.json();
      setExamProblems(problems || []);
      
      // Fetch all available problems
      fetchAvailableProblems();
    } catch (error) {
      console.error('Error fetching exam data:', error);
      message.error(t('exams.builder.loadError'));
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableProblems = async () => {
    try {
      const response = await fetch('/api/problems');
      const problems = await response.json();
      setAvailableProblems(problems);
      setFilteredProblems(problems);
    } catch (error) {
      console.error('Error fetching problems:', error);
      message.error(t('exams.builder.problemsLoadError'));
    }
  };

  const fetchCompetitions = async () => {
    try {
      const response = await fetch('/api/competitions');
      const data = await response.json();
      setCompetitions(data);
    } catch (error) {
      console.error('Error fetching competitions:', error);
    }
  };

  const fetchKnowledgePoints = async () => {
    try {
      const response = await fetch('/api/knowledge/categories');
      const data = await response.json();
      setKnowledgePoints(data);
    } catch (error) {
      console.error('Error fetching knowledge points:', error);
    }
  };

  // Filter problems based on search and filters
  useEffect(() => {
    let filtered = availableProblems;
    
    // Text search
    if (searchText) {
      filtered = filtered.filter(p => 
        p.title?.toLowerCase().includes(searchText.toLowerCase()) ||
        p.content?.toLowerCase().includes(searchText.toLowerCase()) ||
        p.problem_id?.toString().includes(searchText)
      );
    }
    
    // Competition filter
    if (selectedCompetition) {
      filtered = filtered.filter(p => p.competition_id === selectedCompetition);
    }
    
    // Year filter
    if (selectedYear) {
      filtered = filtered.filter(p => p.year === selectedYear);
    }
    
    // Difficulty filter
    if (selectedDifficulty) {
      filtered = filtered.filter(p => p.difficulty === selectedDifficulty);
    }
    
    // Knowledge points filter
    if (selectedKnowledgePoints.length > 0) {
      filtered = filtered.filter(p => 
        p.knowledge_points?.some(kp => selectedKnowledgePoints.includes(kp))
      );
    }
    
    // Exclude already added problems
    const addedProblemIds = examProblems.map(p => p.problem_id);
    filtered = filtered.filter(p => !addedProblemIds.includes(p.id));
    
    setFilteredProblems(filtered);
  }, [searchText, selectedCompetition, selectedYear, selectedDifficulty, selectedKnowledgePoints, availableProblems, examProblems]);

  // Handle drag end
  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (active.id !== over.id) {
      setExamProblems((items) => {
        const oldIndex = items.findIndex(item => item.problem_id === active.id);
        const newIndex = items.findIndex(item => item.problem_id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  // Add problems to exam
  const handleAddProblems = () => {
    const newProblems = selectedProblems.map(problemId => {
      const problem = availableProblems.find(p => p.id === problemId);
      return {
        problem_id: problem.id,
        title: problem.title,
        competition_name: problem.competition_name,
        year: problem.year,
        difficulty: problem.difficulty,
        points: 1,
        order_index: examProblems.length + selectedProblems.indexOf(problemId) + 1
      };
    });
    
    setExamProblems([...examProblems, ...newProblems]);
    setSelectedProblems([]);
    setProblemDrawerVisible(false);
    message.success(t('exams.builder.problemsAdded', { count: newProblems.length }));
  };

  // Remove problem from exam
  const handleRemoveProblem = (problemId) => {
    setExamProblems(examProblems.filter(p => p.problem_id !== problemId));
    message.success(t('exams.builder.problemRemoved'));
  };

  // Save exam
  const handleSaveExam = async () => {
    try {
      setSaving(true);
      
      // Prepare exam problems data
      const problemsData = examProblems.map((p, index) => ({
        problem_id: p.problem_id,
        order_index: index + 1,
        points: p.points || 1
      }));
      
      // Save problems to exam
      const response = await fetch(`/api/exams/${examId}/problems?type=mock`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ problems: problemsData })
      });
      
      if (!response.ok) {
        throw new Error('Failed to save exam');
      }
      
      message.success(t('exams.builder.saveSuccess'));
    } catch (error) {
      console.error('Error saving exam:', error);
      message.error(t('exams.builder.saveError'));
    } finally {
      setSaving(false);
    }
  };

  // Preview problem
  const handlePreviewProblem = (problem) => {
    setPreviewProblem(problem);
    setPreviewModalVisible(true);
  };

  // Handle template selection
  const handleSelectTemplate = async (template) => {
    try {
      setLoading(true);
      
      // Fetch template problems
      const response = await fetch(`/api/exam-templates/${template.id}/problems`);
      const templateProblems = await response.json();
      
      // Apply template problems to current exam
      setExamProblems(templateProblems.map((p, index) => ({
        ...p,
        order_index: index + 1
      })));
      
      message.success(t('exams.builder.templateApplied'));
    } catch (error) {
      console.error('Error applying template:', error);
      message.error(t('exams.builder.templateError'));
    } finally {
      setLoading(false);
    }
  };

  // Save current exam as template
  const handleSaveAsTemplate = () => {
    setTemplateModalVisible(true);
  };

  // Calculate exam statistics
  const examStats = {
    totalProblems: examProblems.length,
    totalPoints: examProblems.reduce((sum, p) => sum + (p.points || 1), 0),
    estimatedTime: examProblems.length * 3, // 3 minutes per problem estimate
    competitions: [...new Set(examProblems.map(p => p.competition_name))],
    years: [...new Set(examProblems.map(p => p.year))].sort()
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Content style={{ padding: '24px' }}>
        {/* Header */}
        <Card style={{ marginBottom: 24 }}>
          <Row align="middle" justify="space-between">
            <Col>
              <Space>
                <Button
                  icon={<ArrowLeftOutlined />}
                  onClick={() => navigate('/exams')}
                >
                  {t('common.back')}
                </Button>
                <Divider type="vertical" />
                <Title level={4} style={{ margin: 0 }}>
                  {t('exams.builder.title')}: {exam?.title}
                </Title>
              </Space>
            </Col>
            <Col>
              <Space>
                <Dropdown
                  menu={{
                    items: [
                      {
                        key: 'loadTemplate',
                        label: t('exams.builder.loadTemplate'),
                        icon: <FileTextOutlined />,
                        onClick: () => setTemplateModalVisible(true)
                      },
                      {
                        key: 'saveAsTemplate',
                        label: t('exams.builder.saveAsTemplate'),
                        icon: <SaveOutlined />,
                        onClick: handleSaveAsTemplate,
                        disabled: examProblems.length === 0
                      }
                    ]
                  }}
                >
                  <Button icon={<FileTextOutlined />}>
                    {t('exams.builder.templates')}
                  </Button>
                </Dropdown>
                <Button
                  type="primary"
                  icon={<SaveOutlined />}
                  onClick={handleSaveExam}
                  loading={saving}
                >
                  {t('common.save')}
                </Button>
                <Button
                  icon={<EyeOutlined />}
                  onClick={() => navigate(`/exams/mock/${examId}`)}
                >
                  {t('exams.preview')}
                </Button>
              </Space>
            </Col>
          </Row>
        </Card>

        <Row gutter={24}>
          {/* Left Panel - Exam Problems */}
          <Col span={16}>
            <Card
              title={
                <Space>
                  <BookOutlined />
                  {t('exams.builder.examProblems')}
                  <Badge count={examProblems.length} showZero />
                </Space>
              }
              extra={
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={() => setProblemDrawerVisible(true)}
                >
                  {t('exams.builder.addProblems')}
                </Button>
              }
            >
              {examProblems.length === 0 ? (
                <Empty
                  description={t('exams.builder.noProblems')}
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                >
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => setProblemDrawerVisible(true)}
                  >
                    {t('exams.builder.addFirstProblem')}
                  </Button>
                </Empty>
              ) : (
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={examProblems.map(p => p.problem_id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {examProblems.map((problem, index) => (
                      <SortableProblemItem
                        key={problem.problem_id}
                        id={problem.problem_id}
                        problem={problem}
                        index={index}
                        onRemove={handleRemoveProblem}
                        onPreview={handlePreviewProblem}
                      />
                    ))}
                  </SortableContext>
                </DndContext>
              )}
            </Card>
          </Col>

          {/* Right Panel - Exam Statistics */}
          <Col span={8}>
            <Card
              title={
                <Space>
                  <SettingOutlined />
                  {t('exams.builder.examInfo')}
                </Space>
              }
            >
              <Space direction="vertical" size="large" style={{ width: '100%' }}>
                <div>
                  <Text type="secondary">{t('exams.competition')}</Text>
                  <div>
                    <Tag color="blue">{exam?.competition_name}</Tag>
                  </div>
                </div>
                
                <div>
                  <Text type="secondary">{t('exams.year')}</Text>
                  <div>
                    <Tag icon={<CalendarOutlined />}>{exam?.year}</Tag>
                  </div>
                </div>
                
                <div>
                  <Text type="secondary">{t('exams.duration')}</Text>
                  <div>
                    <Tag icon={<ClockCircleOutlined />}>
                      {exam?.duration_minutes} {t('exams.minutes')}
                    </Tag>
                  </div>
                </div>
                
                <Divider />
                
                <div>
                  <Text type="secondary">{t('exams.builder.statistics')}</Text>
                  <div style={{ marginTop: 8 }}>
                    <Space direction="vertical" size="small" style={{ width: '100%' }}>
                      <Row justify="space-between">
                        <Text>{t('exams.builder.totalProblems')}:</Text>
                        <Text strong>{examStats.totalProblems}</Text>
                      </Row>
                      <Row justify="space-between">
                        <Text>{t('exams.builder.totalPoints')}:</Text>
                        <Text strong>{examStats.totalPoints}</Text>
                      </Row>
                      <Row justify="space-between">
                        <Text>{t('exams.builder.estimatedTime')}:</Text>
                        <Text strong>{examStats.estimatedTime} min</Text>
                      </Row>
                    </Space>
                  </div>
                </div>
                
                {examStats.competitions.length > 0 && (
                  <>
                    <Divider />
                    <div>
                      <Text type="secondary">{t('exams.builder.problemSources')}</Text>
                      <div style={{ marginTop: 8 }}>
                        <Space size="small" wrap>
                          {examStats.competitions.map(comp => (
                            <Tag key={comp} color="blue">{comp}</Tag>
                          ))}
                        </Space>
                      </div>
                    </div>
                  </>
                )}
              </Space>
            </Card>
            
            <Card
              title={
                <Space>
                  <QuestionCircleOutlined />
                  {t('exams.builder.tips')}
                </Space>
              }
              style={{ marginTop: 16 }}
            >
              <Alert
                message={t('exams.builder.tip1')}
                type="info"
                showIcon
                style={{ marginBottom: 8 }}
              />
              <Alert
                message={t('exams.builder.tip2')}
                type="info"
                showIcon
              />
            </Card>
          </Col>
        </Row>
      </Content>

      {/* Problem Selection Drawer */}
      <Drawer
        title={t('exams.builder.selectProblems')}
        placement="right"
        width={800}
        onClose={() => setProblemDrawerVisible(false)}
        visible={problemDrawerVisible}
        footer={
          <Space style={{ float: 'right' }}>
            <Button onClick={() => setProblemDrawerVisible(false)}>
              {t('common.cancel')}
            </Button>
            <Button
              type="primary"
              onClick={handleAddProblems}
              disabled={selectedProblems.length === 0}
            >
              {t('exams.builder.addSelected', { count: selectedProblems.length })}
            </Button>
          </Space>
        }
      >
        {/* Filters */}
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <Card size="small">
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              <Search
                placeholder={t('exams.builder.searchProblems')}
                allowClear
                enterButton={<SearchOutlined />}
                size="middle"
                onChange={(e) => setSearchText(e.target.value)}
              />
              
              <Row gutter={16}>
                <Col span={8}>
                  <Select
                    placeholder={t('exams.builder.filterCompetition')}
                    style={{ width: '100%' }}
                    allowClear
                    onChange={setSelectedCompetition}
                  >
                    {competitions.map(comp => (
                      <Option key={comp.id} value={comp.id}>{comp.name}</Option>
                    ))}
                  </Select>
                </Col>
                <Col span={8}>
                  <Select
                    placeholder={t('exams.builder.filterYear')}
                    style={{ width: '100%' }}
                    allowClear
                    onChange={setSelectedYear}
                  >
                    {[...Array(30)].map((_, i) => {
                      const year = new Date().getFullYear() - i;
                      return <Option key={year} value={year}>{year}</Option>;
                    })}
                  </Select>
                </Col>
                <Col span={8}>
                  <Select
                    placeholder={t('exams.builder.filterDifficulty')}
                    style={{ width: '100%' }}
                    allowClear
                    onChange={setSelectedDifficulty}
                  >
                    <Option value="easy">{t('difficulty.easy')}</Option>
                    <Option value="medium">{t('difficulty.medium')}</Option>
                    <Option value="hard">{t('difficulty.hard')}</Option>
                  </Select>
                </Col>
              </Row>
            </Space>
          </Card>

          {/* Problem List */}
          <Table
            rowSelection={{
              selectedRowKeys: selectedProblems,
              onChange: setSelectedProblems,
            }}
            columns={[
              {
                title: t('exams.builder.problemId'),
                dataIndex: 'id',
                key: 'id',
                width: 80,
              },
              {
                title: t('exams.builder.problemTitle'),
                dataIndex: 'title',
                key: 'title',
                render: (text, record) => (
                  <Space direction="vertical" size={0}>
                    <Text>{text || `Problem ${record.id}`}</Text>
                    <Space size="small">
                      <Tag color="blue" size="small">{record.competition_name}</Tag>
                      <Tag color="green" size="small">{record.year}</Tag>
                    </Space>
                  </Space>
                ),
              },
              {
                title: t('exams.builder.actions'),
                key: 'actions',
                width: 100,
                render: (_, record) => (
                  <Button
                    size="small"
                    icon={<EyeOutlined />}
                    onClick={() => handlePreviewProblem(record)}
                  >
                    {t('common.preview')}
                  </Button>
                ),
              },
            ]}
            dataSource={filteredProblems}
            rowKey="id"
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total) => t('exams.builder.totalProblemsFound', { total }),
            }}
          />
        </Space>
      </Drawer>

      {/* Problem Preview Modal */}
      <Modal
        title={t('exams.builder.problemPreview')}
        visible={previewModalVisible}
        onCancel={() => setPreviewModalVisible(false)}
        footer={null}
        width={800}
      >
        {previewProblem && <ProblemPreview problem={previewProblem} />}
      </Modal>

      {/* Template Modal */}
      <ExamTemplateModal
        visible={templateModalVisible}
        onClose={() => setTemplateModalVisible(false)}
        onSelectTemplate={handleSelectTemplate}
        examData={{
          title: exam?.title,
          description: exam?.description,
          competition_id: exam?.competition_id,
          duration_minutes: exam?.duration_minutes,
          problems: examProblems
        }}
        competitions={competitions}
      />
    </Layout>
  );
};

export default ExamBuilder;