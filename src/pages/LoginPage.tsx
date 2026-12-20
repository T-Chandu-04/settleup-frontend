import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowRight, WalletCards } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { loginSchema, type LoginFormData } from '../schemas/loginSchema'
import { getErrorMessage } from '../utils/getErrorMessage'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginFormData) => {
    setSubmitting(true)
    try {
      await login(data)
      toast.success('Welcome back')
      navigate('/dashboard')
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="grid min-h-screen bg-[#f5f7fb] lg:grid-cols-[1fr_1fr]">
      <section className="relative hidden overflow-hidden bg-blue-700 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Link to="/" className="flex items-center gap-3 text-xl font-extrabold"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15"><WalletCards size={23} /></span>SettleUp</Link>
        <div className="relative z-10 max-w-lg pb-12">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-200">Shared costs, made clear</p>
          <h2 className="mt-4 text-4xl font-bold leading-tight">Good times together. Clear balances after.</h2>
          <p className="mt-5 max-w-md text-blue-100">Track group expenses, see who owes what, and settle up without the back-and-forth.</p>
        </div>
        <div aria-hidden="true" className="absolute -bottom-28 -right-20 h-96 w-96 rounded-full border-[50px] border-white/10" />
        <p className="text-sm text-blue-200">Simple, transparent group expenses.</p>
      </section>
      <section className="flex items-center justify-center px-4 py-12">
      <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-7 shadow-[0_16px_50px_rgba(15,23,42,0.08)] sm:p-9">
        <Link to="/" className="mb-8 inline-flex items-center gap-2 font-extrabold text-slate-900 lg:hidden"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white"><WalletCards size={19} /></span>SettleUp</Link>
        <p className="text-sm font-semibold text-blue-600">Welcome back</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Log in to your account</h1>
        <p className="mt-2 text-sm text-slate-500">Your groups and balances are waiting.</p>
        <label className="mt-8 block text-sm font-semibold text-slate-700" htmlFor="email">Email</label>
        <input id="email" type="email" {...register('email')} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50" />
        {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
        <label className="mt-5 block text-sm font-semibold text-slate-700" htmlFor="password">Password</label>
        <input id="password" type="password" {...register('password')} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50" />
        {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>}
        <button disabled={submitting} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-bold text-white transition hover:bg-blue-700 disabled:opacity-60">
          {submitting ? 'Logging in...' : <>Log in <ArrowRight size={17} /></>}
        </button>
        <p className="mt-5 text-center text-sm text-slate-600">
          New to SettleUp? <Link className="font-bold text-blue-600" to="/register">Create an account</Link>
        </p>
      </form>
      </section>
    </main>
  )
}
