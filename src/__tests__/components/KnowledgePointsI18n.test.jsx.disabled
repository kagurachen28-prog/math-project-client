import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { I18nProvider } from '../../i18n';
import { FeatureFlagsProvider } from '../../context/FeatureFlagsContext';
import { 
  CategorySelector,
  SubcategorySelector,
  KnowledgePointsList,
  KnowledgePointDetail,
  KnowledgePointsBrowser
} from '../';

// Mock the hooks that fetch data
jest.mock('../../hooks/useKnowledgePointsI18n', () => ({
  useKnowledgeCategories: jest.fn(() => ({
    categories: [
      { key: 'algebra', name: 'Algebra' },
      { key: 'geometry', name: 'Geometry' }
    ],
    loading: false,
    error: null
  })),
  useKnowledgeSubcategories: jest.fn(() => ({
    subcategories: [
      { key: 'linear_equations', name: 'Linear Equations' },
      { key: 'quadratic_equations', name: 'Quadratic Equations' }
    ],
    loading: false,
    error: null
  })),
  useKnowledgePoints: jest.fn(() => ({
    knowledgePoints: [
      { 
        id: 1, 
        title: 'Understanding Linear Equations', 
        description: 'The basics of linear equations.',
        content_key: 'algebra_linear_equations_1'
      },
      { 
        id: 2, 
        title: 'Solving Linear Equations', 
        description: 'Methods for solving linear equations step by step.',
        content_key: 'algebra_linear_equations_2'
      }
    ],
    loading: false,
    error: null,
    getContentKey: (kp) => kp.content_key
  })),
  useKnowledgePointsUi: jest.fn(() => ({
    title: 'Knowledge Points',
    categories: 'Categories',
    subcategories: 'Subcategories',
    selectCategory: 'Select a category',
    selectSubcategory: 'Select a subcategory',
    noCategory: 'No category selected',
    noSubcategory: 'No subcategory selected',
    details: 'Details',
    examples: 'Examples',
    relatedConcepts: 'Related Concepts',
    noKnowledgePoints: 'No knowledge points found',
    loadingKnowledgePoints: 'Loading knowledge points...',
    search: 'Search knowledge points',
    languageSelector: 'Select language',
    backToList: 'Back to list'
  }))
}));

// Wrapper component for providing context to the components
const TestWrapper = ({ children, initialFeatureFlags = {} }) => (
  <FeatureFlagsProvider initialFlags={{ enableKnowledgePointsI18n: true, ...initialFeatureFlags }}>
    <I18nProvider defaultLocale="en">
      {children}
    </I18nProvider>
  </FeatureFlagsProvider>
);

describe('Knowledge Points i18n Components', () => {
  test('Language switcher in KnowledgePointsBrowser works correctly when i18n is enabled', () => {
    render(
      <TestWrapper>
        <KnowledgePointsBrowser />
      </TestWrapper>
    );
    
    const languageSwitcher = screen.getByTestId('language-switcher');
    expect(languageSwitcher).toBeInTheDocument();
  });
  
  test('Language switcher in KnowledgePointsBrowser is not shown when i18n is disabled', () => {
    render(
      <TestWrapper initialFeatureFlags={{ enableKnowledgePointsI18n: false }}>
        <KnowledgePointsBrowser />
      </TestWrapper>
    );
    
    const languageSwitcher = screen.queryByTestId('language-switcher');
    expect(languageSwitcher).not.toBeInTheDocument();
  });
  
  test('CategorySelector renders correctly', () => {
    render(
      <TestWrapper>
        <CategorySelector value="" onChange={jest.fn()} />
      </TestWrapper>
    );
    
    const categorySelector = screen.getByTestId('category-selector');
    expect(categorySelector).toBeInTheDocument();
    
    // Check if the categories are rendered
    expect(screen.getByText('Algebra')).toBeInTheDocument();
    expect(screen.getByText('Geometry')).toBeInTheDocument();
  });
  
  test('SubcategorySelector renders correctly when a category is selected', () => {
    render(
      <TestWrapper>
        <SubcategorySelector categoryKey="algebra" value="" onChange={jest.fn()} />
      </TestWrapper>
    );
    
    const subcategorySelector = screen.getByTestId('subcategory-selector');
    expect(subcategorySelector).toBeInTheDocument();
    
    // Check if subcategories are rendered
    expect(screen.getByText('Linear Equations')).toBeInTheDocument();
    expect(screen.getByText('Quadratic Equations')).toBeInTheDocument();
  });
  
  test('SubcategorySelector is disabled when no category is selected', () => {
    render(
      <TestWrapper>
        <SubcategorySelector categoryKey="" value="" onChange={jest.fn()} />
      </TestWrapper>
    );
    
    const subcategorySelector = screen.getByTestId('subcategory-selector-disabled');
    expect(subcategorySelector).toBeInTheDocument();
    expect(subcategorySelector).toBeDisabled();
  });
  
  test('KnowledgePointsList renders correctly with items', () => {
    render(
      <TestWrapper>
        <KnowledgePointsList 
          categoryKey="algebra" 
          subcategoryKey="linear_equations" 
          onSelectKnowledgePoint={jest.fn()} 
        />
      </TestWrapper>
    );
    
    const knowledgePointsList = screen.getByTestId('knowledge-points-list');
    expect(knowledgePointsList).toBeInTheDocument();
    
    // Check if knowledge points are rendered
    expect(screen.getByText('Understanding Linear Equations')).toBeInTheDocument();
    expect(screen.getByText('Solving Linear Equations')).toBeInTheDocument();
  });
  
  test('KnowledgePointsBrowser integrates all components correctly', () => {
    render(
      <TestWrapper>
        <KnowledgePointsBrowser />
      </TestWrapper>
    );
    
    // Check if all main sections are rendered
    expect(screen.getByText('Knowledge Points')).toBeInTheDocument();
    expect(screen.getByText('Categories')).toBeInTheDocument();
    expect(screen.getByText('Subcategories')).toBeInTheDocument();
    
    // Check if selectors are rendered
    expect(screen.getByTestId('category-selector')).toBeInTheDocument();
    expect(screen.getByTestId('subcategory-selector-disabled')).toBeInTheDocument();
    
    // Check if language switcher is rendered
    expect(screen.getByTestId('language-switcher')).toBeInTheDocument();
  });
});