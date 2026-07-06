import { useState, useEffect } from 'react'
import API from '../../utils/api'
import toast from 'react-hot-toast'
import { FiCheck, FiX, FiEye, FiCreditCard } from 'react-icons/fi'

export default function AdminPayments() {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedPayment, setSelectedPayment] = useState(null)
  const [verifying, setVerifying] = useState(false)

  useEffect(() => { fetchPayments() }, [])

  const fetchPayments = async () => {
    setLoading(true)
    try { const res = await API.get('/payment/pending'); setPayments(res.data.payments || []) }
    catch {} finally { setLoading(false) }
  }

  const verify = async (orderId, status) => {
    setVerifying(true)
    try {
      await API.post(`/payment/verify/${orderId}`, { status })
      toast.success(`Payment ${status} successfully!`)
      fetchPayments()
      setSelectedPayment(null)
    } catch { toast.error('Verification failed') }
    finally { setVerifying(false) }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-black text-gray-900 dark:text-white">Payment Verification</h1>
        <p className="text-sm text-gray-500">{payments.length} pending UPI payments</p>
      </div>

      {loading ? (
        <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-20 shimmer-bg rounded-2xl animate-pulse" />)}</div>
      ) : payments.length === 0 ? (
        <div className="bg-white dark:bg-[#1a1a2e] rounded-2xl p-12 text-center">
          <FiCreditCard className="text-5xl text-green-500 mx-auto mb-3" />
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">All Clear!</h3>
          <p className="text-gray-500">No pending payment verifications.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {payments.map(p => (
            <div key={p.order_id} className="bg-white dark:bg-[#1a1a2e] rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/20 rounded-xl flex items-center justify-center">
                    <FiCreditCard className="text-orange-500 text-xl" />
                  </div>
                  <div>
                    <div className="font-bold text-gray-900 dark:text-white">#{p.order_number}</div>
                    <div className="text-sm text-gray-500">{p.customer_name} · {p.customer_phone}</div>
                    <div className="text-xs text-gray-400">{new Date(p.created_at).toLocaleString('en-IN')}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-black text-gray-900 dark:text-white">₹{parseFloat(p.total_amount).toFixed(2)}</div>
                  <div className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-full font-medium mt-1">UPI Pending</div>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <button onClick={() => setSelectedPayment(p)} className="flex-1 flex items-center justify-center gap-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-semibold py-2.5 rounded-xl text-sm hover:bg-gray-200 transition-colors">
                  <FiEye /> View Screenshot
                </button>
                <button onClick={() => verify(p.order_id, 'verified')} disabled={verifying} className="flex-1 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors disabled:opacity-70">
                  <FiCheck /> Verify
                </button>
                <button onClick={() => verify(p.order_id, 'rejected')} disabled={verifying} className="flex-1 flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors disabled:opacity-70">
                  <FiX /> Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Screenshot Modal */}
      {selectedPayment && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedPayment(null)}>
          <div className="bg-white dark:bg-[#1a1a2e] rounded-2xl w-full max-w-sm animate-bounce-in shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800">
              <h2 className="font-bold text-gray-900 dark:text-white">Payment Screenshot</h2>
              <button onClick={() => setSelectedPayment(null)} className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center"><FiX /></button>
            </div>
            <div className="p-5">
              <div className="mb-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Order</span><span className="font-bold">#{selectedPayment.order_number}</span></div>
                <div className="flex justify-between mt-1"><span className="text-gray-500">Amount</span><span className="font-bold text-green-600">₹{parseFloat(selectedPayment.total_amount).toFixed(2)}</span></div>
                <div className="flex justify-between mt-1"><span className="text-gray-500">Customer</span><span className="font-medium">{selectedPayment.customer_name}</span></div>
                {selectedPayment.upi_transaction_ref && <div className="flex justify-between mt-1"><span className="text-gray-500">UTR Ref</span><span className="font-mono text-xs">{selectedPayment.upi_transaction_ref}</span></div>}
              </div>
              {selectedPayment.screenshot_url ? (
                <img src={`/uploads/${selectedPayment.screenshot_url}`} alt="Payment proof" className="w-full rounded-xl border border-gray-200 dark:border-gray-700 max-h-80 object-contain bg-gray-50" />
              ) : (
                <div className="h-40 bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center text-gray-400">No screenshot uploaded</div>
              )}
              <div className="flex gap-2 mt-4">
                <button onClick={() => verify(selectedPayment.order_id, 'verified')} disabled={verifying} className="flex-1 bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2">
                  <FiCheck /> Verify Payment
                </button>
                <button onClick={() => verify(selectedPayment.order_id, 'rejected')} disabled={verifying} className="flex-1 bg-red-500 hover:bg-red-600 text-white font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2">
                  <FiX /> Reject
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
