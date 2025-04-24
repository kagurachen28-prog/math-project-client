/**
 * Validation Messages Index
 * 
 * This file exports all validation error messages for different locales.
 * It also provides a utility to get messages for the current locale.
 */

import enUS from './en-US';
import zhCN from './zh-CN';

// Export all validation message sets
const validationMessages = {
  'en-US': enUS,
  'zh-CN': zhCN
};

/**
 * Get validation messages for a specific locale
 * 
 * @param {string} locale - Locale code (e.g., 'en-US', 'zh-CN')
 * @returns {Object} Object containing validation messages for the specified locale
 */
export function getValidationMessages(locale = 'en-US') {
  return validationMessages[locale] || validationMessages['en-US'];
}

export default validationMessages;