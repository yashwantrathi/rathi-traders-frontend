import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { FiUser, FiMail, FiPhone, FiLock, FiEye, FiEyeOff } from 'react-icons/fi'
import { HiOutlineShoppingBag } from 'react-icons/hi'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' })
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirm) { toast.error('Passwords do not match'); return }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return }
    setLoading(true)
    try {
      await register(form.name, form.email, form.phone, form.password)
      toast.success('Account created! Welcome to Rathi Traders 🎉')
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden md:flex flex-1 bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-600 items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          {[...Array(5)].map((_, i) => <div key={i} className="absolute rounded-full bg-white animate-float" style={{ width: `${80 + i * 40}px`, height: `${80 + i * 40}px`, left: `${10 + i * 18}%`, top: `${5 + i * 15}%`, animationDelay: `${i * 0.7}s` }} />)}
        </div>
        <div className="relative text-center text-white p-8">
          <div className="text-7xl mb-6 animate-float">🛍️</div>
          <h2 className="text-4xl font-black mb-2">Join Rathi Traders</h2>
          <p className="text-white/80 text-lg mb-6">Create your free account and start shopping</p>
          <div className="space-y-2 text-sm text-white/70">
            <p>✓ Free registration</p>
            <p>✓ Exclusive member offers</p>
            <p>✓ Track your orders</p>
            <p>✓ Save multiple addresses</p>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 bg-gray-50 dark:bg-[#0f0f1a]">
        <div className="w-full max-w-sm">
          <Link to="/" className="flex items-center gap-2 mb-6 md:hidden">
            <div className="w-9 h-9 bg-orange-500 rounded-xl flex items-center justify-center">
              <HiOutlineShoppingBag className="text-white" />
            </div>
            <span className="font-black text-xl text-gradient">Rathi Traders</span>
          </Link>

          <h1 className="text-3xl font-black text-gray-900 dark:text-white mb-1">Create Account</h1>
          <p className="text-gray-500 mb-6">Join thousands of happy customers</p>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {[
              { k: 'name', p: 'Full Name', icon: <FiUser />, type: 'text' },
              { k: 'email', p: 'Email Address', icon: <FiMail />, type: 'email' },
              { k: 'phone', p: 'Phone Number', icon: <FiPhone />, type: 'tel' },
            ].map(({ k, p, icon, type }) => (
              <div key={k} className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">{icon}</span>
                <input type={type} value={form[k]} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))} placeholder={p} required={k !== 'phone'} className="input-field pl-10 py-3.5" />
              </div>
            ))}
            <div className="relative">
              <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type={showPw ? 'text' : 'password'} value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="Password (min 6 chars)" required className="input-field pl-10 pr-10 py-3.5" />
              <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPw ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
            <div className="relative">
              <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="password" value={form.confirm} onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))} placeholder="Confirm Password" required className="input-field pl-10 py-3.5" />
            </div>
            <button type="submit" disabled={loading} className="w-full btn-primary py-3.5 text-base font-semibold disabled:opacity-70 flex items-center justify-center gap-2">
              {loading ? <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Creating...</> : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-orange-500 font-semibold hover:text-orange-600">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
