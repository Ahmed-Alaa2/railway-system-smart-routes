import api from './axios';

// Contracts: docs/contracts.md
export const getRecommendations = (params, signal) => api.get('/routes/recommend', { params, signal });
export const getDelayHeatmap = (params, signal) => api.get('/routes/delay-heatmap', { params, signal });
export const getModelInfo = (signal) => api.get('/ai/model-info', { signal });

export const apiErrorMessage = (error) =>
  error?.response?.data?.message ||
  'Could not reach the server. Check that it is running, or wait a few minutes if you sent many requests.';
