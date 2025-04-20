import React from 'react';
import { Card, Avatar, Space, Divider } from 'antd';
import { Typography } from 'antd';
import { GithubOutlined } from '@ant-design/icons';
import './SummaryCard.css';

// Import Text and Title directly instead of destructuring
const Text = Typography.Text;
const Title = Typography.Title;

/**
 * Componente de tarjeta para mostrar herramientas y utilidades
 * 
 * @param {Object} props - Propiedades del componente
 * @param {string} props.title - Título de la herramienta
 * @param {string} props.description - Descripción de la herramienta
 * @param {string} props.logo - URL del logo
 * @param {string} props.author - Autor de la herramienta
 * @param {number} props.stars - Número de estrellas (opcional)
 * @param {string} props.date - Fecha de publicación/actualización (opcional)
 * @param {string} props.githubUrl - URL de GitHub (opcional)
 * @param {Function} props.onClick - Función a ejecutar al hacer clic (opcional)
 */
const SummaryCard = ({ 
  title, 
  description, 
  logo, 
  author, 
  stars, 
  date,
  githubUrl,
  onClick 
}) => {
  return (
    <Card 
      className="summary-card"
      hoverable
      onClick={onClick}
    >
      <div className="summary-card-header">
        <Avatar size={48} src={logo} className="summary-card-avatar" />
        <div className="summary-card-title">
          <Title level={3}>{title}</Title>
          <Text type="secondary">{author}</Text>
        </div>
      </div>
      
      <div className="summary-card-description">
        <Text>{description}</Text>
      </div>
      
      <Divider style={{ margin: '4px 0' }} />
      
      <div className="summary-card-footer">
        <Space>
          {stars && <Text className="summary-card-stars">★ {stars}</Text>}
          {date && <Text type="secondary">{date}</Text>}
        </Space>
        {githubUrl && (
          <a href={githubUrl} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
            <GithubOutlined className="summary-card-github-icon" />
          </a>
        )}
      </div>
    </Card>
  );
};

export default SummaryCard;