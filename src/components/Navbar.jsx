import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import API from '../utils/api'
import {
  FiShoppingCart, FiSearch, FiUser, FiMenu, FiX, FiHeart,
  FiPackage, FiLogOut, FiSettings, FiSun, FiMoon, FiChevronDown
} from 'react-icons/fi'
import { HiOutlineShoppingBag } from 'react-icons/hi'

const Navbar = () => {
  const { customer, logout, isAuthenticated } = useAuth()
  const { cartCount } = useCart()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('darkMode') === 'true')
  const [scrolled, setScrolled] = useState(false)
  const searchRef = useRef(null)
  const userMenuRef = useRef(null)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
    localStorage.setItem('darkMode', darkMode)
  }, [darkMode])

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    setUserMenuOpen(false)
  }, [location])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowSuggestions(false)
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenuOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSearch = async (q) => {
    setSearchQuery(q)
    if (q.length < 2) { setSuggestions([]); setShowSuggestions(false); return }
    try {
      const res = await API.get(`/products/search?q=${q}`)
      setSuggestions(res.data.suggestions || [])
      setShowSuggestions(true)
    } catch { setSuggestions([]) }
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`)
      setShowSuggestions(false)
    }
  }

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/products', label: 'Products' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ]

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/95 dark:bg-[#0f0f1a]/95 backdrop-blur-md shadow-lg' : 'bg-white dark:bg-[#0f0f1a]'} border-b border-gray-100 dark:border-gray-800`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Top bar */}
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/30 group-hover:scale-110 transition-transform">
              <HiOutlineShoppingBag className="text-white text-xl" />
            </div>
            <div>
              <div className="text-lg font-black text-gradient leading-none">Rathi Traders</div>
              <div className="text-[9px] text-gray-500 dark:text-gray-400 font-medium tracking-widest uppercase">Kirana Store</div>
            </div>
          </Link>

          {/* Search bar - desktop */}
          <div ref={searchRef} className="hidden md:flex flex-1 max-w-xl mx-6 relative">
            <form onSubmit={handleSearchSubmit} className="w-full">
              <div className="relative">
                <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
                <input
                  type="text"
                  placeholder="Search groceries, brands..."
                  value={searchQuery}
                  onChange={e => handleSearch(e.target.value)}
                  onFocus={() => suggestions.length && setShowSuggestions(true)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                />
              </div>
            </form>
            {/* Search Suggestions */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full mt-2 left-0 right-0 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-100 dark:border-gray-700 z-50 overflow-hidden animate-slide-up">
                {suggestions.map(s => (
                  <button key={s.id} onClick={() => { navigate(`/products/${s.id}`); setShowSuggestions(false); setSearchQuery('') }}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors text-left">
                    <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-lg flex-shrink-0 flex items-center justify-center">
                      <FiPackage className="text-gray-400" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900 dark:text-white">{s.name}</div>
                      <div className="text-xs text-gray-500">₹{s.selling_price} · {s.brand}</div>
                    </div>
                  </button>
                ))}
                <button onClick={handleSearchSubmit} className="w-full px-4 py-2 bg-orange-50 dark:bg-orange-900/20 text-orange-600 text-sm font-medium hover:bg-orange-100 transition-colors">
                  View all results for "{searchQuery}"
                </button>
              </div>
            )}
          </div>

          {/* Right icons */}
          <div className="flex items-center gap-1.5">
            {/* Dark mode */}
            <button onClick={() => setDarkMode(!darkMode)} className="w-9 h-9 rounded-xl flex items-center justify-center text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              {darkMode ? <FiSun className="text-lg text-orange-400" /> : <FiMoon className="text-lg" />}
            </button>

            {/* Wishlist */}
            {isAuthenticated && (
              <Link to="/wishlist" className="w-9 h-9 rounded-xl flex items-center justify-center text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <FiHeart className="text-lg" />
              </Link>
            )}

            {/* Cart */}
            <Link to="/cart" className="relative w-9 h-9 rounded-xl flex items-center justify-center text-gray-700 dark:text-gray-200 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors">
              <FiShoppingCart className="text-xl" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-orange-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center animate-bounce-in">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </Link>

            {/* User menu */}
            {isAuthenticated ? (
              <div ref={userMenuRef} className="relative">
                <button onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-500 text-white text-sm font-medium hover:bg-orange-600 transition-colors">
                  <FiUser className="text-base" />
                  <span className="hidden sm:block max-w-20 truncate">{customer?.name?.split(' ')[0]}</span>
                  <FiChevronDown className={`text-xs transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden animate-slide-up z-50">
                    <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
                      <div className="font-semibold text-gray-900 dark:text-white">{customer?.name}</div>
                      <div className="text-xs text-gray-500 truncate">{customer?.email}</div>
                    </div>
                    {[
                      { to: '/profile', icon: <FiUser />, label: 'My Profile' },
                      { to: '/orders', icon: <FiPackage />, label: 'My Orders' },
                      { to: '/wishlist', icon: <FiHeart />, label: 'Wishlist' },
                    ].map(item => (
                      <Link key={item.to} to={item.to} className="flex items-center gap-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-orange-50 dark:hover:bg-orange-900/20 hover:text-orange-600 transition-colors text-sm">
                        <span className="text-base">{item.icon}</span>{item.label}
                      </Link>
                    ))}
                    <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors text-sm border-t border-gray-100 dark:border-gray-700">
                      <FiLogOut className="text-base" /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-500 text-white text-sm font-semibold hover:bg-orange-600 transition-colors">
                <FiUser className="text-base" /> Login
              </Link>
            )}

            {/* Mobile menu */}
            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden w-9 h-9 rounded-xl flex items-center justify-center text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ml-1">
              {menuOpen ? <FiX className="text-xl" /> : <FiMenu className="text-xl" />}
            </button>
          </div>
        </div>

        {/* Nav links - desktop */}
        <div className="hidden md:flex items-center gap-6 pb-2">
          {navLinks.map(link => (
            <Link key={link.to} to={link.to}
              className={`text-sm font-medium pb-1 border-b-2 transition-all duration-200 ${location.pathname === link.to ? 'text-orange-500 border-orange-500' : 'text-gray-600 dark:text-gray-300 border-transparent hover:text-orange-500'}`}>
              {link.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-[#0f0f1a] animate-slide-up">
          <div className="px-4 py-3">
            <form onSubmit={handleSearchSubmit} className="mb-3">
              <div className="relative">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="text" placeholder="Search products..." value={searchQuery} onChange={e => handleSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500" />
              </div>
            </form>
            {navLinks.map(link => (
              <Link key={link.to} to={link.to} className={`block py-2.5 text-sm font-medium border-b border-gray-50 dark:border-gray-800 ${location.pathname === link.to ? 'text-orange-500' : 'text-gray-700 dark:text-gray-300'}`}>
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  )
}

export default Navbar
