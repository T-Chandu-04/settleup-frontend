import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowRight, WalletCards } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { registerSchema, type RegisterFormData } from '../schemas/registerSchema'
import { getErrorMessage } from '../utils/getErrorMessage'

export function RegisterPage() {
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = async (data: RegisterFormData) => {
    setSubmitting(true)
    try {
      await registerUser({ name: data.name, email: data.email, password: data.password })
      toast.success('Account created')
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
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-200">Make every split simple</p>
          <h2 className="mt-4 text-4xl font-bold leading-tight">Spend together, stay on the same page.</h2>
          <p className="mt-5 max-w-md text-blue-100">One place for your group expenses, shared balances, and repayments.</p>
        </div>
        <div aria-hidden="true" className="absolute -bottom-28 -right-20 h-96 w-96 rounded-full border-[50px] border-white/10" />
        <p className="text-sm text-blue-200">Simple, transparent group expenses.</p>
      </section>
      <section className="flex items-center justify-center px-4 py-10">
      <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-md rounded-2xl border border-slate-100 bg-white p-7 shadow-[0_16px_50px_rgba(15,23,42,0.08)] sm:p-9">
        <Link to="/" className="mb-7 inline-flex items-center gap-2 font-extrabold text-slate-900 lg:hidden"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white"><WalletCards size={19} /></span>SettleUp</Link>
        <p className="text-sm font-semibold text-blue-600">Get started</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Create your account</h1>
        <p className="mt-2 text-sm text-slate-500">Start splitting expenses fairly with your group.</p>
        {([
          ['name', 'Name', 'text'],
          ['email', 'Email', 'email'],
          ['password', 'Password', 'password'],
          ['confirmPassword', 'Confirm password', 'password'],
        ] as const).map(([field, label, type]) => (
          <div key={field} className="mt-5">
            <label className="block text-sm font-semibold text-slate-700" htmlFor={field}>{label}</label>
            <input id={field} type={type} {...register(field)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50" />
            {errors[field] && <p className="mt-1 text-sm text-red-600">{errors[field]?.message}</p>}
          </div>
        ))}
        <button disabled={submitting} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-bold text-white transition hover:bg-blue-700 disabled:opacity-60">
          {submitting ? 'Creating account...' : <>Create account <ArrowRight size={17} /></>}
        </button>
        <p className="mt-5 text-center text-sm text-slate-600">
          Already have an account? <Link className="font-bold text-blue-600" to="/login">Log in</Link>
        </p>
      </form>
      </section>
    </main>
  )
}
