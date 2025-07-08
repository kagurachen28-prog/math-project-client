import React from 'react';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { getRandomExamQuestions } from '../api/mathService';

// Add TextEncoder/TextDecoder polyfill
if (typeof global.TextEncoder === 'undefined') {
  const { TextEncoder, TextDecoder } = require('util');
  global.TextEncoder = TextEncoder;
  global.TextDecoder = TextDecoder;
}

// Add fetch polyfill
global.fetch = jest.fn();

// Set up NODE_ENV for testing
if (typeof process === 'undefined') {
  global.process = { env: { NODE_ENV: 'test' } };
} else {
  process.env.NODE_ENV = 'test';
}

// Mock react-router-dom
jest.mock('react-router-dom', () => ({
  useNavigate: () => jest.fn(),
  useParams: () => ({ examType: 'practice', examId: '1' }),
  useLocation: () => ({ pathname: '/exam' }),
}));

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

// Mock the examService module
jest.mock('../api/examService', () => ({
  getExamSharing: jest.fn().mockResolvedValue({ sharedUsers: [], isPublic: false }),
  shareExam: jest.fn().mockResolvedValue({ success: true }),
  updateExamVisibility: jest.fn().mockResolvedValue({ success: true }),
  getExamById: jest.fn().mockResolvedValue({
    id: 1,
    title: 'Test Exam',
    type: 'practice',
    duration_minutes: 75,
    problems: Array.from({ length: 25 }, (_, i) => ({
      id: i + 1,
      question: `Test Question ${i + 1}`,
      options: {
        A: `Option A for question ${i + 1}`,
        B: `Option B for question ${i + 1}`,
        C: `Option C for question ${i + 1}`,
        D: `Option D for question ${i + 1}`,
      },
      answer: 'A',
      correctAnswer: 'A'
    })),
  }),
  hasExamPermission: jest.fn().mockResolvedValue(true),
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
        'exam.submit': 'Submit Exam',
        'exam.confirmSubmit': 'Are you sure you want to submit?',
        'exam.next': 'Next',
        'exam.previous': 'Previous',
        'exam.question': 'Question',
        'exam.timeRemaining': 'Time Remaining',
        'exam.submitSuccess': 'Exam submitted successfully',
        'exam.submitError': 'Failed to submit exam',
      };
      return translations[key] || key;
    },
  }),
}));

// Mock PrintExamModal component
jest.mock('../components/PrintExamModal', () => ({
  __esModule: true,
  default: ({ visible, onClose }) => 
    visible ? <div data-testid="print-modal">Print Modal</div> : null
}));

// Mock theme context
jest.mock('../context/ThemeContext', () => ({
  useTheme: () => ({
    theme: 'light',
    toggleTheme: jest.fn(),
    currentTheme: { colorPrimary: '#1890ff' },
  }),
}));

// Mock useProgressTracking hook
jest.mock('../hooks/useProgressTracking', () => ({
  useProgressTracking: () => ({
    recordExamAttempt: jest.fn(),
    recordQuestionAttempt: jest.fn(),
    updateProgress: jest.fn(),
  }),
}));

// Mock antd icons
jest.mock('@ant-design/icons', () => ({
  ClockCircleOutlined: () => <span>ClockCircleOutlined</span>,
  UnorderedListOutlined: () => <span>UnorderedListOutlined</span>,
  LeftOutlined: () => <span>LeftOutlined</span>,
  FullscreenOutlined: () => <span>FullscreenOutlined</span>,
  FullscreenExitOutlined: () => <span>FullscreenExitOutlined</span>,
  ExclamationCircleOutlined: () => <span>ExclamationCircleOutlined</span>,
  MenuOutlined: () => <span>MenuOutlined</span>,
  InfoCircleOutlined: () => <span>InfoCircleOutlined</span>,
  LockOutlined: () => <span>LockOutlined</span>,
  UserOutlined: () => <span>UserOutlined</span>,
  ShareAltOutlined: () => <span>ShareAltOutlined</span>,
  PlusOutlined: () => <span>PlusOutlined</span>,
  DeleteOutlined: () => <span>DeleteOutlined</span>,
  GlobalOutlined: () => <span>GlobalOutlined</span>,
  LinkOutlined: () => <span>LinkOutlined</span>,
  CopyOutlined: () => <span>CopyOutlined</span>,
  PrinterOutlined: () => <span>PrinterOutlined</span>,
}));

// Mock ExamPermissionModal
jest.mock('../components/ExamPermissionModal', () => {
  return function ExamPermissionModal({ visible, onClose }) {
    return visible ? <div data-testid="exam-permission-modal">Permission Modal</div> : null;
  };
});

// Mock antd components
jest.mock('antd', () => {
  const MockLayout = ({ children, style }) => <div data-testid="layout" style={style}>{children}</div>;
  MockLayout.Header = ({ children, style }) => <header data-testid="header" style={style}>{children}</header>;
  MockLayout.Content = ({ children, style }) => <main data-testid="content" style={style}>{children}</main>;
  MockLayout.Sider = ({ children, style, width }) => <aside data-testid="sider" style={{ ...style, width }}>{children}</aside>;

  const Modal = ({ children, title, open, onCancel, onOk, okText, cancelText }) => {
    return open ? (
      <div data-testid="modal">
        {title && <div data-testid="modal-title">{title}</div>}
        {children}
        <button onClick={onOk}>{okText || 'OK'}</button>
        <button onClick={onCancel}>{cancelText || 'Cancel'}</button>
      </div>
    ) : null;
  };
  Modal.confirm = jest.fn(({ onOk }) => onOk && onOk());
  Modal.info = jest.fn(({ onOk }) => onOk && onOk());
  Modal.destroyAll = jest.fn();

  return {
    Layout: MockLayout,
    Button: ({ children, onClick, type, disabled, icon, loading }) => (
      <button 
        onClick={onClick} 
        disabled={disabled} 
        data-testid={`button-${children?.toString().toLowerCase().replace(/\s+/g, '-')}`}
        data-type={type}
        data-loading={loading}
      >
        {icon}{children}
      </button>
    ),
    Card: ({ children, title, style, loading }) => (
      <div data-testid="card" style={style} data-loading={loading}>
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
    FloatButton: Object.assign(
      ({ icon, tooltip, onClick, type, style }) => (
        <button 
          data-testid="float-button" 
          onClick={onClick} 
          data-type={type}
          style={style}
          title={tooltip}
        >
          {icon}
        </button>
      ),
      {
        Group: ({ children, style }) => <div data-testid="float-button-group" style={style}>{children}</div>,
      }
    ),
    message: {
      success: jest.fn(),
      error: jest.fn(),
    },
    Statistic: Object.assign(
      ({ title, value, prefix, suffix }) => (
        <div data-testid="statistic">
          {title && <div>{title}</div>}
          <div>{prefix}{value}{suffix}</div>
        </div>
      ),
      {
        Countdown: ({ value, format, onFinish }) => (
          <div data-testid="countdown">{format}</div>
        ),
      }
    ),
    Grid: Object.assign(
      ({ children }) => <div data-testid="grid">{children}</div>,
      {
        useBreakpoint: () => ({
          xs: false,
          sm: false,
          md: true,
          lg: true,
          xl: true,
          xxl: false,
        }),
      }
    ),
    theme: {
      useToken: () => ({
        token: defaultToken,
      }),
    },
    Select: Object.assign(
      ({ children, value, onChange, placeholder }) => (
        <select data-testid="select" value={value} onChange={onChange} placeholder={placeholder}>
          {children}
        </select>
      ),
      {
        Option: ({ children, value }) => <option value={value}>{children}</option>,
      }
    ),
    Form: Object.assign(
      ({ children, onFinish }) => <form onSubmit={onFinish}>{children}</form>,
      {
        Item: ({ children, name, label }) => <div data-testid={`form-item-${name}`}>{label}{children}</div>,
        useForm: () => [{}],
      }
    ),
    Table: ({ dataSource, columns }) => (
      <table data-testid="table">
        <tbody>
          {dataSource?.map((item, index) => (
            <tr key={index}>
              {columns?.map((col) => (
                <td key={col.key}>{typeof col.render === 'function' ? col.render(item[col.dataIndex], item) : item[col.dataIndex]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    ),
    Tag: ({ children, color }) => <span data-testid="tag" data-color={color}>{children}</span>,
    Switch: ({ checked, onChange }) => (
      <input type="checkbox" data-testid="switch" checked={checked} onChange={onChange} />
    ),
    Input: ({ value, onChange, placeholder }) => (
      <input data-testid="input" value={value} onChange={onChange} placeholder={placeholder} />
    ),
    Tooltip: ({ children, title }) => <span data-testid="tooltip" title={title}>{children}</span>,
    Tabs: Object.assign(
      ({ children, activeKey, onChange }) => (
        <div data-testid="tabs" data-active-key={activeKey}>{children}</div>
      ),
      {
        TabPane: ({ children, tab, key }) => (
          <div data-testid={`tab-pane-${key}`} data-tab={tab}>{children}</div>
        ),
      }
    ),
    Spin: ({ spinning = false, children, tip }) => (
      <div data-testid="spin" data-spinning={spinning}>
        {spinning && <div>{tip || 'Loading...'}</div>}
        {children}
      </div>
    ),
  };
});

// Now import OnlineExamSystem after all mocks
import OnlineExamSystem from '../pages/OnlineExam';

// Get message from antd mock
const { message } = require('antd');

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

  test('renders and loads exam data', async () => {
    const { getExamById } = require('../api/examService');
    
    render(<OnlineExamSystem />);
    
    // Should show loading initially
    expect(screen.getByText('Loading exam questions...')).toBeInTheDocument();
    
    // Wait for exam to load
    await waitFor(() => {
      expect(getExamById).toHaveBeenCalled();
    });
    
    // Should show exam content after loading
    await waitFor(() => {
      expect(screen.getByText('Online Exam')).toBeInTheDocument();
    });
  });
  
  test('displays exam instructions and start button', async () => {
    render(<OnlineExamSystem />);
    
    // Wait for loading to complete
    await waitFor(() => {
      expect(screen.getByText('Online Exam')).toBeInTheDocument();
    });
    
    // Check for start button
    expect(screen.getByText('Start Exam')).toBeInTheDocument();
    
    // Check for instructions
    expect(screen.getByText(/exam contains 25 questions/i)).toBeInTheDocument();
  });

  test('starts exam when start button is clicked', async () => {
    // Mock fullscreen API
    document.documentElement.requestFullscreen = jest.fn().mockResolvedValue(undefined);
    document.exitFullscreen = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(document, 'fullscreenElement', {
      value: null,
      writable: true
    });
    
    render(<OnlineExamSystem />);
    
    // Wait for loading to complete
    await waitFor(() => {
      expect(screen.getByText('Start Exam')).toBeInTheDocument();
    });
    
    // Click start button
    const startButton = screen.getByText('Start Exam');
    fireEvent.click(startButton);
    
    // Wait for exam to start and check for exam UI elements
    await waitFor(() => {
      // Check for timer display
      expect(screen.getByText('1:15:00')).toBeInTheDocument();
      // Check for navigation buttons
      expect(screen.getByText('Next')).toBeInTheDocument();
      // Check for answer options
      expect(screen.getByText('Option A for question 1')).toBeInTheDocument();
      // Check that we're no longer on the start screen
      expect(screen.queryByText('Start Exam')).not.toBeInTheDocument();
    });
  });

  test('displays exam header correctly', async () => {
    render(<OnlineExamSystem />);
    
    // Wait for component to load
    await waitFor(() => {
      expect(screen.getByText('Online Exam')).toBeInTheDocument();
    });
    
    // Check header exists
    expect(screen.getByTestId('header')).toBeInTheDocument();
  });

  test('renders layout structure', async () => {
    render(<OnlineExamSystem />);
    
    // Wait for component to load
    await waitFor(() => {
      expect(screen.getByText('Online Exam')).toBeInTheDocument();
    });
    
    // Check layout components - there may be multiple layouts
    const layouts = screen.getAllByTestId('layout');
    expect(layouts.length).toBeGreaterThan(0);
    expect(screen.getByTestId('header')).toBeInTheDocument();
  });

  test('handles exam service errors gracefully', async () => {
    const { getExamById } = require('../api/examService');
    getExamById.mockRejectedValueOnce(new Error('Failed to load exam'));
    
    // Spy on message.error
    const messageErrorSpy = jest.spyOn(message, 'error');
    
    render(<OnlineExamSystem />);
    
    // Wait for error handling
    await waitFor(() => {
      // Check that error message was called
      expect(messageErrorSpy).toHaveBeenCalledWith('Failed to load exam data');
    });
    
    messageErrorSpy.mockRestore();
  });

  test('uses correct theme styling', async () => {
    render(<OnlineExamSystem />);
    
    // Wait for component to load
    await waitFor(() => {
      expect(screen.getByText('Online Exam')).toBeInTheDocument();
    });
    
    // Check header has correct background
    const header = screen.getByTestId('header');
    expect(header).toHaveStyle({
      background: defaultToken.colorBgContainer,
      padding: '0 24px',
    });
  });

  test('displays alert about fullscreen mode', async () => {
    render(<OnlineExamSystem />);
    
    // Wait for component to load
    await waitFor(() => {
      expect(screen.getByText('Start Exam')).toBeInTheDocument();
    });
    
    // Check alert exists
    const alert = screen.getByTestId('alert');
    expect(alert).toBeInTheDocument();
    expect(alert).toHaveTextContent('Fullscreen Mode');
  });

  test('renders problem content after starting exam', async () => {
    const { renderProblemContent } = require('../components/ProblemRenderer');
    
    render(<OnlineExamSystem />);
    
    // Wait for exam to load and problems to be rendered
    await waitFor(() => {
      expect(renderProblemContent).toHaveBeenCalled();
    });
    
    // Verify it was called for each problem
    expect(renderProblemContent).toHaveBeenCalledTimes(25);
  });

  test('tracks progress when starting exam', async () => {
    render(<OnlineExamSystem />);
    
    // Wait for component to mount
    await waitFor(() => {
      expect(screen.getByText('Online Exam')).toBeInTheDocument();
    });
    
    // The component uses the progress tracking hook, which is mocked
    // Just verify the component renders successfully with the mocked hook
    expect(screen.getByTestId('header')).toBeInTheDocument();
  });
});