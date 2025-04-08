import React, { useState, useEffect } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import KnowledgeDetailDrawer from './KnowledgeDetailDrawer';
import { getCategoryList, getFormulaList } from '../api/knowledgeService';
import { CalculatorOutlined, SearchOutlined, PlusOutlined } from '@ant-design/icons';
import { Input, Button, Menu, Row, Col } from 'antd';
import { PageContainer, ProCard, ProFormGroup, ProFormSwitch } from '@ant-design/pro-components';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkMath from 'remark-math';
import remarkRehype from 'remark-rehype';
import rehypeKatex from 'rehype-katex';
import rehypeStringify from 'rehype-stringify';
import { theme } from 'antd';

const { useToken } = theme;

const FormulaItem = (props) => {
  const { token } = useToken();
  return (
    <div
      style={{
        color: token.colorTextSecondary,
        fontSize: 14,
        cursor: 'pointer',
        lineHeight: '22px',
        marginBottom: 8,
        width: '33.33%',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.color = token.colorPrimary)}
      onMouseLeave={(e) => (e.currentTarget.style.color = token.colorTextSecondary)}
    >
      {props.children}
      <CalculatorOutlined style={{ marginLeft: 4 }} />
    </div>
  );
};

const SearchFormulas = () => {
  const { token } = useToken();
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        marginRight: 24,
      }}
    >
      <Input
        style={{
          borderRadius: 4,
          marginRight: 12,
          backgroundColor: token.colorBgTextHover,
        }}
        prefix={
          <SearchOutlined style={{ color: token.colorTextLightSolid }} />
        }
        placeholder="搜索数学公式"
        variant="borderless"
      />
      <PlusOutlined
        style={{
          color: token.colorPrimary,
          fontSize: 24,
        }}
      />
    </div>
  );
};

const renderFormula = async (formulaText) => {
  try {
    // Handle both $$...$$ and \[...\] delimiters
    const processedText = formulaText
      .replace(/^\$\$(.*)\$\$$/, '$1')
      .replace(/^\\\[(.*)\\\]$/, '$1');
      
    const result = await unified()
      .use(remarkParse)
      .use(remarkMath)
      .use(remarkRehype)
      .use(rehypeKatex, { 
        strict: false,
        output: 'mathml',
        trust: true,
        macros: {
          "\\binom": "\\genfrac{(}{)}{0pt}{}{#1}{#2}"
        }
      })
      .use(rehypeStringify)
      .process(processedText);
    return result.toString();
  } catch (err) {
    console.error('Error rendering LaTeX:', err);
    return formulaText;
  }
};

const FormulaPage = () => {
  const location = useLocation();
  const params = useParams();
  const [formulas, setFormulas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [renderedFormulas, setRenderedFormulas] = useState({});
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedFormula, setSelectedFormula] = useState(null);

  // Extract category from path (e.g. /formulas/algebra -> algebra)
  const getCurrentCategory = () => {
    const pathParts = location.pathname.split('/');
    return pathParts[pathParts.length - 1];
  };

  useEffect(() => {
    const fetchFormulas = async () => {
      const category = getCurrentCategory();
      if (!category) return;
      
      try {
        setLoading(true);
        const formulaData = await getFormulaList(category);
        setFormulas(formulaData);
        
        // Pre-render formulas
        const rendered = {};
        for (const formula of formulaData) {
          rendered[formula.id] = await renderFormula(formula.description);
        }
        setRenderedFormulas(rendered);
      } catch (error) {
        console.error('Error loading formulas:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFormulas();
  }, [location.pathname]);

  return (
    <>
      <div style={{ display: 'flex', height: '100%' }}>
      {/* Main Content - full width since sidebar is handled by ProLayout */}
      <div style={{ flex: 1, padding: 16 }}>
        <PageContainer
          extra={[
            <Button key="practice">练习</Button>,
            <Button key="quiz" type="primary">测验</Button>,
          ]}
          subTitle="数学公式与定理"
          footer={[
            <Button key="reset">重置</Button>,
            <Button key="submit" type="primary">
              提交答案
            </Button>,
          ]}
        >
          <ProCard loading={loading} title={`${getCurrentCategory()} Formulas`}>
            <Row gutter={[16, 16]}>
              {formulas.map((formula) => (
                <Col
                  key={formula.id}
                  xs={24}
                  sm={12}
                  md={8}
                  lg={8}
                >
                  <ProCard
                    layout="center"
                    title={formula.title}
                    hoverable
                    bordered
                    headerBordered
                    extra={
                      <ProFormGroup>
                        <ProFormSwitch
                          name="Learnt"
                          noStyle
                          checkedChildren={'已学'}
                          unCheckedChildren={'未学'}
                        />
                      </ProFormGroup>
                    }
                    style={{
                      width: '100%',
                      backgroundColor: 'rgba(0, 0, 0, 0.01)',
                      cursor: 'pointer'
                    }}
                    onClick={() => {
                      const knowledgePoint = {
                        ...formula,
                        detailedDescription: formula.detailedDescription || [{
                          language: 'en',
                          content: formula.description
                        }],
                        examples: formula.examples || []
                      };
                      setSelectedFormula(knowledgePoint);
                      setDrawerVisible(true);
                    }}
                  >
                    {formula.description && (
                      <div dangerouslySetInnerHTML={{ __html: renderedFormulas[formula.id] || formula.description }} />
                    )}
                  </ProCard>
                </Col>
              ))}
            </Row>
          </ProCard>
        </PageContainer>
      </div>
      </div>
      {drawerVisible && <KnowledgeDetailDrawer 
        open={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        knowledgePoint={selectedFormula}
      />}
    </>
  );
};

export default FormulaPage;
export { FormulaItem, SearchFormulas, renderFormula };
