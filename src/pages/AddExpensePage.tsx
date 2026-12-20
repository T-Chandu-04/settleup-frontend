import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Navbar } from '../components/layout/Navbar'
import { expenseSchema, type ExpenseFormData } from '../schemas/expenseSchema'
import { expenseService } from '../services/expenseService'
import { groupService } from '../services/groupService'
import type { ExpenseGroup } from '../types/group'
import type { SplitType } from '../types/expense'
import { getErrorMessage } from '../utils/getErrorMessage'

export function AddExpensePage() {
  const { groupId } = useParams()
  const navigate = useNavigate()
  const [group, setGroup] = useState<ExpenseGroup | null>(null)
  const [splitType, setSplitType] = useState<SplitType>('EQUAL')
  const [participantIds, setParticipantIds] = useState<number[]>([])
  const [splitValues, setSplitValues] = useState<Record<number, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const { register, handleSubmit, setValue, formState: { errors } } = useForm<ExpenseFormData>({
    resolver: zodResolver(expenseSchema),
  })

  useEffect(() => {
    if (!groupId) return
    groupService.getById(Number(groupId))
      .then((loaded) => {
        setGroup(loaded)
        setParticipantIds(loaded.members.map((member) => member.membershipId))
        if (loaded.members[0]) {
          setValue('payerId', String(loaded.members[0].membershipId))
        }
      })
      .catch((error) => toast.error(getErrorMessage(error)))
  }, [groupId, setValue])

  const toggleParticipant = (memberId: number) => {
    setParticipantIds((current) =>
      current.includes(memberId)
        ? current.filter((id) => id !== memberId)
        : [...current, memberId]
    )
  }

  const onSubmit = async (data: ExpenseFormData) => {
    if (!groupId) return
    if (!participantIds.length) {
      toast.error('Select at least one participant')
      return
    }
    const amount = Number(data.amount)
    const payerMemberId = Number(data.payerId)
    if (splitType === 'EXACT') {
      const total = participantIds.reduce((sum, id) => sum + Number(splitValues[id] || 0), 0)
      if (Math.abs(total - amount) > 0.001) {
        toast.error('Exact split amounts must equal the expense total')
        return
      }
    }
    if (splitType === 'PERCENTAGE') {
      const total = participantIds.reduce((sum, id) => sum + Number(splitValues[id] || 0), 0)
      if (Math.abs(total - 100) > 0.001) {
        toast.error('Percentages must add up to 100')
        return
      }
    }

    setSubmitting(true)
    try {
      await expenseService.create(Number(groupId), {
        description: data.description,
        amount,
        expenseDate: data.expenseDate,
        payerMemberId,
        splitType,
        splits: participantIds.map((memberId) => ({
          memberId,
          amount: splitType === 'EXACT' ? Number(splitValues[memberId] || 0) : undefined,
          percentage: splitType === 'PERCENTAGE' ? Number(splitValues[memberId] || 0) : undefined,
        })),
      })
      toast.success('Expense added')
      navigate(`/groups/${groupId}`)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  if (!group) {
    return <div className="min-h-screen bg-[#f5f7fb]"><Navbar /><main className="px-6 py-10 lg:ml-64">Loading expense form...</main></div>
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <Navbar />
      <main className="min-h-screen px-4 py-8 sm:px-6 lg:ml-64 lg:px-8">
      <form onSubmit={handleSubmit(onSubmit)} className="mx-auto w-full max-w-3xl rounded-2xl border border-slate-100 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.05)] sm:p-8">
        <p className="text-sm font-semibold text-blue-600">Expense entry</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">Add expense</h1>
        <p className="mt-1 text-slate-500">{group.name}</p>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div>
            <label className="text-sm font-semibold text-slate-700" htmlFor="description">Description</label>
            <input id="description" {...register('description')} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50" />
            {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>}
          </div>
          <div>
            <label className="text-sm font-semibold text-slate-700" htmlFor="amount">Total amount</label>
            <input id="amount" type="number" step="0.01" {...register('amount')} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50" />
            {errors.amount && <p className="mt-1 text-sm text-red-600">{errors.amount.message}</p>}
          </div>
          <div>
            <label className="text-sm font-semibold text-slate-700" htmlFor="expenseDate">Expense date</label>
            <input id="expenseDate" type="date" {...register('expenseDate')} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50" />
          </div>
          <div>
            <label className="text-sm font-semibold text-slate-700" htmlFor="payerId">Paid by</label>
            <select id="payerId" {...register('payerId')} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50">
              {group.members.map((member) => (
                <option key={member.membershipId} value={member.membershipId}>{member.name}</option>
              ))}
            </select>
          </div>
        </div>

        <fieldset className="mt-6">
          <legend className="text-sm font-semibold text-slate-700">Split method</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {(['EQUAL', 'EXACT', 'PERCENTAGE'] as SplitType[]).map((method) => (
              <button
                key={method}
                type="button"
                onClick={() => setSplitType(method)}
                className={`rounded-xl px-4 py-2 text-sm font-bold ${splitType === method ? 'bg-blue-600 text-white' : 'border border-slate-200 text-slate-600 hover:bg-blue-50'}`}
              >
                {method === 'PERCENTAGE' ? 'Percentage' : method.charAt(0) + method.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="mt-6">
          <legend className="text-sm font-semibold text-slate-700">Split between</legend>
          <div className="mt-3 space-y-3">
            {group.members.map((member) => (
              <div key={member.membershipId} className="flex items-center gap-3 rounded-xl bg-[#f7faf8] p-3">
                <input
                  type="checkbox"
                  checked={participantIds.includes(member.membershipId)}
                  onChange={() => toggleParticipant(member.membershipId)}
                  className="h-4 w-4 accent-blue-600"
                />
                <span className="flex-1 font-semibold text-slate-700">{member.name}</span>
                {participantIds.includes(member.membershipId) && splitType !== 'EQUAL' && (
                  <input
                    type="number"
                    step={splitType === 'PERCENTAGE' ? '0.01' : '0.01'}
                    value={splitValues[member.membershipId] || ''}
                    onChange={(event) => setSplitValues((current) => ({ ...current, [member.membershipId]: event.target.value }))}
                    placeholder={splitType === 'PERCENTAGE' ? '%' : 'Amount'}
                    className="w-28 rounded-lg border border-slate-200 px-3 py-2"
                  />
                )}
              </div>
            ))}
          </div>
        </fieldset>

        <button disabled={submitting} className="mt-7 w-full rounded-xl bg-blue-600 px-4 py-3 font-bold text-white transition hover:bg-blue-700 disabled:opacity-60">
          {submitting ? 'Adding expense...' : 'Add expense'}
        </button>
      </form>
      </main>
    </div>
  )
}
