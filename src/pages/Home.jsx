import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API from '../utils/api'
import ProductCard from '../components/ProductCard'
import { FiArrowRight, FiTruck, FiShield, FiTag, FiClock, FiStar, FiChevronRight } from 'react-icons/fi'

const LoadingSkeleton = () => (
  <div className="card p-3 animate-pulse">
    <div className="aspect-square shimmer-bg rounded-xl mb-3" />
    <div className="h-3 shimmer-bg rounded mb-2" />
    <div className="h-3 shimmer-bg rounded w-2/3 mb-2" />
    <div className="h-5 shimmer-bg rounded w-1/2" />
  </div>
)

const HERO_SLIDES = [
  { bg: 'from-orange-600 via-orange-500 to-amber-400', title: 'Fresh Groceries', sub: 'Delivered to Your Doorstep', emoji: '🌾', tag: 'Shop Now →' },
  { bg: 'from-purple-700 via-purple-600 to-pink-500', title: 'Top Quality Brands', sub: 'MDH, Tata, Amul & 50+ more', emoji: '🏆', tag: 'Explore →' },
  { bg: 'from-green-700 via-green-600 to-teal-500', title: 'Special Offers Today', sub: 'Save up to 30% on essentials', emoji: '🎁', tag: 'View Deals →' },
]

