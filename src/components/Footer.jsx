import { Link } from 'react-router-dom'
import { FiPhone, FiMail, FiMapPin, FiInstagram, FiFacebook, FiTwitter } from 'react-icons/fi'
import { HiOutlineShoppingBag } from 'react-icons/hi'

const Footer = () => {
  return (
    <footer className="bg-gray-900 dark:bg-[#05050f] text-gray-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
                <HiOutlineShoppingBag className="text-white text-xl" />
              </div>
              <div>
                <div className="text-xl font-black text-white">Rathi Traders</div>
                <div className="text-[10px] text-orange-400 tracking-widest uppercase">Kirana Store</div>
              </div>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              Shorapur's most trusted Kirana store. Founded by Rajaram Rathi. Genuine products at fair prices since decades.
            </p>
            <p className="text-xs text-orange-400 mb-4">📍 Shorapur, Karnataka – 585224</p>
            <div className="flex gap-3">
              {[FiInstagram, FiFacebook, FiTwitter].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 bg-gray-800 hover:bg-orange-500 rounded-lg flex items-center justify-center transition-colors duration-200">
                  <Icon className="text-base" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              {[['/', 'Home'], ['/products', 'Products'], ['/about', 'About Us'], ['/contact', 'Contact'], ['/orders', 'My Orders']].map(([to, label]) => (
                <li key={to}><Link to={to} className="text-sm text-gray-400 hover:text-orange-400 transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-white font-semibold mb-4">Categories</h3>
            <ul className="space-y-2">
              {['Atta & Flour', 'Rice', 'Dal & Pulses', 'Oil & Ghee', 'Masala & Spices', 'Bath Soaps', 'Shampoos', 'Biscuits'].map(cat => (
                <li key={cat}>
                  <Link to={`/products?category=${cat.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-')}`} className="text-sm text-gray-400 hover:text-orange-400 transition-colors">{cat}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-sm text-gray-400">
                <FiMapPin className="text-orange-500 mt-0.5 flex-shrink-0" />
                <span>Rathi Traders, Shorapur, Karnataka – 585224</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-gray-400">
                <FiPhone className="text-orange-500 flex-shrink-0" />
                <span>Rajaram Rathi (Owner)</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-gray-400">
                <FiMail className="text-orange-500 flex-shrink-0" />
                <a href="mailto:rajurathi1981@gmail.com" className="hover:text-orange-400 transition-colors">rajurathi1981@gmail.com</a>
              </li>
            </ul>
            <div className="mt-4 p-3 bg-gray-800 rounded-xl">
              <p className="text-xs text-gray-400 font-medium">⏰ Store Hours</p>
              <p className="text-xs text-gray-300 mt-1">Mon–Sat: 8 AM – 9 PM</p>
              <p className="text-xs text-gray-300">Sun: 9 AM – 7 PM</p>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-500">© {new Date().getFullYear()} Rathi Traders. All rights reserved.</p>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className="bg-green-600 text-white px-2 py-0.5 rounded text-[10px] font-bold">UPI</span>
            <span className="bg-blue-600 text-white px-2 py-0.5 rounded text-[10px] font-bold">COD</span>
            <span className="text-gray-600">Secure Payments</span>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
