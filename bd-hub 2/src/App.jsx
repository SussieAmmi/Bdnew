// App.jsx
import { useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Proyectos from './pages/Proyectos.jsx'
import Tareas from './pages/Tareas.jsx'
import Gantt from './pages/Gantt.jsx'
import Budget from './pages/Budget.jsx'
import { useStore } from './store/useStore.js'

// ── Global component styles injected once ─────────────────────────────────
const GLOBAL_STYLES = `
  .input {
    border: 1px solid #e5e7eb;
    border-radius: 0.5rem;
    padding: 0.4rem 0.625rem;
    font-size: 0.875rem;
    color: #1f2937;
    background: white;
    transition: border-color 0.15s;
    outline: none;
  }
  .input:focus { border-color: #6366f1; box-shadow: 0 0 0 2px #e0e7ff; }
  .label { display: block; font-size: 0.75rem; font-weight: 500; color: #6b7280; margin-bottom: 0.25rem; }
  .btn-primary {
    background: #4f46e5; color: white; font-size: 0.8125rem; font-weight: 500;
    padding: 0.4rem 0.875rem; border-radius: 0.5rem; transition: background 0.15s;
    display: inline-flex; align-items: center; gap: 0.375rem;
  }
  .btn-primary:hover { background: #4338ca; }
  .btn-secondary {
    background: #f3f4f6; color: #374151; font-size: 0.8125rem; font-weight: 500;
    padding: 0.4rem 0.875rem; border-radius: 0.5rem; transition: background 0.15s;
  }
  .btn-secondary:hover { background: #e5e7eb; }
  .btn-icon {
    font-size: 0.75rem; font-weight: 500; color: #6b7280;
    padding: 0.3rem 0.625rem; border-radius: 0.5rem;
    border: 1px solid #e5e7eb; background: white;
    display: inline-flex; align-items: center; gap: 0.25rem; transition: all 0.15s;
  }
  .btn-icon:hover { border-color: #6366f1; color: #4f46e5; background: #eef2ff; }
`

export default function App() {
  const { loadAll, loading, error } = useStore()

  useEffect(() => {
    // Inject global styles once
    const tag = document.createElement('style')
    tag.textContent = GLOBAL_STYLES
    document.head.appendChild(tag)
    return () => document.head.removeChild(tag)
  }, [])

  useEffect(() => { loadAll() }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-gray-500">Cargando BD Project Hub…</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-sm">
          <p className="text-red-600 font-medium mb-2">Error al cargar datos</p>
          <p className="text-sm text-gray-500">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 overflow-auto">
        <Routes>
          <Route path="/"          element={<Dashboard />} />
          <Route path="/proyectos" element={<Proyectos />} />
          <Route path="/tareas"    element={<Tareas />} />
          <Route path="/gantt"     element={<Gantt />} />
          <Route path="/budget"    element={<Budget />} />
        </Routes>
      </main>
    </div>
  )
}
