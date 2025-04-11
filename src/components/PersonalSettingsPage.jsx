import React from 'react';
import { Tabs, Typography, Button, Divider, Card, Switch, Progress, Table } from 'antd';
import { InfoCircleOutlined, FilePdfOutlined } from '@ant-design/icons';
import SubscriptionPlans from './SubscriptionPlans';
import './PersonalSettingsPage.css';

const { TabPane } = Tabs;
const { Text, Title } = Typography;

const ProfileTab = () => (
  <div className="main_section">
    <main className="dashboard_section ant-layout-content" id="settings">
      <div style={{ marginBottom: 10 }}>
        <div className="account-setting column">
          <section>
            <Text>Email: </Text>
            <Text mark>xingjingx@gmail.com</Text>
          </section>
          <Button type="primary" style={{ marginRight: 8 }}>Reset password</Button>
          <Button type="primary">Change email</Button>
        </div>
      </div>

      <div style={{ marginBottom: 30 }}>
        <div className="account-setting column">
          <section>
            <Text>Username: </Text>
            <Text mark>xingjingx</Text>
          </section>
          <Button type="primary">Update username</Button>
        </div>

        <div className="account-setting column">
          <section>
            <Text>Snip Subscription: </Text>
            <Text mark>Pro plan</Text>
          </section>
          <Button type="primary">Change subscription</Button>
        </div>

        <div className="ant-spin-nested-loading">
          <div className="ant-spin-container">
            <label className="ant-checkbox-wrapper ant-checkbox-wrapper-checked">
              <span className="ant-checkbox ant-checkbox-checked">
                <input type="checkbox" className="ant-checkbox-input" checked />
                <span className="ant-checkbox-inner"></span>
              </span>
              <span>Mathpix can use my images and PDFs to improve their OCR technology. Read the Mathpix <a href="https://mathpix.com/privacy" target="_blank">Privacy Policy</a></span>
            </label>
          </div>
        </div>
      </div>
    </main>

    <main className="dashboard_section dashboard_danger-zone ant-layout-content" id="subscription">
      <Divider />
      <Title level={3}>Delete account</Title>
      <Text>Once you delete your account, there is no going back. Please be certain.</Text>
      <div style={{ marginTop: 16 }}>
        <Button type="danger">Delete your account</Button>
      </div>
      <Text type="secondary">
        Are you sure you don't want to just <a href="/subscription">downgrade your account</a> to a <strong>FREE</strong> account? We won't charge you anymore.
      </Text>
    </main>
  </div>
);

const InvoicesTab = () => (
  <main className="ant-layout-content" style={{ minHeight: '100vh' }}>
    <div className="main_section subscription">
      <Title level={3}>Invoices</Title>
      <section className="main_layout ant-layout">
        <main className="main_content ant-layout-content">
          <div className="invoices">
            <Table
              size="small"
              columns={[
                { title: 'Id', dataIndex: 'id', className: 'id-column' },
                { title: 'Date', dataIndex: 'date', className: 'date-column' },
                { title: 'Total amount', dataIndex: 'total' },
                { title: 'Amount paid', dataIndex: 'paid' },
                { title: 'Credits applied', dataIndex: 'credits' },
                { title: 'Amount pending', dataIndex: 'pending' },
                { title: 'Status', dataIndex: 'status' },
                { 
                  title: 'Download', 
                  dataIndex: 'download', 
                  className: 'action',
                  align: 'center',
                  render: () => <FilePdfOutlined style={{ fontSize: '1.8em' }} />
                }
              ]}
              dataSource={[
                {
                  id: '633847',
                  date: 'Apr 10, 2025',
                  total: '$49.90',
                  paid: '$49.90',
                  credits: '$0.00',
                  pending: '$0.00',
                  status: 'paid'
                }
              ]}
              rowKey="id"
            />
          </div>
        </main>
      </section>
    </div>
  </main>
);

const PersonalSettingsPage = () => {
  return (
    <div className="personal-settings">
      <Tabs defaultActiveKey="1" type="line" animated={false}>
        <TabPane tab="Profile" key="1">
          <ProfileTab />
        </TabPane>
        <TabPane tab="Subscription" key="2">
          <SubscriptionPlans />
        </TabPane>
        <TabPane tab="Invoices" key="3">
          <InvoicesTab />
        </TabPane>
      </Tabs>
    </div>
  );
};

export default PersonalSettingsPage;
