'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { userApi } from '../../lib/api'

type Task = { id: number; title: string; description: string; completed: boolean; username: string }

function getToken() {
  const m = document.cookie.match(/(?:^|; )token=([^;]+)/)
  return m ? decodeURIComponent(m[1]) : ''
}

export default function User() {
  const router = useRouter()
  const [tasks, setTasks] = useState<Task[]>([])
  const [newTask, setNewTask] = useState({ title: '', description: '', completed: false })
  const [editTask, setEditTask] = useState<{ id: number; title: string; description: string; completed: boolean } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const token = getToken()
    if (!token) return router.replace('/login')
    setLoading(true)
    userApi.getTasks(token)
      .then(setTasks)
      .catch(()=> setError('Failed to load tasks'))
      .finally(()=> setLoading(false))
  }, [router])

  const logout = () => {
    document.cookie = 'token=; Max-Age=0; path=/'
    document.cookie = 'role=; Max-Age=0; path=/'
    router.replace('/login')
  }

  const createTask = async () => {
    const token = getToken()
    await userApi.createTask(token, newTask)
    setNewTask({ title: '', description: '', completed: false })
    const list = await userApi.getTasks(token)
    setTasks(list)
  }
  const startEditTask = (t: Task) => setEditTask({ id: t.id, title: t.title, description: t.description, completed: t.completed })
  const cancelEdit = () => setEditTask(null)
  const saveTask = async () => {
    if (!editTask) return
    const token = getToken()
    await userApi.updateTask(token, editTask.id, { title: editTask.title, description: editTask.description, completed: editTask.completed })
    const list = await userApi.getTasks(token)
    setTasks(list)
    setEditTask(null)
  }
  const deleteTask = async (id: number) => {
    const token = getToken()
    await userApi.deleteTask(token, id)
    setTasks(tasks.filter(t => t.id !== id))
  }
  const toggleTask = async (id: number) => {
    const token = getToken()
    await userApi.toggleTask(token, id)
    const list = await userApi.getTasks(token)
    setTasks(list)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">User Dashboard</h1>
            <p className="text-slate-500 mt-1">Create and manage your tasks</p>
          </div>
          <button onClick={logout} className="bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-xl px-5 py-2.5 transition-all duration-200 shadow-lg shadow-slate-900/20 hover:shadow-xl hover:shadow-slate-900/30">Logout</button>
        </div>

        <section className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100">
            <h2 className="text-xl font-semibold text-slate-900">Your Tasks</h2>
            <p className="text-sm text-slate-500 mt-1">Track and update your tasks</p>
          </div>

          <div className="p-6 space-y-3">
            {error && <div className="mb-3 text-red-600 text-sm">{error}</div>}
            {loading && <div className="mb-3 text-slate-500 text-sm">Loading...</div>}
            {tasks.map(t => (
              <div key={t.id} className={`group relative rounded-xl p-4 transition-all duration-200 ${t.completed ? 'bg-slate-50' : 'bg-white border border-slate-100 hover:border-slate-200 hover:shadow-sm'}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className={`font-semibold ${t.completed ? 'text-slate-400 line-through' : 'text-slate-900'}`}>{t.title}</h3>
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${t.completed ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{t.completed ? 'Completed' : 'In Progress'}</span>
                    </div>
                    <p className="text-sm text-slate-500 mb-2">{t.description}</p>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => startEditTask(t)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    <button onClick={() => deleteTask(t.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                    <button onClick={() => toggleTask(t.id)} className="p-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-all">Toggle</button>
                  </div>
                </div>
              </div>
            ))}

            <div className="border-t border-slate-100 pt-6">
              <h3 className="text-sm font-medium text-slate-700 mb-3">Add Task</h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <input placeholder='Title' value={newTask.title} onChange={e=>setNewTask(v=>({ ...v, title: e.target.value }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all" />
                <input placeholder='Description' value={newTask.description} onChange={e=>setNewTask(v=>({ ...v, description: e.target.value }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all" />
                <select value={newTask.completed ? 'true' : 'false'} onChange={e=>setNewTask(v=>({ ...v, completed: e.target.value === 'true' }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all">
                  <option value='false'>In Progress</option>
                  <option value='true'>Completed</option>
                </select>
                <div>
                  <button onClick={createTask} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-xl px-4 py-2.5 transition-all">Create Task</button>
                </div>
              </div>
            </div>

            {editTask && (
              <div className="border-t border-slate-100 pt-6 mt-6">
                <h3 className="text-sm font-medium text-slate-700 mb-3">Edit Task</h3>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <input value={editTask.title} onChange={e=>setEditTask(v=>v && ({ ...v, title: e.target.value }))} placeholder="Title" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all" />
                  <input value={editTask.description} onChange={e=>setEditTask(v=>v && ({ ...v, description: e.target.value }))} placeholder="Description" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all" />
                  <select value={editTask.completed ? 'true' : 'false'} onChange={e=>setEditTask(v=>v && ({ ...v, completed: e.target.value === 'true' }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all">
                    <option value='false'>In Progress</option>
                    <option value='true'>Completed</option>
                  </select>
                  <div className="flex gap-2">
                    <button onClick={saveTask} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl px-4 py-2.5 transition-all">Save</button>
                    <button onClick={cancelEdit} className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium rounded-xl px-4 py-2.5 transition-all">Cancel</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
