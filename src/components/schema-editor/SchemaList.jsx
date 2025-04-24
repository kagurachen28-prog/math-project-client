import React, { useState, useEffect } from 'react';
import { Table, Card, message, Space, Typography, Button } from 'antd';
import { DatabaseOutlined, EditOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const { Title } = Typography;

/**
 * 显示所有可用Schema的列表组件
 */
const SchemaList = () => {
  const [schemas, setSchemas] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchSchemas();
  }, []);

  // 获取所有可用的Schema
  const fetchSchemas = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/schema-editor/schemas');
      
      if (response.data.status === 'success') {
        setSchemas(response.data.schemas || []);
      } else {
        message.error('获取Schema列表失败');
      }
    } catch (error) {
      console.error('获取Schema列表错误:', error);
      message.error('获取Schema列表失败: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  // 打开Schema编辑器
  const handleEditSchema = (schemaName) => {
    navigate(`/admin/schema-editor/${schemaName}`);
  };

  // 表格列定义
  const columns = [
    {
      title: 'Schema名称',
      dataIndex: 'name',
      key: 'name',
      render: (text) => <strong>{text}</strong>,
    },
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button 
            type="primary" 
            icon={<EditOutlined />}
            onClick={() => handleEditSchema(record.name)}
          >
            编辑规则
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <Card>
      <Space direction="vertical" style={{ width: '100%' }} size="large">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Space>
            <DatabaseOutlined style={{ fontSize: 24 }} />
            <Title level={2} style={{ margin: 0 }}>Schema验证规则编辑器</Title>
          </Space>
        </div>
        
        <Table
          columns={columns}
          dataSource={schemas}
          rowKey="name"
          loading={loading}
          pagination={false}
        />
      </Space>
    </Card>
  );
};

export default SchemaList;