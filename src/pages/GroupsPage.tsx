import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Plus, Search, UsersRound } from 'lucide-react'
import { Navbar } from '../components/layout/Navbar'
import { groupService } from '../services/groupService'
import type { ExpenseGroup } from '../types/group'
import { getErrorMessage } from '../utils/getErrorMessage'

export function GroupsPage() {
  const [groups, setGroups] = useState<ExpenseGroup[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    groupService.getAll()
      .then(setGroups)
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase()
    return query ? groups.filter((group) => group.name.toLowerCase().includes(query)) : groups
  }, [groups, search])

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <Navbar />
      <main className="min-h-screen px-4 py-6 sm:px-6 lg:ml-64 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-blue-600">Workspace</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Your groups</h1>
            <p className="mt-2 text-sm text-slate-500">Keep shared expenses organized by group.</p>
          </div>
          <Link className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700" to="/groups/new"><Plus size={17} /> Create group</Link>
        </header>
        <div className="relative mt-6 max-w-md">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search groups"
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
          />
        </div>
        {loading ? (
          <p className="mt-8 text-sm text-slate-500">Loading groups...</p>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((group, index) => (
              <Link key={group.id} to={`/groups/${group.id}`} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgba(15,23,42,0.04)] transition hover:-translate-y-0.5 hover:border-blue-100 hover:shadow-md">
                <div className="flex items-start justify-between">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${['bg-blue-50 text-blue-600', 'bg-violet-50 text-violet-600', 'bg-amber-50 text-amber-600'][index % 3]}`}><UsersRound size={20} /></span>
                  <span className="rounded-full bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-500">{group.members.length} members</span>
                </div>
                <h2 className="mt-5 text-lg font-bold text-slate-900">{group.name}</h2>
                <p className="mt-2 min-h-10 text-sm leading-6 text-slate-500">{group.description || 'No description added yet.'}</p>
                <div className="mt-5 border-t border-slate-100 pt-4 text-sm font-bold text-blue-600">Open group <span aria-hidden="true">→</span></div>
              </Link>
            ))}
            {!filtered.length && (
              <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600"><UsersRound size={21} /></span>
                <p className="mt-4 font-bold text-slate-800">{search ? 'No matching groups' : 'Your groups will appear here'}</p>
                <p className="mt-1 text-sm text-slate-500">{search ? 'Try another search.' : 'Create a group to start sharing expenses.'}</p>
                {!search && <Link to="/groups/new" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-blue-600"><Plus size={16} /> Create your first group</Link>}
              </div>
            )}
          </div>
        )}
      </div>
      </main>
    </div>
  )
}
