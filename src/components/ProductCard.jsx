import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiShoppingCart, FiHeart, FiStar, FiZap } from 'react-icons/fi'
import { useCart } from '../context/CartContext'
import API from '../utils/api'
import toast from 'react-hot-toast'
const BACKEND_URL = (import.meta.env.VITE_API_URL || '/api').replace('/api', '');
const ProductCard = ({ product }) => {
  const { addToCart } = useCart()
  const [wishlisted, setWishlisted] = useState(false)
  const [adding, setAdding] = useState(false)

  const discount = product.mrp > product.selling_price
    ? Math.round(((product.mrp - product.selling_price) / product.mrp) * 100)
    : 0

  const handleAddToCart = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    setAdding(true)
    await addToCart(product.id)
    setAdding(false)
  }

  const handleWishlist = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    try {
      const res = await API.post('/wishlist/toggle', { product_id: product.id })
      setWishlisted(res.data.added)
      toast.success(res.data.message)
    } catch { toast.error('Please login to wishlist') }
  }

  return (
    <Link to={`/products/${product.id}`} className="product-card card block overflow-hidden group">
      {/* Image */}
      <div className="relative aspect-square bg-gradient-to-br from-orange-50 to-amber-50 dark:from-gray-800 dark:to-gray-750 overflow-hidden">
        <img
  src={product.image ? `${BACKEND_URL}/uploads/${product.image}` : ''}
  alt={product.name}
  className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-300"
  onError={e => {
    console.log("Image failed:", e.target.src);
    e.target.style.display = 'none';
  }}
/>
        {discount > 0 && (
          <div className="badge-discount">{discount}% OFF</div>
        )}
        {product.stock < 10 && product.stock > 0 && (
          <div className="absolute top-2 right-2 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            Only {product.stock} left
          </div>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="bg-red-500 text-white text-sm font-bold px-3 py-1 rounded-full">Out of Stock</span>
          </div>
        )}
        {product.is_bestseller ? (
          <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-green-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            <FiZap className="text-xs" /> Bestseller
          </div>
        ) : null}
        {/* Wishlist button */}
        <button onClick={handleWishlist}
          className={`absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 shadow-md ${wishlisted ? 'bg-red-500 text-white' : 'bg-white text-gray-400 hover:text-red-500'}`}>
          <FiHeart className={`text-sm ${wishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Info */}
      <div className="p-3">
        <div className="text-[10px] text-orange-500 font-semibold uppercase tracking-wide mb-0.5">{product.brand}</div>
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white leading-tight mb-1 line-clamp-2 group-hover:text-orange-500 transition-colors">
          {product.name}
        </h3>
        {product.weight && (
          <div className="text-xs text-gray-400 mb-2">{product.weight}</div>
        )}

        {/* Rating */}
        <div className="flex items-center gap-1 mb-2">
          {[...Array(5)].map((_, i) => (
            <FiStar key={i} className={`text-xs ${i < Math.round(product.rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`} style={{ fill: i < Math.round(product.rating) ? 'currentColor' : 'none' }} />
          ))}
          <span className="text-[10px] text-gray-400 ml-0.5">({product.review_count || 0})</span>
        </div>

        {/* Price */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-bold text-gray-900 dark:text-white">₹{product.selling_price}</span>
              {discount > 0 && <span className="text-xs text-gray-400 line-through">₹{product.mrp}</span>}
            </div>
          </div>
          <button
            onClick={handleAddToCart}
            disabled={adding || product.stock === 0}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 ${adding ? 'bg-orange-200 cursor-wait' : product.stock === 0 ? 'bg-gray-200 cursor-not-allowed' : 'bg-orange-500 hover:bg-orange-600 hover:scale-110 active:scale-95'} text-white shadow-sm`}>
            {adding ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <FiShoppingCart className="text-sm" />}
          </button>
        </div>
      </div>
    </Link>
  )
}

export default ProductCard
