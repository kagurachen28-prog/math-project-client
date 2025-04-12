import React, { useState, useEffect } from 'react';
import { marked } from 'marked';
import hljs from 'highlight.js';
import sanitizeHtml from 'sanitize-html';
import 'highlight.js/styles/github-dark.min.css';
import 'github-markdown-css/github-markdown.css';
import { Card, Tabs, Typography, message, Spin } from 'antd';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { getCompetitionDetail } from '../api/mathService';
import { useTechGradient } from '../components/MyTheme';

// Markdown parser config
marked.setOptions({
  highlight: function(code, lang) {
    const language = hljs.getLanguage(lang) ? lang : 'plaintext';
    return hljs.highlight(code, { language }).value;
  },
  breaks: true,
  gfm: true,
  smartLists: true,
  smartypants: true
});

// HTML sanitize config
const sanitizeOptions = {
  allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'span']),
  allowedAttributes: {
    '*': ['class', 'style', 'id'],
    a: ['href', 'target', 'rel'],
    img: ['src', 'alt', 'width', 'height'],
    code: ['class'],
    pre: ['class']
  },
  allowedSchemes: ['http', 'https', 'data']
};

const { Title } = Typography;
const { TabPane } = Tabs;

const MarkdownRenderer = ({ content }) => {
  const [processedHtml, setProcessedHtml] = useState('');
  
  useEffect(() => {
    let processedContent = content || '';
    
    if (processedContent.trim().startsWith('```markdown') && processedContent.trim().endsWith('```')) {
      processedContent = processedContent.trim()
        .replace(/^```markdown\n/, '')
        .replace(/```$/, '');
    } else if (processedContent.trim().startsWith('```') && processedContent.trim().endsWith('```')) {
      processedContent = processedContent.trim()
        .replace(/^```\n/, '')
        .replace(/```$/, '');
    }
    
    const dirtyHtml = marked(processedContent);
    const cleanHtml = sanitizeHtml(dirtyHtml, sanitizeOptions);
    
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = cleanHtml;
    
    tempDiv.querySelectorAll('pre code').forEach((block) => {
      hljs.highlightElement(block);
    });

    setProcessedHtml(tempDiv.innerHTML);
  }, [content]);

  return (
    <div 
      className="markdown-body"
      dangerouslySetInnerHTML={{ __html: processedHtml }}
      style={{
        padding: 24,
        borderRadius: 8,
        backgroundColor: '#fff',
        border: '1px solid #e8e8e8',
        fontSize: 15,
        lineHeight: 1.8
      }}
    />
  );
};

const CompetitionInfo = () => {
  const { abbreviation } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('en');
  const gradient = useTechGradient();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const competitionData = await getCompetitionDetail(abbreviation);
        setData(competitionData);
      } catch (error) {
        console.error('Failed to fetch competition details:', error);
        if (error.response?.status === 401) {
          navigate('/login');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [abbreviation, navigate]);

  if (loading) {
    return <Spin size="large" style={{ display: 'flex', justifyContent: 'center', marginTop: 48 }} />;
  }

  if (!data) {
    return <div style={{ padding: 24, textAlign: 'center' }}>Failed to load competition data</div>;
  }

  return (
    <Card
      style={{
        borderRadius: 0,
        border: 0,
        background: gradient
      }}
      title={
        <Title level={3} style={{ margin: 0 }}>{abbreviation}</Title>
      }
      headStyle={{ borderBottom: 'none' }}
      bodyStyle={{ paddingTop: 0 }}
    >
      <Tabs 
        activeKey={activeTab} 
        onChange={setActiveTab}
        tabBarStyle={{ marginBottom: 24 }}
      >
        <TabPane tab="English" key="en">
          <div style={{ marginTop: 16 }}>
            <MarkdownRenderer content={data.description_en || ''} />
          </div>
        </TabPane>
        <TabPane tab="中文" key="cn">
          <div style={{ marginTop: 16 }}>
            <MarkdownRenderer content={data.description_cn || ''} />
          </div>
        </TabPane>
      </Tabs>
    </Card>
  );
};

export default CompetitionInfo;
