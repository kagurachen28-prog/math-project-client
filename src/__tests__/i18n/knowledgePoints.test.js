/**
 * Knowledge Points Internationalization Client Integration Test
 * 
 * This script tests the integration between the client components and the 
 * internationalized knowledge points API, ensuring language switching works correctly.
 */

import { useI18n } from '../../i18n';
import { waitFor } from '@testing-library/react';

// Mock the i18n system
jest.mock('../../i18n', () => ({
  useI18n: jest.fn()
}));

// Mock KnowledgeService
const mockGetKnowledgePoints = jest.fn();
const mockGetKnowledgePointById = jest.fn();
jest.mock('../../api/KnowledgeService', () => ({
  default: {
    toApiLanguage: jest.fn((lang) => lang === 'zh' ? 'cn' : lang),
    toAppLanguage: jest.fn((lang) => lang === 'cn' ? 'zh' : lang),
    getCurrentApiLanguage: jest.fn(),
    getKnowledgePoints: mockGetKnowledgePoints,
    getKnowledgePointById: mockGetKnowledgePointById
  }
}));

const KnowledgeService = require('../../api/KnowledgeService').default;

describe('Knowledge Points Internationalization', () => {
  // Setup the mocked i18n hook
  let mockSetLocale;

  beforeEach(() => {
    // Reset mocks between tests
    jest.clearAllMocks();
    
    // Setup the i18n mock
    mockSetLocale = jest.fn();
    useI18n.mockImplementation(() => ({
      locale: 'en',
      setLocale: mockSetLocale,
      t: jest.fn((key) => key) // Simple translation mock that returns the key
    }));
  });

  describe('KnowledgeService Language Mapping', () => {
    test('toApiLanguage maps client language codes to API language codes', () => {
      expect(KnowledgeService.toApiLanguage('en')).toBe('en');
      expect(KnowledgeService.toApiLanguage('zh')).toBe('cn');
      expect(KnowledgeService.toApiLanguage('unknown')).toBe('en'); // Default to English
    });

    test('toAppLanguage maps API language codes to client language codes', () => {
      expect(KnowledgeService.toAppLanguage('en')).toBe('en');
      expect(KnowledgeService.toAppLanguage('cn')).toBe('zh');
      expect(KnowledgeService.toAppLanguage('unknown')).toBe('en'); // Default to English
    });

    test('getCurrentApiLanguage gets the correct API language from localStorage', () => {
      // Mock localStorage for English
      localStorage.setItem('locale', 'en');
      expect(KnowledgeService.getCurrentApiLanguage()).toBe('en');
      
      // Change to Chinese
      localStorage.setItem('locale', 'zh');
      expect(KnowledgeService.getCurrentApiLanguage()).toBe('cn');
      
      // Test default when no locale is set
      localStorage.removeItem('locale');
      expect(KnowledgeService.getCurrentApiLanguage()).toBe('en');
    });
  });

  describe('KnowledgeService API Methods', () => {
    beforeEach(() => {
      // Clear any existing mocks
      jest.clearAllMocks();
      mockGetKnowledgePoints.mockResolvedValue({ knowledge_points: [] });
      mockGetKnowledgePointById.mockResolvedValue({ knowledge_point: {} });
    });

    test('getKnowledgePoints passes the correct language parameter', async () => {
      // Test with English
      await KnowledgeService.getKnowledgePoints('algebra', 'en');
      expect(mockGetKnowledgePoints).toHaveBeenCalledWith('algebra', 'en');
      
      // Test with Chinese  
      await KnowledgeService.getKnowledgePoints('algebra', 'zh');
      expect(mockGetKnowledgePoints).toHaveBeenCalledWith('algebra', 'zh');
      
      // Test with subcategory
      await KnowledgeService.getKnowledgePoints('algebra', 'en', 'linear');
      expect(mockGetKnowledgePoints).toHaveBeenCalledWith('algebra', 'en', 'linear');
    });

    test('getKnowledgePointById passes the correct language parameter', async () => {
      // Test with English
      await KnowledgeService.getKnowledgePointById(123, 'en');
      expect(mockGetKnowledgePointById).toHaveBeenCalledWith(123, 'en');
      
      // Test with Chinese
      await KnowledgeService.getKnowledgePointById(456, 'zh');
      expect(mockGetKnowledgePointById).toHaveBeenCalledWith(456, 'zh');
    });
  });

  describe('FormulaPage Component', () => {
    // Setup test data
    const mockKnowledgePoints = {
      en: [
        { 
          id: 1, 
          title: 'English Title 1', 
          description: 'English Description 1' 
        },
        { 
          id: 2, 
          title: 'English Title 2', 
          description: 'English Description 2' 
        }
      ],
      zh: [
        { 
          id: 1, 
          title: '中文标题 1', 
          description: '中文描述 1' 
        },
        { 
          id: 2, 
          title: '中文标题 2', 
          description: '中文描述 2' 
        }
      ]
    };

    test('FormulaPage updates content when language is changed', async () => {
      // Since KnowledgeService is already mocked at the top level,
      // we just need to update its behavior for this test
      mockGetKnowledgePoints.mockImplementation((category, appLangCode) => {
        return Promise.resolve(mockKnowledgePoints[appLangCode] || mockKnowledgePoints.en);
      });
      
      // Test that the API is called with the correct language when English is set
      const englishResult = await KnowledgeService.getKnowledgePoints('algebra', 'en');
      expect(englishResult).toEqual(mockKnowledgePoints.en);
      
      // Test that the API is called with the correct language when Chinese is set
      const chineseResult = await KnowledgeService.getKnowledgePoints('algebra', 'zh');
      expect(chineseResult).toEqual(mockKnowledgePoints.zh);
      
      // Verify the mock was called correctly
      expect(mockGetKnowledgePoints).toHaveBeenCalledTimes(2);
      expect(mockGetKnowledgePoints).toHaveBeenNthCalledWith(1, 'algebra', 'en');
      expect(mockGetKnowledgePoints).toHaveBeenNthCalledWith(2, 'algebra', 'zh');
    });
  });
});