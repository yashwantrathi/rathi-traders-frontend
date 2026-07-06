import { useState, useEffect, useRef } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import API from '../utils/api'
import toast from 'react-hot-toast'
import { FiArrowLeft, FiUpload, FiCheck, FiCopy } from 'react-icons/fi'

const STATUS_STEPS = ['pending', 'confirmed', 'packed', 'out_for_delivery', 'delivered']

export default function OrderDetail() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [qr, setQr] = useState(null)
  const [showQr, setShowQr] = useState(searchParams.get('upi') === 'true')
  const [screenshot, setScreenshot] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [txnRef, setTxnRef] = useState('')
  const fileRef = useRef()

  useEffect(() => { fetchOrder() }, [id])
  useEffect(() => { if (showQr && order?.payment_method === 'upi') fetchQR() }, [showQr, order])

  const fetchOrder = async () => {
    try {
      const res = await API.get(`/orders/${id}`)
      setOrder(res.data.order)
    } catch { toast.error('Order not found'); navigate('/orders') }
    finally { setLoading(false) }
  }

  const fetchQR = async () => {
    try {
      const res = await API.get(`/payment/qr/${id}`)
      setQr(res.data)
    } catch { toast.error('Failed to generate QR') }
  }

  const uploadScreenshot = async () => {
    if (!screenshot) { toast.error('Select a screenshot'); return }
    setUploading(true)
    const fd = new FormData()
    fd.append('screenshot', screenshot)
    if (txnRef) fd.append('transaction_ref', txnRef)
    try {
      await API.post(`/payment/screenshot/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      toast.success('Screenshot uploaded! Admin will verify shortly.')
      setShowQr(false)
      fetchOrder()
    } catch { toast.error('Upload failed') }
    finally { setUploading(false) }
  }

  const cancelOrder = async () => {
    if (!confirm('Cancel this order?')) return
    try {
      await API.post(`/orders/${id}/cancel`)
      toast.success('Order cancelled')
      fetchOrder()
    } catch (err) { toast.error(err.response?.data?.message || 'Cannot cancel') }
  }

  if (loading) return <div className="flex items-center justify-center min-h-64"><div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" /></div>
  if (!order) return null

  const currentStep = STATUS_STEPS.indexOf(order.order_status)

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 animate-fade-in">
      <button onClick={() => navigate('/orders')} className="flex items-center gap-2 text-gray-500 hover:text-orange-500 text-sm font-medium mb-5 transition-colors">
        <FiArrowLeft /> Back to Orders
      </button>

      {/* Header */}
      <div className="card p-5 mb-4">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Order #{order.order_number}</h1>
            <p className="text-sm text-gray-500 mt-0.5">{new Date(order.created_at).toLocaleDateString('en-IN', { dateStyle: 'full' })}</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-black text-gray-900 dark:text-white">₹{parseFloat(order.total_amount).toFixed(2)}</div>
            <div className={`text-xs font-semibold mt-1 ${order.payment_status === 'paid' ? 'text-green-500' : 'text-amber-500'}`}>
              {order.payment_method.toUpperCase()} · {order.payment_status.toUpperCase()}
            </div>
          </div>
        </div>

        {/* Progress tracker */}
        {order.order_status !== 'cancelled' && (
          <div className="mt-6">
            <div className="flex items-center justify-between relative">
              <div className="absolute left-0 right-0 top-4 h-1 bg-gray-200 dark:bg-gray-700 -z-0">
                <div className="h-full bg-orange-500 transition-all duration-500" style={{ width: `${Math.max(0, currentStep / (STATUS_STEPS.length - 1)) * 100}%` }} />
              </div>
              {STATUS_STEPS.map((step, i) => {
                const labels = { pending: '🕐 Pending', confirmed: '✅ Confirmed', packed: '📦 Packed', out_for_delivery: '🚗 Out for\nDelivery', delivered: '🎉 Delivered' }
                const done = i <= currentStep
                return (
                  <div key={step} className="flex flex-col items-center z-10">
                    <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${done ? 'bg-orange-500 border-orange-500 text-white' : 'bg-white dark:bg-gray-800 border-gray-300 text-gray-400'}`}>
                      {done ? <FiCheck /> : i + 1}
                    </div>
                    <div className="text-[9px] text-center mt-1 text-gray-500 whitespace-pre-line leading-tight w-14">{labels[step]}</div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
        {order.order_status === 'cancelled' && <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 rounded-xl text-sm text-red-600 font-medium text-center">❌ This order has been cancelled</div>}
      </div>

      {/* UPI Payment Section */}
      {order.payment_method === 'upi' && order.payment_status !== 'paid' && (
        <div className="card p-5 mb-4 border-2 border-orange-200 dark:border-orange-800">
          <h2 className="font-bold text-gray-900 dark:text-white mb-3">📱 Complete Payment</h2>
          {order.screenshot_url ? (
            <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
              <FiCheck className="text-4xl text-green-500 mx-auto mb-2" />
              <p className="text-green-700 dark:text-green-400 font-medium">Screenshot uploaded!</p>
              <p className="text-xs text-gray-500 mt-1">Admin is verifying your payment. Order will be confirmed shortly.</p>
            </div>
          ) : (
            <>
              {!showQr && <button onClick={() => setShowQr(true)} className="btn-primary w-full py-3">Show UPI QR Code</button>}
              {showQr && qr && (
                <div className="text-center">
                  <div className="inline-block p-4 bg-white rounded-2xl shadow-lg mb-3">
                    <img src={qr.qr_code} alt="UPI QR Code" className="w-52 h-52 mx-auto" />
                  </div>
                  <p className="font-bold text-lg text-gray-900 dark:text-white">₹{qr.amount}</p>
                  <div className="flex items-center justify-center gap-2 text-sm text-gray-500 mb-4">
                    <span>UPI ID: <strong className="text-gray-700 dark:text-gray-300">{qr.upi_id}</strong></span>
                    <button onClick={() => { navigator.clipboard.writeText(qr.upi_id); toast.success('Copied!') }}>
                      <FiCopy className="text-orange-500" />
                    </button>
                  </div>
                  <p className="text-xs text-gray-400 mb-4">Scan with any UPI app — GPay, PhonePe, Paytm, Bharat Pay</p>
                  {/* Upload screenshot */}
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 text-left">
                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">After payment, upload screenshot:</p>
                    <input value={txnRef} onChange={e => setTxnRef(e.target.value)} placeholder="Transaction reference / UTR (optional)" className="input-field py-2.5 text-sm mb-3" />
                    <input ref={fileRef} type="file" accept="image/*" onChange={e => setScreenshot(e.target.files[0])} className="hidden" />
                    <button onClick={() => fileRef.current.click()} className="w-full border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-4 flex flex-col items-center gap-2 hover:border-orange-400 transition-colors mb-3">
                      <FiUpload className="text-2xl text-orange-500" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">{screenshot ? screenshot.name : 'Tap to select screenshot'}</span>
                    </button>
                    <button onClick={uploadScreenshot} disabled={uploading || !screenshot} className="w-full btn-primary py-3 disabled:opacity-50">
                      {uploading ? 'Uploading...' : 'Submit Screenshot'}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Items */}
      <div className="card p-5 mb-4">
        <h2 className="font-bold text-gray-900 dark:text-white mb-4">Order Items</h2>
        <div className="space-y-3">
          {order.items?.map(item => (
            <div key={item.id} className="flex items-center gap-3">
              <img src={`/uploads/${item.image}`} alt={item.product_name} className="w-12 h-12 rounded-xl object-cover bg-gray-100 dark:bg-gray-800"
                onError={e => { e.target.src = `https://ui-avatars.com/api/?name=${item.product_name[0]}&background=FED7AA&color=EA580C` }} />
              <div className="flex-1">
                <div className="text-sm font-medium text-gray-900 dark:text-white">{item.product_name}</div>
                <div className="text-xs text-gray-500">{item.brand} · Qty: {item.quantity}</div>
              </div>
              <div className="text-sm font-semibold text-gray-900 dark:text-white">₹{parseFloat(item.total_price).toFixed(2)}</div>
            </div>
          ))}
        </div>
        <div className="border-t border-gray-100 dark:border-gray-800 mt-4 pt-4 space-y-1 text-sm">
          <div className="flex justify-between text-gray-500"><span>Subtotal</span><span>₹{parseFloat(order.subtotal).toFixed(2)}</span></div>
          {order.discount_amount > 0 && <div className="flex justify-between text-green-500"><span>Discount</span><span>-₹{parseFloat(order.discount_amount).toFixed(2)}</span></div>}
          <div className="flex justify-between text-gray-500"><span>Delivery</span><span>{order.delivery_charge == 0 ? 'FREE' : `₹${order.delivery_charge}`}</span></div>
          <div className="flex justify-between font-bold text-gray-900 dark:text-white pt-1 border-t border-gray-100 dark:border-gray-800"><span>Total</span><span>₹{parseFloat(order.total_amount).toFixed(2)}</span></div>
        </div>
      </div>

      {/* Delivery address */}
      {order.delivery_address && (
        <div className="card p-5 mb-4">
          <h2 className="font-bold text-gray-900 dark:text-white mb-2">📍 Delivery Address</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">{order.delivery_name}<br />{order.delivery_address}<br />{order.delivery_phone}</p>
        </div>
      )}

      {/* Cancel button */}
      {['pending', 'confirmed'].includes(order.order_status) && (
        <button onClick={cancelOrder} className="w-full btn-danger py-3">Cancel Order</button>
      )}
    </div>
  )
}
