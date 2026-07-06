import { useCart } from '../context/CartContext'
import { Link, useNavigate } from 'react-router-dom'
import { FiTrash2, FiPlus, FiMinus, FiShoppingBag, FiArrowRight, FiTag } from 'react-icons/fi'

export default function Cart() {
  const { cartItems, subtotal, updateQuantity, removeFromCart, loading } = useCart()
  const navigate = useNavigate()

  const deliveryCharge = subtotal >= 500 ? 0 : 40
  const total = subtotal + deliveryCharge

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="card p-4 mb-3 flex gap-4 animate-pulse">
          <div className="w-20 h-20 shimmer-bg rounded-xl" />
          <div className="flex-1 space-y-2"><div className="h-4 shimmer-bg rounded" /><div className="h-4 shimmer-bg rounded w-2/3" /></div>
        </div>
      ))}
    </div>
  )

  if (cartItems.length === 0) return (
    <div className="max-w-4xl mx-auto px-4 py-20 text-center animate-fade-in">
      <div className="text-7xl mb-4">🛒</div>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Your cart is empty</h2>
      <p className="text-gray-500 mb-6">Looks like you haven't added anything yet.</p>
      <Link to="/products" className="btn-primary">Start Shopping</Link>
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        🛒 My Cart <span className="text-base font-normal text-gray-500">({cartItems.length} items)</span>
      </h1>
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-3">
          {cartItems.map(item => (
            <div key={item.id} className="card p-4 flex gap-4 group">
              <Link to={`/products/${item.product_id}`} className="w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800">
                <img src={`/uploads/${item.image}`} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  onError={e => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&background=FED7AA&color=EA580C&size=80` }} />
              </Link>
              <div className="flex-1 min-w-0">
                <div className="text-xs text-orange-500 font-medium">{item.brand}</div>
                <Link to={`/products/${item.product_id}`} className="text-sm font-semibold text-gray-900 dark:text-white hover:text-orange-500 line-clamp-2">{item.name}</Link>
                {item.unit && <div className="text-xs text-gray-400 mt-0.5">{item.unit}</div>}
                <div className="flex items-center justify-between mt-2">
                  {/* Qty */}
                  <div className="flex items-center border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <FiMinus className="text-sm" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)} disabled={item.quantity >= item.stock}
                      className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-40">
                      <FiPlus className="text-sm" />
                    </button>
                  </div>
                  {/* Price + Remove */}
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="font-bold text-gray-900 dark:text-white">₹{(item.selling_price * item.quantity).toFixed(2)}</div>
                      {item.mrp > item.selling_price && <div className="text-xs text-gray-400 line-through">₹{(item.mrp * item.quantity).toFixed(2)}</div>}
                    </div>
                    <button onClick={() => removeFromCart(item.id)} className="text-gray-400 hover:text-red-500 transition-colors p-1">
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="space-y-4">
          <div className="card p-5">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">Order Summary</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Subtotal ({cartItems.length} items)</span><span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Delivery</span>
                <span className={deliveryCharge === 0 ? 'text-green-500 font-medium' : ''}>{deliveryCharge === 0 ? 'FREE' : `₹${deliveryCharge}`}</span>
              </div>
              {subtotal < 500 && <p className="text-xs text-amber-500 bg-amber-50 dark:bg-amber-900/20 p-2 rounded-lg">Add ₹{(500 - subtotal).toFixed(2)} more for free delivery!</p>}
              <div className="border-t border-gray-100 dark:border-gray-800 pt-3 flex justify-between font-bold text-gray-900 dark:text-white text-base">
                <span>Total</span><span>₹{total.toFixed(2)}</span>
              </div>
            </div>
            <button onClick={() => navigate('/checkout')} className="w-full btn-primary mt-4 flex items-center justify-center gap-2 py-3">
              Proceed to Checkout <FiArrowRight />
            </button>
          </div>
          {/* Coupon hint */}
          <div className="card p-4 flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
            <FiTag className="text-orange-500 flex-shrink-0" />
            <span>Apply coupons at checkout. Use <strong className="text-orange-500">WELCOME10</strong> for 10% off!</span>
          </div>
        </div>
      </div>
    </div>
  )
}
