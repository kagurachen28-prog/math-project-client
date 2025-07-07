import React from 'react';
import { useI18n } from '../i18n';

const PrintableExam = ({ examData, questions, printOptions }) => {
  const { locale } = useI18n();
  
  const formatDate = (date) => {
    return new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const renderQuestion = (question, index) => {
    const optionLabels = ['A', 'B', 'C', 'D', 'E'];
    
    return (
      <div key={index} className="question-item">
        <div className="question-number">
          {locale === 'zh' ? `第${index + 1}题` : `Question ${index + 1}`}
        </div>
        <div className="question-content" dangerouslySetInnerHTML={{ __html: question.question }} />
        
        {question.options && (
          <div className="question-options">
            {Array.isArray(question.options) 
              ? question.options.map((option, optIndex) => (
                  <div key={optIndex} className="option">
                    {optionLabels[optIndex]}. <span dangerouslySetInnerHTML={{ __html: option?.label || option }} />
                  </div>
                ))
              : Object.entries(question.options).map(([key, value], optIndex) => (
                  <div key={key} className="option">
                    {optionLabels[optIndex]}. <span dangerouslySetInnerHTML={{ __html: value }} />
                  </div>
                ))
            }
          </div>
        )}
      </div>
    );
  };

  const renderAnswer = (question, index) => {
    const correctAnswer = question.correctAnswer || question.answer || '';
    return (
      <div key={index} className="answer-item">
        {index + 1}. {correctAnswer}
      </div>
    );
  };

  const renderSolution = (question, index) => {
    const solution = question.solution || question.solutionZh || question.solutionEn || '';
    
    if (!solution) {
      return null;
    }

    return (
      <div key={index} className="solution-item">
        <div className="question-ref">
          {locale === 'zh' ? `第${index + 1}题解答：` : `Solution for Question ${index + 1}:`}
        </div>
        <div className="solution-content" dangerouslySetInnerHTML={{ __html: solution }} />
      </div>
    );
  };

  return (
    <div className="print-container">
      {/* Title Page */}
      <div className="title-page">
        <h1>{examData?.title || (locale === 'zh' ? '数学试卷' : 'Math Exam')}</h1>
        
        {examData?.competition_name && (
          <div className="info">
            {examData.competition_name} {examData?.year && `(${examData.year})`}
          </div>
        )}
        
        {examData?.description && (
          <div className="info" style={{ marginTop: 20, marginBottom: 20 }}>
            {examData.description}
          </div>
        )}
        
        <div className="info">
          {locale === 'zh' ? '生成时间：' : 'Generated at: '}
          {formatDate(new Date())}
        </div>
        
        <div className="info" style={{ marginTop: 40 }}>
          {locale === 'zh' 
            ? `共 ${questions.length} 题 | 时长 ${examData?.duration_minutes || 75} 分钟`
            : `${questions.length} Questions | Duration: ${examData?.duration_minutes || 75} minutes`}
        </div>
      </div>

      {/* Questions Section */}
      {printOptions.includeQuestions && (
        <div className="questions-section">
          <h2 style={{ textAlign: 'center', marginBottom: 40 }}>
            {locale === 'zh' ? '试题部分' : 'Questions'}
          </h2>
          {questions.map((question, index) => renderQuestion(question, index))}
        </div>
      )}

      {/* Answers Section */}
      {printOptions.includeAnswers && (
        <div className="answers-section">
          <h2>{locale === 'zh' ? '答案' : 'Answers'}</h2>
          <div style={{ columnCount: 2, columnGap: 40 }}>
            {questions.map((question, index) => renderAnswer(question, index))}
          </div>
        </div>
      )}

      {/* Solutions Section */}
      {printOptions.includeSolutions && (
        <div className="solutions-section">
          <h2>{locale === 'zh' ? '详细解答' : 'Detailed Solutions'}</h2>
          {questions.map((question, index) => renderSolution(question, index))}
        </div>
      )}
    </div>
  );
};

export default PrintableExam;