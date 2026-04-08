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

// Plans
export const fetchPlans = () => request(`${BASE}/plans`);
export const fetchPlan = (id) => request(`${BASE}/plans/${id}`);
export const createPlan = (data) => request(`${BASE}/plans`, { method: 'POST', body: JSON.stringify(data) });
export const updatePlan = (id, data) => request(`${BASE}/plans/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deletePlan = (id) => request(`${BASE}/plans/${id}`, { method: 'DELETE' });
export const addBucket = (planId, data) => request(`${BASE}/plans/${planId}/buckets`, { method: 'POST', body: JSON.stringify(data) });
export const updateBucket = (planId, bucketId, data) => request(`${BASE}/plans/${planId}/buckets/${bucketId}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteBucket = (planId, bucketId) => request(`${BASE}/plans/${planId}/buckets/${bucketId}`, { method: 'DELETE' });

// Labels
export const fetchLabels = () => request(`${BASE}/labels`);
export const createLabel = (data) => request(`${BASE}/labels`, { method: 'POST', body: JSON.stringify(data) });
export const updateLabel = (id, data) => request(`${BASE}/labels/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteLabel = (id) => request(`${BASE}/labels/${id}`, { method: 'DELETE' });

// Users
export const fetchUsers = () => request(`${BASE}/users`);
export const createUser = (data) => request(`${BASE}/users`, { method: 'POST', body: JSON.stringify(data) });
export const updateUser = (id, data) => request(`${BASE}/users/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteUser = (id) => request(`${BASE}/users/${id}`, { method: 'DELETE' });

// Settings
export const fetchSettings = () => request(`${BASE}/settings`);
export const updateSettings = (data) => request(`${BASE}/settings`, { method: 'PUT', body: JSON.stringify(data) });

// Subtasks
export const addSubtask = (taskId, data) => request(`${BASE}/tasks/${taskId}/subtasks`, { method: 'POST', body: JSON.stringify(data) });
export const updateSubtask = (taskId, subtaskId, data) => request(`${BASE}/tasks/${taskId}/subtasks/${subtaskId}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteSubtask = (taskId, subtaskId) => request(`${BASE}/tasks/${taskId}/subtasks/${subtaskId}`, { method: 'DELETE' });
