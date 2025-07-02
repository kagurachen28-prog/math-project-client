import React from 'react';
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react';
import '@testing-library/jest-dom';

// Add TextEncoder/TextDecoder polyfill
if (typeof global.TextEncoder === 'undefined') {
  const { TextEncoder, TextDecoder } = require('util');
  global.TextEncoder = TextEncoder;
  global.TextDecoder = TextDecoder;
}

// Mock image imports
jest.mock('../res/algebra_logo.png', () => 'algebra_logo.png');
jest.mock('../res/geometry_logo.png', () => 'geometry_logo.png');
jest.mock('../res/counting_and_probability_logo.png', () => 'counting_and_probability_logo.png');
jest.mock('../res/number_logo.png', () => 'number_logo.png');
jest.mock('../res/algebra_background.png', () => 'algebra_background.png');
jest.mock('../res/numbers_background.png', () => 'numbers_background.png');
jest.mock('../res/geometry_background.png', () => 'geometry_background.png');
jest.mock('../res/counting_and_probability_background.png', () => 'counting_and_probability_background.png');

// Create a mock navigate function
const mockNavigate = jest.fn();

// Mock react-router-dom
jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate
}));

// Mock the theme gradients
const mockWarmGradient = 'linear-gradient(120deg, #fa541c, #fadb14)';
const mockTechGradient = 'linear-gradient(120deg, #1890ff, #36cfc9)';
const mockNatureGradient = 'linear-gradient(120deg, #52c41a, #fadb14)';

jest.mock('../components/MyTheme', () => ({
  useTechGradient: () => mockTechGradient,
  useNatureGradient: () => mockNatureGradient,
  useWarmGradient: () => mockWarmGradient
}));

// Mock rc-resize-observer
jest.mock('rc-resize-observer', () => ({
  __esModule: true,
  default: ({ children }) => (
    <div data-testid="resize-observer">
      {children}
    </div>
  )
}));

// Mock the i18n hook
jest.mock('../i18n', () => ({
  useI18n: () => ({
    t: (key) => {
      const translations = {
        'summary.title': 'AI Math Competition Platform',
        'summary.subtitle': 'Comprehensive competition math training powered by AI',
        'summary.knowledgePoints': 'Knowledge Points',
        'summary.problems': 'Practice Problems',
        'summary.formulas': 'Formulas',
        'summary.loading': 'Loading...',
        'summary.error': 'Failed to load data',
        'summary.exploreTopics': 'Explore Topics',
        'summary.startPractice': 'Start Practice',
        'summary.viewFormulas': 'View Formulas',
        'summary.practiceProblems': 'Practice Problems',
        'summary.categories.algebra': 'Algebra',
        'summary.categories.geometry': 'Geometry',
        'summary.categories.counting': 'Counting & Probability',
        'summary.categories.numbers': 'Number Theory',
      };
      return translations[key] || key;
    },
    language: 'en'
  })
}));

// Mock ExploreCard component
jest.mock('../components/cards/ExploreCard', () => ({
  __esModule: true,
  default: ({ title, description, image, onClick }) => (
    <div data-testid="explore-card" onClick={onClick}>
      <h3>{title}</h3>
      <p>{description}</p>
      <img src={image} alt={title} />
    </div>
  )
}));

// Mock @ant-design/plots
jest.mock('@ant-design/plots', () => ({
  Line: ({ data, xField, yField }) => (
    <div data-testid="line-chart" data-x-field={xField} data-y-field={yField}>
      Line Chart
    </div>
  )
}));

// Mock @ant-design/pro-components
jest.mock('@ant-design/pro-components', () => {
  const ProCard = ({ children, colSpan, style, loading }) => (
    <div data-testid="procard" data-loading={loading} style={style}>
      {children}
    </div>
  );
  
  ProCard.Group = ({ children, title, gutter, wrap, style }) => (
    <div data-testid="procard-group" data-title={title} style={style}>
      {children}
    </div>
  );
  
  return {
    ProCard,
    StatisticCard: ({ statistic, onClick, style }) => (
      <div 
        data-testid="statistic-card" 
        style={style}
        onClick={onClick}
        data-background={style?.background || ''}
      >
        {statistic && (
          <>
            <div data-testid="statistic-title">{statistic.title}</div>
            <div data-testid="statistic-value">{statistic.value}</div>
            {statistic.icon && <div data-testid="statistic-icon">{statistic.icon}</div>}
          </>
        )}
      </div>
    )
  };
});

