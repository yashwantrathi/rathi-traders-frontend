import { useState, useEffect } from 'react'
import API from '../../utils/api'
import { FiShoppingBag, FiUsers, FiPackage, FiDollarSign, FiAlertCircle, FiClock, FiTrendingUp } from 'react-icons/fi'
import { Link } from 'react-router-dom'

const StatCard = ({ icon, label, value, color, sub }) => (
  <div className="bg-white dark:bg-[#1a1a2e] rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
    <div className="flex items-center justify-between mb-3">
      <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center text-white text-xl`}>{icon}</div>
    </div>
    <div className="text-2xl font-black text-gray-900 dark:text-white mb-0.5">{value}</div>
    <div className="text-sm text-gray-500">{label}</div>
    {sub && <div className="text-xs text-orange-500 font-medium mt-1">{sub}</div>}
  </div>
)

export default function AdminDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchDashboard() }, [])

  const fetchDashboard = async () => {
    try { const res = await API.get('/admin/dashboard'); setData(res.data) }
    catch { console.error('Dashboard error') } finally { setLoading(false) }
  }

  const STATUS_COLORS = { pending: 'bg-amber-100 text-amber-700', confirmed: 'bg-blue-100 text-blue-700', packed: 'bg-purple-100 text-purple-700', out_for_delivery: 'bg-orange-100 text-orange-700', delivered: 'bg-green-100 text-green-700', cancelled: 'bg-red-100 text-red-700' }

  if (loading) return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-pulse">
      {[...Array(8)].map((_, i) => <div key={i} className="h-28 shimmer-bg rounded-2xl" />)}
    </div>
  )

  const s = data?.stats || {}

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-black text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-gray-500 text-sm">Welcome back! Here's what's happening today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={<FiShoppingBag />} label="Total Orders" value={s.total_orders || 0} color="bg-orange-500" />
        <StatCard icon={<FiDollarSign />} label="Total Revenue" value={`₹${parseFloat(s.total_revenue || 0).toFixed(0)}`} color="bg-green-500" />
        <StatCard icon={<FiUsers />} label="Customers" value={s.total_customers || 0} color="bg-blue-500" />
        <StatCard icon={<FiPackage />} label="Products" value={s.total_products || 0} color="bg-purple-500" />
      </div>

      {/* Alerts */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className={`rounded-2xl p-4 flex items-center gap-3 ${s.pending_orders > 0 ? 'bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800' : 'bg-gray-50 dark:bg-gray-800'}`}>
          <FiClock className={`text-2xl ${s.pending_orders > 0 ? 'text-amber-500' : 'text-gray-400'}`} />
          <div><div className="font-bold text-gray-900 dark:text-white">{s.pending_orders}</div><div className="text-sm text-gray-500">Pending Orders</div></div>
          {s.pending_orders > 0 && <Link to="/admin/orders" className="ml-auto text-xs text-amber-600 font-semibold hover:underline">View →</Link>}
        </div>
        <div className={`rounded-2xl p-4 flex items-center gap-3 ${s.pending_payments > 0 ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800' : 'bg-gray-50 dark:bg-gray-800'}`}>
          <FiDollarSign className={`text-2xl ${s.pending_payments > 0 ? 'text-blue-500' : 'text-gray-400'}`} />
          <div><div className="font-bold text-gray-900 dark:text-white">{s.pending_payments}</div><div className="text-sm text-gray-500">Pending Payments</div></div>
          {s.pending_payments > 0 && <Link to="/admin/payments" className="ml-auto text-xs text-blue-600 font-semibold hover:underline">Verify →</Link>}
        </div>
        <div className={`rounded-2xl p-4 flex items-center gap-3 ${s.low_stock > 0 ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800' : 'bg-gray-50 dark:bg-gray-800'}`}>
          <FiAlertCircle className={`text-2xl ${s.low_stock > 0 ? 'text-red-500' : 'text-gray-400'}`} />
          <div><div className="font-bold text-gray-900 dark:text-white">{s.low_stock}</div><div className="text-sm text-gray-500">Low Stock Items</div></div>
          {s.low_stock > 0 && <Link to="/admin/products" className="ml-auto text-xs text-red-600 font-semibold hover:underline">Restock →</Link>}
        </div>
      </div>

      {/* Recent Orders + Category Sales */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-2 bg-white dark:bg-[#1a1a2e] rounded-2xl shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800">
            <h2 className="font-bold text-gray-900 dark:text-white">Recent Orders</h2>
            <Link to="/admin/orders" className="text-sm text-orange-500 font-medium hover:text-orange-600">View All</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800/50">
                <tr>{['Order #', 'Customer', 'Amount', 'Status', 'Payment'].map(h => <th key={h} className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                {data?.recent_orders?.map(o => (
                  <tr key={o.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-orange-500">#{o.order_number}</td>
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{o.customer_name}</td>
                    <td className="px-4 py-3 font-semibold">₹{parseFloat(o.total_amount).toFixed(0)}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[o.order_status] || 'bg-gray-100 text-gray-600'}`}>{o.order_status}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${o.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>{o.payment_status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Category Sales */}
        <div className="bg-white dark:bg-[#1a1a2e] rounded-2xl shadow-sm p-5">
          <h2 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2"><FiTrendingUp className="text-orange-500" /> Top Categories</h2>
          <div className="space-y-3">
            {data?.category_sales?.map((cat, i) => {
              const max = Math.max(...(data.category_sales.map(c => c.total) || [1]))
              const pct = Math.round((cat.total / max) * 100)
              return (
                <div key={cat.name}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-700 dark:text-gray-300 font-medium">{cat.name}</span>
                    <span className="text-gray-500">₹{parseFloat(cat.total || 0).toFixed(0)}</span>
                  </div>
                  <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-orange-500 to-amber-400 rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
