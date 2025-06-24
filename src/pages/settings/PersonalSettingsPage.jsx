import React, { useState } from 'react';
import { 
  Card, 
  Tabs, 
  Typography, 
  Button, 
  Divider, 
  Table, 
  Space, 
  Avatar, 
  Form, 
  Input, 
  Switch,
  Tag,
  Modal,
  message,
  Tooltip,
  Row,
  Col,
  Alert
} from 'antd';
import { 
  UserOutlined, 
  MailOutlined, 
  KeyOutlined, 
  CrownOutlined,
  FilePdfOutlined,
  ExclamationCircleOutlined,
  LockOutlined,
  EditOutlined,
  CheckCircleOutlined
} from '@ant-design/icons';
import { useI18n } from '../../i18n';
import './PersonalSettingsPage.css';

const { Title, Text, Paragraph } = Typography;

const ProfileTab = () => {
  const { t } = useI18n();
  const [editingUsername, setEditingUsername] = useState(false);
  const [username, setUsername] = useState('xingjingx');

  const handleResetPassword = () => {
    Modal.confirm({
      title: t?.('settings.resetPassword') || 'Reset Password',
      icon: <ExclamationCircleOutlined />,
      content: t?.('settings.resetPasswordConfirm') || 'We will send you an email with instructions to reset your password.',
      onOk() {
        message.success(t?.('settings.resetPasswordEmailSent') || 'Password reset email sent!');
      },
    });
  };

  const handleChangeEmail = () => {
    Modal.info({
      title: t?.('settings.changeEmail') || 'Change Email',
      content: t?.('settings.changeEmailInfo') || 'Please contact support to change your email address.',
    });
  };

  const handleUpdateUsername = () => {
    setEditingUsername(false);
    message.success(t?.('settings.usernameUpdated') || 'Username updated successfully!');
  };

  const handleDeleteAccount = () => {
    Modal.confirm({
      title: t?.('settings.deleteAccount') || 'Delete Account',
      icon: <ExclamationCircleOutlined />,
      content: (
        <div>
          <p>{t?.('settings.deleteAccountWarning') || 'Once you delete your account, there is no going back. Please be certain.'}</p>
          <p>{t?.('settings.deleteAccountConfirm') || 'Type "DELETE" to confirm:'}</p>
          <Input placeholder="DELETE" />
        </div>
      ),
      okText: t?.('settings.delete') || 'Delete',
      okType: 'danger',
      cancelText: t?.('common.cancel') || 'Cancel',
      onOk() {
        message.error(t?.('settings.accountDeleted') || 'Account deletion is not available in demo mode');
      },
    });
  };

  return (
    <div className="profile-tab-content">
      {/* User Profile Card */}
      <Card className="profile-card">
        <div className="profile-header">
          <Avatar size={64} icon={<UserOutlined />} className="profile-avatar" />
          <div className="profile-info">
            <Title level={4} style={{ margin: 0 }}>{username}</Title>
            <Text type="secondary">xingjingx@gmail.com</Text>
          </div>
        </div>
      </Card>

      {/* Account Information */}
      <Card title={t?.('settings.accountInformation') || 'Account Information'} className="settings-card">
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          {/* Email Section */}
          <Row align="middle" gutter={16}>
            <Col flex="40px">
              <MailOutlined style={{ fontSize: 18, color: '#1890ff' }} />
            </Col>
            <Col flex="1">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Text strong>{t?.('settings.email') || 'Email'}</Text>
                <Text style={{ fontSize: 14 }}>xingjingx@gmail.com</Text>
              </div>
            </Col>
            <Col flex="160px" style={{ textAlign: 'right' }}>
              <Button 
                style={{ 
                  color: 'rgba(0, 0, 0, 0.85)', 
                  borderColor: '#d9d9d9',
                  backgroundColor: '#fff' 
                }} 
                onClick={handleChangeEmail}
              >
                <span style={{ color: 'inherit' }}>{t?.('settings.changeEmail') || 'Change Email'}</span>
              </Button>
            </Col>
          </Row>

          <Divider />

          {/* Username Section */}
          <Row align="middle" gutter={16}>
            <Col flex="40px">
              <UserOutlined style={{ fontSize: 18, color: '#1890ff' }} />
            </Col>
            <Col flex="1">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Text strong>{t?.('settings.username') || 'Username'}</Text>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {editingUsername ? (
                    <Input 
                      value={username} 
                      onChange={(e) => setUsername(e.target.value)}
                      onPressEnter={handleUpdateUsername}
                      style={{ flex: 1, maxWidth: 200 }}
                    />
                  ) : (
                    <Text style={{ fontSize: 14 }}>{username}</Text>
                  )}
                </div>
              </div>
            </Col>
            <Col flex="160px" style={{ textAlign: 'right' }}>
              {editingUsername ? (
                <Space size="small">
                  <Button size="small" onClick={() => setEditingUsername(false)}>
                    {t?.('common.cancel') || 'Cancel'}
                  </Button>
                  <Button size="small" type="primary" onClick={handleUpdateUsername}>
                    {t?.('common.save') || 'Save'}
                  </Button>
                </Space>
              ) : (
                <Button 
                  style={{ 
                    color: 'rgba(0, 0, 0, 0.85)', 
                    borderColor: '#d9d9d9',
                    backgroundColor: '#fff' 
                  }} 
                  onClick={() => setEditingUsername(true)}
                >
                  <span style={{ color: 'inherit' }}>{t?.('settings.updateUsername') || 'Update Username'}</span>
                </Button>
              )}
            </Col>
          </Row>

          <Divider />

          {/* Password Section */}
          <Row align="middle" gutter={16}>
            <Col flex="40px">
              <KeyOutlined style={{ fontSize: 18, color: '#1890ff' }} />
            </Col>
            <Col flex="1">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Text strong>{t?.('settings.password') || 'Password'}</Text>
                <Text type="secondary" style={{ fontSize: 14 }}>••••••••</Text>
              </div>
            </Col>
            <Col flex="160px" style={{ textAlign: 'right' }}>
              <Button 
                style={{ 
                  color: 'rgba(0, 0, 0, 0.85)', 
                  borderColor: '#d9d9d9',
                  backgroundColor: '#fff' 
                }} 
                icon={<LockOutlined />}
                onClick={handleResetPassword}
              >
                <span style={{ color: 'inherit' }}>{t?.('settings.resetPassword') || 'Reset Password'}</span>
              </Button>
            </Col>
          </Row>

          <Divider />

          {/* Subscription Section (Disabled) */}
          <Tooltip title={t?.('settings.subscriptionComingSoon') || 'Subscription management coming soon'}>
            <Row align="middle" gutter={16} style={{ opacity: 0.6 }}>
              <Col flex="40px">
                <CrownOutlined style={{ fontSize: 18, color: '#faad14' }} />
              </Col>
              <Col flex="1">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Text strong>{t?.('settings.subscription') || 'Subscription'}</Text>
                  <Space>
                    <Tag color="gold">Pro Plan</Tag>
                    <Text type="secondary">{t?.('settings.comingSoon') || 'Coming Soon'}</Text>
                  </Space>
                </div>
              </Col>
              <Col flex="160px" style={{ textAlign: 'right' }}>
                <Button disabled>
                  {t?.('settings.changeSubscription') || 'Change Subscription'}
                </Button>
              </Col>
            </Row>
          </Tooltip>
        </Space>
      </Card>


      {/* Danger Zone */}
      <Card 
        title={<Text type="danger">{t?.('settings.dangerZone') || 'Danger Zone'}</Text>} 
        className="settings-card danger-zone"
      >
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <Alert
            message={t?.('settings.deleteAccountWarning') || 'Once you delete your account, there is no going back. Please be certain.'}
            type="error"
            showIcon
          />
          <div>
            <Button type="danger" onClick={handleDeleteAccount}>
              {t?.('settings.deleteYourAccount') || 'Delete Your Account'}
            </Button>
            <Paragraph type="secondary" style={{ marginTop: 12 }}>
              {t?.('settings.downgradeInstead') || 'Consider downgrading to a FREE account instead? We won\'t charge you anymore.'}
            </Paragraph>
          </div>
        </Space>
      </Card>
    </div>
  );
};

const InvoicesTab = () => {
  const { t } = useI18n();
  
  const columns = [
    { 
      title: t?.('settings.invoiceId') || 'Invoice ID', 
      dataIndex: 'id', 
      key: 'id',
      width: 120
    },
    { 
      title: t?.('settings.date') || 'Date', 
      dataIndex: 'date', 
      key: 'date',
      width: 150
    },
    { 
      title: t?.('settings.totalAmount') || 'Total Amount', 
      dataIndex: 'total',
      key: 'total',
      render: (text) => <Text strong>{text}</Text>
    },
    { 
      title: t?.('settings.status') || 'Status', 
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'paid' ? 'success' : 'processing'}>
          {status.toUpperCase()}
        </Tag>
      )
    },
    { 
      title: t?.('settings.download') || 'Download', 
      key: 'action',
      align: 'center',
      render: () => (
        <Tooltip title={t?.('settings.downloadInvoice') || 'Download Invoice'}>
          <Button 
            type="text" 
            icon={<FilePdfOutlined style={{ fontSize: 18 }} />}
            disabled
          />
        </Tooltip>
      )
    }
  ];

  const dataSource = [
    {
      key: '1',
      id: '#633847',
      date: 'Apr 10, 2025',
      total: '$49.90',
      status: 'paid'
    }
  ];

  return (
    <div className="invoices-tab-content">
      <Alert
        message={t?.('settings.invoicesComingSoon') || 'Invoice management coming soon'}
        description={t?.('settings.invoicesDescription') || 'You will be able to view and download your invoices here.'}
        type="info"
        showIcon
        style={{ marginBottom: 24 }}
      />
      
      <Card title={t?.('settings.invoices') || 'Invoices'} className="settings-card">
        <Table
          columns={columns}
          dataSource={dataSource}
          pagination={false}
          className="invoices-table"
        />
      </Card>
    </div>
  );
};

