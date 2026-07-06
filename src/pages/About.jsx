import { Link } from 'react-router-dom'
import { FiHeart, FiUsers, FiPackage, FiAward, FiArrowRight } from 'react-icons/fi'

export default function About() {
  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="bg-gradient-to-br from-orange-500 to-amber-500 text-white py-20 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          {[...Array(4)].map((_, i) => <div key={i} className="absolute rounded-full bg-white animate-float" style={{ width: `${80 + i * 40}px`, height: `${80 + i * 40}px`, left: `${15 + i * 20}%`, top: `${5 + i * 20}%`, animationDelay: `${i * 0.5}s` }} />)}
        </div>
        <div className="relative text-center text-white p-8">
          <div className="text-6xl mb-4">🏪</div>
          <h1 className="text-4xl md:text-5xl font-black mb-4">About Rathi Traders</h1>
          <p className="text-xl text-white/85 leading-relaxed">Shorapur's most trusted Kirana store — serving families with quality and honesty since decades.</p>
          <p className="text-white/70 text-sm mt-2">📍 Shorapur, Karnataka 585224</p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        {/* Story */}
        <div className="grid md:grid-cols-2 gap-10 mb-14 items-center">
          <div>
            <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-4">Our Story</h2>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
              Rathi Traders was founded by <strong className="text-gray-900 dark:text-white">Rajaram Rathi</strong> in Shorapur, Karnataka with a simple goal: provide fresh, genuine products at honest prices. Over the years, we have grown into the most trusted Kirana shop in our community.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
              Now, we bring the same trust and quality online — so you can shop from the comfort of your home. Every product is carefully sourced from authorized distributors to ensure 100% authenticity. We are located in the heart of Shorapur, Karnataka — PIN 585224.
            </p>
            <Link to="/products" className="btn-primary inline-flex items-center gap-2">Shop Now <FiArrowRight /></Link>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: '🏪', stat: '15+', label: 'Years of Trust' },
              { icon: '👨‍👩‍👧‍👦', stat: '5000+', label: 'Happy Families' },
              { icon: '📦', stat: '200+', label: 'Products' },
              { icon: '⭐', stat: '4.8/5', label: 'Customer Rating' },
            ].map(s => (
              <div key={s.label} className="card p-5 text-center hover:shadow-lg transition-shadow">
                <div className="text-3xl mb-2">{s.icon}</div>
                <div className="text-2xl font-black text-gradient">{s.stat}</div>
                <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Values */}
        <div className="mb-14">
          <h2 className="text-3xl font-black text-gray-900 dark:text-white text-center mb-8">Our Values</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-5">
            {[
              { icon: <FiHeart className="text-3xl text-red-500" />, title: 'Quality First', desc: 'Only genuine, authentic products from trusted brands.' },
              { icon: <FiUsers className="text-3xl text-blue-500" />, title: 'Community Focus', desc: 'Supporting local families with fair pricing since day one.' },
              { icon: <FiPackage className="text-3xl text-green-500" />, title: 'Fresh Products', desc: 'All products are within expiry and properly stored.' },
              { icon: <FiAward className="text-3xl text-amber-500" />, title: 'Honest Pricing', desc: 'Transparent pricing with no hidden charges. MRP or below.' },
            ].map(v => (
              <div key={v.title} className="card p-6 text-center hover:shadow-lg transition-shadow">
                <div className="flex justify-center mb-3">{v.icon}</div>
                <h3 className="font-bold text-gray-900 dark:text-white mb-2">{v.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="bg-gradient-to-r from-orange-500 to-amber-500 rounded-3xl p-10 text-white text-center">
          <h2 className="text-3xl font-black mb-2">Ready to shop?</h2>
          <p className="text-white/80 mb-6">Browse 200+ products from top brands at the best prices</p>
          <Link to="/products" className="bg-white text-orange-600 font-bold px-8 py-3.5 rounded-2xl hover:shadow-2xl hover:scale-105 transition-all inline-block">Start Shopping</Link>
        </div>
      </div>
    </div>
  )
}