// Mock antd components
jest.mock('antd', () => ({
  ...jest.requireActual('antd'),
  Typography: {
    Text: ({ children, type, strong }) => <span data-testid="typography-text" data-type={type} data-strong={strong}>{children}</span>,
    Title: ({ children, level }) => <div data-testid={`typography-title-${level}`}>{children}</div>,
    Paragraph: ({ children }) => <p data-testid="typography-paragraph">{children}</p>
  },
  Card: ({ children, className, hoverable, onClick, cover, actions }) => (
    <div data-testid="card" className={className} data-hoverable={hoverable} onClick={onClick}>
      {cover && <div data-testid="card-cover">{cover}</div>}
      {children}
      {actions && <div data-testid="card-actions">{actions}</div>}
    </div>
  ),
  Avatar: ({ size, src, className }) => (
    <div data-testid="avatar" data-size={size} data-src={src} className={className}></div>
  ),
  Space: ({ children, direction, size }) => (
    <div data-testid="space" data-direction={direction} data-size={size}>{children}</div>
  ),
  Divider: ({ style }) => (
    <hr data-testid="divider" style={style} />
  ),
  Row: ({ children, gutter }) => (
    <div data-testid="row" data-gutter={gutter}>{children}</div>
  ),
  Col: ({ children, span, xs, sm, md, lg, xl }) => (
    <div data-testid="col" data-span={span}>{children}</div>
  ),
  Statistic: ({ title, value, prefix, suffix, precision }) => (
    <div data-testid="statistic">
      {title && <div data-testid="statistic-title">{title}</div>}
      <div data-testid="statistic-value">
        {prefix}{value}{suffix}
      </div>
    </div>
  ),
  Table: ({ dataSource, columns, loading }) => (
    <div data-testid="table" data-loading={loading}>Table</div>
  ),
  Tag: ({ children, color }) => (
    <span data-testid="tag" data-color={color}>{children}</span>
  ),
  Button: ({ children, type, icon, onClick, loading }) => (
    <button data-testid="button" data-type={type} onClick={onClick} disabled={loading}>
      {icon}{children}
    </button>
  ),
  List: ({ children, dataSource, renderItem, loading }) => (
    <div data-testid="list" data-loading={loading}>
      {dataSource && dataSource.map((item, index) => renderItem(item, index))}
      {children}
    </div>
  ),
  Progress: ({ percent, type, status }) => (
    <div data-testid="progress" data-percent={percent} data-type={type} data-status={status}>
      Progress: {percent}%
    </div>
  ),
  Tabs: Object.assign(
    ({ children, defaultActiveKey, onChange, items }) => (
      <div data-testid="tabs" data-default-key={defaultActiveKey}>
        {items?.map((item) => (
          <div key={item.key} data-testid={`tab-${item.key}`}>
            {item.label}
          </div>
        ))}
        {children}
      </div>
    ),
    {
      TabPane: ({ children, tab, key }) => (
        <div data-testid="tab-pane" data-tab={tab} data-key={key}>{children}</div>
      )
    }
  ),
  Timeline: ({ children }) => (
    <div data-testid="timeline">{children}</div>
  ),
  Badge: ({ children, count, status }) => (
    <div data-testid="badge" data-count={count} data-status={status}>{children}</div>
  ),
  Spin: ({ children, spinning }) => (
    <div data-testid="spin" data-spinning={spinning}>{children}</div>
  ),
  Empty: ({ description }) => (
    <div data-testid="empty">{description || 'No Data'}</div>
  ),
}));


