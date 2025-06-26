import React from 'react';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { getRandomExamQuestions } from '../api/mathService';

// Set up NODE_ENV for testing
if (typeof process === 'undefined') {
  global.process = { env: { NODE_ENV: 'test' } };
} else {
  process.env.NODE_ENV = 'test';
}

// Create default token object for theme
const defaultToken = {
  colorPrimary: '#1890ff',
  colorBgContainer: '#fff',
  boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)',
  colorBgLayout: '#f5f5f5',
  colorError: '#ff4d4f',
  boxShadowCard: '0 1px 2px rgba(0, 0, 0, 0.1)',
  colorBorderSecondary: '#f0f0f0',
  colorPrimaryBg: '#e6f7ff',
};

// Mock the theme hook
jest.mock('antd/es/theme/internal', () => ({
  useToken: () => ({ token: defaultToken }),
}));

// Mock the mathService module
jest.mock('../api/mathService', () => ({
  getRandomExamQuestions: jest.fn().mockImplementation(() => {
    return Promise.resolve(Array.from({ length: 25 }, (_, i) => ({
      id: i + 1,
      question: `Test Question ${i + 1}`,
      options: {
        A: `Option A for question ${i + 1}`,
        B: `Option B for question ${i + 1}`,
        C: `Option C for question ${i + 1}`,
        D: `Option D for question ${i + 1}`,
      },
    })));
  }),
}));

// Mock the ProblemRenderer
jest.mock('../components/ProblemRenderer', () => ({
  renderProblemContent: jest.fn().mockImplementation((q) => Promise.resolve({
    question: `<div>${q.question || 'Test question'}</div>`,
    options: q.options || {
      A: 'Option A',
      B: 'Option B',
      C: 'Option C',
      D: 'Option D'
    },
  })),
}));

// Mock window.location.href
Object.defineProperty(window, 'location', {
  writable: true,
  value: { href: '' },
});

// Mock the fullscreen API
document.exitFullscreen = jest.fn().mockImplementation(() => Promise.resolve());
document.documentElement.requestFullscreen = jest.fn().mockImplementation(() => Promise.resolve());
Object.defineProperty(document, 'fullscreenElement', {
  writable: true,
  value: null,
});

// Mock i18n hook
jest.mock('../i18n', () => ({
  useI18n: () => ({
    locale: 'en',
    t: (key, params = {}) => {
      const translations = {
        'exam.title': 'Online Exam',
        'exam.loading': 'Loading exam questions...',
        'exam.description': 'Practice Exam',
        'exam.instructions.fullscreen': 'Fullscreen Mode',
        'exam.instructions.fullscreenDesc': 'This exam will run in fullscreen mode',
        'exam.instructions.totalQuestions': 'The exam contains 25 questions',
        'exam.instructions.scoring': 'Each question is worth 5 points',
        'exam.instructions.timeLimit': 'You have 75 minutes to complete this exam',
        'exam.instructions.autoSubmit': 'The exam will auto-submit when time expires',
        'exam.start': 'Start Exam',
        'exam.loadError': 'Failed to load exam questions',
        'exam.reload': 'Reload',
      };
      return translations[key] || key;
    },
  }),
}));

