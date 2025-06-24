import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Card, Row, Col, Statistic, Table, Tabs, Space, Button, Tag, Progress,
  Typography, Timeline, List, Avatar, Badge, Tooltip, Select, DatePicker,
  Segmented, Alert, Spin, Modal, Form, Input, message, Popconfirm, Empty, InputNumber
} from 'antd';
import {
  UserOutlined, FileTextOutlined, BookOutlined, TrophyOutlined,
  TeamOutlined, ClockCircleOutlined, CheckCircleOutlined, SyncOutlined,
  BarChartOutlined, SettingOutlined, DeleteOutlined, EditOutlined,
  PlusOutlined, ExclamationCircleOutlined, LineChartOutlined,
  DatabaseOutlined, ApiOutlined, SafetyOutlined, DashboardOutlined,
  GlobalOutlined, MailOutlined, PhoneOutlined, CalendarOutlined,
  RiseOutlined, FallOutlined, WarningOutlined, SaveOutlined
} from '@ant-design/icons';
import { Line, Column, Pie } from '@ant-design/plots';
import { useI18n } from '../../i18n';
import dayjs from 'dayjs';
import SchemaEditor from '../../components/admin/SchemaEditor';

const { Title, Text, Paragraph } = Typography;
const { RangePicker } = DatePicker;
const { Option } = Select;

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { t } = useI18n();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [timeRange, setTimeRange] = useState('week'); // today, week, month, year
  const [dashboardData, setDashboardData] = useState({
    overview: {
      totalUsers: 0,
      activeUsers: 0,
      totalExams: 0,
      totalProblems: 0,
      totalAttempts: 0,
      averageScore: 0,
      newUsersToday: 0,
      serverStatus: 'healthy'
    },
    userStats: [],
    examStats: [],
    systemLogs: [],
    userActivity: [],
    performanceMetrics: {
      cpuUsage: 0,
      memoryUsage: 0,
      requestsPerMinute: 0,
      averageResponseTime: 0
    }
  });
  const [users, setUsers] = useState([]);
  const [editingUser, setEditingUser] = useState(null);
  const [userModalVisible, setUserModalVisible] = useState(false);
  const [form] = Form.useForm();

  // Check if user is admin
  useEffect(() => {
    const checkAdminAccess = async () => {
      const authToken = localStorage.getItem('authToken');
      const userRoles = JSON.parse(localStorage.getItem('user_roles') || '[]');
      
      console.log('Admin Dashboard - Checking admin access:');
      console.log('Auth token exists:', !!authToken);
      console.log('User roles from localStorage:', userRoles);
      
      // First check localStorage
      if (!userRoles.includes('admin')) {
        console.warn('User does not have admin role in localStorage');
        
        // Try to verify with backend
        try {
          const response = await fetch('/api/admin/check-admin', {
            headers: {
              'Authorization': authToken ? `Bearer ${authToken}` : '',
              'Content-Type': 'application/json'
            }
          });
          
          if (response.ok) {
            const data = await response.json();
            console.log('Backend admin check:', data);
            
            if (!data.isAdmin) {
              message.error(t('admin.dashboard.accessDenied'));
              navigate('/403');
              return;
            }
            
            // Update localStorage with correct roles
            if (data.user.roles && !userRoles.includes('admin')) {
              localStorage.setItem('user_roles', JSON.stringify(data.user.roles));
              console.log('Updated user roles in localStorage');
            }
          } else {
            console.error('Admin check failed with status:', response.status);
            message.error(t('admin.dashboard.accessDenied'));
            navigate('/403');
            return;
          }
        } catch (error) {
          console.error('Error checking admin status:', error);
          message.error(t('admin.dashboard.accessDenied'));
          navigate('/403');
          return;
        }
      }
      
      // If we get here, user is admin
      console.log('Admin access verified, fetching dashboard data...');
      fetchDashboardData();
      fetchUsers();
    };
    
    checkAdminAccess();
  }, [timeRange]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const authToken = localStorage.getItem('authToken');
      const response = await fetch(`/api/admin/dashboard?timeRange=${timeRange}`, {
        headers: {
          'Authorization': authToken ? `Bearer ${authToken}` : '',
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) {
        if (response.status === 403) {
          navigate('/403');
          return;
        }
        throw new Error('Failed to fetch dashboard data');
      }
      const data = await response.json();
      setDashboardData(data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      message.error(t('admin.dashboard.loadingFailed'));
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const authToken = localStorage.getItem('authToken');
      const response = await fetch('/api/admin/users', {
        headers: {
          'Authorization': authToken ? `Bearer ${authToken}` : '',
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) throw new Error('Failed to fetch users');
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error('Error fetching users:', error);
      message.error(t('admin.dashboard.loadingFailed'));
    }
  };

  const handleEditUser = (user) => {
    setEditingUser(user);
    form.setFieldsValue({
      username: user.username,
      email: user.email,
      roles: user.roles
    });
    setUserModalVisible(true);
  };

  const handleSaveUser = async () => {
    try {
      const values = await form.validateFields();
      const authToken = localStorage.getItem('authToken');
      const response = await fetch(`/api/admin/users/${editingUser.id}`, {
        method: 'PUT',
        headers: { 
          'Authorization': authToken ? `Bearer ${authToken}` : '',
          'Content-Type': 'application/json' 
        },
        body: JSON.stringify(values)
      });
      
      if (!response.ok) throw new Error('Failed to update user');
      
      message.success(t('admin.dashboard.userUpdated'));
      setUserModalVisible(false);
      fetchUsers();
    } catch (error) {
      console.error('Error updating user:', error);
      message.error(t('admin.dashboard.userUpdateFailed'));
    }
  };

  const handleDeleteUser = async (userId) => {
    try {
      const authToken = localStorage.getItem('authToken');
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': authToken ? `Bearer ${authToken}` : '',
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) throw new Error('Failed to delete user');
      
      message.success(t('admin.dashboard.userDeleted'));
      fetchUsers();
    } catch (error) {
      console.error('Error deleting user:', error);
      message.error(t('admin.dashboard.userDeleteFailed'));
    }
  };

  // Chart configurations
  const userGrowthConfig = {
    data: dashboardData.userStats || [],
    xField: 'date',
    yField: 'count',
    seriesField: 'type',
    smooth: true,
    animation: {
      appear: {
        animation: 'path-in',
        duration: 1000,
      },
    },
  };

  const examDistributionConfig = {
    data: dashboardData.examStats || [],
    xField: 'competition',
    yField: 'count',
    label: {
      position: 'middle',
      style: {
        fill: '#FFFFFF',
        opacity: 0.6,
      },
    },
  };

  const userRoleDistributionConfig = {
    data: [
      { type: t('admin.dashboard.students'), value: dashboardData.overview.totalUsers - 10 },
      { type: t('admin.dashboard.teachers'), value: 8 },
      { type: t('admin.dashboard.admins'), value: 2 }
    ],
    angleField: 'value',
    colorField: 'type',
    radius: 0.8,
    label: {
      type: 'spider',
      labelHeight: 28,
      content: '{name}\n{percentage}',
    },
  };

  const columns = [
    {
      title: t('admin.dashboard.username'),
      dataIndex: 'username',
      key: 'username',
      render: (text, record) => (
        <Space>
          <Avatar icon={<UserOutlined />} />
          <Text>{text}</Text>
          {record.is_online && <Badge status="success" />}
        </Space>
      ),
    },
    {
      title: t('admin.dashboard.email'),
      dataIndex: 'email',
      key: 'email',
      render: (text) => text || '-',
    },
    {
      title: t('admin.dashboard.roles'),
      dataIndex: 'roles',
      key: 'roles',
      render: (roles) => (
        <Space>
          {roles.map(role => (
            <Tag key={role} color={
              role === 'admin' ? 'red' : 
              role === 'teacher' ? 'blue' : 
              'green'
            }>
              {role.toUpperCase()}
            </Tag>
          ))}
        </Space>
      ),
    },
    {
      title: t('admin.dashboard.status'),
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'active' ? 'green' : 'red'}>
          {status === 'active' ? t('admin.dashboard.active') : t('admin.dashboard.inactive')}
        </Tag>
      ),
    },
    {
      title: t('admin.dashboard.lastLogin'),
      dataIndex: 'last_login',
      key: 'last_login',
      render: (date) => date ? dayjs(date).format('YYYY-MM-DD HH:mm') : '-',
    },
    {
      title: t('admin.dashboard.actions'),
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEditUser(record)}
          >
            {t('admin.dashboard.edit')}
          </Button>
          <Popconfirm
            title={t('admin.dashboard.confirmDelete')}
            onConfirm={() => handleDeleteUser(record.id)}
            okText={t('common.confirm')}
            cancelText={t('common.cancel')}
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              {t('admin.dashboard.delete')}
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 24 }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Title level={2}>
              <DashboardOutlined /> {t('admin.dashboard.title')}
            </Title>
          </Col>
          <Col>
            <Space>
              <Segmented
                value={timeRange}
                onChange={setTimeRange}
                options={[
                  { label: t('admin.dashboard.today'), value: 'today' },
                  { label: t('admin.dashboard.week'), value: 'week' },
                  { label: t('admin.dashboard.month'), value: 'month' },
                  { label: t('admin.dashboard.year'), value: 'year' },
                ]}
              />
              <Button
                icon={<SyncOutlined />}
                onClick={fetchDashboardData}
                loading={loading}
              >
                {t('admin.dashboard.refresh')}
              </Button>
            </Space>
          </Col>
        </Row>
      </div>

      <Spin spinning={loading}>
        <Tabs 
          activeKey={activeTab} 
          onChange={setActiveTab}
          items={[
            {
              key: 'overview',
              label: t('admin.dashboard.overview'),
              children: (
                <>
                  {/* System Status Alert */}
                  <Alert
                    message={t('admin.dashboard.serverStatus')}
                    description={dashboardData.overview.serverStatus === 'healthy' ? t('admin.dashboard.healthy') : dashboardData.overview.serverStatus}
                    type={dashboardData.overview.serverStatus === 'healthy' ? 'success' : 'warning'}
                    showIcon
                    style={{ marginBottom: 24 }}
                    icon={dashboardData.overview.serverStatus === 'healthy' ? 
                      <CheckCircleOutlined /> : <WarningOutlined />
                    }
                  />

                  {/* Statistics Cards */}
                  <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                    <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title={t('admin.dashboard.totalUsers')}
                    value={dashboardData.overview.totalUsers}
                    prefix={<TeamOutlined />}
                    suffix={
                      <Text type="success" style={{ fontSize: 14 }}>
                        +{dashboardData.overview.newUsersToday} {t('admin.dashboard.today').toLowerCase()}
                      </Text>
                    }
                  />
                </Card>
              </Col>
                    <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title={t('admin.dashboard.activeUsers')}
                    value={dashboardData.overview.activeUsers}
                    prefix={<UserOutlined />}
                    valueStyle={{ color: '#52c41a' }}
                  />
                </Card>
              </Col>
                    <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title={t('admin.dashboard.totalExams')}
                    value={dashboardData.overview.totalExams}
                    prefix={<FileTextOutlined />}
                  />
                </Card>
              </Col>
                    <Col xs={24} sm={12} md={6}>
                <Card>
                  <Statistic
                    title={t('admin.dashboard.totalProblems')}
                    value={dashboardData.overview.totalProblems}
                    prefix={<BookOutlined />}
                  />
                </Card>
              </Col>
                  </Row>

                  {/* Charts */}
                  <Row gutter={[16, 16]}>
                    <Col xs={24} lg={12}>
                <Card title={t('admin.dashboard.userGrowthTrend')} extra={<LineChartOutlined />}>
                  {dashboardData.userStats.length > 0 ? (
                    <Line {...userGrowthConfig} height={300} />
                  ) : (
                    <Empty description={t('common.noData')} />
                  )}
                </Card>
              </Col>
                    <Col xs={24} lg={12}>
                <Card title={t('admin.dashboard.examDistribution')} extra={<BarChartOutlined />}>
                  {dashboardData.examStats.length > 0 ? (
                          <Column {...examDistributionConfig} height={300} />
                  ) : (
                    <Empty description={t('common.noData')} />
                  )}
                </Card>
              </Col>
                  </Row>

                  {/* Performance Metrics */}
                  <Card title={t('admin.dashboard.performance')} style={{ marginTop: 16 }}>
                    <Row gutter={[16, 16]}>
                      <Col xs={12} md={6}>
                  <Statistic
                    title="CPU Usage"
                    value={dashboardData.performanceMetrics.cpuUsage}
                    suffix="%"
                    prefix={<DatabaseOutlined />}
                  />
                  <Progress 
                    percent={dashboardData.performanceMetrics.cpuUsage} 
                    strokeColor={{
                      '0%': '#108ee9',
                      '100%': '#87d068',
                    }}
                  />
                </Col>
                      <Col xs={12} md={6}>
                  <Statistic
                    title="Memory Usage"
                    value={dashboardData.performanceMetrics.memoryUsage}
                    suffix="%"
                    prefix={<DatabaseOutlined />}
                  />
                  <Progress 
                    percent={dashboardData.performanceMetrics.memoryUsage}
                    strokeColor={{
                      '0%': '#108ee9',
                      '100%': '#87d068',
                    }}
                  />
                </Col>
                      <Col xs={12} md={6}>
                  <Statistic
                    title="Requests/min"
                    value={dashboardData.performanceMetrics.requestsPerMinute}
                    prefix={<ApiOutlined />}
                  />
                </Col>
                      <Col xs={12} md={6}>
                  <Statistic
                    title="Avg Response Time"
                    value={dashboardData.performanceMetrics.averageResponseTime}
                    suffix="ms"
                    prefix={<ClockCircleOutlined />}
                  />
                </Col>
                      </Row>
                  </Card>
                </>
              )
            },
            {
              key: 'users',
              label: t('admin.dashboard.userManagement'),
              children: (
                <Card
              title={t('admin.dashboard.users')}
              extra={
                <Button type="primary" icon={<PlusOutlined />}>
                  {t('admin.dashboard.addUser')}
                </Button>
              }
            >
              <Table
                columns={columns}
                dataSource={users}
                rowKey="id"
                pagination={{ pageSize: 10 }}
              />
            </Card>
              )
            },
            {
              key: 'logs',
              label: t('admin.dashboard.systemLogs'),
              children: (
                    <Card title={t('admin.dashboard.systemLogs')}>
                  <Timeline mode="left">
                {dashboardData.systemLogs.map((log, index) => (
                  <Timeline.Item
                    key={index}
                    color={
                      log.level === 'error' ? 'red' :
                      log.level === 'warning' ? 'orange' :
                      'green'
                    }
                    label={dayjs(log.timestamp).format('YYYY-MM-DD HH:mm:ss')}
                  >
                    <Card size="small">
                      <Space direction="vertical" size="small">
                        <Space>
                          <Tag color={
                            log.level === 'error' ? 'red' :
                            log.level === 'warning' ? 'orange' :
                            'green'
                          }>
                            {log.level.toUpperCase()}
                          </Tag>
                          <Text strong>{log.action}</Text>
                        </Space>
                        <Text type="secondary">{log.message}</Text>
                        {log.user && (
                          <Text type="secondary">
                            {t('admin.dashboard.user')}: {log.user}
                          </Text>
                        )}
                      </Space>
                    </Card>
                  </Timeline.Item>
                ))}
                  </Timeline>
                </Card>
              )
            },
            {
              key: 'analytics',
              label: 'Analytics',
              children: (
                <Row gutter={[16, 16]}>
                    <Col xs={24} md={12}>
                    <Card title={t('admin.dashboard.userDistribution')}>
                      <Pie {...userRoleDistributionConfig} height={300} />
                    </Card>
                  </Col>
                    <Col xs={24} md={12}>
                    <Card title={t('admin.dashboard.recentActivity')}>
                      <List
                    dataSource={dashboardData.userActivity}
                    renderItem={item => (
                      <List.Item>
                        <List.Item.Meta
                          avatar={<Avatar icon={<UserOutlined />} />}
                          title={<Text>{item.username}</Text>}
                          description={
                            <Space direction="vertical" size="small">
                              <Text type="secondary">{item.action}</Text>
                              <Text type="secondary" style={{ fontSize: 12 }}>
                                {dayjs(item.timestamp).fromNow()}
                              </Text>
                            </Space>
                          }
                        />
                      </List.Item>
                    )}
                      />
                    </Card>
                  </Col>
                </Row>
              )
            },
            {
              key: 'settings',
              label: t('admin.dashboard.settings'),
              children: (
                <Card title={t('admin.dashboard.systemSettings')}>
                  <Form layout="vertical">
                    <Row gutter={16}>
                      <Col span={12}>
                    <Form.Item label={t('admin.dashboard.siteName')}>
                      <Input defaultValue="Math Competition Platform" placeholder={t('admin.dashboard.siteName')} />
                    </Form.Item>
                  </Col>
                        <Col span={12}>
                    <Form.Item label={t('admin.dashboard.adminEmail')}>
                      <Input defaultValue="admin@mathplatform.com" placeholder={t('admin.dashboard.adminEmail')} />
                    </Form.Item>
                  </Col>
                      </Row>
                    <Row gutter={16}>
                      <Col span={12}>
                    <Form.Item label={t('admin.dashboard.defaultExamDuration')}>
                      <InputNumber defaultValue={60} suffix="minutes" style={{ width: '100%' }} />
                    </Form.Item>
                  </Col>
                        <Col span={12}>
                    <Form.Item label={t('admin.dashboard.maxUploadSize')}>
                      <InputNumber defaultValue={10} suffix="MB" style={{ width: '100%' }} />
                    </Form.Item>
                  </Col>
                      </Row>
                <Form.Item>
                  <Space>
                    <Button type="primary" icon={<SaveOutlined />}>
                      {t('admin.dashboard.saveSettings')}
                    </Button>
                    <Button icon={<SyncOutlined />}>
                      Reset to Default
                    </Button>
                  </Space>
                </Form.Item>
                  </Form>
                </Card>
              )
            },
            {
              key: 'schema-editor',
              label: t('admin.dashboard.schemaEditor'),
              children: <SchemaEditor />
            }
          ]}
        />
      </Spin>

      {/* User Edit Modal */}
      <Modal
        title={t('admin.dashboard.editUser')}
        visible={userModalVisible}
        onOk={handleSaveUser}
        onCancel={() => setUserModalVisible(false)}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="username"
            label={t('admin.dashboard.username')}
            rules={[{ required: true }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="email"
            label={t('admin.dashboard.email')}
            rules={[{ type: 'email' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="roles"
            label={t('admin.dashboard.roles')}
            rules={[{ required: true }]}
          >
            <Select mode="multiple">
              <Option value="student">{t('admin.dashboard.students')}</Option>
              <Option value="teacher">{t('admin.dashboard.teachers')}</Option>
              <Option value="admin">{t('admin.dashboard.admins')}</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminDashboard;