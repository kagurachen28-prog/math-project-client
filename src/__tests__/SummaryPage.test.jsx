import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import * as mathService from '../api/mathService';

// Define the mock navigate function - import from our mock instead
import { getMockNavigate } from './__mocks__/react-router-dom';
const mockNavigate = getMockNavigate();

// Create default token object for theme
const defaultToken = {
  colorPrimary: '#1890ff',
  colorBgContainer: '#fff',
  boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)'
};

// Mock the resize observer that's used by StatisticCard components
class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}
global.ResizeObserver = ResizeObserverMock;

// Mock the antd ProCard components
jest.mock('@ant-design/pro-components', () => ({
  ProCard: {
    Group: ({ children, title }) => (
      <div data-testid="procard-group" data-title={title}>{children}</div>
    )
  },
  StatisticCard: ({ statistic, onClick, style }) => (
    <div 
      data-testid="statistic-card" 
      style={style}
      onClick={onClick}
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
}));

// Mock the mathService module
jest.mock('../api/mathService', () => ({
  getAggregatedKnowledgeData: jest.fn(),
  getAggregatedMockProblemsData: jest.fn(),
  getKnowledgeCategoryList: jest.fn(),
  getFormulaCountByCategory: jest.fn(),
  getProblemCategoryList: jest.fn(),
  getProblemCountByCategory: jest.fn()
}));

// Mock the theme gradients
jest.mock('../components/MyTheme', () => ({
  useTechGradient: () => 'linear-gradient(120deg, #1890ff, #36cfc9)',
  useNatureGradient: () => 'linear-gradient(120deg, #52c41a, #fadb14)',
  useWarmGradient: () => 'linear-gradient(120deg, #fa541c, #fadb14)'
}));

// Import LandingPage after the mocks are set up
import LandingPage from '../SummaryPage';

describe('SummaryPage (LandingPage)', () => {
  const mockAggregatedKnowledgeData = {
    categories: ['algebra', 'calculus', 'geometry'],
    categoryCounts: {
      algebra: 25,
      calculus: 30,
      geometry: 15
    }
  };

  const mockAggregatedProblemsData = {
    categories: ['algebra', 'calculus', 'geometry'],
    categoryCounts: {
      algebra: 120,
      calculus: 85,
      geometry: 95
    }
  };

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Configure default mock implementations
    mathService.getAggregatedKnowledgeData.mockResolvedValue(mockAggregatedKnowledgeData);
    mathService.getAggregatedMockProblemsData.mockResolvedValue(mockAggregatedProblemsData);
    
    // Fallback methods in case primary ones fail
    mathService.getKnowledgeCategoryList.mockResolvedValue(['algebra', 'calculus', 'geometry']);
    mathService.getFormulaCountByCategory.mockImplementation((category) => {
      const counts = { algebra: 25, calculus: 30, geometry: 15 };
      return Promise.resolve({ count: counts[category] || 0 });
    });
    mathService.getProblemCategoryList.mockResolvedValue(['algebra', 'calculus', 'geometry']);
    mathService.getProblemCountByCategory.mockImplementation((category) => {
      const counts = { algebra: 120, calculus: 85, geometry: 95 };
      return Promise.resolve({ count: counts[category] || 0 });
    });
  });

  test('renders with loading state initially', () => {
    render(<LandingPage />);
    
    // Check for loading state
    const loadingCards = screen.getAllByTestId('procard-group');
    expect(loadingCards.length).toBeGreaterThan(0);
  });

  test('fetches and displays knowledge point statistics', async () => {
    render(<LandingPage />);
    
    // Wait for API calls to resolve
    await waitFor(() => {
      expect(mathService.getAggregatedKnowledgeData).toHaveBeenCalled();
    });
    
    // Check knowledge points section title
    const knowledgeSection = screen.getAllByTestId('procard-group')[0];
    expect(knowledgeSection).toHaveAttribute('data-title', '知识点统计');
    
    // Check for statistics cards with knowledge point data
    const statisticTitles = screen.getAllByTestId('statistic-title');
    expect(statisticTitles.some(node => node.textContent.includes('algebra 知识点'))).toBeTruthy();
    expect(statisticTitles.some(node => node.textContent.includes('calculus 知识点'))).toBeTruthy();
    expect(statisticTitles.some(node => node.textContent.includes('geometry 知识点'))).toBeTruthy();
    
    // Check values match our mock data
    const statisticValues = screen.getAllByTestId('statistic-value');
    const values = statisticValues.map(node => node.textContent);
    expect(values).toContain('25');
    expect(values).toContain('30');
    expect(values).toContain('15');
  });
  
  test('fetches and displays problem statistics', async () => {
    render(<LandingPage />);
    
    // Wait for API calls to resolve
    await waitFor(() => {
      expect(mathService.getAggregatedMockProblemsData).toHaveBeenCalled();
    });
    
    // Check problems section title
    const problemsSection = screen.getAllByTestId('procard-group')[1];
    expect(problemsSection).toHaveAttribute('data-title', '题目统计');
    
    // Check for statistics cards with problem data
    const statisticTitles = screen.getAllByTestId('statistic-title');
    expect(statisticTitles.some(node => node.textContent.includes('algebra 题目'))).toBeTruthy();
    expect(statisticTitles.some(node => node.textContent.includes('calculus 题目'))).toBeTruthy();
    expect(statisticTitles.some(node => node.textContent.includes('geometry 题目'))).toBeTruthy();
    
    // Check values match our mock data
    const statisticValues = screen.getAllByTestId('statistic-value');
    const values = statisticValues.map(node => node.textContent);
    expect(values).toContain('120');
    expect(values).toContain('85');
    expect(values).toContain('95');
  });
  
  test('falls back to individual API calls if aggregated endpoints fail', async () => {
    // Make the aggregated endpoints fail
    mathService.getAggregatedKnowledgeData.mockRejectedValue(new Error('API error'));
    mathService.getAggregatedMockProblemsData.mockRejectedValue(new Error('API error'));
    
    render(<LandingPage />);
    
    // Wait for fallback API calls to be made
    await waitFor(() => {
      expect(mathService.getKnowledgeCategoryList).toHaveBeenCalled();
      expect(mathService.getProblemCategoryList).toHaveBeenCalled();
    });
    
    // Check that we made individual count calls for each category
    expect(mathService.getFormulaCountByCategory).toHaveBeenCalledWith('algebra');
    expect(mathService.getFormulaCountByCategory).toHaveBeenCalledWith('calculus');
    expect(mathService.getFormulaCountByCategory).toHaveBeenCalledWith('geometry');
    
    expect(mathService.getProblemCountByCategory).toHaveBeenCalledWith('algebra');
    expect(mathService.getProblemCountByCategory).toHaveBeenCalledWith('calculus');
    expect(mathService.getProblemCountByCategory).toHaveBeenCalledWith('geometry');
    
    // Verify data still appears correctly
    const statisticTitles = screen.getAllByTestId('statistic-title');
    expect(statisticTitles.some(node => node.textContent.includes('algebra 知识点'))).toBeTruthy();
    
    const statisticValues = screen.getAllByTestId('statistic-value');
    const values = statisticValues.map(node => node.textContent);
    expect(values).toContain('25');
    expect(values).toContain('120');
  });
  
  test('statistic cards have proper styling with gradients', async () => {
    render(<LandingPage />);
    
    // Wait for API calls to resolve
    await waitFor(() => {
      expect(mathService.getAggregatedKnowledgeData).toHaveBeenCalled();
    });
    
    // Check for warm gradient on knowledge cards
    const statisticCards = screen.getAllByTestId('statistic-card');
    expect(statisticCards.some(card => 
      card.style.background === 'linear-gradient(120deg, #fa541c, #fadb14)'
    )).toBeTruthy();
    
    // Check for tech gradient on problem cards
    expect(statisticCards.some(card => 
      card.style.background === 'linear-gradient(120deg, #1890ff, #36cfc9)'
    )).toBeTruthy();
  });
  
  test('statistic cards are clickable and navigate to formula pages', async () => {
    render(<LandingPage />);
    
    // Wait for API calls to resolve
    await waitFor(() => {
      expect(mathService.getAggregatedKnowledgeData).toHaveBeenCalled();
    });
    
    // Find all statistic cards (they should be clickable)
    const statisticCards = screen.getAllByTestId('statistic-card');
    expect(statisticCards.length).toBeGreaterThan(0);
    
    // Simulate clicking on a card
    fireEvent.click(statisticCards[0]);
    
    // Verify navigate was called with the expected path
    expect(mockNavigate).toHaveBeenCalled();
    expect(mockNavigate.mock.calls[0][0]).toMatch(/^\/formulas\//);
  });
});