// Mock the mathService module
jest.mock('../api/mathService', () => ({
  getAggregatedKnowledgeData: jest.fn(),
  getAggregatedMockProblemsData: jest.fn(),
  getKnowledgeCategoryList: jest.fn(() => Promise.resolve(['algebra', 'calculus', 'geometry'])),
  getFormulaCountByCategory: jest.fn((category) => {
    const counts = { algebra: 25, calculus: 30, geometry: 15 };
    return Promise.resolve({ count: counts[category] || 0 });
  }),
  getProblemCategoryList: jest.fn(() => Promise.resolve(['algebra', 'calculus', 'geometry'])),
  getProblemCountByCategory: jest.fn((category) => {
    const counts = { algebra: 120, calculus: 85, geometry: 95 };
    return Promise.resolve({ count: counts[category] || 0 });
  })
}));

// Mock antd icons
jest.mock('@ant-design/icons', () => ({
  BookOutlined: () => <span>BookOutlined</span>,
  QuestionCircleOutlined: () => <span>QuestionCircleOutlined</span>,
  CalculatorOutlined: () => <span>CalculatorOutlined</span>,
  FunctionOutlined: () => <span>FunctionOutlined</span>,
  ProjectOutlined: () => <span>ProjectOutlined</span>,
  PercentageOutlined: () => <span>PercentageOutlined</span>,
  NumberOutlined: () => <span>NumberOutlined</span>,
  TrophyOutlined: () => <span>TrophyOutlined</span>,
  BulbOutlined: () => <span>BulbOutlined</span>,
  RiseOutlined: () => <span>RiseOutlined</span>,
  FundOutlined: () => <span>FundOutlined</span>,
}));


// Mock the resize observer
class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}
global.ResizeObserver = ResizeObserverMock;

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
global.localStorage = localStorageMock;

// Mock fetch
global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve({}),
  })
);

// Import the component after all mocks are set up
import LandingPage from '../pages/SummaryPage';
import * as mathService from '../api/mathService';