// Mock antd components
jest.mock('antd', () => {
  const MockLayout = ({ children, style }) => <div data-testid="layout" style={style}>{children}</div>;
  MockLayout.Header = ({ children, style }) => <header data-testid="header" style={style}>{children}</header>;
  MockLayout.Content = ({ children, style }) => <main data-testid="content" style={style}>{children}</main>;
  MockLayout.Sider = ({ children, style, width }) => <aside data-testid="sider" style={{ ...style, width }}>{children}</aside>;

  const Modal = {
    confirm: jest.fn(({ onOk }) => onOk && onOk()),
    info: jest.fn(({ onOk }) => onOk && onOk()),
    destroyAll: jest.fn(),
  };

  return {
    Layout: MockLayout,
    Button: ({ children, onClick, type, disabled, icon }) => (
      <button 
        onClick={onClick} 
        disabled={disabled} 
        data-testid={`button-${children?.toString().toLowerCase().replace(/\s+/g, ' ')}`}
        data-type={type}
      >
        {icon}{children}
      </button>
    ),
    Card: ({ children, title, style }) => (
      <div data-testid="card" style={style}>
        {title && <div data-testid="card-title">{typeof title === 'function' ? title() : title}</div>}
        {children}
      </div>
    ),
    Radio: {
      Group: ({ children, value, onChange }) => (
        <div data-testid="radio-group" data-value={value} onChange={onChange}>
          {children}
        </div>
      ),
      Button: ({ children, value, style }) => (
        <div data-testid={`radio-button-${value}`} data-value={value} style={style}>{children}</div>
      ),
    },
    Progress: ({ percent, status, format }) => (
      <div data-testid="progress" data-percent={percent} data-status={status}>
        {format ? format() : `${percent}%`}
      </div>
    ),
    Modal,
    Space: ({ children, direction }) => (
      <div data-testid="space" data-direction={direction}>{children}</div>
    ),
    Typography: {
      Title: ({ children, level }) => <div data-testid={`title-${level}`}>{children}</div>,
      Paragraph: ({ children }) => <p data-testid="paragraph">{children}</p>,
      Text: ({ children, strong, type }) => (
        <span data-testid="text" data-strong={strong} data-type={type}>{children}</span>
      ),
    },
    Flex: ({ children, vertical, justify, align, gap, style }) => (
      <div 
        data-testid="flex" 
        data-vertical={vertical} 
        data-justify={justify} 
        data-align={align} 
        data-gap={gap} 
        style={style}
      >
        {children}
      </div>
    ),
    Badge: ({ children, count, status, text }) => (
      <span data-testid="badge" data-count={count} data-status={status}>
        {text}{children}
      </span>
    ),
    Divider: ({ style }) => <hr data-testid="divider" style={style} />,
    Alert: ({ type, message, description, showIcon }) => (
      <div data-testid="alert" data-type={type} data-show-icon={showIcon}>
        <div>{message}</div>
        {description && <div>{description}</div>}
      </div>
    ),
    Drawer: ({ title, onClose, open, children }) => (
      open ? <div data-testid="drawer" data-title={title}>
        <button onClick={onClose}>Close</button>
        {children}
      </div> : null
    ),
    FloatButton: {
      Group: ({ children, style }) => <div data-testid="float-button-group" style={style}>{children}</div>,
    },
    message: {
      success: jest.fn(),
      error: jest.fn(),
    },
    Statistic: {
      Countdown: ({ value, format }) => (
        <div data-testid="countdown">{format}</div>
      ),
    },
    Grid: {
      useBreakpoint: () => ({
        md: true,
      }),
    },
    theme: {
      useToken: () => ({
        token: defaultToken,
      }),
    },
  };
});

// Now import OnlineExamSystem after all mocks
import OnlineExamSystem from '../OnlineExam';

