const BASE = '/api';

async function request(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

// Tasks
export const fetchTasks = () => request(`${BASE}/tasks`);
export const fetchTask = (id) => request(`${BASE}/tasks/${id}`);
export const createTask = (data) => request(`${BASE}/tasks`, { method: 'POST', body: JSON.stringify(data) });
export const updateTask = (id, data) => request(`${BASE}/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteTask = (id) => request(`${BASE}/tasks/${id}`, { method: 'DELETE' });
export const reorderTasks = (items) => request(`${BASE}/tasks/reorder`, { method: 'POST', body: JSON.stringify(items) });

// Categories
export const fetchCategories = () => request(`${BASE}/categories`);
export const createCategory = (data) => request(`${BASE}/categories`, { method: 'POST', body: JSON.stringify(data) });
export const updateCategory = (id, data) => request(`${BASE}/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteCategory = (id) => request(`${BASE}/categories/${id}`, { method: 'DELETE' });
