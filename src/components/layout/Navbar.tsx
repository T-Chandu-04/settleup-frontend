import { useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowLeftRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  ReceiptText,
  UsersRound,
  WalletCards,
  X,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

export function Navbar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const groupId = location.pathname.match(/^\/groups\/(\d+)/)?.[1]
  const navItems = [
    { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard, active: location.pathname === '/dashboard' },
    { label: 'Groups', to: '/groups', icon: UsersRound, active: location.pathname.startsWith('/groups') && !location.pathname.includes('/expenses') && !location.pathname.includes('/settlements') },
    { label: 'Expenses', to: groupId ? `/groups/${groupId}/expenses/new` : '/groups', icon: ReceiptText, active: location.pathname.includes('/expenses') },
    { label: 'Settlements', to: groupId ? `/groups/${groupId}/settlements` : '/groups', icon: ArrowLeftRight, active: location.pathname.includes('/settlements') },
  ]

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const links = (
    <>
      <div className="space-y-1">
        {navItems.map(({ label, to, icon: Icon, active }) => (
          <NavLink
            key={label}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition ${
              active
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-200'
                : 'text-slate-600 hover:bg-white hover:text-blue-700'
            }`}
          >
            <Icon size={18} strokeWidth={1.9} />
            {label}
          </NavLink>
        ))}
      </div>
      <NavLink
        to="/groups/new"
        onClick={() => setMobileOpen(false)}
        className="mt-7 flex items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white px-3 py-3 text-sm font-bold text-blue-700 transition hover:border-blue-400 hover:bg-blue-50"
      >
        <Plus size={17} />
        Create a group
      </NavLink>
    </>
  )

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-[#f4f6fa] px-5 py-7 lg:flex">
        <NavLink to="/dashboard" className="mb-10 flex items-center gap-3 px-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-200">
            <WalletCards size={22} />
          </span>
          <span className="text-xl font-extrabold tracking-tight text-slate-900">Settle<span className="text-blue-600">Up</span></span>
        </NavLink>

        <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">Workspace</p>
        {links}

        <div className="mt-auto rounded-2xl border border-slate-200 bg-white p-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
              {user?.name?.slice(0, 1).toUpperCase() || 'U'}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-slate-800">{user?.name || 'SettleUp user'}</p>
              <p className="truncate text-xs text-slate-500">{user?.email}</p>
            </div>
            <button onClick={handleLogout} aria-label="Log out" title="Log out" className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700">
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <NavLink to="/dashboard" className="flex items-center gap-2 font-extrabold text-slate-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white"><WalletCards size={19} /></span>
          Settle<span className="text-blue-600">Up</span>
        </NavLink>
        <button
          onClick={() => setMobileOpen((open) => !open)}
          aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={mobileOpen}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
        >
          {mobileOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </header>
      {mobileOpen && (
        <div className="fixed inset-x-0 top-[57px] z-30 border-b border-slate-200 bg-[#f4f6fa] p-4 shadow-lg lg:hidden">
          {links}
          <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4">
            <span className="truncate text-sm font-semibold text-slate-600">{user?.name}</span>
            <button onClick={handleLogout} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-white">
              <LogOut size={16} /> Log out
            </button>
          </div>
        </div>
      )}
    </>
  )
}
