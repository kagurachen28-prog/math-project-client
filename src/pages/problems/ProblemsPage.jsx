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
      console.log('API Response:', response);
      
      // Extract problems array and total count
      const { problems: problemsArray, total } = response;
      console.log('Problems array:', problemsArray);
      console.log('Total count:', total);
      setProblems(problemsArray || []);
      
      // Update total for pagination
      setTotalProblems(total || 0);
      
      // Pre-render formulas
      const rendered = {};
      if (Array.isArray(problemsArray)) {
        for (const problem of problemsArray) {
          if (problem.content) {
            // 改进的题目内容提取函数，更健壮地处理不同数据结构
            const extractStatementContent = (problem) => {
              if (!problem) return '题目数据不完整';
              
              // 优先使用API返回的statement字段
              if (problem.content?.statement && typeof problem.content.statement === 'string' && problem.content.statement.trim()) {
                return problem.content.statement;
              }
              
              // 尝试从stem提取
              if (problem.stem) {
                if (typeof problem.stem === 'string') {
                  return problem.stem;
                } else if (problem.stem.content && typeof problem.stem.content === 'string' && problem.stem.content.trim()) {
                  return problem.stem.content;
                }
              }
              
              // 尝试从content.core.stem提取
              if (problem.content?.core?.stem) {
                const stem = problem.content.core.stem;
                if (typeof stem === 'string' && stem.trim()) {
                  return stem;
                } else if (stem.content && typeof stem.content === 'string' && stem.content.trim()) {
                  return stem.content;
                }
              }
              
              // 检查是否有图片
              if (problem.content?.core?.stem?.multimedia?.images && problem.content.core.stem.multimedia.images.length > 0) {
                return `<div>题目包含图片: <img src="${problem.content.core.stem.multimedia.images[0]}" alt="题目图片" style="max-width: 300px; max-height: 200px;" /></div>`;
              }
              
              // 如果什么都没有，显示提示信息
              return '题目内容暂无文字描述';
            };
            
            // 提取题目文本并渲染公式
            const statementContent = extractStatementContent(problem);
            if (statementContent) {
              try {
                rendered[problem.id] = await renderFormula(statementContent);
              } catch (error) {
                console.error('Error rendering formula for problem:', problem.id, error);
                rendered[problem.id] = `<span class="formula-error">公式渲染错误: ${statementContent}</span>`;
              }
            } else {
              rendered[problem.id] = '题目内容格式错误或不可用';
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
                      // 使用预渲染的内容显示题目
                      const content = renderedProblems[record.id] || '加载中...';
                      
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
                          checkedChildren={'是'}
                          unCheckedChildren={'否'}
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

// Memoize the component to prevent unnecessary re-renders
// The component will only re-render if its props change
export default React.memo(ProblemsPage);
