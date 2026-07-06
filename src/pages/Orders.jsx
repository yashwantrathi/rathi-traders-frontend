import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import API from '../utils/api'
import { FiPackage, FiClock, FiCheck, FiTruck, FiX, FiEye } from 'react-icons/fi'

const STATUS_CONFIG = {
  pending: { label: 'Pending', color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/20', icon: <FiClock /> },
  confirmed: { label: 'Confirmed', color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20', icon: <FiCheck /> },
  packed: { label: 'Packed', color: 'text-purple-600 bg-purple-50 dark:bg-purple-900/20', icon: <FiPackage /> },
  out_for_delivery: { label: 'Out for Delivery', color: 'text-orange-600 bg-orange-50 dark:bg-orange-900/20', icon: <FiTruck /> },
  delivered: { label: 'Delivered', color: 'text-green-600 bg-green-50 dark:bg-green-900/20', icon: <FiCheck /> },
  cancelled: { label: 'Cancelled', color: 'text-red-600 bg-red-50 dark:bg-red-900/20', icon: <FiX /> },
}

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => { fetchOrders() }, [])

  const fetchOrders = async () => {
    try {
      const res = await API.get('/orders')
      setOrders(res.data.orders || [])
    } catch {} finally { setLoading(false) }
  }

  const filtered = filter === 'all' ? orders : orders.filter(o => o.order_status === filter)

  if (loading) return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-4">
      {[...Array(4)].map((_, i) => <div key={i} className="card p-5 animate-pulse h-24 shimmer-bg" />)}
    </div>
  )

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">📦 My Orders</h1>
      {/* Filter tabs */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide mb-6">
        {['all', 'pending', 'confirmed', 'packed', 'out_for_delivery', 'delivered', 'cancelled'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${filter === s ? 'bg-orange-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200'}`}>
            {s === 'all' ? 'All Orders' : STATUS_CONFIG[s]?.label || s}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">📭</div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{filter === 'all' ? 'No orders yet' : `No ${filter} orders`}</h3>
          <p className="text-gray-500 mb-6">Start shopping to see your orders here.</p>
          <Link to="/products" className="btn-primary">Shop Now</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(order => {
            const cfg = STATUS_CONFIG[order.order_status] || STATUS_CONFIG.pending
            return (
              <div key={order.id} className="card p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="font-bold text-gray-900 dark:text-white">#{order.order_number}</div>
                    <div className="text-xs text-gray-400 mt-0.5">{new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
                  </div>
                  <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full ${cfg.color}`}>
                    {cfg.icon} {cfg.label}
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-1">{order.items_summary || 'Order items'}</p>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-lg font-bold text-gray-900 dark:text-white">₹{parseFloat(order.total_amount).toFixed(2)}</span>
                    <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${order.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                      {order.payment_method.toUpperCase()} · {order.payment_status}
                    </span>
                  </div>
                  <Link to={`/orders/${order.id}`} className="flex items-center gap-1.5 text-sm text-orange-500 font-medium hover:text-orange-600">
                    <FiEye /> View Details
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
