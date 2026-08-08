const API_BASE = '/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('library_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }

  return data;
}

export const api = {
  // Auth API
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  getProfile: () => request('/auth/profile'),
  updateProfile: (body) => request('/auth/profile', { method: 'PUT', body: JSON.stringify(body) }),
  changePassword: (body) => request('/auth/change-password', { method: 'PUT', body: JSON.stringify(body) }),

  // Admin / Reports API
  getSummary: () => request('/reports/summary'),
  getRecentBorrows: () => request('/reports/recent-borrows'),

  // Books API
  getBooks: (q) => request(`/books${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  createBook: (body) => request('/books', { method: 'POST', body: JSON.stringify(body) }),
  updateBook: (id, body) => request(`/books/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteBook: (id) => request(`/books/${id}`, { method: 'DELETE' }),

  // Members API
  getMembers: (q) => request(`/members${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  createMember: (body) => request('/members', { method: 'POST', body: JSON.stringify(body) }),
  updateMember: (id, body) => request(`/members/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteMember: (id) => request(`/members/${id}`, { method: 'DELETE' }),

  // Borrows API
  getBorrows: (status) => request(`/borrows${status ? `?status=${status}` : ''}`),
  getOverdue: () => request('/borrows/overdue'),
  createBorrow: (body) => request('/borrows', { method: 'POST', body: JSON.stringify(body) }),
  returnBook: (id) => request(`/borrows/${id}/return`, { method: 'PUT' }),

  // User Specific Borrows API
  getMyBorrows: () => request('/borrows/my'),
  getUserSummary: () => request('/borrows/my-summary'),
};
