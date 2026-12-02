import axios from 'axios';
import { API_BASE_URL } from '@env';
import { getDeviceIdSync } from '../utils/deviceId';

// Base API client configured with active API_BASE_URL from environment
const apiClient = axios.create({
  baseURL: API_BASE_URL,

  headers: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
  },
  timeout: 10000,
});

// Automatically attach deviceId to every request
apiClient.interceptors.request.use(
  config => {
    const deviceId = getDeviceIdSync();

    // Add deviceId to POST/PUT/PATCH body
    if (['post', 'put', 'patch'].includes(config.method || '')) {
      if (config.data && typeof config.data === 'object') {
        config.data = {
          deviceId,
          ...config.data,
        };
      }
    }

    // Add deviceId to GET/DELETE query params
    if (['get', 'delete'].includes(config.method || '')) {
      config.params = {
        deviceId,
        ...config.params,
      };
    }

    return config;
  },
  error => {
    return Promise.reject(error);
  },
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  response => response,
  error => {
    if (error.code === 'ECONNABORTED') {
      console.warn('[API] Request timeout');
    } else if (!error.response) {
      console.warn('[API] Network error — backend may be offline');
    } else {
      console.warn(
        `[API] Error ${error.response.status}:`,
        error.response.data?.message,
      );
    }
    return Promise.reject(error);
  },
);

export default apiClient;