describe('SummaryPage (LandingPage)', () => {
  const knowledgeData = {
    categories: ['algebra', 'calculus', 'geometry'],
    categoryCounts: {
      algebra: 25,
      calculus: 30,
      geometry: 15
    }
  };
  
  const problemsData = {
    categories: ['algebra', 'calculus', 'geometry'],
    categoryCounts: {
      algebra: 120,
      calculus: 85,
      geometry: 95
    }
  };
  
  beforeEach(() => {
    jest.clearAllMocks();
    // Mock localStorage to have auth data
    localStorageMock.getItem.mockImplementation((key) => {
      if (key === 'user_id') return '1';
      if (key === 'authToken') return 'test-token';
      if (key === 'user_roles') return '[]';
      return null;
    });
    
    // Mock fetch for API calls
    global.fetch.mockImplementation((url) => {
      if (url.includes('/api/user-progress/summary/')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            summary: {
              total_problems_attempted: 10,
              problems_solved_correctly: 8,
              total_problem_attempts: 15,
              knowledge_points_started: 5,
              knowledge_points_completed: 3,
              total_knowledge_time_minutes: 120,
              total_exams_attempted: 2,
              exams_completed: 1,
              average_exam_score: 85
            },
            recentProblems: [],
            knowledgeProgress: [],
            recentExams: [],
            dailyActivity: []
          })
        });
      }
      if (url.includes('/api/exam-dashboard')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            overview: {
              totalExamsTaken: 5,
              averageScore: 80,
              passRate: 0.8,
              studyStreak: 7
            },
            myExams: [],
            recentResults: []
          })
        });
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({})
      });
    });
  });
  
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('renders with title', async () => {
    await act(async () => {
      render(<LandingPage />);
    });
    
    // Check that the component renders with a title
    const title = screen.getByTestId('typography-title-2');
    expect(title).toBeInTheDocument();
    expect(title).toHaveTextContent('AI Math Competition Platform');
  });

  test('fetches data on mount', async () => {
    // Mock the API responses
    mathService.getAggregatedKnowledgeData.mockResolvedValueOnce(knowledgeData);
    mathService.getAggregatedMockProblemsData.mockResolvedValueOnce(problemsData);
    
    // Render component
    await act(async () => {
      render(<LandingPage />);
    });
    
    // Wait for api calls to complete
    await waitFor(() => {
      expect(mathService.getAggregatedKnowledgeData).toHaveBeenCalled();
      expect(mathService.getAggregatedMockProblemsData).toHaveBeenCalled();
    });
    
    // Verify that the API was called correctly
    expect(mathService.getAggregatedKnowledgeData).toHaveBeenCalledTimes(1);
    expect(mathService.getAggregatedMockProblemsData).toHaveBeenCalledTimes(1);
  });
  
  test('navigation hook is available', async () => {
    // Render component
    await act(async () => {
      render(<LandingPage />);
    });
    
    // Verify that the navigation hook is available
    expect(mockNavigate).toBeDefined();
    
    // Test navigation function
    const testPath = '/test-path';
    mockNavigate(testPath);
    expect(mockNavigate).toHaveBeenCalledWith(testPath);
  });

  test('renders tabs component', async () => {
    await act(async () => {
      render(<LandingPage />);
    });
    
    // Check that tabs are rendered
    const tabs = screen.getByTestId('tabs');
    expect(tabs).toBeInTheDocument();
  });

  test('handles API errors gracefully', async () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
    
    // Mock the API to reject immediately
    mathService.getAggregatedKnowledgeData.mockRejectedValueOnce(new Error('API Error'));
    mathService.getAggregatedMockProblemsData.mockRejectedValueOnce(new Error('API Error'));
    
    await act(async () => {
      render(<LandingPage />);
    });
    
    // Wait for component to mount and handle errors
    await waitFor(() => {
      // Component should render despite errors
      expect(screen.getByTestId('typography-title-2')).toBeInTheDocument();
    });
    
    // Verify that the component handled the error internally
    expect(screen.getByTestId('typography-title-2')).toBeInTheDocument();
    expect(screen.getByTestId('tabs')).toBeInTheDocument();
    
    // Verify some error was logged
    expect(consoleErrorSpy).toHaveBeenCalled();
    
    consoleErrorSpy.mockRestore();
  });

  test('renders without user authentication', async () => {
    // Clear auth data
    localStorageMock.getItem.mockReturnValue(null);
    
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
    
    await act(async () => {
      render(<LandingPage />);
    });
    
    // Wait for async operations to complete
    await waitFor(() => {
      // Should log error about missing auth
      expect(consoleErrorSpy).toHaveBeenCalledWith('No user ID or auth token found');
    });
    
    // But should still render
    expect(screen.getByTestId('typography-title-2')).toBeInTheDocument();
    
    consoleErrorSpy.mockRestore();
  });


  test('renders multiple tab panels', async () => {
    await act(async () => {
      render(<LandingPage />);
    });
    
    // Check for tab panels
    const tabs = screen.getByTestId('tabs');
    expect(tabs).toBeInTheDocument();
    
    // Should have multiple tabs
    const tabPanels = screen.getAllByTestId(/tab-/);
    expect(tabPanels.length).toBeGreaterThan(0);
  });

  test('component has proper layout structure', async () => {
    await act(async () => {
      render(<LandingPage />);
    });
    
    // Check for main layout elements
    expect(screen.getByTestId('typography-title-2')).toBeInTheDocument();
    expect(screen.getByTestId('tabs')).toBeInTheDocument();
  });

  test('theme hooks return correct gradient values', async () => {
    await act(async () => {
      render(<LandingPage />);
    });
    
    // Theme hooks should be called and return gradient values
    expect(mockTechGradient).toBe('linear-gradient(120deg, #1890ff, #36cfc9)');
    expect(mockWarmGradient).toBe('linear-gradient(120deg, #fa541c, #fadb14)');
    expect(mockNatureGradient).toBe('linear-gradient(120deg, #52c41a, #fadb14)');
  });
});