const PersonalSettingsPage = () => {
  const { t } = useI18n();
  
  const items = [
    {
      key: '1',
      label: t?.('settings.profile') || 'Profile',
      children: <ProfileTab />
    },
    {
      key: '2',
      label: (
        <Space>
          {t?.('settings.subscription') || 'Subscription'}
          <Tag color="orange">{t?.('settings.comingSoon') || 'Coming Soon'}</Tag>
        </Space>
      ),
      children: (
        <div style={{ padding: '40px', textAlign: 'center' }}>
          <CrownOutlined style={{ fontSize: 48, color: '#faad14', marginBottom: 16 }} />
          <Title level={4}>{t?.('settings.subscriptionComingSoon') || 'Subscription Management Coming Soon'}</Title>
          <Paragraph type="secondary">
            {t?.('settings.subscriptionDescription') || 'You will be able to manage your subscription plans here.'}
          </Paragraph>
        </div>
      ),
      disabled: true
    },
    {
      key: '3',
      label: (
        <Space>
          {t?.('settings.invoices') || 'Invoices'}
          <Tag color="orange">{t?.('settings.comingSoon') || 'Coming Soon'}</Tag>
        </Space>
      ),
      children: <InvoicesTab />,
      disabled: true
    }
  ];

  return (
    <div className="personal-settings-page">
      <div className="settings-header">
        <Title level={2}>{t?.('settings.personalSettings') || 'Personal Settings'}</Title>
        <Paragraph type="secondary">
          {t?.('settings.manageYourAccount') || 'Manage your account settings and preferences'}
        </Paragraph>
      </div>
      
      <Tabs 
        defaultActiveKey="1" 
        items={items}
        className="settings-tabs"
      />
    </div>
  );
};

export default PersonalSettingsPage;