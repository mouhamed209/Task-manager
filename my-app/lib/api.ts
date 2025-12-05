const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    credentials: 'include'
  });
  if (!res.ok) throw new Error(`${res.status}`);
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) return res.json();
  // @ts-ignore
  return undefined;
}

export const authApi = {
  login: (body: { username: string; password: string }) => request<{ token: string }>(`/auth/login`, { method: 'POST', body: JSON.stringify(body) }),
  me: (token: string) => request<{ id: number; username: string; email: string; role: string }>(`/auth/me`, { method: 'GET', headers: { Authorization: `Bearer ${token}` } }),
};

export const adminApi = {
  getUsers: (token: string) => request<Array<{ id: number; username: string; email: string; role: string }>>(`/api/admin/users`, { headers: { Authorization: `Bearer ${token}` } }),
  createUser: (token: string, body: { username: string; email: string; password: string; role: string }) => request<void>(`/api/admin/user`, { method: 'POST', body: JSON.stringify(body), headers: { Authorization: `Bearer ${token}` } }),
  deleteUser: (token: string, id: number) => request<void>(`/api/admin/user/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }),
  getAllTasks: (token: string) => request<Array<{ id: number; title: string; description: string; completed: boolean; username: string }>>(`/api/admin/tasks`, { headers: { Authorization: `Bearer ${token}` } }),
  updateTask: (token: string, id: number, body: { title: string; description: string; completed?: boolean }) => request<void>(`/api/admin/tasks/${id}`, { method: 'PUT', body: JSON.stringify(body), headers: { Authorization: `Bearer ${token}` } }),
  deleteTask: (token: string, id: number) => request<void>(`/api/admin/task/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }),
};

export const managerApi = {
  getTasks: (token: string) => request<Array<{ id: number; title: string; description: string; completed: boolean; username: string }>>(`/api/manager/tasks`, { headers: { Authorization: `Bearer ${token}` } }),
  getTaskById: (token: string, id: number) => request<{ id: number; title: string; description: string; completed: boolean; username: string }>(`/api/manager/tasks/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
  updateTask: (token: string, id: number, body: { title: string; description: string; completed?: boolean }) => request<void>(`/api/manager/tasks/${id}`, { method: 'PUT', body: JSON.stringify(body), headers: { Authorization: `Bearer ${token}` } }),
  deleteTask: (token: string, id: number) => request<void>(`/api/manager/tasks/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }),
};

export const userApi = {
  getTasks: (token: string) => request<Array<{ id: number; title: string; description: string; completed: boolean; username: string }>>(`/api/users/tasks`, { headers: { Authorization: `Bearer ${token}` } }),
  createTask: (token: string, body: { title: string; description: string; completed?: boolean }) => request<void>(`/api/users/create`, { method: 'POST', body: JSON.stringify(body), headers: { Authorization: `Bearer ${token}` } }),
  getTaskById: (token: string, id: number) => request<{ id: number; title: string; description: string; completed: boolean; username: string }>(`/api/users/tasks/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
  updateTask: (token: string, id: number, body: { title: string; description: string; completed?: boolean }) => request<void>(`/api/users/tasks/${id}`, { method: 'PUT', body: JSON.stringify(body), headers: { Authorization: `Bearer ${token}` } }),
  deleteTask: (token: string, id: number) => request<void>(`/api/users/tasks/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }),
  toggleTask: (token: string, id: number) => request<void>(`/api/users/tasks/${id}/toggle`, { method: 'PATCH', headers: { Authorization: `Bearer ${token}` } }),
};
