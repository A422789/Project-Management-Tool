import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import axios from 'axios';

// Mock axios globally
vi.mock('axios', async (importOriginal) => {
  const original = await importOriginal();
  const createMock = () => {
    const instance = original.create({ baseURL: 'http://localhost:5000', withCredentials: true });
    // Spy on the instance request/response handlers if needed
    return instance;
  };

  return {
    default: {
      ...original,
      create: vi.fn().mockImplementation(createMock),
      post: vi.fn(),
    },
  };
});

// Import after mocking axios
import api, { setAccessToken, getAccessToken } from '../../src/services/api';

describe('API Service (api.js) Interceptors & Refresh Token Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    setAccessToken('');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Request Interceptor', () => {
    test('should append Authorization header if access token exists', async () => {
      setAccessToken('mocked-jwt-token');

      // We can intercept the request config by calling the request interceptor handler directly
      const requestHandler = api.interceptors.request.handlers[0].fulfilled;
      const config = { headers: {} };
      const result = requestHandler(config);

      expect(result.headers['Authorization']).toBe('Bearer mocked-jwt-token');
    });

    test('should NOT append Authorization header if access token is empty', async () => {
      const requestHandler = api.interceptors.request.handlers[0].fulfilled;
      const config = { headers: {} };
      const result = requestHandler(config);

      expect(result.headers['Authorization']).toBeUndefined();
    });
  });

  describe('Response Interceptor & Token Refresh Logic', () => {
    test('should retry original request with new token on 401 TOKEN_EXPIRED error', async () => {
      // 1. Mock axios.post for the /auth/refresh call
      axios.post.mockResolvedValueOnce({
        data: { accessToken: 'new-refreshed-jwt-token' }
      });

      // 2. Construct the exact 401 error structure expected by api.js, including a mock adapter
      const mockAdapter = vi.fn().mockResolvedValueOnce({
        status: 200,
        data: { success: true, payload: 'secret data' }
      });

      const error = {
        config: { headers: {}, _retry: false, adapter: mockAdapter },
        response: {
          status: 401,
          data: { code: 'TOKEN_EXPIRED' }
        }
      };

      const responseErrorHandler = api.interceptors.response.handlers[0].rejected;
      
      // Execute the rejected handler
      const result = await responseErrorHandler(error);

      // Asserts
      expect(axios.post).toHaveBeenCalledWith(
        'http://localhost:5000/auth/refresh',
        {},
        { withCredentials: true }
      );
      expect(getAccessToken()).toBe('new-refreshed-jwt-token');
      expect(mockAdapter).toHaveBeenCalled();
      expect(result.data.payload).toBe('secret data');
    });

    test('should clear token and dispatch auth-expired event if token refresh fails', async () => {
      // Mock window event dispatching
      const dispatchSpy = vi.spyOn(window, 'dispatchEvent');

      // 1. Mock /auth/refresh to fail
      axios.post.mockRejectedValueOnce(new Error('Refresh failed'));

      // 2. Construct expired token error
      const error = {
        config: { headers: {}, _retry: false },
        response: {
          status: 401,
          data: { code: 'TOKEN_EXPIRED' }
        }
      };

      const responseErrorHandler = api.interceptors.response.handlers[0].rejected;

      setAccessToken('old-expired-token');

      // Execute and assert rejection
      await expect(responseErrorHandler(error)).rejects.toThrow('Refresh failed');

      expect(getAccessToken()).toBe('');
      expect(dispatchSpy).toHaveBeenCalled();
      
      // Check if event name was auth-expired
      const eventCall = dispatchSpy.mock.calls[0][0];
      expect(eventCall.type).toBe('auth-expired');
    });
  });
});
