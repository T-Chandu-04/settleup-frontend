import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, CircleDollarSign, ReceiptText, WalletCards } from 'lucide-react'
import { Footer } from '../components/layout/Footer'

export function HomePage() {
  return (
    <main className="min-h-screen bg-[#f5f7fb] px-5">
      <nav className="mx-auto flex max-w-7xl items-center justify-between py-5">
        <Link to="/" className="flex items-center gap-3 text-xl font-extrabold tracking-tight text-slate-900">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white"><WalletCards size={21} /></span>
          SettleUp
        </Link>
        <div className="flex gap-3">
          <Link className="rounded-xl px-4 py-2 text-sm font-bold text-slate-600 transition hover:text-blue-700" to="/login">Log in</Link>
          <Link className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700" to="/register">Sign up</Link>
        </div>
      </nav>
      <section className="mx-auto grid max-w-7xl items-center gap-14 py-16 md:grid-cols-[1fr_0.9fr] lg:py-24">
        <div className="max-w-2xl">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-blue-700"><span className="h-2 w-2 rounded-full bg-blue-500" /> Group expenses, simplified</p>
          <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-slate-900 sm:text-6xl">Share the moment.<br /><span className="text-blue-600">Settle the rest.</span></h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-500">
            Keep group spending clear and fair. Split expenses, track balances, and know exactly what’s settled.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700" to="/register">
            Get started <ArrowRight size={17} />
          </Link>
          <Link className="rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-bold text-slate-700 transition hover:border-blue-200 hover:text-blue-700" to="/login">I already have an account</Link>
          </div>
        </div>
        <div className="relative">
          <div aria-hidden="true" className="absolute -inset-5 rounded-[2rem] bg-blue-100/70 blur-2xl" />
          <div className="relative rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_24px_70px_rgba(30,64,175,0.12)] sm:p-7">
            <div className="flex items-center justify-between border-b border-slate-100 pb-5">
              <div>
                <p className="text-xs font-semibold text-slate-400">GROUP OVERVIEW</p>
                <p className="mt-1 text-lg font-bold text-slate-900">Weekend in Goa</p>
              </div>
              <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">4 members</span>
            </div>
            <div className="grid grid-cols-2 gap-3 py-5">
              <div className="rounded-2xl bg-slate-50 p-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-blue-700"><CircleDollarSign size={19} /></span>
                <p className="mt-4 text-xs font-semibold text-slate-500">Shared expenses</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">₹24,850</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700"><ArrowUpRight size={19} /></span>
                <p className="mt-4 text-xs font-semibold text-slate-500">Your balance</p>
                <p className="mt-1 text-2xl font-extrabold text-emerald-700">+₹1,250</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600"><ReceiptText size={18} /></span>
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold text-slate-800">Villa groceries</span><span className="text-xs text-slate-400">Paid by Maya · Split equally</span></span>
                <span className="text-sm font-bold text-slate-800">₹3,600</span>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600"><ReceiptText size={18} /></span>
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold text-slate-800">Airport cab</span><span className="text-xs text-slate-400">Paid by Arjun · Split with 3</span></span>
                <span className="text-sm font-bold text-slate-800">₹1,850</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  )
}
