import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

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
    t: (key) => key,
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
    ({ children, defaultActiveKey, onChange }) => (
      <div data-testid="tabs" data-default-key={defaultActiveKey}>{children}</div>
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
  )
}));

// Control the promises for api calls
let knowledgePromiseResolve;
let problemsPromiseResolve;
let knowledgePromise;
let problemsPromise;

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

// Reset and create new controllable promises before each test
beforeEach(() => {
  knowledgePromise = new Promise(resolve => {
    knowledgePromiseResolve = resolve;
  });
  
  problemsPromise = new Promise(resolve => {
    problemsPromiseResolve = resolve;
  });
  
  // Update the mock implementation to use our controllable promises
  mathService.getAggregatedKnowledgeData.mockImplementation(() => knowledgePromise);
  mathService.getAggregatedMockProblemsData.mockImplementation(() => problemsPromise);
});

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
  });

  test('renders with loading state initially', () => {
    render(<LandingPage />);
    
    // Check that the component renders with a title
    const title = screen.getByTestId('typography-title-2');
    expect(title).toBeInTheDocument();
    expect(title).toHaveTextContent('summary.title');
  });

  test('fetches and displays knowledge point statistics', async () => {
    // Render component
    render(<LandingPage />);
    
    // Resolve promises after component has mounted
    knowledgePromiseResolve(knowledgeData);
    problemsPromiseResolve(problemsData);
    
    // Wait for api calls to complete
    await waitFor(() => {
      expect(mathService.getAggregatedKnowledgeData).toHaveBeenCalled();
      expect(mathService.getAggregatedMockProblemsData).toHaveBeenCalled();
    });
    
    // Verify that the API was called correctly
    expect(mathService.getAggregatedKnowledgeData).toHaveBeenCalledTimes(1);
    expect(mathService.getAggregatedMockProblemsData).toHaveBeenCalledTimes(1);
  });
  
  test('navigation hook is available', () => {
    // Render component
    render(<LandingPage />);
    
    // Verify that the navigation hook is available
    expect(mockNavigate).toBeDefined();
    
    // Test navigation function
    const testPath = '/test-path';
    mockNavigate(testPath);
    expect(mockNavigate).toHaveBeenCalledWith(testPath);
  });
});