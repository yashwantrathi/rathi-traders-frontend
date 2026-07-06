import { createContext, useContext, useState, useEffect } from 'react'
import API from '../utils/api'
import toast from 'react-hot-toast'

const AuthContext = createContext()

export const useAuth = () => useContext(AuthContext)

export const AuthProvider = ({ children }) => {
  const [customer, setCustomer] = useState(null)
  const [admin, setAdmin] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    const savedCustomer = localStorage.getItem('customer')
    const savedAdmin = localStorage.getItem('admin')
    if (token && savedCustomer) setCustomer(JSON.parse(savedCustomer))
    if (token && savedAdmin) setAdmin(JSON.parse(savedAdmin))
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    const res = await API.post('/auth/login', { email, password })
    localStorage.setItem('token', res.data.token)
    localStorage.setItem('customer', JSON.stringify(res.data.customer))
    localStorage.removeItem('admin')
    setCustomer(res.data.customer)
    setAdmin(null)
    return res.data
  }

  const adminLogin = async (email, password) => {
    const res = await API.post('/auth/admin/login', { email, password })
    localStorage.setItem('token', res.data.token)
    localStorage.setItem('admin', JSON.stringify(res.data.admin))
    localStorage.removeItem('customer')
    setAdmin(res.data.admin)
    setCustomer(null)
    return res.data
  }

  const register = async (name, email, phone, password) => {
    const res = await API.post('/auth/register', { name, email, phone, password })
    localStorage.setItem('token', res.data.token)
    localStorage.setItem('customer', JSON.stringify(res.data.customer))
    setCustomer(res.data.customer)
    return res.data
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('customer')
    localStorage.removeItem('admin')
    setCustomer(null)
    setAdmin(null)
    toast.success('Logged out successfully')
  }

  const updateCustomer = (data) => {
    const updated = { ...customer, ...data }
    setCustomer(updated)
    localStorage.setItem('customer', JSON.stringify(updated))
  }

  return (
    <AuthContext.Provider value={{ customer, admin, loading, login, adminLogin, register, logout, updateCustomer, isAuthenticated: !!customer, isAdmin: !!admin }}>
      {children}
    </AuthContext.Provider>
  )
}
