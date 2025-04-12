import React, { useState, useEffect } from 'react';
import { marked } from 'marked';
import hljs from 'highlight.js';
import sanitizeHtml from 'sanitize-html';
import 'highlight.js/styles/github-dark.min.css';
import 'github-markdown-css/github-markdown.css';
import { Card, Collapse, Tabs, Button, Input, Typography } from 'antd';
import { EditOutlined, SaveOutlined, CloseOutlined } from '@ant-design/icons';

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
const { Panel } = Collapse;
const { TabPane } = Tabs;
const { TextArea } = Input;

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

const CompetitionInfo = ({ initialData, onSave }) => {
  const [data, setData] = useState(initialData);
  const [activeTab, setActiveTab] = useState('en');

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