import React, { useState, useEffect } from 'react';
import { marked } from 'marked';
import hljs from 'highlight.js';
import sanitizeHtml from 'sanitize-html';
import 'highlight.js/styles/github-dark.min.css';
import 'github-markdown-css/github-markdown.css';
import { Card, Tabs, Typography, message, Spin, Button, Descriptions, Tag, Divider, Empty, Space, List } from 'antd';
import { getCompetitionDetail, getPapersByCompetition } from '../api/mathService';
import { useTechGradient } from '../components/MyTheme';
import './CompetitionInfo.css';
import { useParams, useNavigate } from 'react-router-dom';
import { FilePdfOutlined, FileTextOutlined, GlobalOutlined, TrophyOutlined, CalendarOutlined } from '@ant-design/icons';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { useI18n } from '../i18n';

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

const { Title, Text, Paragraph } = Typography;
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
      className="markdown-body competition-markdown"
      dangerouslySetInnerHTML={{ __html: processedHtml }}
    />
  );
};

const CompetitionInfo = ({ competition }) => {
  const { abbreviation } = useParams();
  const navigate = useNavigate();
  const { locale, t } = useI18n();
  
  const [competitionData, setCompetitionData] = useState(null);
  const [pastPapers, setPastPapers] = useState(null);
  const [loading, setLoading] = useState(true);
  const gradient = useTechGradient();

  useEffect(() => {
    const loadCompetitionData = async () => {
      try {
        setLoading(true);
        // Always fetch from API first to get full details
        const apiData = await getCompetitionDetail(competition?.abbreviation || abbreviation);
        setCompetitionData(apiData);
        
        // Get past papers for this competition
        if (apiData?.id) {
          try {
            const papersData = await getPapersByCompetition(apiData.id);
            setPastPapers(papersData);
          } catch (error) {
            console.error('Failed to load past papers:', error);
          }
        }
      } catch (error) {
        console.error('Failed to load competition data:', error);
        // If API call fails, fall back to props data
        if (competition) {
          setCompetitionData(competition);
        }
      } finally {
        setLoading(false);
      }
    };
    
    if (competition?.abbreviation || abbreviation) {
      loadCompetitionData();
    }
  }, [competition, abbreviation]);
  
  const viewAllPapers = (competitionId) => {
    navigate(`/past-papers?competitionId=${competitionId}`);
  };
  
  const startPaper = (paperId) => {
    navigate(`/past-papers/exam/${paperId}`);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '50px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  
  if (!competitionData) {
    return (
      <Empty 
        description={locale === 'zh' ? '竞赛信息不存在' : 'Competition information not found'} 
        style={{ padding: '50px 0' }}
      />
    );
  }
  
  // Choose description based on the current language
  const description = locale === 'zh' ? competitionData.description_cn : competitionData.description_en;
  
  return (
    <div className="competition-info-container">
      <Card bordered={false} className="competition-info-card">
        <Typography>
          <div className="competition-info-header">
            <div>
              <Title level={2}>
                {locale === 'zh' ? competitionData.title_cn : competitionData.title_en}
              </Title>
              <div className="competition-info-tags">
                <Tag color="blue">{competitionData.abbreviation}</Tag>
                <Tag color="purple">{competitionData.level}</Tag>
                <Tag color="green">{competitionData.region}</Tag>
              </div>
            </div>
            <TrophyOutlined className="competition-trophy-icon" />
          </div>
          
          <Descriptions column={2} className="competition-info-descriptions">
            <Descriptions.Item 
              label={<><GlobalOutlined /> {locale === 'zh' ? '官方网站' : 'Official Website'}</>}
              span={2}
            >
              <a href={competitionData.website} target="_blank" rel="noopener noreferrer">
                {competitionData.website}
              </a>
            </Descriptions.Item>
          </Descriptions>
          
          <Divider orientation="left">
            {locale === 'zh' ? '竞赛介绍' : 'Competition Introduction'}
          </Divider>
          
          <div className="competition-description markdown-body">
            <ReactMarkdown 
              remarkPlugins={[remarkGfm]} 
              rehypePlugins={[rehypeRaw]}
              components={{
                h1: ({node, ...props}) => <h1 style={{borderBottom: '1px solid #eaecef', paddingBottom: '.3em'}} {...props}/>,
                h2: ({node, ...props}) => <h2 style={{borderBottom: '1px solid #eaecef', paddingBottom: '.3em'}} {...props}/>,
                pre: ({node, ...props}) => <pre style={{background: '#f6f8fa', padding: '16px'}} {...props}/>,
                code: ({node, inline, ...props}) => 
                  inline 
                    ? <code style={{background: 'rgba(27,31,35,.05)', padding: '0.2em 0.4em'}} {...props}/> 
                    : <code {...props}/>,
                blockquote: ({node, ...props}) => <blockquote style={{borderLeft: '0.25em solid #dfe2e5', padding: '0 1em'}} {...props}/>,
                img: ({node, ...props}) => <img style={{maxWidth: '100%'}} {...props}/>,
              }}
            >
              {description || (locale === 'zh' ? '暂无详细介绍' : 'No description available')}
            </ReactMarkdown>
          </div>
          
          {pastPapers && pastPapers.years && pastPapers.years.length > 0 && (
            <>
              <Divider orientation="left">
                {locale === 'zh' ? '历年试卷' : 'Past Papers'}
              </Divider>
              
              <div className="past-papers-actions">
                <Button 
                  type="primary" 
                  icon={<FileTextOutlined />}
                  onClick={() => viewAllPapers(competitionData.id)}
                >
                  {locale === 'zh' ? '查看全部试卷' : 'View All Papers'}
                </Button>
              </div>
              
              {pastPapers.years.slice(0, 3).map(year => (
                <div key={year} className="year-papers-container">
                  <Title level={4}>
                    <CalendarOutlined style={{ marginRight: 8 }} />
                    {year}{locale === 'zh' ? '年试卷' : ' Papers'}
                  </Title>
                  <List
                    className="papers-list"
                    dataSource={pastPapers.papersByYear[year] || []}
                    renderItem={paper => (
                      <List.Item
                        key={paper.paper_id}
                        actions={[
                          <Button 
                            type="primary" 
                            size="small" 
                            onClick={() => startPaper(paper.paper_id)}
                          >
                            {locale === 'zh' ? '开始做题' : 'Start Exam'}
                          </Button>
                        ]}
                      >
                        <List.Item.Meta
                          avatar={<FilePdfOutlined style={{ fontSize: 24 }} />}
                          title={paper.title}
                          description={`${locale === 'zh' ? '难度' : 'Difficulty'}: ${paper.difficulty ? paper.difficulty.toFixed(1) + '/5.0' : (locale === 'zh' ? '未知' : 'Unknown')} | ${locale === 'zh' ? '时长' : 'Duration'}: ${paper.duration ? paper.duration + (locale === 'zh' ? '分钟' : ' min') : (locale === 'zh' ? '不限时' : 'No time limit')}`}
                        />
                      </List.Item>
                    )}
                  />
                </div>
              ))}
              
              {pastPapers.years.length > 3 && (
                <div className="view-more-container">
                  <Button onClick={() => viewAllPapers(competitionData.id)}>
                    {locale === 'zh' ? '查看更多年份试卷...' : 'View more years...'}
                  </Button>
                </div>
              )}
            </>
          )}
        </Typography>
      </Card>
    </div>
  );
};

export default CompetitionInfo;
