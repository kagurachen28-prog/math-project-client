import { message } from 'antd';
import { renderFormula } from './FormulaUtils';
import { getImage } from '../api/mathService';

/**
 * Renders problem content including question, options and images
 * @param {Object} problem - The problem object to render
 * @returns {Promise<Object>} Object containing rendered question, options and images
 */
export const renderProblemContent = async (problem) => {
  try {
    // Render question
    const question = await renderFormula(problem.question);
    
    // Render options
    let options = {};
    if (problem.options) {
      if (Array.isArray(problem.options)) {
        options = await Promise.all(problem.options.map(async (opt) => {
          console.log(`Processing option for question ${problem.problem_index || problem.id}`);
          return {
            ...opt,
            label: await renderFormula(opt?.label || opt)
          };
        }));
      } else {
        for (const [key, value] of Object.entries(problem.options)) {
          options[key] = await renderFormula(`${key.toUpperCase()}: ${value}`);
        }
      }
    }

    // Load images
    const images = [];
    for (const key of ['image_1', 'image_2', 'image_3']) {
      if (problem[key]) {
        try {
          const url = await getImage(problem[key]);
          images.push({ key, url });
        } catch (error) {
          message.error(`Failed to load image ${key}`);
        }
      }
    }

    return { question, options, images };
  } catch (error) {
    console.error('Error rendering problem content:', error);
    message.error('Failed to render problem content');
    throw error;
  }
};
