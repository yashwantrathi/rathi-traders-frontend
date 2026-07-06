import { useState, useEffect } from 'react'
import API from '../../utils/api'
import toast from 'react-hot-toast'
import { FiSearch, FiEye, FiX } from 'react-icons/fi'

const STATUS_OPTS = ['pending','confirmed','packed','out_for_delivery','delivered','cancelled']
const STATUS_COLORS = {
  pending: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  confirmed: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  packed: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  out_for_delivery: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  delivered: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [updatingId, setUpdatingId] = useState(null)
  const [note, setNote] = useState('')

  useEffect(() => { fetchOrders() }, [filter, page])

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page, limit: 15 })
      if (filter) params.set('status', filter)
      const res = await API.get(`/orders/admin/all?${params}`)
      setOrders(res.data.orders || [])
      setTotal(res.data.total || 0)
      setPages(res.data.pages || 1)
    } catch {} finally { setLoading(false) }
  }

  const updateStatus = async (orderId, order_status, payment_status) => {
    setUpdatingId(orderId)
    try {
      await API.put(`/orders/admin/${orderId}`, { order_status, ...(payment_status && { payment_status }), admin_note: note })
      toast.success('Order updated!')
      fetchOrders()
      if (selectedOrder?.id === orderId) setSelectedOrder(o => ({ ...o, order_status, payment_status: payment_status || o.payment_status }))
    } catch { toast.error('Update failed') }
    finally { setUpdatingId(null) }
  }

  const viewOrder = async (order) => {
    try {
      const res = await API.get(`/orders/${order.id}`)
      setSelectedOrder(res.data.order)
    } catch { setSelectedOrder(order) }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Orders</h1>
          <p className="text-sm text-gray-500">{total} total orders</p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide bg-white dark:bg-[#1a1a2e] rounded-2xl p-2">
        {[{ v: '', l: 'All' }, ...STATUS_OPTS.map(s => ({ v: s, l: s.replace(/_/g, ' ') }))].map(({ v, l }) => (
          <button key={v} onClick={() => { setFilter(v); setPage(1) }}
            className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize ${filter === v ? 'bg-orange-500 text-white' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}>
            {l}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[#1a1a2e] rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
              <tr>{['Order #','Customer','Amount','Status','Payment','Method','Date','Actions'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {loading ? [...Array(8)].map((_, i) => (
                <tr key={i}><td colSpan={8} className="px-4 py-3"><div className="h-4 shimmer-bg rounded" /></td></tr>
              )) : orders.map(o => (
                <tr key={o.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-orange-500 font-bold">#{o.order_number}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900 dark:text-white text-xs">{o.customer_name}</div>
                    <div className="text-[10px] text-gray-400">{o.customer_phone}</div>
                  </td>
                  <td className="px-4 py-3 font-bold text-gray-900 dark:text-white">₹{parseFloat(o.total_amount).toFixed(0)}</td>
                  <td className="px-4 py-3">
                    <select value={o.order_status} onChange={e => updateStatus(o.id, e.target.value)}
                      disabled={updatingId === o.id}
                      className={`text-xs font-semibold px-2 py-1 rounded-full border-0 cursor-pointer outline-none ${STATUS_COLORS[o.order_status] || 'bg-gray-100 text-gray-600'}`}>
                      {STATUS_OPTS.map(s => <option key={s} value={s}>{s.replace(/_/g,' ')}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${o.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>{o.payment_status}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500 uppercase">{o.payment_method}</td>
                  <td className="px-4 py-3 text-xs text-gray-400">{new Date(o.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'short' })}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => viewOrder(o)} className="w-7 h-7 bg-blue-50 dark:bg-blue-900/20 text-blue-500 rounded-lg flex items-center justify-center hover:bg-blue-100 transition-colors">
                      <FiEye className="text-xs" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {orders.length === 0 && !loading && (
            <div className="py-12 text-center text-gray-400">No orders found</div>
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

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1a1a2e] rounded-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto animate-bounce-in shadow-2xl">
            <div className="sticky top-0 bg-white dark:bg-[#1a1a2e] flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800">
              <div>
                <h2 className="font-bold text-gray-900 dark:text-white">Order #{selectedOrder.order_number}</h2>
                <p className="text-xs text-gray-500">{new Date(selectedOrder.created_at).toLocaleString('en-IN')}</p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center">
                <FiX />
              </button>
            </div>
            <div className="p-5 space-y-4">
              {/* Status updater */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Order Status</label>
                  <select defaultValue={selectedOrder.order_status} onChange={e => updateStatus(selectedOrder.id, e.target.value)}
                    className="input-field py-2 text-sm w-full">
                    {STATUS_OPTS.map(s => <option key={s} value={s}>{s.replace(/_/g,' ')}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Payment Status</label>
                  <select defaultValue={selectedOrder.payment_status} onChange={e => updateStatus(selectedOrder.id, selectedOrder.order_status, e.target.value)}
                    className="input-field py-2 text-sm w-full">
                    {['pending','paid','failed'].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Admin Note</label>
                <input value={note} onChange={e => setNote(e.target.value)} placeholder="Add note for customer..." className="input-field py-2 text-sm" />
              </div>
              {/* Items */}
              <div>
                <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-2">Items</h3>
                <div className="space-y-2">
                  {(selectedOrder.items || []).map(item => (
                    <div key={item.id} className="flex items-center gap-3 text-sm">
                      <img src={`/uploads/${item.image}`} alt="" className="w-10 h-10 rounded-lg object-cover bg-gray-100"
                        onError={e => { e.target.src = `https://ui-avatars.com/api/?name=${item.product_name[0]}&background=FED7AA&color=EA580C` }} />
                      <div className="flex-1"><div className="font-medium text-gray-900 dark:text-white text-xs">{item.product_name}</div><div className="text-[10px] text-gray-400">Qty: {item.quantity} × ₹{item.unit_price}</div></div>
                      <div className="font-semibold text-xs">₹{parseFloat(item.total_price).toFixed(2)}</div>
                    </div>
                  ))}
                </div>
              </div>
              {/* Summary */}
              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 space-y-1 text-sm">
                <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>₹{parseFloat(selectedOrder.subtotal || 0).toFixed(2)}</span></div>
                {selectedOrder.discount_amount > 0 && <div className="flex justify-between text-green-500"><span>Discount</span><span>-₹{parseFloat(selectedOrder.discount_amount).toFixed(2)}</span></div>}
                <div className="flex justify-between text-gray-500"><span>Delivery</span><span>{selectedOrder.delivery_charge == 0 ? 'FREE' : `₹${selectedOrder.delivery_charge}`}</span></div>
                <div className="flex justify-between font-bold text-gray-900 dark:text-white pt-1 border-t border-gray-200 dark:border-gray-700"><span>Total</span><span>₹{parseFloat(selectedOrder.total_amount || 0).toFixed(2)}</span></div>
              </div>
              {/* Delivery */}
              {selectedOrder.delivery_address && (
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 text-sm">
                  <p className="font-semibold text-gray-900 dark:text-white">📍 Delivery</p>
                  <p className="text-gray-600 dark:text-gray-400 text-xs mt-1">{selectedOrder.delivery_name} · {selectedOrder.delivery_phone}</p>
                  <p className="text-gray-500 text-xs">{selectedOrder.delivery_address}</p>
                </div>
              )}
              {/* Screenshot */}
              {selectedOrder.screenshot_url && (
                <div>
                  <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-2">Payment Screenshot</h3>
                  <img src={`/uploads/${selectedOrder.screenshot_url}`} alt="payment" className="w-full rounded-xl border border-gray-200 dark:border-gray-700 max-h-64 object-contain" />
                  {selectedOrder.upi_transaction_ref && <p className="text-xs text-gray-500 mt-1">Ref: {selectedOrder.upi_transaction_ref}</p>}
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => API.post(`/payment/verify/${selectedOrder.id}`, { status: 'verified' }).then(() => { toast.success('Payment verified!'); fetchOrders(); setSelectedOrder(null) })}
                      className="flex-1 bg-green-500 hover:bg-green-600 text-white font-semibold py-2 rounded-xl text-sm transition-colors">
                      ✓ Verify Payment
                    </button>
                    <button onClick={() => API.post(`/payment/verify/${selectedOrder.id}`, { status: 'rejected' }).then(() => { toast.error('Payment rejected'); fetchOrders(); setSelectedOrder(null) })}
                      className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold py-2 rounded-xl text-sm transition-colors">
                      ✗ Reject
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
