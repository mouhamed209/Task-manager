'use client'
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminApi } from '../../lib/api';

type User = { id: number; username: string; email: string; role: string };
type Task = { id: number; title: string; description: string; completed: boolean; username: string };

function getToken() {
  const m = document.cookie.match(/(?:^|; )token=([^;]+)/);
  return m ? decodeURIComponent(m[1]) : '';
}

export default function Admin() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newUser, setNewUser] = useState({ username: '', email: '', password: '', role: 'USER' });
  const [editTask, setEditTask] = useState<{ id: number; title: string; description: string; completed: boolean } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = getToken();
    if (!token) return router.replace('/login');
    setLoading(true);
    Promise.all([
      adminApi.getUsers(token),
      adminApi.getAllTasks(token),
    ])
      .then(([u, t]) => { setUsers(u); setTasks(t); })
      .catch(() => setError('Failed to load data'))
      .finally(() => setLoading(false));
  }, [router]);

  const logout = () => {
    document.cookie = 'token=; Max-Age=0; path=/';
    document.cookie = 'role=; Max-Age=0; path=/';
    router.replace('/login');
  };

  const createUser = async () => {
    const token = getToken();
    if (!newUser.username || !newUser.email || !newUser.password) return;
    await adminApi.createUser(token, newUser);
    const list = await adminApi.getUsers(token);
    setUsers(list);
    setNewUser({ username: '', email: '', password: '', role: 'USER' });
  };

  const removeUser = async (id: number) => {
    const token = getToken();
    await adminApi.deleteUser(token, id);
    setUsers(users.filter(u => u.id !== id));
  };

  const startEditTask = (t: Task) => setEditTask({ id: t.id, title: t.title, description: t.description, completed: t.completed });
  const cancelEdit = () => setEditTask(null);
  
  const saveTask = async () => {
    if (!editTask) return;
    const token = getToken();
    await adminApi.updateTask(token, editTask.id, { title: editTask.title, description: editTask.description, completed: editTask.completed });
    const list = await adminApi.getAllTasks(token);
    setTasks(list);
    setEditTask(null);
  };

  const deleteTask = async (id: number) => {
    const token = getToken();
    await adminApi.deleteTask(token, id);
    setTasks(tasks.filter(t => t.id !== id));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Admin Dashboard</h1>
            <p className="text-slate-500 mt-1">Manage users and tasks</p>
          </div>
          <button 
            onClick={logout} 
            className="bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-xl px-5 py-2.5 transition-all duration-200 shadow-lg shadow-slate-900/20 hover:shadow-xl hover:shadow-slate-900/30"
          >
            Logout
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-slate-500">Total Users</p>
                <p className="text-2xl font-bold text-slate-900">{users.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-violet-50 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-slate-500">Total Tasks</p>
                <p className="text-2xl font-bold text-slate-900">{tasks.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-slate-500">Completed</p>
                <p className="text-2xl font-bold text-slate-900">{tasks.filter(t => t.completed).length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Users Section */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100">
            <h2 className="text-xl font-semibold text-slate-900">Users</h2>
            <p className="text-sm text-slate-500 mt-1">Manage user accounts and permissions</p>
          </div>
          
          <div className="p-6">
            {error && <div className="mb-3 text-red-600 text-sm">{error}</div>}
            {loading && <div className="mb-3 text-slate-500 text-sm">Loading...</div>}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-6">
              {users.map(u => (
                <div key={u.id} className="group relative bg-slate-50 hover:bg-slate-100 rounded-xl p-4 transition-all duration-200">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center text-white font-semibold text-sm">
                      {u.username.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-900 truncate">{u.username}</p>
                      <p className="text-sm text-slate-500 truncate">{u.email}</p>
                      <span className={`inline-block mt-2 text-xs font-medium px-2.5 py-1 rounded-full ${
                        u.role === 'ADMIN' ? 'bg-blue-100 text-blue-700' :
                        u.role === 'MANAGER' ? 'bg-violet-100 text-violet-700' :
                        'bg-slate-200 text-slate-600'
                      }`}>
                        {u.role}
                      </span>
                    </div>
                    <button 
                      onClick={() => removeUser(u.id)} 
                      className="opacity-0 group-hover:opacity-100 p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all duration-200"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Create User Form */}
            <div className="border-t border-slate-100 pt-6">
              <h3 className="text-sm font-medium text-slate-700 mb-3">Add New User</h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                <input 
                  placeholder="Username" 
                  value={newUser.username} 
                  onChange={e => setNewUser(v => ({ ...v, username: e.target.value }))} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
                <input 
                  placeholder="Email" 
                  type="email"
                  value={newUser.email} 
                  onChange={e => setNewUser(v => ({ ...v, email: e.target.value }))} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
                <input 
                  type="password" 
                  placeholder="Password" 
                  value={newUser.password} 
                  onChange={e => setNewUser(v => ({ ...v, password: e.target.value }))} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
                <select 
                  value={newUser.role} 
                  onChange={e => setNewUser(v => ({ ...v, role: e.target.value }))} 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                >
                  <option value="USER">User</option>
                  <option value="MANAGER">Manager</option>
                  <option value="ADMIN">Admin</option>
                </select>
                <button 
                  onClick={createUser} 
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-xl px-4 py-2.5 transition-all duration-200"
                >
                  Create User
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Tasks Section */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100">
            <h2 className="text-xl font-semibold text-slate-900">All Tasks</h2>
            <p className="text-sm text-slate-500 mt-1">Overview of all tasks in the system</p>
          </div>
          
          <div className="p-6 space-y-3">
            {tasks.map(t => (
              <div 
                key={t.id} 
                className={`group relative rounded-xl p-4 transition-all duration-200 ${
                  t.completed ? 'bg-slate-50' : 'bg-white border border-slate-100 hover:border-slate-200 hover:shadow-sm'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className={`font-semibold ${t.completed ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                        {t.title}
                      </h3>
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                        t.completed ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {t.completed ? 'Completed' : 'In Progress'}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500 mb-2">{t.description}</p>
                    <p className="text-xs text-slate-400">Assigned to: <span className="font-medium text-slate-600">{t.username}</span></p>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => startEditTask(t)} 
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button 
                      onClick={() => deleteTask(t.id)} 
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {/* Edit Task Form */}
            {editTask && (
              <div className="border-t border-slate-100 pt-6 mt-6">
                <h3 className="text-sm font-medium text-slate-700 mb-3">Edit Task</h3>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <input 
                    value={editTask.title} 
                    onChange={e => setEditTask(v => v && ({ ...v, title: e.target.value }))} 
                    placeholder="Title"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                  <input 
                    value={editTask.description} 
                    onChange={e => setEditTask(v => v && ({ ...v, description: e.target.value }))} 
                    placeholder="Description"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                  <select 
                    value={editTask.completed ? 'true' : 'false'} 
                    onChange={e => setEditTask(v => v && ({ ...v, completed: e.target.value === 'true' }))} 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  >
                    <option value="false">In Progress</option>
                    <option value="true">Completed</option>
                  </select>
                  <div className="flex gap-2">
                    <button 
                      onClick={saveTask} 
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl px-4 py-2.5 transition-all"
                    >
                      Save
                    </button>
                    <button 
                      onClick={cancelEdit} 
                      className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium rounded-xl px-4 py-2.5 transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
