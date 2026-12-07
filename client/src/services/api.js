const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('mystery-token');
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers }
  });
  const body = response.status === 204 ? null : await response.json();
  if (!response.ok) {
    const error = new Error(body?.message || 'Something went wrong.');
    error.feedback = body?.feedback || [];
    throw error;
  }
  return body;
}

export const api = {
  register: (data) => request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  me: () => request('/auth/me'),
  cases: () => request('/cases'),
  progress: () => request('/progress'),
  caseProgress: (id) => request(`/progress/${id}`),
  start: (caseId) => request('/progress/start', { method: 'POST', body: JSON.stringify({ caseId }) }),
  saveProgress: (caseId, data) => request(`/progress/${caseId}`, { method: 'PUT', body: JSON.stringify(data) }),
  complete: (caseId, finalTheory) => request(`/progress/${caseId}/complete`, { method: 'POST', body: JSON.stringify({ finalTheory }) }),
  leaderboard: () => request('/leaderboard'),
  achievements: () => request('/leaderboard/achievements')
};
