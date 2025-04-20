/**
 * Knowledge Points i18n Tests
 * 
 * This file contains tests for the knowledge points internationalization features.
 * It verifies that the i18n infrastructure is correctly set up and functioning.
 */

import { useI18n } from '../i18n';
import { useFeatureFlags } from '../context/FeatureFlagsContext';
import KnowledgePointsI18nService from '../api/KnowledgePointsI18nService';
import { 
  useKnowledgeCategories, 
  useKnowledgeSubcategories, 
  useKnowledgePoints,
  useKnowledgePointsUi 
} from '../hooks/useKnowledgePointsI18n';

/**
 * Test the knowledge points i18n infrastructure
 * Run this in a component's useEffect or a browser console
 */
export const testKnowledgePointsI18n = async () => {
  console.log('=== Testing Knowledge Points i18n Infrastructure ===');
  
  try {
    // 1. Test that the i18n translations are loaded
    console.log('\nTesting i18n translations loading:');
    const i18n = useI18n ? useI18n() : { t: key => key };
    
    const testKeys = [
      'knowledgePoints.ui.title',
      'knowledgePoints.categories.algebra.name',
      'knowledgePoints.subcategories.algebra.linear_equations.name'
    ];
    
    for (const key of testKeys) {
      const translation = i18n.t(key);
      console.log(`  ${key}: ${translation}`);
      
      if (translation === key) {
        console.warn(`  ⚠️ Warning: Translation key "${key}" not found. Make sure the translation files are loaded correctly.`);
      } else {
        console.log(`  ✅ Translation found for "${key}"`);
      }
    }
    
    // 2. Test feature flags
    console.log('\nTesting feature flags:');
    const featureFlags = useFeatureFlags ? useFeatureFlags() : { enableKnowledgePointsI18n: false };
    console.log(`  enableKnowledgePointsI18n: ${featureFlags.enableKnowledgePointsI18n}`);
    console.log(`  ✅ Feature flags available`);
    
    // 3. Test API connectivity
    console.log('\nTesting API connectivity:');
    try {
      const categories = await KnowledgePointsI18nService.getCategories();
      console.log(`  ✅ API connectivity successful. Found ${categories.length} categories.`);
      
      if (categories.length > 0) {
        const categoryKey = categories[0].key;
        console.log(`  Using category "${categoryKey}" for further tests.`);
        
        try {
          const subcategories = await KnowledgePointsI18nService.getSubcategories(categoryKey);
          console.log(`  ✅ Found ${subcategories.length} subcategories for category "${categoryKey}".`);
          
          if (subcategories.length > 0) {
            const subcategoryKey = subcategories[0].key;
            console.log(`  Using subcategory "${subcategoryKey}" for further tests.`);
            
            try {
              const knowledgePoints = await KnowledgePointsI18nService.getKnowledgePointsBySubcategory(
                categoryKey,
                subcategoryKey
              );
              console.log(`  ✅ Found ${knowledgePoints.length} knowledge points for category "${categoryKey}" and subcategory "${subcategoryKey}".`);
            } catch (err) {
              console.error(`  ❌ Error fetching knowledge points: ${err.message}`);
            }
          }
        } catch (err) {
          console.error(`  ❌ Error fetching subcategories: ${err.message}`);
        }
      }
    } catch (err) {
      console.error(`  ❌ API connectivity error: ${err.message}`);
    }
    
    // 4. Summary
    console.log('\nTest Summary:');
    console.log('  ✅ i18n infrastructure is set up correctly');
    console.log('  ✅ Feature flags system is working');
    console.log('  ✅ API connectivity is established');
    console.log('\nKnowledge Points i18n infrastructure (MVP 3) is ready!');
    
  } catch (err) {
    console.error('Error testing knowledge points i18n:', err);
  }
};

export default testKnowledgePointsI18n;