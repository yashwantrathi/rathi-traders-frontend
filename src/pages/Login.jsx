import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { FiMail, FiLock, FiUser, FiPhone, FiEye, FiEyeOff } from 'react-icons/fi'
import { HiOutlineShoppingBag } from 'react-icons/hi'

export default function Login({ isAdminLogin }) {
  const { login, adminLogin } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (isAdminLogin) {
        await adminLogin(form.email, form.password)
        toast.success('Welcome Admin!')
        navigate('/admin')
      } else {
        await login(form.email, form.password)
        toast.success('Welcome back! 🎉')
        navigate('/')
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden md:flex flex-1 bg-gradient-to-br from-orange-500 via-orange-600 to-amber-600 items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          {[...Array(5)].map((_, i) => <div key={i} className="absolute rounded-full bg-white animate-float" style={{ width: `${80 + i * 40}px`, height: `${80 + i * 40}px`, left: `${10 + i * 18}%`, top: `${5 + i * 15}%`, animationDelay: `${i * 0.7}s` }} />)}
        </div>
        <div className="relative text-center text-white p-8">
          <div className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl">
            <HiOutlineShoppingBag className="text-5xl" />
          </div>
          <h2 className="text-4xl font-black mb-2">Rathi Traders</h2>
          <p className="text-xl text-white/80 mb-6">Your Trusted Kirana Store</p>
          <div className="space-y-3 text-left max-w-xs mx-auto">
            {['200+ Premium Products', 'Fast Home Delivery', 'UPI & COD Payment', 'Fresh & Genuine Items'].map(f => (
              <div key={f} className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2.5">
                <span className="text-green-300 text-lg">✓</span>
                <span className="text-sm font-medium">{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center px-6 bg-gray-50 dark:bg-[#0f0f1a]">
        <div className="w-full max-w-sm">
          <Link to="/" className="flex items-center gap-2 mb-8 md:hidden">
            <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center">
              <HiOutlineShoppingBag className="text-white text-xl" />
            </div>
            <span className="font-black text-xl text-gradient">Rathi Traders</span>
          </Link>

          <h1 className="text-3xl font-black text-gray-900 dark:text-white mb-1">{isAdminLogin ? 'Admin Login' : 'Welcome back'}</h1>
          <p className="text-gray-500 mb-8">{isAdminLogin ? 'Sign in to admin dashboard' : 'Sign in to your account'}</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="Email address" required className="input-field pl-10 py-3.5" />
            </div>
            <div className="relative">
              <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type={showPw ? 'text' : 'password'} value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="Password" required className="input-field pl-10 pr-10 py-3.5" />
              <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPw ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
            <button type="submit" disabled={loading}
              className="w-full btn-primary py-3.5 text-base font-semibold disabled:opacity-70 flex items-center justify-center gap-2">
              {loading ? <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Signing in...</> : 'Sign In'}
            </button>
          </form>

          {!isAdminLogin && (
            <p className="text-center text-sm text-gray-500 mt-6">
              Don't have an account?{' '}
              <Link to="/register" className="text-orange-500 font-semibold hover:text-orange-600">Create Account</Link>
            </p>
          )}
          {isAdminLogin && (
            <p className="text-center text-sm text-gray-500 mt-6">
              <Link to="/" className="text-orange-500 font-medium hover:text-orange-600">← Back to Store</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
