import React from 'react';
import SummaryCard from './cards/SummaryCard';

/**
 * Componente que muestra la tarjeta de MarkItDown
 */
const MarkItDownCard = () => {
  // Logo de Microsoft (cuatro cuadrados de colores)
  const microsoftLogo = 'https://upload.wikimedia.org/wikipedia/commons/2/25/Microsoft_icon.svg';

  // Información de la herramienta
  const toolInfo = {
    title: 'MarkItDown',
    description: '将文件和办公文档转换为Markdown的Python工具。',
    logo: microsoftLogo,
    author: 'microsoft',
    stars: 48417,
    date: '2024-11-14',
    githubUrl: 'https://github.com/microsoft/markitdown'
  };

  // Función para manejar el clic en la tarjeta
  const handleCardClick = () => {
    window.open(toolInfo.githubUrl, '_blank');
  };

  return (
    <div style={{ padding: '24px', maxWidth: '500px', margin: '0 auto' }}>
      <SummaryCard
        title={toolInfo.title}
        description={toolInfo.description}
        logo={toolInfo.logo}
        author={toolInfo.author}
        stars={toolInfo.stars}
        date={toolInfo.date}
        githubUrl={toolInfo.githubUrl}
        onClick={handleCardClick}
      />
    </div>
  );
};

export default MarkItDownCard;