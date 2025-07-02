import { createRoot } from 'react-dom/client';
import RateLimitModal from '../components/RateLimitModal';

// 防止多个弹窗
let activeModal = null;

// Test helper function to reset activeModal (only for testing)
export const __resetActiveModal = () => {
  activeModal = null;
};

/**
 * 显示限流提示弹窗
 * @param {number} retryAfter - 重试等待时间（毫秒）
 */
export const showRateLimitModal = (retryAfter) => {
  // 如果已有弹窗则不重复显示
  if (activeModal) return;
  
  // 创建容器
  const modalContainer = document.createElement('div');
  modalContainer.id = 'rate-limit-modal-container';
  document.body.appendChild(modalContainer);
  
  // 渲染弹窗
  const root = createRoot(modalContainer);
  root.render(
    <RateLimitModal 
      retryAfter={retryAfter} 
      onClose={() => {
        root.unmount();
        document.body.removeChild(modalContainer);
        activeModal = null;
      }} 
    />
  );
  
  activeModal = modalContainer;
}; 