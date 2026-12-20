import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CircleDollarSign,
  Plus,
  ReceiptText,
  UsersRound,
} from 'lucide-react'
import { Navbar } from '../components/layout/Navbar'
import { balanceService } from '../services/balanceService'
import { expenseService } from '../services/expenseService'
import { groupService } from '../services/groupService'
import type { BalanceSummary } from '../types/balance'
import type { Expense } from '../types/expense'
import type { ExpenseGroup } from '../types/group'
import { formatCurrency, formatDate } from '../utils/formatters'
import { getErrorMessage } from '../utils/getErrorMessage'

const cardStyle = 'rounded-2xl border border-slate-100 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.04)]'
const DASHBOARD_DATE = new Date()

export function DashboardPage() {
  const [balance, setBalance] = useState<BalanceSummary | null>(null)
  const [groups, setGroups] = useState<ExpenseGroup[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [balanceLoading, setBalanceLoading] = useState(true)
  const [expensesLoading, setExpensesLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    void balanceService.getDashboard()
      .then((result) => {
        if (!cancelled) setBalance(result)
      })
      .catch((error) => {
        if (!cancelled) toast.error(getErrorMessage(error))
      })
      .finally(() => {
        if (!cancelled) setBalanceLoading(false)
      })

    const loadExpenses = async () => {
      try {
        const loadedGroups = await groupService.getAll()
        const lists = await Promise.all(loadedGroups.map((group) => expenseService.getAll(group.id)))
        if (!cancelled) {
          setGroups(loadedGroups)
          setExpenses(lists.flat())
        }
      } catch (error) {
        if (!cancelled) toast.error(getErrorMessage(error))
      } finally {
        if (!cancelled) setExpensesLoading(false)
      }
    }

    void loadExpenses()
    return () => {
      cancelled = true
    }
  }, [])

  const groupNames = useMemo(
    () => new Map(groups.map((group) => [group.id, group.name])),
    [groups],
  )
  const recentExpenses = useMemo(
    () => [...expenses].sort((a, b) => b.expenseDate.localeCompare(a.expenseDate)).slice(0, 6),
    [expenses],
  )
  const totalExpenses = expenses.reduce((total, expense) => total + expense.amount, 0)
  const monthlyExpenses = useMemo(() => {
    return Array.from({ length: 6 }, (_, index) => {
      const month = new Date(DASHBOARD_DATE.getFullYear(), DASHBOARD_DATE.getMonth() - 5 + index, 1)
      const key = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`
      const amount = expenses.reduce(
        (total, expense) => total + (expense.expenseDate.startsWith(key) ? expense.amount : 0),
        0,
      )
      return {
        label: month.toLocaleDateString('en-IN', { month: 'short' }),
        amount,
        current: index === 5,
      }
    })
  }, [expenses])
  const chartMax = Math.max(1, ...monthlyExpenses.map((month) => month.amount))
  const primaryGroupId = balance?.groupBalances[0]?.groupId
  const addExpensePath = primaryGroupId ? `/groups/${primaryGroupId}/expenses/new` : '/groups'
  const settlementsPath = primaryGroupId ? `/groups/${primaryGroupId}/settlements` : '/groups'

  const summaryCards = [
    {
      title: 'Total group expenses',
      amount: totalExpenses,
      icon: CircleDollarSign,
      iconStyle: 'bg-blue-50 text-blue-600',
      detail: `${groups.length} active group${groups.length === 1 ? '' : 's'}`,
    },
    {
      title: 'You owe',
      amount: balance?.totalOwed ?? 0,
      icon: ArrowUpRight,
      iconStyle: 'bg-rose-50 text-rose-600',
      detail: 'Across all your groups',
    },
    {
      title: 'You are owed',
      amount: balance?.totalReceivable ?? 0,
      icon: ArrowDownLeft,
      iconStyle: 'bg-emerald-50 text-emerald-600',
      detail: 'Across all your groups',
    },
  ]

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-slate-800">
      <Navbar />
      <main className="min-h-screen px-4 py-6 sm:px-6 lg:ml-64 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-[1600px]">
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
            <section className="min-w-0">
              <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="mb-2 text-sm font-semibold text-blue-600">Overview</p>
                  <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-[2rem]">Dashboard</h1>
                  <p className="mt-2 text-sm text-slate-500">A clear view of shared spending and balances.</p>
                </div>
                <Link to={addExpensePath} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700">
                  <Plus size={17} /> Add expense
                </Link>
              </header>

              <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
                {summaryCards.map(({ title, amount, icon: Icon, iconStyle, detail }) => (
                  <article key={title} className={`${cardStyle} p-5`}>
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm font-medium text-slate-500">{title}</p>
                        <p className="mt-3 text-[1.8rem] font-bold tracking-tight text-slate-900">
                          {balanceLoading || expensesLoading ? '—' : formatCurrency(amount)}
                        </p>
                      </div>
                      <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconStyle}`}>
                        <Icon size={21} strokeWidth={1.9} />
                      </span>
                    </div>
                    <p className="mt-4 text-xs text-slate-400">{detail}</p>
                  </article>
                ))}
              </div>

              <section className={`${cardStyle} mt-6 p-5 sm:p-6`}>
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Expense overview</h2>
                    <p className="mt-1 text-sm text-slate-500">Your group spending over the last six months</p>
                  </div>
                  <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-500">
                    <CalendarDays size={15} /> Last 6 months
                  </span>
                </div>
                {expensesLoading ? (
                  <div className="flex h-56 items-center justify-center text-sm text-slate-400">Loading expense overview…</div>
                ) : expenses.length ? (
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-0 flex flex-col justify-between pb-8 pt-2">
                      {[0, 1, 2, 3].map((line) => <div key={line} className="border-t border-dashed border-slate-100" />)}
                    </div>
                    <div className="relative grid h-56 grid-cols-6 items-end gap-3 px-2 pt-3 sm:gap-6">
                      {monthlyExpenses.map((month) => (
                        <div key={month.label} className="flex h-full flex-col items-center justify-end gap-2">
                          <div className="flex h-full w-full items-end justify-center">
                            <div
                              title={`${month.label}: ${formatCurrency(month.amount)}`}
                              className={`w-full max-w-12 rounded-t-lg transition-all ${month.current ? 'bg-blue-600' : 'bg-blue-200 hover:bg-blue-300'}`}
                              style={{ height: `${Math.max(4, (month.amount / chartMax) * 145)}px` }}
                            />
                          </div>
                          <span className={`text-xs ${month.current ? 'font-bold text-blue-700' : 'text-slate-400'}`}>{month.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex h-56 flex-col items-center justify-center rounded-xl bg-slate-50 text-center">
                    <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-blue-600"><ReceiptText size={20} /></span>
                    <p className="text-sm font-semibold text-slate-700">Your expense chart will appear here</p>
                    <p className="mt-1 text-xs text-slate-400">Add a group expense to start tracking monthly spending.</p>
                  </div>
                )}
              </section>

              <section className={`${cardStyle} mt-6 overflow-hidden`}>
                <div className="flex items-center justify-between px-5 py-5 sm:px-6">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Recent expenses</h2>
                    <p className="mt-1 text-sm text-slate-500">The latest activity across your groups</p>
                  </div>
                  <Link to="/groups" className="inline-flex items-center gap-1 text-sm font-bold text-blue-600 hover:text-blue-800">
                    View groups <ArrowRight size={15} />
                  </Link>
                </div>
                {expensesLoading ? (
                  <div className="px-6 pb-6 text-sm text-slate-400">Loading expenses…</div>
                ) : recentExpenses.length ? (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[700px] text-left">
                      <thead>
                        <tr className="border-y border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          <th className="px-6 py-3">Description</th>
                          <th className="px-4 py-3">Group</th>
                          <th className="px-4 py-3">Paid by</th>
                          <th className="px-4 py-3">Amount</th>
                          <th className="px-4 py-3">Date</th>
                          <th className="px-6 py-3">Split type</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {recentExpenses.map((expense) => (
                          <tr key={expense.id} className="transition hover:bg-slate-50/70">
                            <td className="px-6 py-4">
                              <Link to={`/groups/${expense.groupId}`} className="font-semibold text-slate-800 hover:text-blue-700">{expense.description}</Link>
                            </td>
                            <td className="px-4 py-4 text-sm text-slate-500">{groupNames.get(expense.groupId) || 'Group'}</td>
                            <td className="px-4 py-4 text-sm text-slate-500">{expense.payerName}</td>
                            <td className="px-4 py-4 text-sm font-bold text-slate-800">{formatCurrency(expense.amount)}</td>
                            <td className="px-4 py-4 text-sm text-slate-500">{formatDate(expense.expenseDate)}</td>
                            <td className="px-6 py-4">
                              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold capitalize text-blue-700">
                                {expense.splitType.toLowerCase()}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="flex flex-col items-center px-6 pb-8 pt-3 text-center">
                    <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-500"><ReceiptText size={20} /></span>
                    <p className="text-sm font-semibold text-slate-700">No expenses yet</p>
                    <p className="mt-1 text-xs text-slate-400">Once you add an expense, it will show up here.</p>
                    <Link to={addExpensePath} className="mt-4 text-sm font-bold text-blue-600 hover:text-blue-800">Add your first expense</Link>
                  </div>
                )}
              </section>
            </section>

            <aside className="space-y-6">
              <section className={`${cardStyle} p-5`}>
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-slate-900">Balance overview</h2>
                  <Link to={settlementsPath} aria-label="View settlements" className="rounded-lg p-2 text-slate-400 hover:bg-blue-50 hover:text-blue-600"><ArrowRight size={17} /></Link>
                </div>
                <div className="mt-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500">You owe</span>
                    <span className="text-sm font-bold text-rose-600">{balanceLoading ? '—' : formatCurrency(balance?.totalOwed ?? 0)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500">You are owed</span>
                    <span className="text-sm font-bold text-emerald-600">{balanceLoading ? '—' : formatCurrency(balance?.totalReceivable ?? 0)}</span>
                  </div>
                  <div className="border-t border-slate-100 pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-700">Net balance</span>
                      <span className={`text-lg font-extrabold ${(balance?.netBalance ?? 0) < 0 ? 'text-rose-600' : 'text-blue-700'}`}>
                        {balanceLoading ? '—' : formatCurrency(balance?.netBalance ?? 0)}
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              <section className={`${cardStyle} p-5`}>
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-slate-900">Recent activity</h2>
                  <span className="rounded-lg bg-blue-50 p-2 text-blue-600"><ReceiptText size={17} /></span>
                </div>
                <div className="mt-4 space-y-4">
                  {recentExpenses.slice(0, 4).map((expense) => (
                    <Link key={expense.id} to={`/groups/${expense.groupId}`} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500"><CircleDollarSign size={17} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-slate-800">{expense.description}</span>
                        <span className="mt-1 block truncate text-xs text-slate-400">{groupNames.get(expense.groupId) || 'Group'} · {formatDate(expense.expenseDate)}</span>
                      </span>
                      <span className="whitespace-nowrap text-xs font-bold text-slate-700">{formatCurrency(expense.amount)}</span>
                    </Link>
                  ))}
                  {!recentExpenses.length && <p className="py-2 text-sm text-slate-400">No recent activity to show.</p>}
                </div>
              </section>

              <section className={`${cardStyle} p-5`}>
                <h2 className="font-bold text-slate-900">Quick actions</h2>
                <div className="mt-4 space-y-2.5">
                  <Link to={addExpensePath} className="flex items-center justify-between rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-700">
                    <span className="flex items-center gap-2"><Plus size={17} /> Add expense</span><ArrowRight size={16} />
                  </Link>
                  <Link to="/groups/new" className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700">
                    <span className="flex items-center gap-2"><UsersRound size={17} /> Create a group</span><ArrowRight size={16} />
                  </Link>
                  <Link to={settlementsPath} className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700">
                    <span className="flex items-center gap-2"><ArrowLeftRight size={17} /> Settle a balance</span><ArrowRight size={16} />
                  </Link>
                </div>
              </section>

              <section className="rounded-2xl bg-blue-600 p-5 text-white shadow-lg shadow-blue-200">
                <div className="flex items-center gap-2 text-blue-100"><UsersRound size={17} /><span className="text-xs font-bold uppercase tracking-wider">Your groups</span></div>
                <p className="mt-3 text-3xl font-extrabold">{groups.length}</p>
                <p className="mt-1 text-sm text-blue-100">groups keeping things simple</p>
                <Link to="/groups" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-white hover:text-blue-100">Explore groups <ArrowRight size={15} /></Link>
              </section>
            </aside>
          </div>
        </div>
      </main>
    </div>
  )
}
