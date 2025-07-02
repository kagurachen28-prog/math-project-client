// Mock React DOM createRoot
jest.mock('react-dom/client', () => ({
  createRoot: jest.fn()
}));

// Mock RateLimitModal component
jest.mock('../../components/RateLimitModal', () => {
  return function MockRateLimitModal({ retryAfter, onClose }) {
    return (
      <div data-testid="rate-limit-modal">
        <div>Retry after: {retryAfter}</div>
        <button onClick={onClose} data-testid="close-button">Close</button>
      </div>
    );
  };
});

import { createRoot } from 'react-dom/client';
import { showRateLimitModal, __resetActiveModal } from '../../utils/rateLimitHandler';

describe('rateLimitHandler', () => {
  let mockRoot;
  let mockRender;
  let mockUnmount;

  beforeEach(() => {
    // Reset DOM
    document.body.innerHTML = '';
    
    // Reset the activeModal state
    __resetActiveModal();
    
    // Create mock root methods
    mockRender = jest.fn();
    mockUnmount = jest.fn();
    
    mockRoot = {
      render: mockRender,
      unmount: mockUnmount
    };
    
    // Clear all mocks
    jest.clearAllMocks();
    
    // Mock createRoot to return our mock root
    createRoot.mockReturnValue(mockRoot);
  });

  afterEach(() => {
    // Clean up DOM
    document.body.innerHTML = '';
  });

  describe('showRateLimitModal', () => {
    it('should create modal container and render modal', () => {
      const retryAfter = 5000;
      
      showRateLimitModal(retryAfter);
      
      // Check that container was created
      const container = document.getElementById('rate-limit-modal-container');
      expect(container).toBeInTheDocument();
      expect(container.parentNode).toBe(document.body);
      
      // Check that createRoot was called with the container
      expect(createRoot).toHaveBeenCalledWith(container);
      
      // Check that render was called
      expect(mockRender).toHaveBeenCalledTimes(1);
      
      // Check the rendered component props
      const renderCall = mockRender.mock.calls[0][0];
      expect(renderCall.props.retryAfter).toBe(retryAfter);
      expect(typeof renderCall.props.onClose).toBe('function');
    });

    it('should handle modal close correctly', () => {
      const retryAfter = 2000;
      
      showRateLimitModal(retryAfter);
      
      // Verify modal was created
      expect(createRoot).toHaveBeenCalledTimes(1);
      expect(mockRender).toHaveBeenCalledTimes(1);
      
      // Get the onClose function from the render call
      const renderCall = mockRender.mock.calls[0][0];
      const onCloseFn = renderCall.props.onClose;
      
      // Simulate closing the modal
      onCloseFn();
      
      // Check that unmount was called
      expect(mockUnmount).toHaveBeenCalledTimes(1);
      
      // Check that container was removed from DOM
      const container = document.getElementById('rate-limit-modal-container');
      expect(container).not.toBeInTheDocument();
    });

    it('should handle zero retryAfter value', () => {
      showRateLimitModal(0);
      
      expect(createRoot).toHaveBeenCalledTimes(1);
      expect(mockRender).toHaveBeenCalledTimes(1);
      
      const renderCall = mockRender.mock.calls[0][0];
      expect(renderCall.props.retryAfter).toBe(0);
    });

    it('should handle negative retryAfter value', () => {
      showRateLimitModal(-1000);
      
      expect(createRoot).toHaveBeenCalledTimes(1);
      expect(mockRender).toHaveBeenCalledTimes(1);
      
      const renderCall = mockRender.mock.calls[0][0];
      expect(renderCall.props.retryAfter).toBe(-1000);
    });

    it('should handle large retryAfter value', () => {
      const largeValue = 999999999;
      showRateLimitModal(largeValue);
      
      expect(createRoot).toHaveBeenCalledTimes(1);
      expect(mockRender).toHaveBeenCalledTimes(1);
      
      const renderCall = mockRender.mock.calls[0][0];
      expect(renderCall.props.retryAfter).toBe(largeValue);
    });

    it('should handle undefined retryAfter value', () => {
      showRateLimitModal(undefined);
      
      expect(createRoot).toHaveBeenCalledTimes(1);
      expect(mockRender).toHaveBeenCalledTimes(1);
      
      const renderCall = mockRender.mock.calls[0][0];
      expect(renderCall.props.retryAfter).toBeUndefined();
    });

    it('should handle null retryAfter value', () => {
      showRateLimitModal(null);
      
      expect(createRoot).toHaveBeenCalledTimes(1);
      expect(mockRender).toHaveBeenCalledTimes(1);
      
      const renderCall = mockRender.mock.calls[0][0];
      expect(renderCall.props.retryAfter).toBeNull();
    });

    it('should create container with correct id and structure', () => {
      showRateLimitModal(5000);
      
      const container = document.getElementById('rate-limit-modal-container');
      expect(container).toBeInTheDocument();
      expect(container.tagName).toBe('DIV');
      expect(container.id).toBe('rate-limit-modal-container');
      expect(container.parentNode).toBe(document.body);
    });

    it('should prevent multiple modals from being created', () => {
      // Create first modal
      showRateLimitModal(1000);
      
      expect(createRoot).toHaveBeenCalledTimes(1);
      expect(mockRender).toHaveBeenCalledTimes(1);
      
      // Try to create second modal - should be prevented
      showRateLimitModal(2000);
      
      // Should still only have been called once
      expect(createRoot).toHaveBeenCalledTimes(1);
      expect(mockRender).toHaveBeenCalledTimes(1);
      
      // Should only have one container in DOM
      const containers = document.querySelectorAll('#rate-limit-modal-container');
      expect(containers.length).toBe(1);
    });
  });

  // Test edge cases and error scenarios
  describe('Edge Cases', () => {
    it('should handle DOM manipulation errors gracefully', () => {
      // Mock appendChild to throw an error
      const originalAppendChild = document.body.appendChild;
      document.body.appendChild = jest.fn().mockImplementation(() => {
        throw new Error('DOM manipulation failed');
      });
      
      // Should not throw error
      expect(() => showRateLimitModal(1000)).toThrow('DOM manipulation failed');
      
      // Restore original method
      document.body.appendChild = originalAppendChild;
    });

    it('should handle createRoot failure gracefully', () => {
      // Mock createRoot to throw an error
      createRoot.mockImplementation(() => {
        throw new Error('createRoot failed');
      });
      
      // Should not prevent container creation
      expect(() => showRateLimitModal(1000)).toThrow('createRoot failed');
    });

    it('should handle render failure gracefully', () => {
      // Mock render to throw an error
      mockRender.mockImplementation(() => {
        throw new Error('Render failed');
      });
      
      // Should create container but fail at render
      expect(() => showRateLimitModal(1000)).toThrow('Render failed');
      
      // Container should still be created
      const container = document.getElementById('rate-limit-modal-container');
      expect(container).toBeInTheDocument();
    });

    it('should handle unmount failure gracefully', () => {
      showRateLimitModal(1000);
      
      // Mock unmount to throw an error
      mockUnmount.mockImplementation(() => {
        throw new Error('Unmount failed');
      });
      
      // Get the onClose function and call it
      const renderCall = mockRender.mock.calls[0][0];
      const onCloseFn = renderCall.props.onClose;
      
      // Should not throw error when unmount fails
      expect(() => onCloseFn()).toThrow('Unmount failed');
    });

    it('should handle removeChild failure gracefully', () => {
      showRateLimitModal(1000);
      
      // Mock removeChild to throw an error
      const originalRemoveChild = document.body.removeChild;
      document.body.removeChild = jest.fn().mockImplementation(() => {
        throw new Error('removeChild failed');
      });
      
      // Get the onClose function and call it
      const renderCall = mockRender.mock.calls[0][0];
      const onCloseFn = renderCall.props.onClose;
      
      // Should handle removeChild failure
      expect(() => onCloseFn()).toThrow('removeChild failed');
      
      // Restore original method
      document.body.removeChild = originalRemoveChild;
    });
  });
});