describe('OnlineExamSystem', () => {
  // Mock exam questions data
  const mockQuestions = Array.from({ length: 25 }, (_, i) => ({
    id: i + 1,
    question: `Test Question ${i + 1}`,
    options: {
      A: `Option A for question ${i + 1}`,
      B: `Option B for question ${i + 1}`,
      C: `Option C for question ${i + 1}`,
      D: `Option D for question ${i + 1}`,
    },
  }));
  
  beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks();
    window.location.href = '';
    document.fullscreenElement = null;
    
    // Mock the API response
    getRandomExamQuestions.mockResolvedValue(mockQuestions);
  });

  test('renders loading state initially', async () => {
    render(<OnlineExamSystem />);
    
    // It should show loading state first
    expect(screen.getByText('Loading exam questions...')).toBeInTheDocument();
    
    // Wait for loading to complete
    await waitFor(() => {
      expect(screen.queryByText('Loading exam questions...')).not.toBeInTheDocument();
    });
  });
  
  test('renders exam instructions before starting', async () => {
    render(<OnlineExamSystem />);
    
    // Wait for loading to complete
    await waitFor(() => {
      expect(screen.getByText('Practice Exam')).toBeInTheDocument();
    });
    
    // Check instructions are displayed
    expect(screen.getByText('Fullscreen Mode')).toBeInTheDocument();
    expect(screen.getByText('The exam contains 25 questions')).toBeInTheDocument();
    expect(screen.getByText('Start Exam')).toBeInTheDocument();
  });

  test('has correct button for starting the exam', async () => {
    render(<OnlineExamSystem />);
    
    // Wait for loading to complete
    await waitFor(() => {
      expect(screen.getByText('Practice Exam')).toBeInTheDocument();
    });
    
    // Check that the start button has the right properties
    const startButton = screen.getByTestId('button-start exam');
    expect(startButton).toBeInTheDocument();
    expect(startButton).toHaveAttribute('data-type', 'primary');
    expect(startButton).toHaveTextContent('Start Exam');
  });

  test('displays the exam title properly', async () => {
    render(<OnlineExamSystem />);
    
    // Wait for loading to complete
    await waitFor(() => {
      expect(screen.getByText('Practice Exam')).toBeInTheDocument();
    });
    
    // Check the title is displayed
    expect(screen.getByText('Online Exam')).toBeInTheDocument();
  });

  test('displays all four instruction items', async () => {
    render(<OnlineExamSystem />);
    
    // Wait for loading to complete
    await waitFor(() => {
      expect(screen.getByText('Practice Exam')).toBeInTheDocument();
    });

    // Check that all instruction items are displayed
    expect(screen.getByText('The exam contains 25 questions')).toBeInTheDocument();
    expect(screen.getByText('Each question is worth 5 points')).toBeInTheDocument();
    expect(screen.getByText('You have 75 minutes to complete this exam')).toBeInTheDocument();
    expect(screen.getByText('The exam will auto-submit when time expires')).toBeInTheDocument();
  });

  test('renders alert with fullscreen information', async () => {
    render(<OnlineExamSystem />);
    
    // Wait for loading to complete
    await waitFor(() => {
      expect(screen.getByText('Practice Exam')).toBeInTheDocument();
    });
    
    // Check the alert is rendered with correct type and content
    const alert = screen.getByTestId('alert');
    expect(alert).toBeInTheDocument();
    expect(alert).toHaveAttribute('data-type', 'info');
    expect(alert).toHaveAttribute('data-show-icon', 'true');
    expect(alert).toHaveTextContent('Fullscreen Mode');
    expect(alert).toHaveTextContent('This exam will run in fullscreen mode');
  });
  
  test('mathService was called to get questions', async () => {
    render(<OnlineExamSystem />);
    
    // Wait for component to initialize
    await waitFor(() => {
      expect(screen.getByText('Practice Exam')).toBeInTheDocument();
    });
    
    // Verify the API was called with correct parameter
    expect(getRandomExamQuestions).toHaveBeenCalledWith(25);
    expect(getRandomExamQuestions).toHaveBeenCalledTimes(1);
  });

  test('renders proper layout structure', async () => {
    render(<OnlineExamSystem />);
    
    // Wait for component to initialize
    await waitFor(() => {
      expect(screen.getByText('Practice Exam')).toBeInTheDocument();
    });
    
    // Check basic layout structure - using getAllByTestId since there might be multiple layout elements
    const layouts = screen.getAllByTestId('layout');
    expect(layouts.length).toBeGreaterThan(0); // Ensure we have at least one layout
    expect(screen.getByTestId('header')).toBeInTheDocument();
    
    // Check that the header is inside one of the layouts
    const headerInLayout = layouts.some(layout => 
      layout.querySelector('[data-testid="header"]') !== null
    );
    expect(headerInLayout).toBe(true);
  });

  test('has correct styling for the header', async () => {
    render(<OnlineExamSystem />);
    
    await waitFor(() => {
      expect(screen.getByText('Practice Exam')).toBeInTheDocument();
    });
    
    const header = screen.getByTestId('header');
    expect(header).toBeInTheDocument();
    expect(header).toHaveStyle({
      background: defaultToken.colorBgContainer,
      padding: '0 24px',
      boxShadow: defaultToken.boxShadow
    });
  });
  
  test('applies proper styling to card element', async () => {
    render(<OnlineExamSystem />);
    
    await waitFor(() => {
      expect(screen.getByText('Practice Exam')).toBeInTheDocument();
    });
    
    const card = screen.getByTestId('card');
    expect(card).toBeInTheDocument();
    expect(card).toHaveStyle({
      width: '100%',
      maxWidth: '600px',
      borderRadius: '12px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
    });
  });

  test('renders title with proper styling and content', async () => {
    render(<OnlineExamSystem />);
    
    await waitFor(() => {
      expect(screen.getByText('Practice Exam')).toBeInTheDocument();
    });
    
    const title = screen.getByTestId('title-2');
    expect(title).toBeInTheDocument();
    expect(title).toHaveTextContent('Practice Exam');
  });

  test('initial question loading uses mathService correctly', async () => {
    // Mock the renderProblemContent function from the import
    const { renderProblemContent } = require('../components/ProblemRenderer');
    
    render(<OnlineExamSystem />);
    
    await waitFor(() => {
      expect(screen.getByText('Practice Exam')).toBeInTheDocument();
    });
    
    // Check that both service functions were called appropriately
    expect(getRandomExamQuestions).toHaveBeenCalledTimes(1);
    expect(getRandomExamQuestions).toHaveBeenCalledWith(25);
    expect(renderProblemContent).toHaveBeenCalled();
  });
});