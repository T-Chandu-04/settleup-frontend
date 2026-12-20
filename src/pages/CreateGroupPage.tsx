import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowLeft, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Navbar } from '../components/layout/Navbar'
import { groupSchema, type GroupFormData } from '../schemas/groupSchema'
import { groupService } from '../services/groupService'
import { getErrorMessage } from '../utils/getErrorMessage'

export function CreateGroupPage() {
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm<GroupFormData>({
    resolver: zodResolver(groupSchema),
  })

  const onSubmit = async (data: GroupFormData) => {
    setSubmitting(true)
    try {
      const memberEmails = (data.membersText || '')
        .split(/[\n,]/)
        .map((email) => email.trim())
        .filter(Boolean)
      const group = await groupService.create({
        name: data.name,
        description: data.description,
        memberEmails,
      })
      toast.success('Group created')
      navigate(`/groups/${group.id}`)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
    <Navbar />
    <main className="min-h-screen px-4 py-8 sm:px-6 lg:ml-64 lg:px-8">
      <form onSubmit={handleSubmit(onSubmit)} className="mx-auto w-full max-w-2xl rounded-2xl border border-slate-100 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.05)] sm:p-8">
        <Link to="/groups" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-blue-600"><ArrowLeft size={16} /> Back to groups</Link>
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><UsersRound size={22} /></span>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">Create a group</h1>
        <p className="mt-2 text-sm text-slate-500">Start a space for shared expenses and people.</p>
        <div className="mt-6">
          <label className="text-sm font-semibold text-slate-700" htmlFor="name">Group name</label>
          <input id="name" {...register('name')} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50" />
          {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>}
        </div>
        <div className="mt-5">
          <label className="text-sm font-semibold text-slate-700" htmlFor="description">Description</label>
          <textarea id="description" rows={3} {...register('description')} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50" />
        </div>
        <div className="mt-5">
          <label className="text-sm font-semibold text-slate-700" htmlFor="membersText">Member emails</label>
          <textarea id="membersText" rows={4} placeholder={'friend@example.com\nsecond@example.com'} {...register('membersText')} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50" />
          <p className="mt-2 text-xs text-slate-500">Separate registered members&apos; emails with commas or new lines. You can add guests by name after creating the group.</p>
        </div>
        <button disabled={submitting} className="mt-6 w-full rounded-xl bg-blue-600 px-4 py-3 font-bold text-white transition hover:bg-blue-700 disabled:opacity-60">
          {submitting ? 'Creating...' : 'Create group'}
        </button>
      </form>
    </main>
    </div>
  )
}
