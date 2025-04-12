import React, { useState, useEffect } from 'react';
import { marked } from 'marked';
import hljs from 'highlight.js';
import sanitizeHtml from 'sanitize-html';
import 'highlight.js/styles/github-dark.min.css';
import 'github-markdown-css/github-markdown.css';
import { Card, Tabs, Typography, message } from 'antd';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';

// 配置 Markdown 解析器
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

// HTML 消毒配置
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
    // 处理内容中的三重反引号包裹的情况
    let processedContent = content;
    
    // 如果内容以```markdown开始并以```结束，则提取中间的内容
    if (processedContent.trim().startsWith('```markdown') && processedContent.trim().endsWith('```')) {
      processedContent = processedContent.trim()
        .replace(/^```markdown\n/, '') // 移除开头的```markdown
        .replace(/```$/, '');         // 移除结尾的```
    } else if (processedContent.trim().startsWith('```') && processedContent.trim().endsWith('```')) {
      // 处理普通的代码块，如果没有指定语言
      processedContent = processedContent.trim()
        .replace(/^```\n/, '')
        .replace(/```$/, '');
    }
    
    // 转换 Markdown 并消毒
    const dirtyHtml = marked(processedContent);
    const cleanHtml = sanitizeHtml(dirtyHtml, sanitizeOptions);
    
    // 创建临时容器处理代码块
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = cleanHtml;
    
    // 添加代码块高亮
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

const CompetitionInfo = ({ publicMode = false }) => {
  const { abbreviation } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('en');

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 如果从导航过来，location.state会包含competition数据
        if (location.state?.competition) {
          setData({
            title: {
              en: location.state.competition.title_en,
              cn: location.state.competition.title_cn
            },
            description: location.state.competition.description || {
              en: "# Content not available\n\nDetailed information will be available soon.",
              cn: "# 内容不可用\n\n详细信息即将推出。"
            }
          });
          setLoading(false);
          return;
        }

        if (publicMode) {
          // 在公开模式下，尝试从样例数据中找到匹配的竞赛
          const sampleCompetitions = [
            {
              abbreviation: "AMC",
              title: {
                en: "American Mathematics Competitions",
                cn: "美国数学竞赛"
              },
              description: {
                en: "# American Mathematics Competitions (AMC)\n\nThe American Mathematics Competitions (AMC) are a series of contests in secondary school mathematics organized by the Mathematical Association of America (MAA).",
                cn: "# 美国数学竞赛 (AMC)\n\n美国数学竞赛(AMC)是由美国数学协会(MAA)组织的中学数学系列竞赛。"
              }
            },
            {
              abbreviation: "IMO",
              title: {
                en: "International Mathematical Olympiad",
                cn: "国际数学奥林匹克竞赛"
              },
              description: {
                en: "# International Mathematical Olympiad (IMO)\n\nThe International Mathematical Olympiad (IMO) is the World Championship Mathematics Competition for High School students and is held annually in a different country.",
                cn: "# 国际数学奥林匹克竞赛 (IMO)\n\n国际数学奥林匹克竞赛(IMO)是针对高中生的世界数学锦标赛，每年在不同的国家举行。"
              }
            },
            {
              abbreviation: "IMC",
              title: {
                en: "Intermediate Mathematical Challenge",
                cn: "中级数学挑战赛"
              },
              description: {
                en: "# Intermediate Mathematical Challenge (IMC)\n\nThe Intermediate Mathematical Challenge (IMC) is a follow-on round to the UKMT Junior Mathematical Challenge.",
                cn: "# 中级数学挑战赛 (IMC)\n\n中级数学挑战赛(IMC)是UKMT初级数学挑战赛的后续轮次。"
              }
            }
          ];
          
          const matchedCompetition = sampleCompetitions.find(comp => 
            comp.abbreviation.toLowerCase() === abbreviation.toLowerCase()
          );
          
          if (matchedCompetition) {
            setData(matchedCompetition);
          } else {
            message.error('竞赛信息不存在');
            navigate('/competitions');
          }
          setLoading(false);
          return;
        }

        // 需要授权的API调用
        const token = localStorage.getItem('authToken');
        if (!token) {
          throw new Error('Not authenticated');
        }

        const response = await axios.get(`/api/competitions/${abbreviation}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        setData(response.data);
      } catch (error) {
        console.error('Failed to load competition data:', error);
        message.error('无法加载竞赛信息');
        navigate('/competitions');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [abbreviation, location.state, navigate, publicMode]);

  if (loading || !data) {
    return <div style={{ padding: 24 }}>加载竞赛信息中...</div>;
  }

  return (
    <Card
      title={
        <Title level={3} style={{ margin: 0 }}>{data.title[activeTab]}</Title>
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
            {
              <MarkdownRenderer content={data.description.en} />
            }
          </div>
        </TabPane>
        <TabPane tab="中文" key="cn">
          <div style={{ marginTop: 16 }}>
            {
              <MarkdownRenderer content={data.description.cn} />
            }
          </div>
        </TabPane>
      </Tabs>
    </Card>
  );
};

export default CompetitionInfo;