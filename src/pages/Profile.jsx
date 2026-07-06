import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import API from '../utils/api'
import toast from 'react-hot-toast'
import { FiUser, FiMail, FiPhone, FiLock, FiMapPin, FiPlus, FiEdit2, FiTrash2, FiSave } from 'react-icons/fi'

export default function Profile() {
  const { customer, updateCustomer, logout } = useAuth()
  const [tab, setTab] = useState('profile')
  const [form, setForm] = useState({ name: customer?.name || '', phone: customer?.phone || '' })
  const [pwForm, setPwForm] = useState({ old_password: '', new_password: '', confirm: '' })
  const [addresses, setAddresses] = useState([])
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchAddresses() }, [])

  const fetchAddresses = async () => {
    try { const res = await API.get('/addresses'); setAddresses(res.data.addresses || []) } catch {}
  }

  const saveProfile = async () => {
    setSaving(true)
    try {
      await API.put('/auth/profile', form)
      updateCustomer(form)
      toast.success('Profile updated!')
    } catch { toast.error('Update failed') } finally { setSaving(false) }
  }

  const changePassword = async () => {
    if (pwForm.new_password !== pwForm.confirm) { toast.error('Passwords do not match'); return }
    if (pwForm.new_password.length < 6) { toast.error('Password must be at least 6 characters'); return }
    setSaving(true)
    try {
      await API.post('/auth/change-password', { old_password: pwForm.old_password, new_password: pwForm.new_password })
      toast.success('Password changed!')
      setPwForm({ old_password: '', new_password: '', confirm: '' })
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') } finally { setSaving(false) }
  }

  const deleteAddress = async (id) => {
    try { await API.delete(`/addresses/${id}`); fetchAddresses(); toast.success('Address deleted') } catch {}
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 animate-fade-in">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-16 h-16 bg-gradient-to-br from-orange-400 to-orange-600 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-orange-500/30">
          {customer?.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">{customer?.name}</h1>
          <p className="text-sm text-gray-500">{customer?.email}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-2xl p-1 mb-6">
        {[{ id: 'profile', icon: <FiUser />, label: 'Profile' }, { id: 'password', icon: <FiLock />, label: 'Password' }, { id: 'addresses', icon: <FiMapPin />, label: 'Addresses' }].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${tab === t.id ? 'bg-white dark:bg-gray-700 text-orange-500 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'}`}>
            {t.icon} <span className="hidden sm:block">{t.label}</span>
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {tab === 'profile' && (
        <div className="card p-6 space-y-4 animate-slide-up">
          <h2 className="font-bold text-gray-900 dark:text-white">Personal Information</h2>
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Full Name</label>
            <div className="relative"><FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="input-field pl-9 py-3" /></div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Email (cannot change)</label>
            <div className="relative"><FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input value={customer?.email} disabled className="input-field pl-9 py-3 opacity-60 cursor-not-allowed" /></div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Phone Number</label>
            <div className="relative"><FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="input-field pl-9 py-3" /></div>
          </div>
          <button onClick={saveProfile} disabled={saving} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
            <FiSave /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
          <button onClick={logout} className="w-full text-red-500 border border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl py-3 text-sm font-medium transition-colors">
            Logout from Account
          </button>
        </div>
      )}

      {/* Password Tab */}
      {tab === 'password' && (
        <div className="card p-6 space-y-4 animate-slide-up">
          <h2 className="font-bold text-gray-900 dark:text-white">Change Password</h2>
          {['old_password', 'new_password', 'confirm'].map((k, i) => (
            <div key={k}>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">{['Current Password', 'New Password', 'Confirm New Password'][i]}</label>
              <div className="relative"><FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input type="password" value={pwForm[k]} onChange={e => setPwForm(f => ({ ...f, [k]: e.target.value }))} className="input-field pl-9 py-3" /></div>
            </div>
          ))}
          <button onClick={changePassword} disabled={saving} className="btn-primary w-full py-3">{saving ? 'Updating...' : 'Update Password'}</button>
        </div>
      )}

      {/* Addresses Tab */}
      {tab === 'addresses' && (
        <div className="space-y-4 animate-slide-up">
          {addresses.map(addr => (
            <div key={addr.id} className="card p-5 flex items-start justify-between gap-4">
              <div>
                <div className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  {addr.name} <span className="text-[10px] bg-orange-100 dark:bg-orange-900/30 text-orange-600 px-2 py-0.5 rounded-full">{addr.label}</span>
                  {addr.is_default ? <span className="text-[10px] bg-green-100 dark:bg-green-900/30 text-green-600 px-2 py-0.5 rounded-full">Default</span> : null}
                </div>
                <div className="text-sm text-gray-500 mt-1">{addr.address_line1}{addr.address_line2 ? ', ' + addr.address_line2 : ''}</div>
                <div className="text-sm text-gray-500">{addr.city}, {addr.state} - {addr.pincode}</div>
                <div className="text-sm text-gray-500">📞 {addr.phone}</div>
              </div>
              <button onClick={() => deleteAddress(addr.id)} className="text-red-400 hover:text-red-600 transition-colors p-1"><FiTrash2 /></button>
            </div>
          ))}
          {addresses.length === 0 && (
            <div className="card p-8 text-center text-gray-400">
              <FiMapPin className="text-4xl mx-auto mb-2" />
              <p>No addresses saved yet</p>
            </div>
          )}
          <div className="text-sm text-gray-500 text-center">To add a new address, go to Checkout.</div>
        </div>
      )}
    </div>
  )
}
