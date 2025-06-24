import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card, Form, Input, Select, InputNumber, Button, Space, Slider,
  Radio, Tag, Alert, Modal, Spin, Progress, Typography, Row, Col,
  Divider, Switch, Tooltip, Badge, Timeline, Collapse, message,
  Steps, Result, List, Avatar, Checkbox, AutoComplete, Statistic,
  Descriptions, Rate, Empty, Tabs
} from 'antd';
import {
  RobotOutlined, BulbOutlined, SettingOutlined, PlayCircleOutlined,
  SaveOutlined, HistoryOutlined, BookOutlined, TrophyOutlined,
  ExperimentOutlined, ThunderboltOutlined, CheckCircleOutlined,
  ClockCircleOutlined, FileTextOutlined, QuestionCircleOutlined,
  InfoCircleOutlined, PlusOutlined, MinusCircleOutlined, EyeOutlined,
  FireOutlined, SmileOutlined, RiseOutlined, CrownOutlined, 
  SyncOutlined, CalendarOutlined
} from '@ant-design/icons';
import { useI18n } from '../i18n';
// import './ExamGenerator.css';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { Panel } = Collapse;
const { Step } = Steps;
const { TextArea } = Input;

const ExamGenerator = () => {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [form] = Form.useForm();
  
  // State management
  const [currentStep, setCurrentStep] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [competitions, setCompetitions] = useState([]);
  const [topics, setTopics] = useState([]);
  const [generationResult, setGenerationResult] = useState(null);
  const [previewModalVisible, setPreviewModalVisible] = useState(false);
  const [generationHistory, setGenerationHistory] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [qualityCheckResults, setQualityCheckResults] = useState(null);
  const [savedConfigurations, setSavedConfigurations] = useState([]);
  
  // AI Models
  const aiModels = [
    { value: 'gpt-4', name: 'GPT-4', description: 'Most capable, best for complex problems' },
    { value: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', description: 'Fast and efficient' },
    { value: 'claude-3', name: 'Claude 3', description: 'Good at mathematical reasoning' },
    { value: 'gemini-pro', name: 'Gemini Pro', description: 'Google\'s advanced model' }
  ];
  
  // Generation templates - Expanded set
  const generationTemplates = [
    // Competition-based templates
    {
      id: 'amc8-practice',
      name: 'AMC 8 Practice Set',
      category: 'Competition',
      description: 'Standard AMC 8 difficulty distribution',
      icon: <TrophyOutlined />,
      config: {
        competition_id: 'amc8',
        question_count: 25,
        difficulty_distribution: { easy: 10, medium: 10, hard: 5 },
        topics: ['algebra', 'geometry', 'number_theory', 'counting'],
        time_limit: 40
      }
    },
    {
      id: 'amc10-practice',
      name: 'AMC 10 Practice Set',
      category: 'Competition',
      description: 'Standard AMC 10 format with balanced topics',
      icon: <TrophyOutlined />,
      config: {
        competition_id: 'amc10',
        question_count: 25,
        difficulty_distribution: { easy: 8, medium: 12, hard: 5 },
        topics: ['algebra', 'geometry', 'number_theory', 'counting', 'probability'],
        time_limit: 75
      }
    },
    {
      id: 'amc12-practice',
      name: 'AMC 12 Practice Set',
      category: 'Competition',
      description: 'Advanced topics including trigonometry',
      icon: <TrophyOutlined />,
      config: {
        competition_id: 'amc12',
        question_count: 25,
        difficulty_distribution: { easy: 5, medium: 12, hard: 8 },
        topics: ['algebra', 'geometry', 'number_theory', 'trigonometry', 'calculus'],
        time_limit: 75
      }
    },
    {
      id: 'aime-prep',
      name: 'AIME Preparation',
      category: 'Competition',
      description: 'Challenging problems for AIME preparation',
      icon: <TrophyOutlined />,
      config: {
        competition_id: 'aime',
        question_count: 15,
        difficulty_distribution: { easy: 2, medium: 8, hard: 5 },
        time_limit: 180
      }
    },
    
    // Topic-focused templates
    {
      id: 'algebra-mastery',
      name: 'Algebra Mastery',
      category: 'Topic Focus',
      description: 'Deep dive into algebraic concepts',
      icon: <BookOutlined />,
      config: {
        question_count: 20,
        difficulty_distribution: { easy: 6, medium: 10, hard: 4 },
        topics: ['algebra'],
        time_limit: 60
      }
    },
    {
      id: 'geometry-intensive',
      name: 'Geometry Intensive',
      category: 'Topic Focus',
      description: 'Comprehensive geometry practice',
      icon: <BookOutlined />,
      config: {
        question_count: 20,
        difficulty_distribution: { easy: 5, medium: 10, hard: 5 },
        topics: ['geometry'],
        time_limit: 60
      }
    },
    {
      id: 'number-theory-focus',
      name: 'Number Theory Focus',
      category: 'Topic Focus',
      description: 'Divisibility, primes, and modular arithmetic',
      icon: <BookOutlined />,
      config: {
        question_count: 15,
        difficulty_distribution: { easy: 4, medium: 8, hard: 3 },
        topics: ['number_theory'],
        time_limit: 45
      }
    },
    {
      id: 'combinatorics-challenge',
      name: 'Combinatorics Challenge',
      category: 'Topic Focus',
      description: 'Counting and probability problems',
      icon: <BookOutlined />,
      config: {
        question_count: 15,
        difficulty_distribution: { easy: 3, medium: 8, hard: 4 },
        topics: ['counting', 'probability'],
        time_limit: 45
      }
    },
    
    // Quick practice templates
    {
      id: 'quick-10',
      name: 'Quick 10',
      category: 'Quick Practice',
      description: '10-minute speed drill',
      icon: <ThunderboltOutlined />,
      config: {
        question_count: 10,
        difficulty_distribution: { easy: 4, medium: 4, hard: 2 },
        time_limit: 10
      }
    },
    {
      id: 'daily-challenge',
      name: 'Daily Challenge',
      category: 'Quick Practice',
      description: '5 problems for daily practice',
      icon: <ClockCircleOutlined />,
      config: {
        question_count: 5,
        difficulty_distribution: { easy: 1, medium: 3, hard: 1 },
        time_limit: 15
      }
    },
    {
      id: 'warm-up',
      name: 'Warm-up Set',
      category: 'Quick Practice',
      description: 'Easy problems to get started',
      icon: <FireOutlined />,
      config: {
        question_count: 12,
        difficulty_distribution: { easy: 8, medium: 4, hard: 0 },
        time_limit: 20
      }
    },
    
    // Difficulty-based templates
    {
      id: 'beginner-friendly',
      name: 'Beginner Friendly',
      category: 'Difficulty Based',
      description: 'Perfect for newcomers',
      icon: <SmileOutlined />,
      config: {
        question_count: 15,
        difficulty_distribution: { easy: 12, medium: 3, hard: 0 },
        time_limit: 45
      }
    },
    {
      id: 'intermediate-challenge',
      name: 'Intermediate Challenge',
      category: 'Difficulty Based',
      description: 'Balanced difficulty for regular practice',
      icon: <RiseOutlined />,
      config: {
        question_count: 20,
        difficulty_distribution: { easy: 5, medium: 12, hard: 3 },
        time_limit: 60
      }
    },
    {
      id: 'advanced-problems',
      name: 'Advanced Problems',
      category: 'Difficulty Based',
      description: 'For experienced problem solvers',
      icon: <CrownOutlined />,
      config: {
        question_count: 15,
        difficulty_distribution: { easy: 0, medium: 5, hard: 10 },
        time_limit: 90
      }
    },
    
    // Mixed practice templates
    {
      id: 'comprehensive-review',
      name: 'Comprehensive Review',
      category: 'Mixed Practice',
      description: 'All topics, balanced difficulty',
      icon: <SyncOutlined />,
      config: {
        question_count: 30,
        difficulty_distribution: { easy: 10, medium: 15, hard: 5 },
        time_limit: 90
      }
    },
    {
      id: 'weekend-challenge',
      name: 'Weekend Challenge',
      category: 'Mixed Practice',
      description: 'Extended practice session',
      icon: <CalendarOutlined />,
      config: {
        question_count: 40,
        difficulty_distribution: { easy: 12, medium: 20, hard: 8 },
        time_limit: 120
      }
    }
  ];
  
  useEffect(() => {
    fetchCompetitions();
    fetchTopics();
    fetchGenerationHistory();
    
    // Load saved configurations from localStorage
    const savedConfigs = JSON.parse(localStorage.getItem('exam_generator_configs') || '[]');
    setSavedConfigurations(savedConfigs);
  }, []);
  
  const fetchCompetitions = async () => {
    try {
      const response = await fetch('/api/competitions');
      const data = await response.json();
      // Ensure data is an array
      if (Array.isArray(data)) {
        setCompetitions(data);
      } else {
        console.error('Competitions data is not an array:', data);
        setCompetitions([]);
      }
    } catch (error) {
      console.error('Error fetching competitions:', error);
      setCompetitions([]);
    }
  };
  
  const fetchTopics = async () => {
    try {
      const response = await fetch('/api/topics');
      const data = await response.json();
      // Ensure data is an array
      if (Array.isArray(data)) {
        setTopics(data);
      } else {
        console.error('Topics data is not an array:', data);
        setTopics([]);
      }
    } catch (error) {
      console.error('Error fetching topics:', error);
      setTopics([]);
    }
  };
  
  const fetchGenerationHistory = async () => {
    try {
      const response = await fetch('/api/exam-generator/history');
      const data = await response.json();
      setGenerationHistory(data.history || []);
    } catch (error) {
      console.error('Error fetching generation history:', error);
    }
  };
  
  const handleTemplateSelect = (template) => {
    setSelectedTemplate(template);
    form.setFieldsValue({
      ...template.config,
      generation_mode: 'template',
      template_id: template.id
    });
  };
  
  const handleGenerateExam = async () => {
    try {
      const values = await form.validateFields();
      setGenerating(true);
      setGenerationProgress(0);
      
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setGenerationProgress(prev => {
          if (prev >= 90) return prev;
          return prev + Math.random() * 15;
        });
      }, 500);
      
      const response = await fetch('/api/exam-generator/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          user_id: localStorage.getItem('user_id')
        })
      });
      
      clearInterval(progressInterval);
      setGenerationProgress(100);
      
      if (!response.ok) {
        throw new Error('Generation failed');
      }
      
      const result = await response.json();
      setGenerationResult(result);
      
      // Perform quality checks
      performQualityChecks(result);
      
      setCurrentStep(2);
      message.success('Exam generated successfully!');
    } catch (error) {
      console.error('Error generating exam:', error);
      message.error('Failed to generate exam');
    } finally {
      setGenerating(false);
    }
  };
  
  const handleSaveAndBuild = async () => {
    if (!generationResult) return;
    
    try {
      // Create the exam
      const response = await fetch('/api/exams?type=ai_generated', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...generationResult.exam_data,
          problems: generationResult.problems
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to save exam');
      }
      
      const exam = await response.json();
      message.success('Exam saved successfully!');
      navigate(`/exams/builder/${exam.data.id}`);
    } catch (error) {
      console.error('Error saving exam:', error);
      message.error('Failed to save exam');
    }
  };
  
  const performQualityChecks = (result) => {
    const checks = {
      passed: [],
      warnings: [],
      failed: []
    };
    
    // Check 1: Problem count matches request
    if (result.problems?.length === result.exam_data?.question_count) {
      checks.passed.push('Problem count matches requested amount');
    } else {
      checks.warnings.push(`Generated ${result.problems?.length} problems instead of ${result.exam_data?.question_count}`);
    }
    
    // Check 2: Difficulty distribution
    const actualDist = result.difficulty_stats;
    const requestedDist = form.getFieldValue('difficulty_distribution');
    const diffTolerance = 2; // Allow 2 problem difference
    
    if (Math.abs(actualDist.easy - requestedDist.easy) <= diffTolerance &&
        Math.abs(actualDist.medium - requestedDist.medium) <= diffTolerance &&
        Math.abs(actualDist.hard - requestedDist.hard) <= diffTolerance) {
      checks.passed.push('Difficulty distribution matches request');
    } else {
      checks.warnings.push('Difficulty distribution differs from request');
    }
    
    // Check 3: Topic coverage
    const requestedTopics = form.getFieldValue('topics') || [];
    const coveredTopics = result.topics_covered || [];
    const missingTopics = requestedTopics.filter(t => !coveredTopics.includes(t));
    
    if (missingTopics.length === 0) {
      checks.passed.push('All requested topics covered');
    } else if (missingTopics.length > 0 && coveredTopics.length > 0) {
      checks.warnings.push(`Missing topics: ${missingTopics.join(', ')}`);
    } else {
      checks.failed.push('No topics covered');
    }
    
    // Check 4: Problem quality (check for duplicates)
    const uniqueProblems = new Set(result.problems?.map(p => p.problem_id));
    if (uniqueProblems.size === result.problems?.length) {
      checks.passed.push('No duplicate problems');
    } else {
      checks.failed.push('Duplicate problems detected');
    }
    
    // Check 5: Solutions availability
    const problemsWithSolutions = result.problems?.filter(p => p.solution).length || 0;
    const solutionPercentage = (problemsWithSolutions / (result.problems?.length || 1)) * 100;
    
    if (solutionPercentage >= 90) {
      checks.passed.push(`${solutionPercentage.toFixed(0)}% of problems have solutions`);
    } else if (solutionPercentage >= 50) {
      checks.warnings.push(`Only ${solutionPercentage.toFixed(0)}% of problems have solutions`);
    } else {
      checks.failed.push(`Only ${solutionPercentage.toFixed(0)}% of problems have solutions`);
    }
    
    // Calculate overall quality score
    const score = (checks.passed.length * 3 + checks.warnings.length * 1) / 
                  ((checks.passed.length + checks.warnings.length + checks.failed.length) * 3);
    
    setQualityCheckResults({
      ...checks,
      score: score,
      timestamp: new Date()
    });
    
    return checks;
  };
  
  const saveConfiguration = async () => {
    const config = form.getFieldsValue();
    const userId = localStorage.getItem('user_id');
    
    try {
      // Save to server
      const response = await fetch('/api/exam-generator/save-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: config.title || 'Unnamed Configuration',
          config: config,
          user_id: userId
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to save configuration');
      }
      
      // Also save to localStorage for offline access
      const savedConfig = {
        id: Date.now(),
        name: config.title || 'Unnamed Configuration',
        config: config,
        timestamp: new Date(),
        usage_count: 0
      };
      
      const existing = JSON.parse(localStorage.getItem('exam_generator_configs') || '[]');
      existing.push(savedConfig);
      localStorage.setItem('exam_generator_configs', JSON.stringify(existing));
      setSavedConfigurations(existing);
      
      message.success('Configuration saved!');
    } catch (error) {
      console.error('Error saving configuration:', error);
      message.error('Failed to save configuration');
    }
  };
  
  const loadConfiguration = (config) => {
    form.setFieldsValue(config.config);
    message.success('Configuration loaded!');
  };
  
  const renderConfigurationStep = () => (
    <div className="generation-config">
      <Card>
        <Title level={4}>
          <RobotOutlined /> Choose Generation Method
        </Title>
        
        <Radio.Group
          value={form.getFieldValue('generation_mode') || 'template'}
          onChange={e => form.setFieldValue('generation_mode', e.target.value)}
          style={{ width: '100%', marginBottom: 24 }}
        >
          <Space direction="vertical" style={{ width: '100%' }}>
            <Radio value="template">Use Template</Radio>
            <Radio value="custom">Custom Configuration</Radio>
            <Radio value="ai_suggest">AI Suggestions</Radio>
          </Space>
        </Radio.Group>
        
        {form.getFieldValue('generation_mode') === 'ai_suggest' && (
          <Alert
            message="AI Suggestions"
            description="AI will analyze your requirements and suggest optimal problem selection based on historical data and performance metrics."
            type="info"
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}
        
        {form.getFieldValue('generation_mode') === 'template' && (
          <div className="template-categories">
            {/* Group templates by category */}
            {Object.entries(
              generationTemplates.reduce((acc, template) => {
                if (!acc[template.category]) acc[template.category] = [];
                acc[template.category].push(template);
                return acc;
              }, {})
            ).map(([category, templates]) => (
              <div key={category} style={{ marginBottom: 24 }}>
                <Title level={5} style={{ marginBottom: 16 }}>
                  {category}
                </Title>
                <Row gutter={[16, 16]}>
                  {templates.map(template => (
                    <Col xs={24} sm={12} md={8} key={template.id}>
                      <Card
                        hoverable
                        onClick={() => handleTemplateSelect(template)}
                        style={{ 
                          height: '100%',
                          transition: 'all 0.3s ease',
                          border: selectedTemplate?.id === template.id ? '2px solid #1890ff' : '2px solid transparent',
                          backgroundColor: selectedTemplate?.id === template.id ? '#e6f7ff' : 'white'
                        }}
                      >
                        <Card.Meta
                          avatar={<Avatar icon={template.icon} style={{ backgroundColor: '#1890ff' }} />}
                          title={template.name}
                          description={template.description}
                        />
                        <div style={{ marginTop: 12 }}>
                          <Tag color="blue">{template.config.question_count} questions</Tag>
                          <Tag color="green">{template.config.time_limit} min</Tag>
                          {template.config.competition_id && (
                            <Tag color="orange">{template.config.competition_id.toUpperCase()}</Tag>
                          )}
                        </div>
                      </Card>
                    </Col>
                  ))}
                </Row>
              </div>
            ))}
          </div>
        )}
      </Card>
      
      <Card style={{ marginTop: 16 }}>
        <Form form={form} layout="vertical">
          <Title level={4}>
            <SettingOutlined /> Exam Configuration
          </Title>
          
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name="title"
                label="Exam Title"
                rules={[{ required: true, message: 'Please enter exam title' }]}
              >
                <Input placeholder="e.g., AMC 10 Practice Exam - Algebra Focus" />
              </Form.Item>
            </Col>
            
            <Col xs={24} md={12}>
              <Form.Item
                name="competition_id"
                label="Competition Type"
                rules={[{ required: true, message: 'Please select competition' }]}
              >
                <Select placeholder="Select competition">
                  {competitions && Array.isArray(competitions) && competitions.map(comp => (
                    <Option key={comp.id} value={comp.id}>
                      {comp.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          
          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Form.Item
                name="question_count"
                label="Number of Questions"
                rules={[{ required: true, message: 'Please enter question count' }]}
              >
                <InputNumber min={5} max={50} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            
            <Col xs={24} md={8}>
              <Form.Item
                name="time_limit"
                label="Time Limit (minutes)"
                rules={[{ required: true, message: 'Please enter time limit' }]}
              >
                <InputNumber min={10} max={180} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            
            <Col xs={24} md={8}>
              <Form.Item
                name="ai_model"
                label="AI Model"
                rules={[{ required: true, message: 'Please select AI model' }]}
                initialValue="gpt-4"
              >
                <Select>
                  {aiModels.map(model => (
                    <Option key={model.value} value={model.value}>
                      <Space>
                        <RobotOutlined />
                        {model.name}
                      </Space>
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          
          <Divider />
          
          <Title level={5}>Difficulty Distribution</Title>
          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Form.Item
                name={['difficulty_distribution', 'easy']}
                label="Easy Questions"
                initialValue={8}
              >
                <Slider min={0} max={20} marks={{ 0: '0', 20: '20' }} />
              </Form.Item>
            </Col>
            
            <Col xs={24} md={8}>
              <Form.Item
                name={['difficulty_distribution', 'medium']}
                label="Medium Questions"
                initialValue={12}
              >
                <Slider min={0} max={20} marks={{ 0: '0', 20: '20' }} />
              </Form.Item>
            </Col>
            
            <Col xs={24} md={8}>
              <Form.Item
                name={['difficulty_distribution', 'hard']}
                label="Hard Questions"
                initialValue={5}
              >
                <Slider min={0} max={20} marks={{ 0: '0', 20: '20' }} />
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item
            name="topics"
            label="Topics to Include"
          >
            <Checkbox.Group style={{ width: '100%' }}>
              <Row>
                {topics && Array.isArray(topics) && topics.map(topic => (
                  <Col span={8} key={topic.id}>
                    <Checkbox value={topic.id}>{topic.name}</Checkbox>
                  </Col>
                ))}
              </Row>
            </Checkbox.Group>
          </Form.Item>
          
          <Collapse ghost>
            <Panel header="Advanced Options" key="1">
              <Form.Item
                name="custom_prompt"
                label="Custom Instructions"
                tooltip="Provide specific instructions for the AI"
              >
                <TextArea
                  rows={4}
                  placeholder="e.g., Focus on word problems, include diagrams, avoid complex calculations..."
                />
              </Form.Item>
              
              <Form.Item
                name="exclude_topics"
                label="Exclude Topics"
              >
                <Select mode="multiple" placeholder="Select topics to exclude">
                  {topics && Array.isArray(topics) && topics.map(topic => (
                    <Option key={topic.id} value={topic.id}>{topic.name}</Option>
                  ))}
                </Select>
              </Form.Item>
              
              <Form.Item
                name="include_solutions"
                valuePropName="checked"
                initialValue={true}
              >
                <Switch /> Generate detailed solutions
              </Form.Item>
              
              <Form.Item
                name="include_hints"
                valuePropName="checked"
                initialValue={false}
              >
                <Switch /> Include hints for each problem
              </Form.Item>
              
              <Divider />
              
              {/* Saved Configurations */}
              <div style={{ marginBottom: 16 }}>
                <Space align="start" style={{ width: '100%', justifyContent: 'space-between' }}>
                  <Title level={5}>Saved Configurations</Title>
                  <Button
                    size="small"
                    icon={<SaveOutlined />}
                    onClick={saveConfiguration}
                  >
                    Save Current
                  </Button>
                </Space>
                
                {savedConfigurations.length > 0 ? (
                  <List
                    size="small"
                    dataSource={savedConfigurations}
                    renderItem={config => (
                      <List.Item
                        actions={[
                          <Button
                            key="load"
                            type="link"
                            size="small"
                            onClick={() => loadConfiguration(config)}
                          >
                            Load
                          </Button>
                        ]}
                      >
                        <List.Item.Meta
                          title={config.name}
                          description={`${config.config.question_count} questions • ${new Date(config.timestamp).toLocaleDateString()}`}
                        />
                      </List.Item>
                    )}
                  />
                ) : (
                  <Empty
                    description="No saved configurations"
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                  />
                )}
              </div>
            </Panel>
          </Collapse>
        </Form>
      </Card>
    </div>
  );
  
  const renderGenerationStep = () => (
    <div className="generation-progress">
      <Card>
        <Result
          icon={
            <RobotOutlined 
              style={{ 
                fontSize: 48,
                animation: 'pulse 2s ease-in-out infinite'
              }} 
            />
          }
          title="Generating Your Exam"
          subTitle="Our AI is creating problems based on your specifications"
        />
        
        <Progress percent={Math.round(generationProgress)} status="active" />
        
        <Timeline style={{ marginTop: 32 }}>
          <Timeline.Item
            color={generationProgress > 0 ? 'green' : 'gray'}
            dot={<CheckCircleOutlined />}
          >
            Analyzing requirements
          </Timeline.Item>
          <Timeline.Item
            color={generationProgress > 25 ? 'green' : 'gray'}
            dot={generationProgress > 25 ? <CheckCircleOutlined /> : <ClockCircleOutlined />}
          >
            Generating problems
          </Timeline.Item>
          <Timeline.Item
            color={generationProgress > 50 ? 'green' : 'gray'}
            dot={generationProgress > 50 ? <CheckCircleOutlined /> : <ClockCircleOutlined />}
          >
            Creating solutions
          </Timeline.Item>
          <Timeline.Item
            color={generationProgress > 75 ? 'green' : 'gray'}
            dot={generationProgress > 75 ? <CheckCircleOutlined /> : <ClockCircleOutlined />}
          >
            Quality check
          </Timeline.Item>
          <Timeline.Item
            color={generationProgress >= 100 ? 'green' : 'gray'}
            dot={generationProgress >= 100 ? <CheckCircleOutlined /> : <ClockCircleOutlined />}
          >
            Finalizing exam
          </Timeline.Item>
        </Timeline>
      </Card>
    </div>
  );
  
  const renderResultStep = () => (
    <div className="generation-result">
      {generationResult && (
        <>
          <Result
            status="success"
            title="Exam Generated Successfully!"
            subTitle={`Generated ${generationResult.problems?.length || 0} problems in ${generationResult.generation_time || 0}s`}
            extra={[
              <Button
                type="primary"
                key="build"
                icon={<PlayCircleOutlined />}
                onClick={handleSaveAndBuild}
              >
                Save & Build Exam
              </Button>,
              <Button
                key="preview"
                icon={<EyeOutlined />}
                onClick={() => setPreviewModalVisible(true)}
              >
                Preview
              </Button>,
              <Button
                key="regenerate"
                onClick={() => {
                  setCurrentStep(0);
                  setGenerationResult(null);
                }}
              >
                Generate Another
              </Button>
            ]}
          />
          
          <Row gutter={[16, 16]} style={{ marginTop: 32 }}>
            <Col xs={24} md={8}>
              <Card>
                <Statistic
                  title="Total Problems"
                  value={generationResult.problems?.length || 0}
                  prefix={<FileTextOutlined />}
                />
              </Card>
            </Col>
            <Col xs={24} md={8}>
              <Card>
                <Statistic
                  title="AI Model Used"
                  value={generationResult.model_name}
                  prefix={<RobotOutlined />}
                />
              </Card>
            </Col>
            <Col xs={24} md={8}>
              <Card>
                <Statistic
                  title="Credits Used"
                  value={generationResult.credits_used || 0}
                  prefix={<ThunderboltOutlined />}
                />
              </Card>
            </Col>
          </Row>
          
          <Card style={{ marginTop: 16 }}>
            <Title level={4}>Generation Details</Title>
            <Descriptions bordered column={1}>
              <Descriptions.Item label="Difficulty Distribution">
                <Space>
                  <Tag color="green">Easy: {generationResult.difficulty_stats?.easy || 0}</Tag>
                  <Tag color="orange">Medium: {generationResult.difficulty_stats?.medium || 0}</Tag>
                  <Tag color="red">Hard: {generationResult.difficulty_stats?.hard || 0}</Tag>
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="Topics Covered">
                {generationResult.topics_covered?.map(topic => (
                  <Tag key={topic}>{topic}</Tag>
                ))}
              </Descriptions.Item>
              <Descriptions.Item label="Quality Score">
                <Rate disabled value={generationResult.quality_score || 4} />
              </Descriptions.Item>
            </Descriptions>
          </Card>
          
          {/* Quality Check Results */}
          {qualityCheckResults && (
            <Card style={{ marginTop: 16 }}>
              <Title level={4}>
                <CheckCircleOutlined /> Quality Control Report
              </Title>
              <Progress
                percent={Math.round(qualityCheckResults.score * 100)}
                status={qualityCheckResults.score >= 0.8 ? 'success' : qualityCheckResults.score >= 0.5 ? 'normal' : 'exception'}
                style={{ marginBottom: 16 }}
              />
              
              <Space direction="vertical" style={{ width: '100%' }}>
                {qualityCheckResults.passed.length > 0 && (
                  <Alert
                    message="Passed Checks"
                    description={
                      <ul style={{ marginBottom: 0 }}>
                        {qualityCheckResults.passed.map((check, i) => (
                          <li key={i}>{check}</li>
                        ))}
                      </ul>
                    }
                    type="success"
                    showIcon
                  />
                )}
                
                {qualityCheckResults.warnings.length > 0 && (
                  <Alert
                    message="Warnings"
                    description={
                      <ul style={{ marginBottom: 0 }}>
                        {qualityCheckResults.warnings.map((check, i) => (
                          <li key={i}>{check}</li>
                        ))}
                      </ul>
                    }
                    type="warning"
                    showIcon
                  />
                )}
                
                {qualityCheckResults.failed.length > 0 && (
                  <Alert
                    message="Failed Checks"
                    description={
                      <ul style={{ marginBottom: 0 }}>
                        {qualityCheckResults.failed.map((check, i) => (
                          <li key={i}>{check}</li>
                        ))}
                      </ul>
                    }
                    type="error"
                    showIcon
                  />
                )}
              </Space>
              
              <div style={{ marginTop: 16, textAlign: 'right' }}>
                <Button
                  onClick={() => setReviewModalVisible(true)}
                  icon={<EyeOutlined />}
                >
                  Review Problems
                </Button>
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
  
  const steps = [
    {
      title: 'Configure',
      icon: <SettingOutlined />,
      content: renderConfigurationStep()
    },
    {
      title: 'Generate',
      icon: <RobotOutlined />,
      content: renderGenerationStep()
    },
    {
      title: 'Result',
      icon: <CheckCircleOutlined />,
      content: renderResultStep()
    }
  ];
  
  return (
    <>
      <style>
        {`
          @keyframes pulse {
            0% {
              transform: scale(1);
              opacity: 1;
            }
            50% {
              transform: scale(1.1);
              opacity: 0.8;
            }
            100% {
              transform: scale(1);
              opacity: 1;
            }
          }
        `}
      </style>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: 24 }}>
      <Card>
        <Title level={2}>
          <RobotOutlined /> AI Exam Generator
        </Title>
        <Paragraph>
          Generate custom exams using AI based on your specifications
        </Paragraph>
      </Card>
      
      <Card style={{ marginTop: 16 }}>
        <Steps current={currentStep}>
          {steps.map(item => (
            <Step key={item.title} title={item.title} icon={item.icon} />
          ))}
        </Steps>
        
        <div style={{ marginTop: 32 }}>
          {steps[currentStep].content}
        </div>
        
        <div style={{ marginTop: 24, textAlign: 'right' }}>
          {currentStep === 0 && (
            <Button
              type="primary"
              onClick={handleGenerateExam}
              loading={generating}
              disabled={!form.getFieldValue('title')}
            >
              Generate Exam
            </Button>
          )}
        </div>
      </Card>
      
      {/* Generation History */}
      <Card style={{ marginTop: 16 }}>
        <Title level={4}>
          <HistoryOutlined /> Recent Generations
        </Title>
        <List
          dataSource={generationHistory}
          renderItem={item => (
            <List.Item
              actions={[
                <Button key="use" size="small" onClick={() => navigate(`/exams/builder/${item.id}`)}>
                  Use
                </Button>
              ]}
            >
              <List.Item.Meta
                avatar={<Avatar icon={<RobotOutlined />} />}
                title={item.title}
                description={`${item.question_count} questions • ${item.model_name} • ${new Date(item.generated_at).toLocaleDateString()}`}
              />
            </List.Item>
          )}
        />
      </Card>
      
      {/* Preview Modal */}
      <Modal
        title="Exam Preview"
        visible={previewModalVisible}
        onCancel={() => setPreviewModalVisible(false)}
        width={800}
        footer={null}
      >
        {generationResult && (
          <div>
            <Title level={4}>{generationResult.exam_data?.title}</Title>
            <List
              dataSource={generationResult.problems?.slice(0, 5)}
              renderItem={(problem, index) => (
                <List.Item>
                  <List.Item.Meta
                    avatar={<Avatar>{index + 1}</Avatar>}
                    title={`Problem ${index + 1}`}
                    description={problem.question_preview}
                  />
                </List.Item>
              )}
            />
            {generationResult.problems?.length > 5 && (
              <Text type="secondary">
                ... and {generationResult.problems.length - 5} more problems
              </Text>
            )}
          </div>
        )}
      </Modal>
      
      {/* Review Modal - Quality Control */}
      <Modal
        title="Review Generated Problems"
        visible={reviewModalVisible}
        onCancel={() => setReviewModalVisible(false)}
        width={1000}
        footer={[
          <Button key="close" onClick={() => setReviewModalVisible(false)}>
            Close
          </Button>,
          <Button
            key="regenerate"
            type="primary"
            onClick={() => {
              setReviewModalVisible(false);
              setCurrentStep(0);
              setGenerationResult(null);
            }}
          >
            Regenerate
          </Button>
        ]}
      >
        {generationResult && (
          <div>
            <Tabs 
              defaultActiveKey="1"
              items={[
                {
                  key: '1',
                  label: 'Problems Overview',
                  children: (
                <List
                  dataSource={generationResult.problems}
                  pagination={{ pageSize: 5 }}
                  renderItem={(problem, index) => (
                    <List.Item>
                      <Card style={{ width: '100%' }}>
                        <Space direction="vertical" style={{ width: '100%' }}>
                          <Space>
                            <Badge count={index + 1} style={{ backgroundColor: '#52c41a' }} />
                            <Text strong>Problem {index + 1}</Text>
                            <Tag color={problem.difficulty <= 2 ? 'green' : problem.difficulty === 3 ? 'orange' : 'red'}>
                              Difficulty: {problem.difficulty}
                            </Tag>
                            <Tag color="blue">{problem.topic}</Tag>
                          </Space>
                          
                          <Paragraph>{problem.question || 'No question text'}</Paragraph>
                          
                          {problem.answer && (
                            <div>
                              <Text type="secondary">Answer: </Text>
                              <Text code>{problem.answer}</Text>
                            </div>
                          )}
                          
                          {problem.solution && (
                            <Collapse ghost>
                              <Panel header="View Solution" key="1">
                                <Paragraph>{problem.solution}</Paragraph>
                              </Panel>
                            </Collapse>
                          )}
                        </Space>
                      </Card>
                    </List.Item>
                  )}
                />
                  )
                },
                {
                  key: '2',
                  label: 'Statistics',
                  children: (
                <Row gutter={[16, 16]}>
                  <Col span={12}>
                    <Card title="Difficulty Distribution">
                      <Space direction="vertical" style={{ width: '100%' }}>
                        <div>
                          <Text>Easy (1-2): </Text>
                          <Progress percent={Math.round((generationResult.difficulty_stats?.easy / generationResult.problems?.length) * 100)} />
                        </div>
                        <div>
                          <Text>Medium (3): </Text>
                          <Progress percent={Math.round((generationResult.difficulty_stats?.medium / generationResult.problems?.length) * 100)} status="active" />
                        </div>
                        <div>
                          <Text>Hard (4-5): </Text>
                          <Progress percent={Math.round((generationResult.difficulty_stats?.hard / generationResult.problems?.length) * 100)} status="exception" />
                        </div>
                      </Space>
                    </Card>
                  </Col>
                  
                  <Col span={12}>
                    <Card title="Topic Coverage">
                      <List
                        dataSource={generationResult.topics_covered}
                        renderItem={topic => (
                          <List.Item>
                            <Tag color="blue">{topic}</Tag>
                            <Text>
                              {generationResult.problems?.filter(p => p.topic === topic).length} problems
                            </Text>
                          </List.Item>
                        )}
                      />
                    </Card>
                  </Col>
                </Row>
                  )
                },
                {
                  key: '3',
                  label: 'Generation Info',
                  children: (
                <Descriptions bordered column={1}>
                  <Descriptions.Item label="Total Problems Available">
                    {generationResult.total_problems_available}
                  </Descriptions.Item>
                  <Descriptions.Item label="Selection Criteria">
                    <pre>{JSON.stringify(generationResult.selection_criteria, null, 2)}</pre>
                  </Descriptions.Item>
                  <Descriptions.Item label="Generation Time">
                    {generationResult.generation_time}s
                  </Descriptions.Item>
                  <Descriptions.Item label="Model Used">
                    {generationResult.model_name}
                  </Descriptions.Item>
                </Descriptions>
                  )
                }
              ]}
            />
          </div>
        )}
      </Modal>
    </div>
    </>
  );
};

export default ExamGenerator;