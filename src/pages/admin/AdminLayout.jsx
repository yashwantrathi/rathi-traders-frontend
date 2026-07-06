import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useState } from 'react'
import {
  FiGrid, FiPackage, FiShoppingBag, FiUsers, FiTag, FiCreditCard,
  FiLogOut, FiMenu, FiX, FiChevronRight, FiSettings
} from 'react-icons/fi'
import { HiOutlineShoppingBag } from 'react-icons/hi'

const MENU = [
  { to: '/admin', icon: <FiGrid />, label: 'Dashboard' },
  { to: '/admin/products', icon: <FiPackage />, label: 'Products' },
  { to: '/admin/orders', icon: <FiShoppingBag />, label: 'Orders' },
  { to: '/admin/customers', icon: <FiUsers />, label: 'Customers' },
  { to: '/admin/categories', icon: <FiTag />, label: 'Categories' },
  { to: '/admin/payments', icon: <FiCreditCard />, label: 'Payments' },
]

export default function AdminLayout() {
  const { admin, logout } = useAuth()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const handleLogout = () => { logout(); navigate('/') }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a15] flex">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-60' : 'w-16'} bg-[#0f0f1a] flex flex-col transition-all duration-300 fixed h-full z-40 shadow-2xl`}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-gray-800">
          <div className="w-9 h-9 bg-orange-500 rounded-xl flex items-center justify-center flex-shrink-0">
            <HiOutlineShoppingBag className="text-white text-lg" />
          </div>
          {sidebarOpen && <div className="overflow-hidden"><div className="text-white font-bold text-sm leading-none">Rathi Traders</div><div className="text-orange-400 text-[10px] mt-0.5">Admin Panel</div></div>}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-2 space-y-1">
          {MENU.map(item => {
            const active = pathname === item.to || (item.to !== '/admin' && pathname.startsWith(item.to))
            return (
              <Link key={item.to} to={item.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${active ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/30' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
                <span className="text-xl flex-shrink-0">{item.icon}</span>
                {sidebarOpen && <span className="text-sm font-medium">{item.label}</span>}
                {sidebarOpen && active && <FiChevronRight className="ml-auto text-sm" />}
              </Link>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-gray-800">
          {sidebarOpen && (
            <div className="flex items-center gap-2 px-2 py-2 mb-2">
              <div className="w-8 h-8 bg-orange-500/20 rounded-lg flex items-center justify-center text-orange-400 font-bold text-sm">{admin?.name?.[0]}</div>
              <div className="overflow-hidden"><div className="text-white text-xs font-medium truncate">{admin?.name}</div><div className="text-gray-500 text-[10px]">{admin?.role}</div></div>
            </div>
          )}
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:bg-red-900/20 hover:text-red-400 transition-colors">
            <FiLogOut className="text-xl flex-shrink-0" />
            {sidebarOpen && <span className="text-sm">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className={`flex-1 ${sidebarOpen ? 'ml-60' : 'ml-16'} transition-all duration-300`}>
        {/* Top bar */}
        <header className="h-14 bg-white dark:bg-[#0f0f1a] border-b border-gray-100 dark:border-gray-800 flex items-center px-6 gap-4 sticky top-0 z-30">
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors">
            {sidebarOpen ? <FiX className="text-xl" /> : <FiMenu className="text-xl" />}
          </button>
          <div className="flex-1">
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400 capitalize">
              {MENU.find(m => m.to === pathname || (m.to !== '/admin' && pathname.startsWith(m.to)))?.label || 'Admin Panel'}
            </span>
          </div>
          <Link to="/" className="text-xs text-orange-500 font-medium hover:text-orange-600">← View Store</Link>
        </header>
        <main className="p-6"><Outlet /></main>
      </div>
    </div>
  )
}
