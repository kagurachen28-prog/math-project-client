import { App } from 'antd';

/**
 * Custom hook to use antd message with context support
 * This solves the warning about static function not consuming context
 */
export const useMessage = () => {
  const { message } = App.useApp();
  return message;
};