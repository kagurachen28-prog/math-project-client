import { renderFormula } from '../FormulaUtils';
import { laTeXTestCases } from './constants/laTexTestCases';

/**
 * Test utility for verifying LaTeX rendering functionality
 * This function runs a set of test cases against the renderFormula function
 * and reports if any test cases fail
 */
export const testLaTeXRendering = async () => {
  // Results tracking
  const results = {
    totalTests: laTeXTestCases.length,
    passed: 0,
    failed: 0,
    details: []
  };

  // Run all test cases
  for (const test of laTeXTestCases) {
    try {
      const result = await renderFormula(test.latex);
      const hasError = result.includes('Error:') || result.includes('error:') || result.includes('katex-error');
      
      // Verify result based on expectation
      let passed = test.expectSuccess ? !hasError : hasError;
      
      // If there's an expected HTML output and the test is successful, compare against it
      if (test.expectedHtml && passed) {
        // We only check that the result contains the expected HTML since the actual output
        // may include additional wrapper elements or styling
        passed = result.includes(test.expectedHtml);
      }
      
      if (passed) {
        results.passed++;
        results.details.push({
          id: test.id,
          name: test.name,
          status: 'PASS',
          message: 'Rendering successful'
        });
      } else {
        results.failed++;
        results.details.push({
          id: test.id,
          name: test.name,
          status: 'FAIL',
          message: test.expectSuccess ? 
            (test.expectedHtml ? 'Rendered output did not match expected HTML' : 'Expected successful rendering but got error') : 
            'Expected rendering to fail but it succeeded',
          result: result.substring(0, 200) + (result.length > 200 ? '...' : '')
        });
      }
    } catch (error) {
      results.failed++;
      results.details.push({
        id: test.id,
        name: test.name,
        status: 'ERROR',
        message: `Exception during test: ${error.message}`
      });
    }
  }

  // Print summary and details for failed tests
  console.log(`\n==== LaTeX Rendering Test Results ====`);
  console.log(`Total tests: ${results.totalTests}`);
  console.log(`Passed: ${results.passed}`);
  console.log(`Failed: ${results.failed}`);

  if (results.failed > 0) {
    console.log(`\n==== Failed Tests ====`);
    results.details
      .filter(test => test.status !== 'PASS')
      .forEach(test => {
        console.log(`\n${test.name} (${test.id}): ${test.status}`);
        console.log(`Message: ${test.message}`);
        if (test.result) {
          console.log(`Result: ${test.result}`);
        }
      });
  }

  return {
    success: results.failed === 0,
    results
  };
};

export default testLaTeXRendering;