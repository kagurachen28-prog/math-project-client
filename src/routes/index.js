import { lazy } from 'react';

// Main application routes
export const appRoutes = [
  {
    path: '/welcome',
    component: lazy(() => import('../SummaryPage')),
    exact: true,
  },
  {
    path: '/formulas',
    redirect: '/formulas/algebra',
    routes: [
      {
        path: '/formulas/*',
        component: lazy(() => import('../components/FormulaPage')),
      },
    ],
  },
  {
    path: '/problems',
    redirect: '/problems/algebra',
    routes: [
      {
        path: '/problems/*',
        component: lazy(() => import('../components/ProblemsPage')),
      },
    ],
  },
  {
    path: '/online-exam',
    component: lazy(() => import('../OnlineExam')),
  },
  {
    path: '/past-papers',
    component: lazy(() => import('../components/PastPapersPage')),
  },
  {
    path: '/past-papers/exam/:paperId',
    component: lazy(() => import('../components/PastPaperExam')),
  },
  {
    path: '/past-papers/history',
    component: lazy(() => import('../components/PastPaperHistory')),
  },
  {
    path: '/past-papers/result/:attemptId',
    component: lazy(() => import('../components/PastPaperResult')),
  },
  {
    path: '/settings/profile',
    component: lazy(() => import('../components/PersonalSettingsPage')),
  },
  {
    path: '/competitions',
    component: lazy(() => import('../components/CompetitionsPage')),
  },
  {
    path: '/competitions/:abbreviation',
    component: lazy(() => import('../components/CompetitionInfo')),
  },
  {
    path: '/exams',
    component: lazy(() => import('../components/ExamsManager')),
  },
  {
    path: '/exams/:type/:id',
    component: lazy(() => import('../OnlineExam')),
  },
  {
    path: '/admin/schema-editor',
    component: lazy(() => import('../components/schema-editor').then(module => ({ default: module.SchemaList }))),
  },
  {
    path: '/admin/schema-editor/:schemaName',
    component: lazy(() => import('../components/schema-editor').then(module => ({ default: module.SchemaEditor }))),
  },
];

// Error page routes
export const errorRoutes = [
  {
    path: '/403',
    component: lazy(() => import('../components/ErrorPages/403')),
  },
  {
    path: '/404',
    component: lazy(() => import('../components/ErrorPages/404')),
  },
  {
    path: '/429',
    component: lazy(() => import('../components/ErrorPages/429')),
  },
  {
    path: '/500',
    component: lazy(() => import('../components/ErrorPages/500')),
  },
];

// Auth routes (accessible without login)
export const authRoutes = [
  {
    path: '/login',
    component: lazy(() => import('../Login')),
  },
  {
    path: '/signup',
    component: lazy(() => import('../SignUpPage')),
  },
];

// Navigation menu configurations
export const getMenuConfig = (t) => [
  {
    path: '/welcome',
    name: t('menu.summary'),
    icon: 'BookOutlined',
  },
  {
    path: '/formulas',
    name: t('menu.formulas'),
    icon: 'BookOutlined',
    routes: [
      {
        path: '/formulas/geometry',
        name: t('menu.geometry'),
        icon: 'CrownFilled',
      },
      {
        path: '/formulas/algebra',
        name: t('menu.algebra'),
        icon: 'CrownFilled',
      },
      {
        path: '/formulas/numbers',
        name: t('menu.numbers'),
        icon: 'CrownFilled',
      },
      {
        path: '/formulas/counting_and_probability',
        name: t('menu.countingAndProbability'),
        icon: 'CrownFilled',
      },
      {
        path: '/formulas/problem_solving',
        name: t('menu.problemSolving'),
        icon: 'CrownFilled',
      },
    ],
  },
  {
    path: '/problems',
    name: t('menu.problems'),
    icon: 'QuestionCircleOutlined',
    routes: [
      {
        path: '/problems/geometry',
        name: t('menu.geometry'),
        icon: 'ChromeFilled',
      },
      {
        path: '/problems/algebra',
        name: t('menu.algebra'),
        icon: 'ChromeFilled',
      },
      {
        path: '/problems/numbers',
        name: t('menu.numbers'),
        icon: 'ChromeFilled',
      },
      {
        path: '/problems/counting_and_probability',
        name: t('menu.countingAndProbability'),
        icon: 'ChromeFilled',
      },
    ],
  },
  {
    path: '/competitions',
    name: t('menu.competitions'),
    icon: 'BookOutlined',
  },
  {
    path: '/exams',
    name: t('menu.exams'),
    icon: 'FileTextOutlined',
    routes: [
      {
        path: '/mock-tests',
        name: t('menu.mockTests'),
        icon: 'FileTextOutlined',
      },
      {
        path: '/past-papers',
        name: t('menu.pastPapers'),
        icon: 'BookOutlined',
      },
      {
        path: '/exams/ai-generated',
        name: t('menu.aiGenerated'),
        icon: 'RobotOutlined',
      },
    ],
  },
  {
    path: '/admin/schema-editor',
    name: '验证规则编辑器',
    icon: 'DatabaseOutlined',
  },
];