import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { groupService } from '../services/groupService'
import type { ExpenseGroup } from '../types/group'
import { getErrorMessage } from '../utils/getErrorMessage'
import { Navbar } from '../components/layout/Navbar'
import { expenseService } from '../services/expenseService'
import type { Expense } from '../types/expense'

export function GroupDetailsPage() {
  const { groupId } = useParams()
  const [group, setGroup] = useState<ExpenseGroup | null>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(true)
  const [expenses, setExpenses] = useState<Expense[]>([])

  const load = async () => {
    if (!groupId) return
    try {
      setGroup(await groupService.getById(Number(groupId)))
      setExpenses(await expenseService.getAll(Number(groupId)))
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let cancelled = false

    const loadDetails = async () => {
      if (!groupId) return
      try {
        const [loadedGroup, loadedExpenses] = await Promise.all([
          groupService.getById(Number(groupId)),
          expenseService.getAll(Number(groupId)),
        ])
        if (!cancelled) {
          setGroup(loadedGroup)
          setExpenses(loadedExpenses)
        }
      } catch (error) {
        if (!cancelled) toast.error(getErrorMessage(error))
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadDetails()
    return () => {
      cancelled = true
    }
  }, [groupId])

  const addMember = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!groupId || !name.trim()) return
    try {
      setGroup(await groupService.addMember(Number(groupId), name.trim(), email.trim() || undefined))
      setName('')
      setEmail('')
      toast.success('Member added')
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  const removeMember = async (membershipId: number) => {
    if (!groupId) return
    try {
      await groupService.removeMember(Number(groupId), membershipId)
      toast.success('Member removed')
      await load()
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  if (loading) {
    return <main className="min-h-screen bg-[#f7faf8] p-6">Loading group...</main>
  }
  if (!group) {
    return <main className="min-h-screen bg-[#f7faf8] p-6">Group not found.</main>
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <Navbar />
      <main className="min-h-screen px-4 py-6 sm:px-6 lg:ml-64 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-6xl">
        <Link className="text-sm font-bold text-blue-600" to="/groups">All groups</Link>
        <header className="mt-3 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold text-blue-600">Group overview</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">{group.name}</h1>
          <p className="mt-2 text-slate-500">{group.description || 'No description'}</p>
        </header>
        <div className="mt-6 grid gap-6 md:grid-cols-[1fr_340px]">
          <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#18322a]">Expenses</h2>
              <div className="flex gap-2">
                <Link to={`/groups/${group.id}/settlements`} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 transition hover:border-blue-200 hover:text-blue-700">Settlements</Link>
                <Link to={`/groups/${group.id}/expenses/new`} className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-blue-700">Add expense</Link>
              </div>
            </div>
            <div className="mt-4 space-y-3">
              {expenses.map((expense) => (
                <div key={expense.id} className="flex items-center justify-between rounded-xl bg-[#f7faf8] p-4">
                  <div>
                    <p className="font-semibold text-slate-700">{expense.description}</p>
                    <p className="text-xs text-slate-500">{expense.expenseDate} - paid by {expense.payerName}</p>
                  </div>
                  <span className="font-bold text-slate-800">₹{expense.amount.toFixed(2)}</span>
                </div>
              ))}
              {!expenses.length && <p className="rounded-xl bg-[#f7faf8] p-5 text-sm text-slate-500">No expenses yet.</p>}
            </div>
          </section>
          <aside className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-[#18322a]">Members</h2>
            <form onSubmit={addMember} className="mt-4 space-y-2">
              <input value={name} onChange={(event) => setName(event.target.value)} required maxLength={100} placeholder="Person's name" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" maxLength={150} placeholder="Email (optional)" className="w-full rounded-xl border border-slate-200 px-3 py-2" />
              <button className="w-full rounded-xl bg-blue-600 px-3 py-2 font-bold text-white">Add member</button>
              <p className="text-xs text-slate-500">People without a SettleUp account can join as guests.</p>
            </form>
            <div className="mt-5 space-y-3">
              {group.members.map((member) => (
                <div key={member.membershipId} className="flex items-center justify-between rounded-xl bg-[#f7faf8] p-3">
                  <div>
                    <p className="font-semibold text-slate-700">{member.name}</p>
                    <p className="text-xs text-slate-500">{member.email || 'Guest member'}</p>
                  </div>
                  {member.guest && <span className="mr-3 rounded-full bg-blue-50 px-2 py-1 text-xs font-semibold text-blue-700">Guest</span>}
                  {member.userId !== group.createdById && (
                    <button onClick={() => removeMember(member.membershipId)} className="text-sm font-bold text-red-600">Remove</button>
                  )}
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
      </main>
    </div>
  )
}
