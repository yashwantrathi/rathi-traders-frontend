import { useState, useEffect } from 'react'
import API from '../../utils/api'
import toast from 'react-hot-toast'
import { FiSearch, FiUsers, FiToggleLeft, FiToggleRight } from 'react-icons/fi'

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [debounce, setDebounce] = useState(null)

  useEffect(() => { fetchCustomers() }, [page])

  useEffect(() => {
    if (debounce) clearTimeout(debounce)
    setDebounce(setTimeout(() => { setPage(1); fetchCustomers() }, 400))
  }, [search])

  const fetchCustomers = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page, limit: 15 })
      if (search) params.set('search', search)
      const res = await API.get(`/admin/customers?${params}`)
      setCustomers(res.data.customers || [])
      setTotal(res.data.total || 0)
      setPages(res.data.pages || 1)
    } catch {} finally { setLoading(false) }
  }

  const toggleStatus = async (id) => {
    try {
      await API.put(`/admin/customers/${id}/toggle`)
      fetchCustomers()
      toast.success('Customer status updated')
    } catch { toast.error('Failed to update') }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Customers</h1>
          <p className="text-sm text-gray-500">{total} registered customers</p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white dark:bg-[#1a1a2e] rounded-2xl p-4">
        <div className="relative max-w-sm">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, email, phone..." className="input-field pl-9 py-2.5 text-sm" />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[#1a1a2e] rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
              <tr>{['#','Name','Email','Phone','Joined','Last Login','Status','Action'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {loading ? [...Array(8)].map((_, i) => (
                <tr key={i}><td colSpan={8} className="px-4 py-3"><div className="h-4 shimmer-bg rounded" /></td></tr>
              )) : customers.map((c, idx) => (
                <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                  <td className="px-4 py-3 text-xs text-gray-400">{(page-1)*15 + idx + 1}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center text-orange-600 font-bold text-sm">{c.name?.[0]}</div>
                      <span className="font-medium text-gray-900 dark:text-white text-xs">{c.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500 max-w-32 truncate">{c.email}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">{c.phone || '—'}</td>
                  <td className="px-4 py-3 text-xs text-gray-400">{new Date(c.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'2-digit' })}</td>
                  <td className="px-4 py-3 text-xs text-gray-400">{c.last_login ? new Date(c.last_login).toLocaleDateString('en-IN', { day:'numeric', month:'short' }) : 'Never'}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${c.is_active ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700'}`}>
                      {c.is_active ? 'Active' : 'Blocked'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleStatus(c.id)} title={c.is_active ? 'Block' : 'Unblock'}
                      className={`text-xl transition-colors ${c.is_active ? 'text-green-500 hover:text-red-500' : 'text-red-400 hover:text-green-500'}`}>
                      {c.is_active ? <FiToggleRight /> : <FiToggleLeft />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {customers.length === 0 && !loading && (
            <div className="py-12 text-center text-gray-400"><FiUsers className="text-4xl mx-auto mb-2" /><p>No customers found</p></div>
          )}
        </div>
        {pages > 1 && (
          <div className="flex justify-center gap-2 p-4 border-t border-gray-100 dark:border-gray-800">
            {[...Array(Math.min(pages, 7))].map((_, i) => (
              <button key={i+1} onClick={() => setPage(i+1)} className={`w-8 h-8 rounded-lg text-xs font-medium ${page===i+1?'bg-orange-500 text-white':'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200'}`}>{i+1}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
