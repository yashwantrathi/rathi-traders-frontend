import { createContext, useContext, useState, useEffect } from 'react'
import API from '../utils/api'
import toast from 'react-hot-toast'
import { useAuth } from './AuthContext'

const CartContext = createContext()
export const useCart = () => useContext(CartContext)

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([])
  const [cartCount, setCartCount] = useState(0)
  const [subtotal, setSubtotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const { isAuthenticated } = useAuth()

  useEffect(() => {
    if (isAuthenticated) fetchCart()
    else { setCartItems([]); setCartCount(0); setSubtotal(0) }
  }, [isAuthenticated])

  const fetchCart = async () => {
    try {
      setLoading(true)
      const res = await API.get('/cart')
      setCartItems(res.data.items || [])
      setCartCount(res.data.count || 0)
      setSubtotal(parseFloat(res.data.subtotal || 0))
    } catch (err) {
      console.error('Cart fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  const addToCart = async (product_id, quantity = 1) => {
    if (!isAuthenticated) { toast.error('Please login to add items to cart'); return false }
    try {
      await API.post('/cart/add', { product_id, quantity })
      await fetchCart()
      toast.success('Added to cart! 🛒')
      return true
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart')
      return false
    }
  }

  const updateQuantity = async (cartId, quantity) => {
    try {
      await API.put(`/cart/${cartId}`, { quantity })
      await fetchCart()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update')
    }
  }

  const removeFromCart = async (cartId) => {
    try {
      await API.delete(`/cart/${cartId}`)
      await fetchCart()
      toast.success('Item removed')
    } catch (err) {
      toast.error('Failed to remove item')
    }
  }

  const clearCart = async () => {
    try {
      await API.delete('/cart/clear')
      setCartItems([])
      setCartCount(0)
      setSubtotal(0)
    } catch (err) {
      console.error('Clear cart error:', err)
    }
  }

  return (
    <CartContext.Provider value={{ cartItems, cartCount, subtotal, loading, fetchCart, addToCart, updateQuantity, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  )
}
