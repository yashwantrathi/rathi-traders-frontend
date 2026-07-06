import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import API from '../utils/api'
import { useCart } from '../context/CartContext'
import { FiTrash2, FiShoppingCart, FiHeart } from 'react-icons/fi'
import toast from 'react-hot-toast'

export default function Wishlist() {
  const [wishlist, setWishlist] = useState([])
  const [loading, setLoading] = useState(true)
  const { addToCart } = useCart()

  useEffect(() => { fetchWishlist() }, [])

  const fetchWishlist = async () => {
    try { const res = await API.get('/wishlist'); setWishlist(res.data.wishlist || []) }
    catch {} finally { setLoading(false) }
  }

  const remove = async (id) => {
    try { await API.delete(`/wishlist/${id}`); setWishlist(w => w.filter(i => i.id !== id)); toast.success('Removed from wishlist') } catch {}
  }

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 py-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
      {[...Array(8)].map((_, i) => <div key={i} className="card p-3 animate-pulse"><div className="aspect-square shimmer-bg rounded-xl mb-3" /><div className="h-4 shimmer-bg rounded mb-2" /></div>)}
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2"><FiHeart className="text-red-500" /> My Wishlist <span className="text-base font-normal text-gray-500">({wishlist.length})</span></h1>
      {wishlist.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">💝</div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Your wishlist is empty</h3>
          <p className="text-gray-500 mb-6">Save items you love for later</p>
          <Link to="/products" className="btn-primary">Browse Products</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {wishlist.map(item => (
            <div key={item.id} className="card overflow-hidden group">
              <Link to={`/products/${item.product_id}`} className="block">
                <div className="aspect-square bg-gray-50 dark:bg-gray-800 relative overflow-hidden">
                  <img src={`/uploads/${item.image}`} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    onError={e => { e.target.src = `https://ui-avatars.com/api/?name=${item.name[0]}&background=FED7AA&color=EA580C` }} />
                </div>
              </Link>
              <div className="p-3">
                <div className="text-xs text-orange-500 font-medium">{item.brand}</div>
                <Link to={`/products/${item.product_id}`} className="text-sm font-semibold text-gray-900 dark:text-white line-clamp-2 hover:text-orange-500 transition-colors">{item.name}</Link>
                <div className="flex items-center justify-between mt-2">
                  <span className="font-bold text-gray-900 dark:text-white">₹{item.selling_price}</span>
                  <div className="flex gap-1">
                    <button onClick={() => addToCart(item.product_id)} className="w-8 h-8 bg-orange-500 text-white rounded-lg flex items-center justify-center hover:bg-orange-600 transition-colors"><FiShoppingCart className="text-xs" /></button>
                    <button onClick={() => remove(item.id)} className="w-8 h-8 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-lg flex items-center justify-center hover:bg-red-100 transition-colors"><FiTrash2 className="text-xs" /></button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
