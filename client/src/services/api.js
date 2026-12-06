import { fallbackStore } from './fallbackStore';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const getToken = () => localStorage.getItem('bytesight_token');

async function request(endpoint, options = {}, fallbackFn = null) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    const contentType = response.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');

    // If running as static frontend (e.g., Vercel without backend), use local fallback
    if ((!isJson || response.status === 404 || response.status >= 502) && fallbackFn) {
      return fallbackFn();
    }

    const data = isJson ? await response.json().catch(() => ({})) : {};
    if (!response.ok) {
      const error = new Error(data.message || `Request failed with status ${response.status}`);
      error.status = response.status;
      throw error;
    }
    return data;
  } catch (err) {
    if (fallbackFn && (err.name === 'TypeError' || err.message?.includes('Failed to fetch'))) {
      return fallbackFn();
    }
    throw err;
  }
}

export const api = {
  // Auth
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }, () =>
      fallbackStore.register(payload)
    ),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }, () =>
      fallbackStore.login(payload)
    ),
  getMe: () => request('/auth/me', {}, () => fallbackStore.getMe()),

  // Catalog data
  getTopics: () => request('/topics', {}, () => fallbackStore.getTopics()),
  getAlgorithms: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/algorithms${qs ? `?${qs}` : ''}`, {}, () =>
      fallbackStore.getAlgorithms(params)
    );
  },
  getAlgorithmById: (id) =>
    request(`/algorithms/${id}`, {}, () => fallbackStore.getAlgorithmById(id)),
  getProblems: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/problems${qs ? `?${qs}` : ''}`, {}, () =>
      fallbackStore.getProblems(params)
    );
  },
  getVideos: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/videos${qs ? `?${qs}` : ''}`, {}, () =>
      fallbackStore.getVideos(params)
    );
  },

  // User progress & streak
  getDailyChallenge: () =>
    request('/progress/daily', {}, () => fallbackStore.getDailyChallenge()),
  getProgress: () => request('/progress', {}, () => fallbackStore.getProgress()),
  updateProblemProgress: (problemId, payload) =>
    request(
      `/progress/problem/${problemId}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      () => fallbackStore.updateProblemProgress(problemId, payload)
    ),
  syncLeetCode: (leetcodeUsername) =>
    request(
      '/progress/sync-leetcode',
      {
        method: 'POST',
        body: JSON.stringify({ leetcodeUsername }),
      },
      () => fallbackStore.syncLeetCode(leetcodeUsername)
    ),
  toggleVideoWatched: (videoId) =>
    request(
      `/progress/video/${videoId}/toggle`,
      {
        method: 'POST',
      },
      () => fallbackStore.toggleVideoWatched(videoId)
    ),
};
