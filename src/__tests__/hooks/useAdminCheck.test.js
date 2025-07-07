import { renderHook, waitFor, act } from '@testing-library/react';
import { useAdminCheck } from '../../hooks/useAdminCheck';

// Mock fetch globally
global.fetch = jest.fn();

describe('useAdminCheck', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    fetch.mockClear();
    localStorage.clear();
    // Reset console methods
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Initial admin check', () => {
    it('should detect admin from localStorage', async () => {
      localStorage.setItem('user_roles', JSON.stringify(['admin']));
      localStorage.setItem('authToken', 'test-token');

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ isAdmin: true })
      });

      const { result } = renderHook(() => useAdminCheck('testuser'));

      expect(result.current.isChecking).toBe(true);
      expect(result.current.isAdmin).toBe(true); // Set immediately from localStorage

      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });

      expect(result.current.isAdmin).toBe(true);
      expect(fetch).toHaveBeenCalledWith('/api/admin/check-admin', {
        headers: {
          'Authorization': 'Bearer test-token',
          'Content-Type': 'application/json'
        }
      });
    });

    it('should handle non-admin users', async () => {
      localStorage.setItem('user_roles', JSON.stringify(['user']));
      localStorage.setItem('authToken', 'test-token');

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ isAdmin: false })
      });

      const { result } = renderHook(() => useAdminCheck('regularuser'));

      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });

      expect(result.current.isAdmin).toBe(false);
    });

    it('should update localStorage when backend returns admin but localStorage does not have it', async () => {
      localStorage.setItem('user_roles', JSON.stringify(['user']));
      localStorage.setItem('authToken', 'test-token');

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ isAdmin: true })
      });

      const { result } = renderHook(() => useAdminCheck('adminuser'));

      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });

      expect(result.current.isAdmin).toBe(true);
      expect(localStorage.getItem('user_roles')).toBe(JSON.stringify(['admin']));
    });
  });

  describe('Backend verification', () => {
    it('should skip backend check if no auth token', async () => {
      localStorage.setItem('user_roles', JSON.stringify(['user']));
      // No authToken set

      const { result } = renderHook(() => useAdminCheck('testuser'));

      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });

      expect(fetch).not.toHaveBeenCalled();
      expect(result.current.isAdmin).toBe(false);
    });

    it('should handle backend errors gracefully', async () => {
      localStorage.setItem('user_roles', JSON.stringify(['admin']));
      localStorage.setItem('authToken', 'test-token');

      fetch.mockRejectedValueOnce(new Error('Network error'));

      const { result } = renderHook(() => useAdminCheck('testuser'));

      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });

      // Should still be admin from localStorage despite backend error
      expect(result.current.isAdmin).toBe(true);
      expect(console.error).toHaveBeenCalledWith(
        'useAdminCheck: Error checking admin status:',
        expect.any(Error)
      );
    });

    it('should handle non-ok responses', async () => {
      localStorage.setItem('authToken', 'test-token');

      fetch.mockResolvedValueOnce({
        ok: false,
        status: 401
      });

      const { result } = renderHook(() => useAdminCheck('testuser'));

      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });

      expect(result.current.isAdmin).toBe(false);
    });
  });

  describe('Storage event handling', () => {
    it('should recheck admin status when user_roles changes', async () => {
      localStorage.setItem('authToken', 'test-token');
      
      fetch.mockResolvedValue({
        ok: true,
        json: async () => ({ isAdmin: false })
      });

      const { result } = renderHook(() => useAdminCheck('testuser'));

      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });

      expect(result.current.isAdmin).toBe(false);
      expect(fetch).toHaveBeenCalledTimes(1);

      // Simulate storage event
      act(() => {
        const event = new StorageEvent('storage', {
          key: 'user_roles',
          newValue: JSON.stringify(['admin'])
        });
        window.dispatchEvent(event);
      });

      await waitFor(() => {
        expect(fetch).toHaveBeenCalledTimes(2);
      });
    });

    it('should recheck when authToken changes', async () => {
      fetch.mockResolvedValue({
        ok: true,
        json: async () => ({ isAdmin: false })
      });

      const { result } = renderHook(() => useAdminCheck('testuser'));

      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });

      expect(fetch).toHaveBeenCalledTimes(0); // No token initially

      // Simulate storage event for auth token
      act(() => {
        localStorage.setItem('authToken', 'new-token');
        const event = new StorageEvent('storage', {
          key: 'authToken',
          newValue: 'new-token'
        });
        window.dispatchEvent(event);
      });

      await waitFor(() => {
        expect(fetch).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('recheckAdmin function', () => {
    it('should allow manual recheck of admin status', async () => {
      localStorage.setItem('authToken', 'test-token');
      
      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ isAdmin: false })
      });

      const { result } = renderHook(() => useAdminCheck('testuser'));

      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });

      expect(result.current.isAdmin).toBe(false);
      expect(fetch).toHaveBeenCalledTimes(1);

      // Change the mock for next call
      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ isAdmin: true })
      });

      // Manually trigger recheck
      await act(async () => {
        await result.current.recheckAdmin();
      });

      expect(result.current.isAdmin).toBe(true);
      expect(fetch).toHaveBeenCalledTimes(2);
    });
  });

  describe('Username changes', () => {
    it('should recheck when username changes', async () => {
      localStorage.setItem('authToken', 'test-token');
      
      fetch.mockResolvedValue({
        ok: true,
        json: async () => ({ isAdmin: false })
      });

      const { result, rerender } = renderHook(
        ({ username }) => useAdminCheck(username),
        { initialProps: { username: 'user1' } }
      );

      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });

      expect(fetch).toHaveBeenCalledTimes(1);

      // Change username
      rerender({ username: 'user2' });

      await waitFor(() => {
        expect(fetch).toHaveBeenCalledTimes(2);
      });
    });
  });

  describe('Edge cases', () => {
    it('should handle empty roles array', async () => {
      localStorage.setItem('user_roles', JSON.stringify([]));
      localStorage.setItem('authToken', 'test-token');

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ isAdmin: false })
      });

      const { result } = renderHook(() => useAdminCheck('testuser'));

      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
      });

      expect(result.current.isAdmin).toBe(false);
    });

    it('should handle malformed roles data', async () => {
      localStorage.setItem('user_roles', 'not-json');
      localStorage.setItem('authToken', 'test-token');

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ isAdmin: true })
      });

      const { result } = renderHook(() => useAdminCheck('testuser'));

      await waitFor(() => {
        expect(result.current.isChecking).toBe(false);
        // Should recover from error and use backend result
        expect(result.current.isAdmin).toBe(true);
      });
    });
  });
});