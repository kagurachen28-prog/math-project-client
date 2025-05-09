import React, { useState, useEffect } from 'react';
import { Drawer, Tag, Button, message } from 'antd';
import ProblemDetailDrawer from '../../components/ProblemDetailDrawer';
import { useLocation } from 'react-router-dom';
import { FormulaItem, renderFormula } from '../../components/FormulaUtils';
import { ProTable } from '@ant-design/pro-components';
import * as mathService from '../../api/mathService';
import { PageContainer, ProCard, ProFormGroup, ProFormSwitch } from '@ant-design/pro-components';
import {
  SortAscendingOutlined,
  SortDescendingOutlined,
  FilterOutlined
} from '@ant-design/icons';


const ProblemsPage = () => {
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [renderedProblems, setRenderedProblems] = useState({});
  const [problems, setProblems] = useState([]);
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [totalProblems, setTotalProblems] = useState(0);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  });
  const [filters, setFilters] = useState({
    tag: null,
    difficulty: null,
    min_difficulty: null,
    max_difficulty: null
  });
  const [sorting, setSorting] = useState({
    field: 'created_at',
    order: 'desc'
  });

  // Extract category from path (e.g. /problem/algebra -> algebra)
  const getCurrentCategory = () => {
    const pathParts = location.pathname.split('/');
    return pathParts[pathParts.length - 1];
  };

  const fetchProblems = async (params = {}) => {
    const category = getCurrentCategory();
    if (!category) return;
    
    try {
      setLoading(true);
      
      // Prepare query parameters
      const queryParams = { 
        ...params,
        limit: pagination.pageSize,
        offset: (pagination.current - 1) * pagination.pageSize,
        order_by: sorting.field,
        order: sorting.order,
        ...filters
      };
      
      // Set tag filter based on current category if no specific tag selected
      if (!queryParams.tag && category !== 'all') {
        queryParams.tag = category;
      }
      
      const response = await mathService.getProblems(queryParams);
      
      // Extract problems array and total count
      const { problems: problemsArray, total } = response;
      setProblems(problemsArray || []);
      
      // Update total for pagination
      setTotalProblems(total || 0);
      
      // Pre-render formulas
      const rendered = {};
      if (Array.isArray(problemsArray)) {
        for (const problem of problemsArray) {
          if (problem.content) {
            // 检查不同可能的题目内容位置
            // 检查不同可能的题目内容位置
            const statement = problem.content.statement || (problem.content.core && problem.content.core.stem);
            
            if (statement) {
              // 如果statement是字符串，直接使用
              if (typeof statement === 'string') {
                rendered[problem.id] = await renderFormula(statement);
              } 
              // 如果statement是对象且有content字段
              else if (statement.content) {
                rendered[problem.id] = await renderFormula(statement.content);
              }
              // 如果statement是对象且有text字段
              else if (statement.text) {
                rendered[problem.id] = await renderFormula(statement.text);
              }
              // 如果有其他结构，尝试字符串化对象但只作为后备选项
              else {
                rendered[problem.id] = await renderFormula(JSON.stringify(statement));
              }
            }
          }
        }
      }
      setRenderedProblems(rendered);
    } catch (error) {
      console.error('Error loading problems:', error);
      message.error('Failed to load problems');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Reset pagination when location changes
    setPagination({
      current: 1,
      pageSize: 10,
      total: 0
    });
    
    fetchProblems();
  }, [location.pathname, filters, sorting]);

  const handleTableChange = (pagination, filters, sorter) => {
    setPagination(pagination);
    
    // Update sorting if changed
    if (sorter && sorter.field) {
      setSorting({
        field: sorter.field,
        order: sorter.order === 'ascend' ? 'asc' : 'desc'
      });
    }
    
    fetchProblems({
      limit: pagination.pageSize,
      offset: (pagination.current - 1) * pagination.pageSize
    });
  };

  const handleFilterChange = (newFilters) => {
    setFilters({ ...filters, ...newFilters });
  };

  // 添加题目点击处理函数
  const handleProblemClick = async (record) => {
    console.log("题目点击事件 - 选中的题目:", record);
    
    try {
      // 先设置loading状态
      setLoading(true);
      
      // 从API获取完整的题目数据
      const problemDetail = await mathService.getProblemById(record.id);
      console.log("获取到的题目详情:", problemDetail);
      
      // 使用完整数据设置选中题目
      setSelectedProblem(problemDetail);
      setDrawerVisible(true);
    } catch (error) {
      console.error("获取题目详情失败:", error);
      message.error("获取题目详情失败");
      
      // 如果获取失败，回退到使用列表中的数据
      setSelectedProblem(record);
      setDrawerVisible(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div style={{ display: 'flex', height: '100%' }}>
        {/* Main Content - full width since sidebar is handled by ProLayout */}
        <div style={{ flex: 1, padding: 16 }}>
          <PageContainer subTitle={`${getCurrentCategory()} Problems`}>
            <ProCard loading={loading}>
              <ProTable
                rowKey="id"
                dataSource={problems}
                columns={[
                  {
                    title: '难度',
                    dataIndex: 'difficulty',
                    width: 120,
                    sorter: true,
                    render: (difficulty) => {
                      // 确保difficulty是数字类型
                      const difficultyValue = typeof difficulty === 'number' ? 
                        difficulty : 
                        (parseFloat(difficulty) || 3);
                      
                      // Predefined colors for every 0.25 step from 1 to 5
                      const colors = [
                        '#52c41a', // 1.00
                        '#5acc33', // 1.25
                        '#63d52d', // 1.50
                        '#6bdd26', // 1.75
                        '#73d13d', // 2.00
                        '#7fd645', // 2.25
                        '#8bdb4d', // 2.50
                        '#97e055', // 2.75
                        '#95de64', // 3.00
                        '#a5e46c', // 3.25
                        '#b5ea74', // 3.50
                        '#c5f07c', // 3.75
                        '#ffa940', // 4.00
                        '#ff9a35', // 4.25
                        '#ff8b2a', // 4.50
                        '#ff7c1f', // 4.75
                        '#ff4d4f'  // 5.00
                      ];
                      
                      // Calculate index (0-16) based on difficulty (1-5)
                      const index = Math.min(
                        Math.max(0, Math.floor((difficultyValue - 1) * 4)),
                        16
                      );
                      
                      return (
                        <Tag color={colors[index]}>
                          {difficultyValue.toFixed(1)}
                        </Tag>
                      );
                    },
                  },
                  {
                    title: '题目',
                    dataIndex: ['content', 'statement'],
                    render: (_, record) => {
                      // 辅助函数，提取题目内容的文本
                      const extractStatementText = (contentObj) => {
                        if (!contentObj) return null;
                        
                        // 尝试获取statement或stem
                        const statement = contentObj.statement || (contentObj.core && contentObj.core.stem);
                        
                        if (!statement) return null;
                        
                        // 如果已经是字符串，直接返回
                        if (typeof statement === 'string') return statement;
                        
                        // 如果是对象且有content字段，优先使用content
                        if (statement.content) return statement.content;
                        
                        // 如果是对象，尝试获取text字段
                        if (statement.text) return statement.text;
                        
                        // 如果没有可识别的格式，返回字符串形式
                        return JSON.stringify(statement);
                      };
                      
                      // 首先尝试使用预渲染的内容
                      const content = renderedProblems[record.id] || 
                                      extractStatementText(record.content) ||
                                      'No statement available';
                      
                      return (
                        <div 
                          style={{ cursor: 'pointer' }}
                          onClick={() => handleProblemClick(record)}
                          dangerouslySetInnerHTML={{ __html: content }} 
                        />
                      );
                    },
                  },
                  {
                    title: '知识点',
                    dataIndex: 'knowledge_tags',
                    width: 180,
                    render: (tags) => (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                        {Array.isArray(tags) && tags.map(tag => (
                          <Tag 
                            key={tag} 
                            color="blue"
                            style={{ marginRight: 0 }}
                            onClick={() => handleFilterChange({ tag })}
                          >
                            {tag}
                          </Tag>
                        ))}
                      </div>
                    ),
                  },
                  {
                    title: '操作',
                    width: 120,
                    render: () => (
                      <ProFormGroup>
                        <ProFormSwitch
                          name="Solved"
                          noStyle
                          checkedChildren={'已解'}
                          unCheckedChildren={'未解'}
                        />
                      </ProFormGroup>
                    ),
                  },
                ]}
                toolBarRender={() => [
                  <Button key="difficulty-filter" icon={<FilterOutlined />} onClick={() => {
                    // Toggle difficulty filter
                    if (filters.min_difficulty) {
                      handleFilterChange({ min_difficulty: null, max_difficulty: null });
                    } else {
                      handleFilterChange({ min_difficulty: 1, max_difficulty: 3 });
                    }
                  }}>
                    {filters.min_difficulty ? '清除难度筛选' : '筛选简单题目'}
                  </Button>,
                  <Button 
                    key="sort" 
                    icon={sorting.order === 'asc' ? <SortAscendingOutlined /> : <SortDescendingOutlined />}
                    onClick={() => {
                      setSorting({
                        ...sorting,
                        order: sorting.order === 'asc' ? 'desc' : 'asc'
                      });
                    }}
                  >
                    {sorting.order === 'asc' ? '升序' : '降序'}
                  </Button>,
                ]}
                search={false}
                options={false}
                pagination={{
                  ...pagination,
                  total: totalProblems,
                  showSizeChanger: true,
                  showQuickJumper: true,
                }}
                onChange={handleTableChange}
                cardProps={{
                  bodyStyle: {
                    padding: 0,
                  },
                }}
              />
            </ProCard>
          </PageContainer>
        </div>
      </div>

      { drawerVisible && selectedProblem && (
        <ProblemDetailDrawer 
          problem={selectedProblem} 
          onClose={() => setDrawerVisible(false)}
          open={drawerVisible}
        />
      )}
    </>
  );
};

export default ProblemsPage;
