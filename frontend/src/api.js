const BASE = import.meta.env.VITE_API_BASE_URL || '/api';

const json = async (res) => {
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || '요청 실패');
  }
  return res.json();
};

export const api = {
  // Profile
  getProfile: () => fetch(`${BASE}/profile`).then(json),
  updateProfile: (data) =>
    fetch(`${BASE}/profile`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(json),

  // Chat
  getChatHistory: () => fetch(`${BASE}/chat/history`).then(json),
  clearChatHistory: () => fetch(`${BASE}/chat/history`, { method: 'DELETE' }).then(json),

  // Schedule / Timetable
  getSchedule: (semester) =>
    fetch(`${BASE}/schedule${semester ? `?semester=${semester}` : ''}`).then(json),
  getSemesters: () => fetch(`${BASE}/schedule/semesters`).then(json),
  addSchedule: (data) =>
    fetch(`${BASE}/schedule`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(json),
  deleteSchedule: (id) =>
    fetch(`${BASE}/schedule/${id}`, { method: 'DELETE' }).then(json),

  // Calendar - Plans
  getPlans: () => fetch(`${BASE}/calendar/plans`).then(json),
  addPlan: (data) =>
    fetch(`${BASE}/calendar/plans`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(json),
  deletePlan: (id) =>
    fetch(`${BASE}/calendar/plans/${id}`, { method: 'DELETE' }).then(json),

  // Calendar - Todos
  getTodos: (date) =>
    fetch(`${BASE}/calendar/todos${date ? `?date=${date}` : ''}`).then(json),
  addTodo: (data) =>
    fetch(`${BASE}/calendar/todos`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(json),
  updateTodo: (id, data) =>
    fetch(`${BASE}/calendar/todos/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(json),
  deleteTodo: (id) =>
    fetch(`${BASE}/calendar/todos/${id}`, { method: 'DELETE' }).then(json),

  // Files
  getFiles: () => fetch(`${BASE}/files`).then(json),
  uploadFile: (formData) =>
    fetch(`${BASE}/files`, { method: 'POST', body: formData }).then(json),
  deleteFile: (id) =>
    fetch(`${BASE}/files/${id}`, { method: 'DELETE' }).then(json),
};

export function formatDate(date) {
  const d = date instanceof Date ? date : new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
