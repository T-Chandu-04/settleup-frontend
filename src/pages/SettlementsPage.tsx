import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowLeftRight } from 'lucide-react'
import { Navbar } from '../components/layout/Navbar'
import { settlementSchema, type SettlementFormData } from '../schemas/settlementSchema'
import { settlementService } from '../services/settlementService'
import { groupService } from '../services/groupService'
import type { GroupMember, ExpenseGroup } from '../types/group'
import type { Settlement, SimplifiedSettlement } from '../types/settlement'
import { getErrorMessage } from '../utils/getErrorMessage'

export function SettlementsPage() {
  const { groupId } = useParams()
  const [group, setGroup] = useState<ExpenseGroup | null>(null)
  const [history, setHistory] = useState<Settlement[]>([])
  const [suggestions, setSuggestions] = useState<SimplifiedSettlement[]>([])
  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<SettlementFormData>({
    resolver: zodResolver(settlementSchema),
  })

  const load = async () => {
    if (!groupId) return
    try {
      const id = Number(groupId)
      const [loadedGroup, loadedHistory, loadedSuggestions] = await Promise.all([
        groupService.getById(id),
        settlementService.getHistory(id),
        settlementService.getSuggestions(id),
      ])
      setGroup(loadedGroup)
      setHistory(loadedHistory)
      setSuggestions(loadedSuggestions)
      if (loadedGroup.members[0]) setValue('senderId', String(loadedGroup.members[0].membershipId))
      if (loadedGroup.members[1]) setValue('receiverId', String(loadedGroup.members[1].membershipId))
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  useEffect(() => {
    let cancelled = false

    const loadSettlements = async () => {
      if (!groupId) return
      try {
        const id = Number(groupId)
        const [loadedGroup, loadedHistory, loadedSuggestions] = await Promise.all([
          groupService.getById(id),
          settlementService.getHistory(id),
          settlementService.getSuggestions(id),
        ])
        if (!cancelled) {
          setGroup(loadedGroup)
          setHistory(loadedHistory)
          setSuggestions(loadedSuggestions)
          if (loadedGroup.members[0]) setValue('senderId', String(loadedGroup.members[0].membershipId))
          if (loadedGroup.members[1]) setValue('receiverId', String(loadedGroup.members[1].membershipId))
        }
      } catch (error) {
        if (!cancelled) toast.error(getErrorMessage(error))
      }
    }

    void loadSettlements()
    return () => {
      cancelled = true
    }
  }, [groupId, setValue])

  const onSubmit = async (data: SettlementFormData) => {
    if (!groupId) return
    if (data.senderId === data.receiverId) {
      toast.error('Sender and receiver must be different')
      return
    }
    try {
      await settlementService.create(Number(groupId), {
        senderMemberId: Number(data.senderId),
        receiverMemberId: Number(data.receiverId),
        amount: Number(data.amount),
        settlementDate: data.settlementDate,
      })
      toast.success('Repayment recorded')
      reset()
      await load()
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  const applySuggestion = (suggestion: SimplifiedSettlement) => {
    setValue('senderId', String(suggestion.senderMemberId))
    setValue('receiverId', String(suggestion.receiverMemberId))
    setValue('amount', suggestion.amount.toFixed(2))
  }

  const members: GroupMember[] = group?.members || []

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <Navbar />
      <main className="min-h-screen px-4 py-6 sm:px-6 lg:ml-64 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-semibold text-blue-600">Payments</p>
        <h1 className="mt-1 text-3xl font-bold text-slate-900">Settlements</h1>
        <p className="mt-1 text-slate-500">{group?.name || 'Loading group...'}</p>
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
          <section className="space-y-6">
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-[#18322a]">Suggested settlements</h2>
              <div className="mt-4 space-y-3">
                {suggestions.map((suggestion, index) => (
                  <button
                    key={`${suggestion.senderMemberId}-${suggestion.receiverMemberId}-${index}`}
                    onClick={() => applySuggestion(suggestion)}
                    className="flex w-full items-center justify-between rounded-xl bg-[#f7faf8] p-4 text-left"
                  >
                    <span className="text-slate-700">
                      <strong>{suggestion.senderName}</strong> pays <strong>{suggestion.receiverName}</strong>
                    </span>
                    <span className="font-bold text-blue-700">₹{suggestion.amount.toFixed(2)}</span>
                  </button>
                ))}
                {!suggestions.length && <p className="text-sm text-slate-500">No outstanding suggested settlements.</p>}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-[#18322a]">Payment history</h2>
              <div className="mt-4 space-y-3">
                {history.map((item) => (
                  <div key={item.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-4">
                    <div>
                      <p className="font-semibold text-slate-700">{item.senderName} paid {item.receiverName}</p>
                      <p className="text-xs text-slate-500">{item.settlementDate}</p>
                    </div>
                    <span className="font-bold text-blue-700">₹{item.amount.toFixed(2)}</span>
                  </div>
                ))}
                {!history.length && <p className="text-sm text-slate-500">No repayments recorded yet.</p>}
              </div>
            </div>
          </section>
          <form onSubmit={handleSubmit(onSubmit)} className="h-fit rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><ArrowLeftRight size={20} /></span>
            <h2 className="mt-4 text-xl font-bold text-slate-900">Record repayment</h2>
            <div className="mt-5">
              <label className="text-sm font-semibold text-slate-700">Paid by</label>
              <select {...register('senderId')} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3">
                {members.map((member) => <option key={member.membershipId} value={member.membershipId}>{member.name}</option>)}
              </select>
            </div>
            <div className="mt-4">
              <label className="text-sm font-semibold text-slate-700">Paid to</label>
              <select {...register('receiverId')} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3">
                {members.map((member) => <option key={member.membershipId} value={member.membershipId}>{member.name}</option>)}
              </select>
            </div>
            <div className="mt-4">
              <label className="text-sm font-semibold text-slate-700">Amount</label>
              <input type="number" step="0.01" {...register('amount')} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3" />
              {errors.amount && <p className="mt-1 text-sm text-red-600">{errors.amount.message}</p>}
            </div>
            <div className="mt-4">
              <label className="text-sm font-semibold text-slate-700">Payment date</label>
              <input type="date" {...register('settlementDate')} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3" />
            </div>
            <button className="mt-6 w-full rounded-xl bg-blue-600 px-4 py-3 font-bold text-white transition hover:bg-blue-700">Record repayment</button>
          </form>
        </div>
      </div>
      </main>
    </div>
  )
}
