// components/Navbar.jsx
import { NavLink } from 'react-router-dom'
import { LayoutDashboard, FolderKanban, CheckSquare, CalendarRange, Wallet } from 'lucide-react'

const TABS = [
  { to: '/',         label: 'Dashboard',  Icon: LayoutDashboard },
  { to: '/proyectos',label: 'Proyectos',  Icon: FolderKanban },
  { to: '/tareas',   label: 'Tareas',     Icon: CheckSquare },
  { to: '/gantt',    label: 'Gantt',      Icon: CalendarRange },
  { to: '/budget',   label: 'Budget',     Icon: Wallet },
]

export default function Navbar() {
  return (
    <header className="bg-gray-900 text-white">
      {/* Top bar */}
      <div className="px-6 py-3 flex items-center justify-between border-b border-gray-700">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center font-bold text-sm">BD</div>
          <div>
            <div className="text-sm font-semibold leading-none">BD Project Hub</div>
            <div className="text-xs text-gray-400 mt-0.5">Business Development</div>
          </div>
        </div>
      </div>

      {/* Tab bar */}
      <nav className="px-6 flex gap-1">
        {TABS.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                isActive
                  ? 'border-indigo-400 text-white'
                  : 'border-transparent text-gray-400 hover:text-gray-200'
              }`
            }
          >
            <Icon size={14} />
            {label}
          </NavLink>
        ))}
      </nav>
    </header>
  )
}
