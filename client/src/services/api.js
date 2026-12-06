const API_BASE = import.meta.env.VITE_API_URL || '/api';

const getToken = () => localStorage.getItem('bytesight_token');

async function request(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return data;
}

export const api = {
  // Auth
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => request('/auth/me'),

  // Catalog data
  getTopics: () => request('/topics'),
  getAlgorithms: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/algorithms${qs ? `?${qs}` : ''}`);
  },
  getAlgorithmById: (id) => request(`/algorithms/${id}`),
  getProblems: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/problems${qs ? `?${qs}` : ''}`);
  },
  getVideos: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/videos${qs ? `?${qs}` : ''}`);
  },

  // User progress & streak
  getDailyChallenge: () => request('/progress/daily'),
  getProgress: () => request('/progress'),
  updateProblemProgress: (problemId, payload) =>
    request(`/progress/problem/${problemId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  syncLeetCode: (leetcodeUsername) =>
    request('/progress/sync-leetcode', {
      method: 'POST',
      body: JSON.stringify({ leetcodeUsername }),
    }),
  toggleVideoWatched: (videoId) =>
    request(`/progress/video/${videoId}/toggle`, {
      method: 'POST',
    }),
};
