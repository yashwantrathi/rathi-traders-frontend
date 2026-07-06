import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import API from '../utils/api'
import { useCart } from '../context/CartContext'
import toast from 'react-hot-toast'
import { FiMapPin, FiPlus, FiTag, FiCheck, FiCreditCard, FiSmartphone, FiPackage } from 'react-icons/fi'

export default function Checkout() {
  const { cartItems, subtotal, fetchCart } = useCart()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [addresses, setAddresses] = useState([])
  const [selectedAddress, setSelectedAddress] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState('upi')
  const [coupon, setCoupon] = useState('')
  const [couponData, setCouponData] = useState(null)
  const [couponLoading, setCouponLoading] = useState(false)
  const [placing, setPlacing] = useState(false)
  const [newAddr, setNewAddr] = useState({ label: 'Home', name: '', phone: '', address_line1: '', city: '', state: '', pincode: '' })
  const [addingAddr, setAddingAddr] = useState(false)
  const [showNewAddr, setShowNewAddr] = useState(false)

  const deliveryCharge = subtotal >= 500 ? 0 : 40
  const discount = couponData ? parseFloat(couponData.discount) : 0
  const total = subtotal - discount + deliveryCharge

  useEffect(() => { fetchAddresses() }, [])

  const fetchAddresses = async () => {
    try {
      const res = await API.get('/addresses')
      setAddresses(res.data.addresses || [])
      const def = res.data.addresses?.find(a => a.is_default) || res.data.addresses?.[0]
      if (def) setSelectedAddress(def.id)
    } catch {}
  }

  const applyCoupon = async () => {
    if (!coupon.trim()) return
    setCouponLoading(true)
    try {
      const res = await API.post('/coupons/validate', { code: coupon.trim().toUpperCase(), order_amount: subtotal })
      setCouponData(res.data)
      toast.success(`Coupon applied! You save ₹${res.data.discount}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon')
      setCouponData(null)
    } finally { setCouponLoading(false) }
  }

  const saveAddress = async () => {
    if (!newAddr.name || !newAddr.phone || !newAddr.address_line1 || !newAddr.city || !newAddr.state || !newAddr.pincode) {
      toast.error('Please fill all required fields'); return
    }
    setAddingAddr(true)
    try {
      await API.post('/addresses', { ...newAddr, is_default: addresses.length === 0 })
      await fetchAddresses()
      setShowNewAddr(false)
      toast.success('Address saved!')
    } catch { toast.error('Failed to save address') }
    finally { setAddingAddr(false) }
  }

  const placeOrder = async () => {
    if (!selectedAddress && step === 1) { toast.error('Please select delivery address'); return }
    setPlacing(true)
    try {
      const res = await API.post('/orders', {
        address_id: selectedAddress,
        payment_method: paymentMethod,
        coupon_code: couponData ? coupon.toUpperCase() : undefined,
      })
      await fetchCart()
      if (paymentMethod === 'upi') {
        navigate(`/orders/${res.data.order_id}?upi=true`)
      } else {
        toast.success('Order placed successfully! 🎉')
        navigate(`/orders/${res.data.order_id}`)
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order')
    } finally { setPlacing(false) }
  }

  if (cartItems.length === 0) { navigate('/cart'); return null }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Checkout</h1>

      {/* Steps */}
      <div className="flex items-center gap-2 mb-8">
        {[{ n: 1, label: 'Address' }, { n: 2, label: 'Payment' }, { n: 3, label: 'Review' }].map((s, i) => (
          <div key={s.n} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${step >= s.n ? 'bg-orange-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-400'}`}>
              {step > s.n ? <FiCheck /> : s.n}
            </div>
            <span className={`text-sm font-medium hidden sm:block ${step === s.n ? 'text-orange-500' : 'text-gray-400'}`}>{s.label}</span>
            {i < 2 && <div className={`flex-1 h-px mx-1 ${step > s.n ? 'bg-orange-500' : 'bg-gray-200 dark:bg-gray-700'}`} style={{ minWidth: '40px' }} />}
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {/* Step 1: Address */}
          {step === 1 && (
            <div className="card p-5 animate-slide-up">
              <h2 className="font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4"><FiMapPin className="text-orange-500" /> Delivery Address</h2>
              <div className="space-y-3 mb-4">
                {addresses.map(addr => (
                  <label key={addr.id} className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedAddress === addr.id ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/10' : 'border-gray-100 dark:border-gray-700 hover:border-gray-300'}`}>
                    <input type="radio" name="address" checked={selectedAddress === addr.id} onChange={() => setSelectedAddress(addr.id)} className="mt-1 accent-orange-500" />
                    <div>
                      <div className="font-semibold text-sm text-gray-900 dark:text-white">{addr.name} <span className="text-[10px] bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded ml-1">{addr.label}</span></div>
                      <div className="text-xs text-gray-500 mt-0.5">{addr.address_line1}{addr.address_line2 ? ', ' + addr.address_line2 : ''}</div>
                      <div className="text-xs text-gray-500">{addr.city}, {addr.state} - {addr.pincode}</div>
                      <div className="text-xs text-gray-500">📞 {addr.phone}</div>
                    </div>
                  </label>
                ))}
                {addresses.length === 0 && !showNewAddr && (
                  <div className="text-center py-4 text-gray-400">No addresses saved. Add one below.</div>
                )}
              </div>
              {/* Add new address */}
              {!showNewAddr ? (
                <button onClick={() => setShowNewAddr(true)} className="flex items-center gap-2 text-orange-500 font-medium text-sm hover:text-orange-600">
                  <FiPlus /> Add New Address
                </button>
              ) : (
                <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 space-y-3 animate-slide-up">
                  <div className="grid sm:grid-cols-2 gap-3">
                    {[
                      { k: 'name', p: 'Full Name *' }, { k: 'phone', p: 'Phone *' },
                      { k: 'address_line1', p: 'Address Line 1 *' }, { k: 'city', p: 'City *' },
                      { k: 'state', p: 'State *' }, { k: 'pincode', p: 'Pincode *' },
                    ].map(({ k, p }) => (
                      <input key={k} placeholder={p} value={newAddr[k]} onChange={e => setNewAddr(a => ({ ...a, [k]: e.target.value }))}
                        className="input-field py-2.5 text-sm" />
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={saveAddress} disabled={addingAddr} className="btn-primary py-2 text-sm">
                      {addingAddr ? 'Saving...' : 'Save Address'}
                    </button>
                    <button onClick={() => setShowNewAddr(false)} className="btn-secondary py-2 text-sm">Cancel</button>
                  </div>
                </div>
              )}
              <button onClick={() => { if (!selectedAddress) { toast.error('Select an address'); return } setStep(2) }}
                className="w-full btn-primary mt-5 py-3">Continue to Payment</button>
            </div>
          )}

          {/* Step 2: Payment */}
          {step === 2 && (
            <div className="card p-5 animate-slide-up">
              <h2 className="font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4"><FiCreditCard className="text-orange-500" /> Payment Method</h2>
              <div className="space-y-3 mb-5">
                {[
                  { id: 'upi', icon: <FiSmartphone />, label: 'UPI Payment', sub: 'Pay via GPay, PhonePe, Paytm – scan QR code', badge: 'INSTANT' },
                  { id: 'cod', icon: <FiPackage />, label: 'Cash on Delivery', sub: 'Pay with cash when your order arrives', badge: 'NO FEES' },
                ].map(m => (
                  <label key={m.id} className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${paymentMethod === m.id ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/10' : 'border-gray-100 dark:border-gray-700 hover:border-gray-300'}`}>
                    <input type="radio" name="payment" checked={paymentMethod === m.id} onChange={() => setPaymentMethod(m.id)} className="accent-orange-500" />
                    <div className="text-2xl text-orange-500">{m.icon}</div>
                    <div className="flex-1">
                      <div className="font-semibold text-sm text-gray-900 dark:text-white flex items-center gap-2">
                        {m.label} <span className="text-[9px] bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 px-1.5 py-0.5 rounded font-bold">{m.badge}</span>
                      </div>
                      <div className="text-xs text-gray-500">{m.sub}</div>
                    </div>
                  </label>
                ))}
              </div>
              {/* Coupon */}
              <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 mb-5">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-3"><FiTag className="text-orange-500" /> Apply Coupon</h3>
                <div className="flex gap-2">
                  <input value={coupon} onChange={e => setCoupon(e.target.value.toUpperCase())} placeholder="Enter coupon code" className="input-field py-2.5 text-sm flex-1" />
                  <button onClick={applyCoupon} disabled={couponLoading} className="btn-primary text-sm px-4">{couponLoading ? '...' : 'Apply'}</button>
                </div>
                {couponData && <p className="text-green-600 text-xs mt-2 flex items-center gap-1"><FiCheck /> Coupon applied! You save ₹{couponData.discount}</p>}
                <p className="text-xs text-gray-400 mt-1">Try: WELCOME10, SAVE50, RATHI20</p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setStep(1)} className="btn-secondary flex-1 py-3 text-sm">Back</button>
                <button onClick={() => setStep(3)} className="btn-primary flex-1 py-3">Review Order</button>
              </div>
            </div>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <div className="card p-5 animate-slide-up">
              <h2 className="font-bold text-gray-900 dark:text-white mb-4">📦 Review Your Order</h2>
              <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
                {cartItems.map(item => (
                  <div key={item.id} className="flex items-center gap-3">
                    <img src={`/uploads/${item.image}`} alt={item.name} className="w-12 h-12 rounded-lg object-cover bg-gray-100"
                      onError={e => { e.target.src = `https://ui-avatars.com/api/?name=${item.name[0]}&background=FED7AA&color=EA580C` }} />
                    <div className="flex-1"><div className="text-sm font-medium">{item.name}</div><div className="text-xs text-gray-400">Qty: {item.quantity}</div></div>
                    <div className="text-sm font-semibold">₹{(item.selling_price * item.quantity).toFixed(2)}</div>
                  </div>
                ))}
              </div>
              <div className="flex gap-3">
                <button onClick={() => setStep(2)} className="btn-secondary flex-1 py-3 text-sm">Back</button>
                <button onClick={placeOrder} disabled={placing} className="btn-primary flex-1 py-3 flex items-center justify-center gap-2">
                  {placing ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Placing...</> : `Place Order · ₹${total.toFixed(2)}`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Summary sidebar */}
        <div className="card p-5 h-fit">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">Price Breakdown</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-gray-600 dark:text-gray-400"><span>Subtotal</span><span>₹{subtotal.toFixed(2)}</span></div>
            {discount > 0 && <div className="flex justify-between text-green-500"><span>Discount</span><span>-₹{discount.toFixed(2)}</span></div>}
            <div className="flex justify-between text-gray-600 dark:text-gray-400">
              <span>Delivery</span><span className={deliveryCharge === 0 ? 'text-green-500' : ''}>{deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}</span>
            </div>
            <div className="border-t border-gray-100 dark:border-gray-800 pt-3 flex justify-between font-bold text-gray-900 dark:text-white">
              <span>Total</span><span>₹{total.toFixed(2)}</span>
            </div>
          </div>
          <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
            <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">Payment: {paymentMethod === 'upi' ? '📱 UPI' : '💵 Cash on Delivery'}</p>
            {paymentMethod === 'upi' && <p className="text-xs text-gray-500 mt-1">QR code will appear after placing order</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