export default function Home() {
  const [featured, setFeatured] = useState([])
  const [bestsellers, setBestsellers] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [heroSlide, setHeroSlide] = useState(0)
  const navigate = useNavigate()

  useEffect(() => {
    fetchData()
    const interval = setInterval(() => setHeroSlide(s => (s + 1) % HERO_SLIDES.length), 4000)
    return () => clearInterval(interval)
  }, [])

  const fetchData = async () => {
    try {
      const [featuredRes, bestRes, catRes] = await Promise.all([
        API.get('/products/featured'),
        API.get('/products/bestsellers'),
        API.get('/categories'),
      ])
      setFeatured(featuredRes.data.products || [])
      setBestsellers(bestRes.data.products || [])
      setCategories((catRes.data.categories || []).slice(0, 12))
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const slide = HERO_SLIDES[heroSlide]

  return (
    <div className="animate-fade-in">
      {/* HERO */}
      <section className={`bg-gradient-to-br ${slide.bg} text-white py-16 md:py-24 transition-all duration-1000 relative overflow-hidden`}>
        <div className="absolute inset-0 opacity-10">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="absolute rounded-full bg-white animate-float" style={{ width: `${60 + i * 30}px`, height: `${60 + i * 30}px`, left: `${10 + i * 15}%`, top: `${5 + i * 10}%`, animationDelay: `${i * 0.5}s` }} />
          ))}
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-1.5 text-sm font-medium mb-4">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              Now delivering across your area!
            </div>
            <div className="text-7xl mb-4">{slide.emoji}</div>
            <h1 className="text-4xl md:text-6xl font-black leading-tight mb-4">{slide.title}</h1>
            <p className="text-xl md:text-2xl text-white/80 mb-8">{slide.sub}</p>
            <div className="flex flex-wrap gap-4">
              <button onClick={() => navigate('/products')} className="bg-white text-orange-600 font-bold px-8 py-3.5 rounded-2xl hover:shadow-2xl hover:scale-105 transition-all duration-200 text-lg">
                {slide.tag}
              </button>
              <button onClick={() => navigate('/contact')} className="bg-white/20 backdrop-blur border border-white/30 text-white font-semibold px-6 py-3.5 rounded-2xl hover:bg-white/30 transition-all">
                Contact Us
              </button>
            </div>
          </div>
        </div>
        {/* Slide dots */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
          {HERO_SLIDES.map((_, i) => (
            <button key={i} onClick={() => setHeroSlide(i)} className={`w-2 h-2 rounded-full transition-all ${i === heroSlide ? 'bg-white w-6' : 'bg-white/40'}`} />
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-6 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { icon: <FiTruck className="text-2xl text-orange-500" />, title: 'Fast Delivery', sub: 'Same day delivery' },
            { icon: <FiShield className="text-2xl text-green-500" />, title: '100% Genuine', sub: 'Authentic products' },
            { icon: <FiTag className="text-2xl text-blue-500" />, title: 'Best Prices', sub: 'Market-best rates' },
            { icon: <FiClock className="text-2xl text-purple-500" />, title: 'Open Daily', sub: '8AM – 9PM store' },
          ].map(item => (
            <div key={item.title} className="card p-4 flex items-center gap-3 hover:shadow-lg transition-shadow">
              <div className="flex-shrink-0">{item.icon}</div>
              <div>
                <div className="font-semibold text-sm text-gray-900 dark:text-white">{item.title}</div>
                <div className="text-xs text-gray-500">{item.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="section-title">Shop by Category</h2>
            <p className="text-gray-500 text-sm mt-1">Everything your kitchen needs</p>
          </div>
          <Link to="/products" className="flex items-center gap-1 text-orange-500 font-medium text-sm hover:gap-2 transition-all">
            View All <FiArrowRight />
          </Link>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-6 gap-3">
          {loading ? [...Array(12)].map((_, i) => (
            <div key={i} className="card p-4 animate-pulse flex flex-col items-center gap-2">
              <div className="w-12 h-12 shimmer-bg rounded-full" />
              <div className="h-3 shimmer-bg rounded w-14" />
            </div>
          )) : categories.map(cat => (
            <Link key={cat.id} to={`/products?category=${cat.slug}`}
              className="card p-4 flex flex-col items-center gap-2 hover:border-orange-300 hover:-translate-y-1 transition-all duration-200 cursor-pointer group border border-transparent">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-sm group-hover:scale-110 transition-transform" style={{ background: `${cat.color}15` }}>
                {cat.icon || '📦'}
              </div>
              <div className="text-center">
                <div className="text-xs font-semibold text-gray-900 dark:text-gray-100 leading-tight">{cat.name}</div>
                <div className="text-[10px] text-gray-400">{cat.product_count} items</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="bg-gradient-to-b from-orange-50 to-white dark:from-gray-900/50 dark:to-transparent py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="section-title">⭐ Featured Products</h2>
              <p className="text-gray-500 text-sm mt-1">Hand-picked by our team</p>
            </div>
            <Link to="/products?featured=true" className="btn-secondary text-sm py-2 px-4">
              View All <FiChevronRight className="inline" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {loading ? [...Array(10)].map((_, i) => <LoadingSkeleton key={i} />) : featured.slice(0, 10).map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </section>

      {/* BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-gradient-to-r from-orange-500 to-amber-500 rounded-2xl p-8 text-white relative overflow-hidden">
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-7xl opacity-30">🌾</div>
            <div className="relative">
              <div className="text-xs font-bold uppercase tracking-widest mb-2 bg-white/20 w-fit px-2 py-0.5 rounded">DAILY ESSENTIALS</div>
              <h3 className="text-2xl font-black mb-1">Atta, Rice & Dal</h3>
              <p className="text-white/80 text-sm mb-4">Bulk buys at the best prices</p>
              <Link to="/products?category=atta-flour" className="bg-white text-orange-600 font-bold px-5 py-2 rounded-xl text-sm hover:shadow-lg transition-all">Shop Now</Link>
            </div>
          </div>
          <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl p-8 text-white relative overflow-hidden">
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-7xl opacity-30">🧴</div>
            <div className="relative">
              <div className="text-xs font-bold uppercase tracking-widest mb-2 bg-white/20 w-fit px-2 py-0.5 rounded">PERSONAL CARE</div>
              <h3 className="text-2xl font-black mb-1">Soaps & Shampoos</h3>
              <p className="text-white/80 text-sm mb-4">Top brands at great prices</p>
              <Link to="/products?category=bath-soaps" className="bg-white text-purple-600 font-bold px-5 py-2 rounded-xl text-sm hover:shadow-lg transition-all">Shop Now</Link>
            </div>
          </div>
        </div>
      </section>

      {/* BESTSELLERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="section-title">🔥 Bestsellers</h2>
            <p className="text-gray-500 text-sm mt-1">What everyone is buying</p>
          </div>
          <Link to="/products?bestseller=true" className="btn-secondary text-sm py-2 px-4">
            See All <FiChevronRight className="inline" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {loading ? [...Array(10)].map((_, i) => <LoadingSkeleton key={i} />) : bestsellers.slice(0, 10).map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* REVIEWS */}
      <section className="bg-gray-50 dark:bg-gray-900/30 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="section-title text-center mb-2">What Our Customers Say</h2>
          <p className="text-gray-500 text-sm text-center mb-8">Trusted by thousands of households</p>
          <div className="grid md:grid-cols-3 gap-5">
            {[
              { name: 'Priya Sharma', text: 'Amazing quality products and superfast delivery! Rathi Traders is my go-to store now.', rating: 5, city: 'Pune' },
              { name: 'Rajesh Patel', text: 'Great prices and authentic brands. The UPI payment is so smooth!', rating: 5, city: 'Mumbai' },
              { name: 'Anita Verma', text: 'Best kirana store experience online. Fresh products and honest pricing!', rating: 5, city: 'Nashik' },
            ].map(r => (
              <div key={r.name} className="card p-6">
                <div className="flex items-center gap-1 mb-3">
                  {[...Array(r.rating)].map((_, i) => <FiStar key={i} className="text-amber-400 fill-amber-400 text-sm" style={{ fill: 'currentColor' }} />)}
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-sm italic mb-4">"{r.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center text-orange-600 font-bold text-sm">{r.name[0]}</div>
                  <div>
                    <div className="font-semibold text-sm text-gray-900 dark:text-white">{r.name}</div>
                    <div className="text-xs text-gray-400">{r.city}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
