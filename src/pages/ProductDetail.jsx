import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import API from '../utils/api'
import { useCart } from '../context/CartContext'
import toast from 'react-hot-toast'
import { FiShoppingCart, FiHeart, FiStar, FiArrowLeft, FiPackage, FiShield, FiTruck, FiPlus, FiMinus } from 'react-icons/fi'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [qty, setQty] = useState(1)
  const [wishlisted, setWishlisted] = useState(false)
  const [activeTab, setActiveTab] = useState('description')

  useEffect(() => { fetchProduct() }, [id])

  const fetchProduct = async () => {
    setLoading(true)
    try {
      const res = await API.get(`/products/${id}`)
      setProduct(res.data.product)
    } catch { toast.error('Product not found'); navigate('/products') }
    finally { setLoading(false) }
  }

  const handleAddToCart = async () => {
    const ok = await addToCart(product.id, qty)
    if (ok) toast.success(`${qty}x ${product.name} added to cart! 🛒`)
  }

  const handleWishlist = async () => {
    try {
      const res = await API.post('/wishlist/toggle', { product_id: product.id })
      setWishlisted(res.data.added)
      toast.success(res.data.message)
    } catch { toast.error('Please login') }
  }

  const discount = product ? Math.round(((product.mrp - product.selling_price) / product.mrp) * 100) : 0

  if (loading) return (
    <div className="max-w-5xl mx-auto px-4 py-8 animate-pulse">
      <div className="grid md:grid-cols-2 gap-8">
        <div className="aspect-square shimmer-bg rounded-2xl" />
        <div className="space-y-4"><div className="h-8 shimmer-bg rounded w-3/4" /><div className="h-5 shimmer-bg rounded w-1/2" /><div className="h-10 shimmer-bg rounded w-1/3" /></div>
      </div>
    </div>
  )

  if (!product) return null

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 animate-fade-in">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-orange-500 transition-colors mb-6 text-sm font-medium">
        <FiArrowLeft /> Back
      </button>

      <div className="grid md:grid-cols-2 gap-8 mb-8">
        {/* Image */}
        <div className="relative">
          <div className="aspect-square bg-gradient-to-br from-orange-50 to-amber-50 dark:from-gray-800 dark:to-gray-750 rounded-2xl overflow-hidden">
            <img src={product.image ? `/uploads/${product.image}` : ''} alt={product.name}
              className="w-full h-full object-contain p-4"
              onError={e => { e.target.style.display = 'none' }} />
          </div>
          {discount > 0 && <div className="absolute top-4 left-4 bg-red-500 text-white text-sm font-bold px-3 py-1 rounded-full">{discount}% OFF</div>}
          {product.is_featured ? <div className="absolute top-4 right-4 bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full">⭐ Featured</div> : null}
        </div>

        {/* Info */}
        <div>
          <div className="text-sm text-orange-500 font-semibold mb-1">{product.brand}</div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{product.name}</h1>
          {product.weight && <div className="text-sm text-gray-500 mb-3">Weight: {product.weight}</div>}

          {/* Rating */}
          <div className="flex items-center gap-2 mb-4">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <FiStar key={i} className={`text-base ${i < Math.round(product.rating) ? 'text-amber-400' : 'text-gray-300'}`} style={{ fill: i < Math.round(product.rating) ? 'currentColor' : 'none' }} />
              ))}
            </div>
            <span className="text-sm text-gray-500">{product.rating} ({product.review_count} reviews)</span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3 mb-2">
            <span className="text-3xl font-black text-gray-900 dark:text-white">₹{product.selling_price}</span>
            {discount > 0 && <span className="text-lg text-gray-400 line-through">₹{product.mrp}</span>}
            {discount > 0 && <span className="text-green-500 font-semibold text-sm">Save ₹{(product.mrp - product.selling_price).toFixed(2)}</span>}
          </div>
          {product.gst_percent > 0 && <p className="text-xs text-gray-400 mb-4">Inclusive of {product.gst_percent}% GST</p>}

          {/* Stock */}
          <div className={`inline-flex items-center gap-1.5 text-sm font-medium px-3 py-1 rounded-full mb-5 ${product.stock > 10 ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : product.stock > 0 ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' : 'bg-red-100 text-red-700'}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${product.stock > 10 ? 'bg-green-500' : product.stock > 0 ? 'bg-amber-500' : 'bg-red-500'}`} />
            {product.stock > 10 ? 'In Stock' : product.stock > 0 ? `Only ${product.stock} left!` : 'Out of Stock'}
          </div>

          {/* Qty + Add to cart */}
          {product.stock > 0 && (
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center gap-2 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
                <button onClick={() => setQty(q => Math.max(1, q - 1))} className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                  <FiMinus />
                </button>
                <span className="w-8 text-center font-semibold">{qty}</span>
                <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                  <FiPlus />
                </button>
              </div>
              <button onClick={handleAddToCart} className="flex-1 btn-primary flex items-center justify-center gap-2 py-3">
                <FiShoppingCart /> Add to Cart
              </button>
              <button onClick={handleWishlist} className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-all ${wishlisted ? 'bg-red-500 text-white border-red-500' : 'border-gray-200 dark:border-gray-700 hover:border-red-400 hover:text-red-500'}`}>
                <FiHeart className={wishlisted ? 'fill-current' : ''} />
              </button>
            </div>
          )}

          {/* Features */}
          <div className="grid grid-cols-3 gap-3 mt-6">
            {[
              { icon: <FiTruck className="text-orange-500" />, label: 'Fast Delivery' },
              { icon: <FiShield className="text-green-500" />, label: '100% Genuine' },
              { icon: <FiPackage className="text-blue-500" />, label: 'Secure Pack' },
            ].map(f => (
              <div key={f.label} className="flex flex-col items-center gap-1 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl text-center">
                <div className="text-xl">{f.icon}</div>
                <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">{f.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="card">
        <div className="flex border-b border-gray-100 dark:border-gray-800">
          {['description', 'details', 'reviews'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 text-sm font-semibold capitalize transition-colors ${activeTab === tab ? 'text-orange-500 border-b-2 border-orange-500' : 'text-gray-500 hover:text-gray-700'}`}>
              {tab}
            </button>
          ))}
        </div>
        <div className="p-6">
          {activeTab === 'description' && (
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{product.description || 'No description available.'}</p>
          )}
          {activeTab === 'details' && (
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                ['Brand', product.brand],
                ['Category', product.category_name],
                ['Unit', product.unit],
                ['Weight', product.weight],
                ['Barcode', product.barcode],
                ['GST', `${product.gst_percent}%`],
                ['MRP', `₹${product.mrp}`],
                ['Manufacture Date', product.manufacture_date],
                ['Expiry Date', product.expiry_date],
              ].filter(([, v]) => v).map(([label, val]) => (
                <div key={label} className="flex gap-2 py-2 border-b border-gray-50 dark:border-gray-800">
                  <span className="text-sm text-gray-500 w-36 flex-shrink-0">{label}</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">{val}</span>
                </div>
              ))}
            </div>
          )}
          {activeTab === 'reviews' && (
            <div className="space-y-4">
              {product.reviews?.length === 0 ? (
                <div className="text-center py-8 text-gray-400">No reviews yet. Be the first to review!</div>
              ) : product.reviews?.map(r => (
                <div key={r.id} className="border-b border-gray-50 dark:border-gray-800 pb-4">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="flex">{[...Array(r.rating)].map((_, i) => <FiStar key={i} className="text-amber-400 text-sm" style={{ fill: 'currentColor' }} />)}</div>
                    <span className="font-medium text-sm text-gray-900 dark:text-white">{r.customer_name}</span>
                  </div>
                  {r.title && <div className="font-medium text-sm text-gray-700 dark:text-gray-300 mb-1">{r.title}</div>}
                  <p className="text-sm text-gray-500">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
