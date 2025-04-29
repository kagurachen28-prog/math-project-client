import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { App as AntdApp } from 'antd';

// Import layout
import BasicLayout from './layouts/BasicLayout';

// Import pages
import SummaryPage from './SummaryPage';
import FormulaPage from './components/FormulaPage';
import ProblemsPage from './components/ProblemsPage';
import OnlineExam from './OnlineExam';
import SignUpPage from './SignUpPage';
import ForbiddenPage from './components/ErrorPages/403';
import NotFoundPage from './components/ErrorPages/404';
import ServerErrorPage from './components/ErrorPages/500';
import PersonalSettingsPage from './components/PersonalSettingsPage';
import CompetitionInfo from './components/CompetitionInfo';
import CompetitionInfoIndex from './components/CompetitionsPage';
import PastPapersPage from './components/PastPapersPage';
import PastPaperExam from './components/PastPaperExam';
import PastPaperHistory from './components/PastPaperHistory';
import PastPaperResult from './components/PastPaperResult';
import ExamsManager from './components/ExamsManager';
import { SchemaList, SchemaEditor } from './components/schema-editor';

/**
 * MainApp - Main application component that handles routing
 * Uses BasicLayout for UI structure and handles route definitions
 */
const MainApp = ({ username, onLogout }) => {
  const location = useLocation();
  const [pathname, setPathname] = useState(location.pathname);
  
  useEffect(() => {
    const handlePopState = () => {
      setPathname(location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [location]);

  return (
    <AntdApp>
      <BasicLayout 
        username={username}
        onLogout={onLogout}
        pathname={pathname}
        onPathChange={setPathname}
      >
        <Routes>
          <Route path="/welcome" element={<SummaryPage />} />
          <Route path="/formulas" element={<Navigate to="/formulas/algebra" replace />} />
          <Route path="/formulas/*" element={<FormulaPage />} />
          <Route path="/problems" element={<Navigate to="/problems/algebra" replace />} />
          <Route path="/problems/*" element={<ProblemsPage />} />
          <Route path="/online-exam" element={<OnlineExam />} />
          <Route path="/past-papers" element={<PastPapersPage />} />
          <Route path="/past-papers/exam/:paperId" element={<PastPaperExam />} />
          <Route path="/past-papers/history" element={<PastPaperHistory />} />
          <Route path="/past-papers/result/:attemptId" element={<PastPaperResult />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/403" element={<ForbiddenPage />} />
          <Route path="/404" element={<NotFoundPage />} />
          <Route path="/500" element={<ServerErrorPage />} />
          <Route path="/settings/profile" element={<PersonalSettingsPage />} />
          <Route path="/competitions" element={<CompetitionInfoIndex />} />
          <Route path="/competitions/:abbreviation" element={<CompetitionInfo />} />
          <Route path="/exams" element={<ExamsManager />} />
          <Route path="/exams/:type/:id" element={<OnlineExam />} />
          {/* Schema编辑器路由 */}
          <Route path="/admin/schema-editor" element={<SchemaList />} />
          <Route path="/admin/schema-editor/:schemaName" element={<SchemaEditor />} />
          <Route index element={<Navigate to="/welcome" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BasicLayout>
    </AntdApp>
  );
};

export default MainApp;
