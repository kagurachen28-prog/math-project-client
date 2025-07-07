import React, { useState, useEffect, useMemo, useContext } from 'react';
import { Select, Space, Spin, Form, Typography, Empty, Tag, Flex } from 'antd';
import { TrophyOutlined, FileTextOutlined, ExperimentOutlined, RobotOutlined } from '@ant-design/icons';
import PropTypes from 'prop-types';
import { useI18n } from '../i18n';
import { getExams } from '../api/examService';

const { Text } = Typography;
const { Option, OptGroup } = Select;

/**
 * 竞赛-考试级联选择组件
 * 
 * 使用示例:
 * <CompetitionExamSelect 
 *   competitions={competitions}
 *   onChange={(values) => console.log(values)}
 *   allowedExamTypes={['official', 'mock']}
 *   defaultValues={{ competitionId: 1, examId: 2, examType: 'official' }}
 * />
 * 
 * 注意：如果使用 formItemProps.name 属性，组件必须被包含在 <Form> 组件内，
 * 否则将不会渲染 Form.Item 包装器。
 */
const CompetitionExamSelect = ({
  competitions = [],
  onChange,
  value,
  allowedExamTypes = ['official', 'mock', 'ai_generated'],
  placeholder,
  loading: externalLoading = false,
  disabled = false,
  style = {},
  required = false,
  formItemProps = {},
}) => {
  const { t } = useI18n();
  
  // Check if we're inside a Form context
  const formContext = useContext(Form.FormContext);
  const isInFormContext = !!formContext;
  
  // Only use Form.Item if we have formItemProps.name AND we're inside a Form context
  const shouldUseFormItem = formItemProps.name && isInFormContext;
  
  // Component state
  const [selectedCompetition, setSelectedCompetition] = useState(null);
  const [examOptions, setExamOptions] = useState([]);
  const [loadingExams, setLoadingExams] = useState(false);
  const [selectedValues, setSelectedValues] = useState({
    competitionId: value?.competitionId || null,
    examId: value?.examId || null,
    examType: value?.examType || null,
  });
  
  // 将examType转换为UI展示格式 (例如：ai_generated -> AI Generated)
  const formatExamType = (type) => {
    if (!type) return '';
    
    // 替换下划线为空格并使首字母大写
    return type
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };
  
  // 确保 allowedExamTypes 使用正确的 API 格式 (dash replaced with underscore)
  const normalizedExamTypes = useMemo(() => {
    return allowedExamTypes.map(type => type.replace(/-/g, '_'));
  }, [allowedExamTypes]);
  
  // 初始化时，如果有默认值，加载对应的考试
  useEffect(() => {
    if (value && value.competitionId) {
      setSelectedCompetition(value.competitionId);
      
      const competition = competitions.find(c => c.id === value.competitionId);
      if (competition) {
        loadExamsForCompetition(competition.id);
      }
    }
  }, [value, competitions]);
  
  // 当竞赛列表变更时，如果有已选择的竞赛，重新检查它是否存在
  useEffect(() => {
    if (competitions.length > 0 && selectedCompetition) {
      const competition = competitions.find(c => c.id === selectedCompetition);
      if (!competition) {
        setSelectedCompetition(null);
        setExamOptions([]);
      }
    }
  }, [competitions, selectedCompetition]);
  
  // 加载指定竞赛的所有考试
  const loadExamsForCompetition = async (competitionId) => {
    try {
      setLoadingExams(true);
      
      // 并行加载所有允许的考试类型
      const examPromises = normalizedExamTypes.map(examType => 
        getExams({ 
          competition_id: competitionId,
          type: examType,
          includeProblems: false // 不需要加载问题详情，提高性能
        })
      );
      
      const examResults = await Promise.all(examPromises);
      
      // 将所有考试按类型合并到一个对象中
      const examsByType = {};
      
      // 将结果按类型分组
      normalizedExamTypes.forEach((type, index) => {
        examsByType[type] = examResults[index] || [];
      });
      
      setExamOptions(examsByType);
    } catch (error) {
      console.error('Error loading exams for competition:', error);
      setExamOptions({});
    } finally {
      setLoadingExams(false);
    }
  };
  
  // 处理竞赛选择变更
  const handleCompetitionChange = (competitionId) => {
    setSelectedCompetition(competitionId);
    
    // 重置考试选择
    setSelectedValues(prev => ({
      ...prev,
      competitionId,
      examId: null,
      examType: null
    }));
    
    // 通知外部组件值已变更
    if (onChange) {
      onChange({
        competitionId,
        examId: null,
        examType: null
      });
    }
    
    // 加载该竞赛的考试
    if (competitionId) {
      loadExamsForCompetition(competitionId);
    } else {
      setExamOptions({});
    }
  };
  
  // 处理考试选择变更
  const handleExamChange = (value) => {
    if (!value) {
      setSelectedValues(prev => ({
        ...prev,
        examId: null,
        examType: null
      }));
      
      if (onChange) {
        onChange({
          ...selectedValues,
          examId: null,
          examType: null
        });
      }
      return;
    }
    
    // 值格式为 "examType:examId"
    const [examType, examId] = value.split(':');
    
    setSelectedValues(prev => ({
      ...prev,
      examId: parseInt(examId, 10),
      examType
    }));
    
    // 通知外部组件值已变更
    if (onChange) {
      onChange({
        competitionId: selectedCompetition,
        examId: parseInt(examId, 10),
        examType
      });
    }
  };
  
  // 获取考试类型图标
  const getExamTypeIcon = (examType) => {
    switch (examType) {
      case 'official':
        return <TrophyOutlined />;
      case 'mock':
        return <FileTextOutlined />;
      case 'ai_generated':
        return <RobotOutlined />;
      default:
        return <ExperimentOutlined />;
    }
  };
  
  // 渲染竞赛下拉选项
  const renderCompetitionOptions = () => {
    if (competitions.length === 0) {
      return <Option disabled value="empty">{t('competitions.noCompetitions')}</Option>;
    }
    
    return competitions.map(competition => (
      <Option key={competition.id} value={competition.id}>
        {competition.name}
      </Option>
    ));
  };
  
  // 渲染考试下拉选项
  const renderExamOptions = () => {
    // 如果没有选择竞赛，显示提示信息
    if (!selectedCompetition) {
      return <Option disabled value="no-competition">{t('exams.selectCompetitionFirst')}</Option>;
    }
    
    // 如果正在加载考试，显示加载状态
    if (loadingExams) {
      return <Option disabled value="loading">
        <Spin size="small" /> {t('exams.loading')}
      </Option>;
    }
    
    // 检查是否有任何考试数据
    const hasAnyExams = Object.values(examOptions).some(exams => exams && exams.length > 0);
    
    if (!hasAnyExams) {
      return <Option disabled value="no-exams">{t('exams.noExamsForCompetition')}</Option>;
    }
    
    // 按类型分组渲染考试选项
    return Object.entries(examOptions).map(([examType, exams]) => {
      // 跳过空数组
      if (!exams || exams.length === 0) return null;
      
      // 获取考试类型本地化名称
      const examTypeLabel = (() => {
        switch (examType) {
          case 'official':
            return t('exams.official');
          case 'mock':
            return t('exams.mock');
          case 'ai_generated':
            return t('exams.aiGenerated');
          default:
            return formatExamType(examType);
        }
      })();
      
      // 渲染分组
      return (
        <OptGroup key={examType} label={
          <Flex align="center" gap={8}>
            {getExamTypeIcon(examType)}
            <span>{examTypeLabel}</span>
          </Flex>
        }>
          {exams.map(exam => {
            // 使用 "examType:examId" 格式作为值
            const optionValue = `${examType}:${exam.id}`;
            
            return (
              <Option key={optionValue} value={optionValue}>
                <Flex align="center" justify="space-between">
                  <Text ellipsis style={{ maxWidth: 'calc(100% - 60px)' }}>
                    {exam.title}
                  </Text>
                  {exam.year && (
                    <Tag color="blue" style={{ marginLeft: 8 }}>{exam.year}</Tag>
                  )}
                </Flex>
              </Option>
            );
          })}
        </OptGroup>
      );
    });
  };
  
  // 计算当前考试选择值（用于Select组件的value属性）
  const computeExamSelectValue = () => {
    const { examId, examType } = selectedValues;
    if (!examId || !examType) return undefined;
    return `${examType}:${examId}`;
  };
  
  return (
    <div style={style}>
      {shouldUseFormItem ? (
        <Form.Item
          label={formItemProps.label || t('competitions.select')}
          name={formItemProps.name}
          rules={required ? [{ required: true, message: t('common.required') }] : undefined}
          {...formItemProps}
        >
          <Select
            placeholder={placeholder || t('competitions.select')}
            onChange={handleCompetitionChange}
            value={selectedCompetition}
            loading={externalLoading}
            disabled={disabled}
            showSearch
            optionFilterProp="children"
          >
            {renderCompetitionOptions()}
          </Select>
        </Form.Item>
      ) : (
        <Space direction="vertical" style={{ width: '100%' }}>
          {formItemProps.label && <Text>{formItemProps.label || t('competitions.select')}</Text>}
          <Select
            placeholder={placeholder || t('competitions.select')}
            onChange={handleCompetitionChange}
            value={selectedCompetition}
            loading={externalLoading}
            disabled={disabled}
            showSearch
            optionFilterProp="children"
          >
            {renderCompetitionOptions()}
          </Select>
        </Space>
      )}
      
      {/* 考试选择框 */}
      {shouldUseFormItem ? (
        <Form.Item
          label={t('exams.select')}
          name={`${formItemProps.name}_exam`}
          rules={required && selectedCompetition ? [{ required: true, message: t('common.required') }] : undefined}
        >
          <Select
            placeholder={t('exams.select')}
            onChange={handleExamChange}
            value={selectedValues.examId ? `${selectedValues.examType}:${selectedValues.examId}` : undefined}
            loading={loadingExams}
            disabled={disabled || !selectedCompetition}
            showSearch
            optionFilterProp="children"
          >
            {renderExamOptions()}
          </Select>
        </Form.Item>
      ) : (
        <Space direction="vertical" style={{ width: '100%', marginTop: 16 }}>
          <Text>{t('exams.select')}</Text>
          <Select
            placeholder={t('exams.select')}
            onChange={handleExamChange}
            value={selectedValues.examId ? `${selectedValues.examType}:${selectedValues.examId}` : undefined}
            loading={loadingExams}
            disabled={disabled || !selectedCompetition}
            showSearch
            optionFilterProp="children"
          >
            {renderExamOptions()}
          </Select>
        </Space>
      )}
    </div>
  );
};

CompetitionExamSelect.propTypes = {
  competitions: PropTypes.array,
  onChange: PropTypes.func,
  value: PropTypes.shape({
    competitionId: PropTypes.number,
    examId: PropTypes.number,
    examType: PropTypes.string
  }),
  allowedExamTypes: PropTypes.arrayOf(PropTypes.string),
  placeholder: PropTypes.shape({
    competition: PropTypes.string,
    exam: PropTypes.string
  }),
  loading: PropTypes.bool,
  disabled: PropTypes.bool,
  style: PropTypes.object,
  required: PropTypes.bool,
  formItemProps: PropTypes.object,
};

export default CompetitionExamSelect;