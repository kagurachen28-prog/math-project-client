import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { App as AntdApp } from 'antd';

// Import layout
import BasicLayout from './layouts/BasicLayout';

// Import pages
import SummaryPage from './pages/SummaryPage';
import FormulaPage from './pages/formulas/FormulaPage';
import ProblemsPage from './pages/problems/ProblemsPage';
import OnlineExam from './pages/OnlineExam';
import SignUpPage from './pages/auth/SignUpPage';
import ForbiddenPage from './pages/errors/403';
import NotFoundPage from './pages/errors/404';
import ServerErrorPage from './pages/errors/500';
import PersonalSettingsPage from './pages/settings/PersonalSettingsPage';
import CompetitionInfo from './pages/competitions/CompetitionInfo';
import CompetitionInfoIndex from './pages/competitions/CompetitionsPage';
import MockTestsPage from './components/MockTestsPage';
import PastPapersPage from './pages/pastpapers/PastPapersPage';
import PastPaperExam from './pages/pastpapers/PastPaperExam';
import PastPaperHistory from './pages/pastpapers/PastPaperHistory';
import PastPaperResult from './pages/pastpapers/PastPaperResult';
import AIGeneratedExamsPage from './components/AIGeneratedExamsPage';
import ExamsManager from './pages/ExamsManager';
import ExamBuilder from './pages/ExamBuilder';
import ExamAnalytics from './pages/ExamAnalytics';
import AdminDashboard from './pages/admin/AdminDashboard';
import { SchemaList, SchemaEditor } from './components/schema-editor';

// Import debug pages
import DebugLatexPage from './pages/debug/DebugLatexPage';
import DebugCardsPage from './pages/debug/DebugCardsPage';
import AdminDebugPage from './pages/debug/AdminDebugPage';
import DebugErrorPagesPage from './pages/debug/DebugErrorPagesPage';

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
          <Route path="/online-exam" element={<Navigate to="/exams" replace />} />
          <Route path="/mock-tests" element={<MockTestsPage />} />
          <Route path="/past-papers" element={<PastPapersPage />} />
          <Route path="/past-papers/exam/:paperId" element={<PastPaperExam />} />
          <Route path="/past-papers/history" element={<PastPaperHistory />} />
          <Route path="/past-papers/result/:attemptId" element={<PastPaperResult />} />
          <Route path="/ai-generated" element={<AIGeneratedExamsPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/403" element={<ForbiddenPage />} />
          <Route path="/404" element={<NotFoundPage />} />
          <Route path="/500" element={<ServerErrorPage />} />
          <Route path="/settings/profile" element={<PersonalSettingsPage />} />
          <Route path="/competitions" element={<CompetitionInfoIndex />} />
          <Route path="/competitions/:abbreviation" element={<CompetitionInfo />} />
          <Route path="/dashboard" element={<Navigate to="/welcome" replace />} />
          <Route path="/exams" element={<Navigate to="/past-papers" replace />} />
          <Route path="/exams/builder/:examId" element={<ExamBuilder />} />
          <Route path="/exams/analytics/:examId" element={<ExamAnalytics />} />
          <Route path="/exams/:type/:id" element={<OnlineExam />} />
          {/* Admin routes */}
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/schema-editor" element={<SchemaList />} />
          <Route path="/admin/schema-editor/:schemaName" element={<SchemaEditor />} />
          <Route path="/admin/debug" element={<AdminDebugPage />} />
          
          {/* Debug routes (only in development) */}
          {process.env.NODE_ENV === 'development' && (
            <>
              <Route path="/debug/latex" element={<DebugLatexPage />} />
              <Route path="/debug/cards" element={<DebugCardsPage />} />
              <Route path="/debug/error-pages" element={<DebugErrorPagesPage />} />
            </>
          )}
          <Route index element={<Navigate to="/welcome" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BasicLayout>
    </AntdApp>
  );
};

export default MainApp;
