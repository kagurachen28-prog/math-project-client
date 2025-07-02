/**
 * Mock for Rate Limit Handler
 */

import React from 'react';

// Mock rate limit state
let rateLimitState = {
  isLimited: false,
  retryAfter: null,
  message: null
};

// Mock modal component
export const RateLimitModal = ({ visible, onClose }) => {
  if (!visible) return null;
  
  return (
    <div data-testid="rate-limit-modal">
      <h2>Rate Limit Exceeded</h2>
      <p>{rateLimitState.message || 'Please wait before making more requests.'}</p>
      {rateLimitState.retryAfter && (
        <p>Retry after: {rateLimitState.retryAfter} seconds</p>
      )}
      <button onClick={onClose}>Close</button>
    </div>
  );
};

// Mock handler functions
export const showRateLimitModal = jest.fn((retryAfter) => {
  rateLimitState = {
    isLimited: true,
    retryAfter: retryAfter / 1000, // Convert ms to seconds
    message: 'Rate limit exceeded'
  };
});

export const handleRateLimit = jest.fn((error) => {
  if (error.response?.status === 429) {
    const retryAfter = error.response.headers?.['retry-after'] || 60;
    rateLimitState = {
      isLimited: true,
      retryAfter: parseInt(retryAfter),
      message: error.response.data?.message || 'Too many requests'
    };
    return true;
  }
  return false;
});

export const checkRateLimit = jest.fn(() => rateLimitState.isLimited);

export const getRateLimitInfo = jest.fn(() => ({ ...rateLimitState }));

export const clearRateLimit = jest.fn(() => {
  rateLimitState = {
    isLimited: false,
    retryAfter: null,
    message: null
  };
});

// Mock hook
export const useRateLimit = () => {
  const [isLimited, setIsLimited] = React.useState(rateLimitState.isLimited);
  
  React.useEffect(() => {
    const checkLimit = () => {
      setIsLimited(rateLimitState.isLimited);
    };
    
    const interval = setInterval(checkLimit, 1000);
    return () => clearInterval(interval);
  }, []);
  
  return {
    isLimited,
    retryAfter: rateLimitState.retryAfter,
    message: rateLimitState.message,
    clearRateLimit
  };
};

// Test utilities
export const mockRateLimit = (retryAfter = 60, message = 'Rate limit exceeded') => {
  rateLimitState = {
    isLimited: true,
    retryAfter,
    message
  };
};

export const resetRateLimit = () => {
  clearRateLimit();
  showRateLimitModal.mockClear();
  handleRateLimit.mockClear();
  checkRateLimit.mockClear();
  getRateLimitInfo.mockClear();
};

export default {
  RateLimitModal,
  showRateLimitModal,
  handleRateLimit,
  checkRateLimit,
  getRateLimitInfo,
  clearRateLimit,
  useRateLimit,
  mockRateLimit,
  resetRateLimit
};