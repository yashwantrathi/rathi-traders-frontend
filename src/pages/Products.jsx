import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import API from '../utils/api'
import ProductCard from '../components/ProductCard'
import { FiFilter, FiX, FiChevronDown, FiSearch, FiSliders } from 'react-icons/fi'

const LoadingSkeleton = () => (
  <div className="card p-3 animate-pulse">
    <div className="aspect-square shimmer-bg rounded-xl mb-3" />
    <div className="h-3 shimmer-bg rounded mb-2 w-3/4" />
    <div className="h-3 shimmer-bg rounded mb-2 w-1/2" />
    <div className="h-5 shimmer-bg rounded w-1/3" />
  </div>
)

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [brands, setBrands] = useState([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [filterOpen, setFilterOpen] = useState(false)
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    brand: searchParams.get('brand') || '',
    search: searchParams.get('search') || '',
    min_price: '', max_price: '',
    sort: 'id_desc',
    featured: searchParams.get('featured') || '',
    bestseller: searchParams.get('bestseller') || '',
  })

  useEffect(() => { fetchMeta() }, [])
  useEffect(() => { fetchProducts() }, [filters, page])

  const fetchMeta = async () => {
    const [catRes, brandRes] = await Promise.all([API.get('/categories'), API.get('/products/brands')])
    setCategories(catRes.data.categories || [])
    setBrands(brandRes.data.brands || [])
  }

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      Object.entries(filters).forEach(([k, v]) => v && params.set(k, v))
      params.set('page', page); params.set('limit', 20)
      const res = await API.get(`/products?${params}`)
      setProducts(res.data.products || [])
      setTotal(res.data.total || 0)
      setPages(res.data.pages || 1)
    } catch { setProducts([]) }
    finally { setLoading(false) }
  }

  const updateFilter = (key, value) => {
    setFilters(f => ({ ...f, [key]: value }))
    setPage(1)
  }

  const clearFilters = () => {
    setFilters({ category: '', brand: '', search: '', min_price: '', max_price: '', sort: 'id_desc', featured: '', bestseller: '' })
    setPage(1)
  }

  const activeFiltersCount = Object.entries(filters).filter(([k, v]) => v && k !== 'sort').length

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {filters.search ? `Results for "${filters.search}"` : filters.category ? categories.find(c => c.slug === filters.category)?.name || 'Products' : 'All Products'}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">{total} products found</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Sort */}
          <div className="relative">
            <select value={filters.sort} onChange={e => updateFilter('sort', e.target.value)}
              className="appearance-none input-field py-2 pr-8 text-sm cursor-pointer">
              <option value="id_desc">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
              <option value="name">Name A-Z</option>
            </select>
            <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
          {/* Filter toggle */}
          <button onClick={() => setFilterOpen(!filterOpen)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all ${filterOpen ? 'bg-orange-500 text-white border-orange-500' : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-orange-500'}`}>
            <FiSliders /> Filters {activeFiltersCount > 0 && <span className="bg-white text-orange-500 w-5 h-5 rounded-full text-xs flex items-center justify-center font-bold">{activeFiltersCount}</span>}
          </button>
        </div>
      </div>

      {/* Filter Panel */}
      {filterOpen && (
        <div className="card p-5 mb-6 animate-slide-up">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2"><FiFilter /> Filters</h3>
            <button onClick={clearFilters} className="text-sm text-red-500 hover:text-red-600 font-medium flex items-center gap-1"><FiX /> Clear All</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input value={filters.search} onChange={e => updateFilter('search', e.target.value)} placeholder="Search products..."
                className="input-field pl-9 py-2 text-sm" />
            </div>
            {/* Category */}
            <div className="relative">
              <select value={filters.category} onChange={e => updateFilter('category', e.target.value)} className="input-field py-2 text-sm appearance-none">
                <option value="">All Categories</option>
                {categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
              </select>
              <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
            {/* Brand */}
            <div className="relative">
              <select value={filters.brand} onChange={e => updateFilter('brand', e.target.value)} className="input-field py-2 text-sm appearance-none">
                <option value="">All Brands</option>
                {brands.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
              <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
            {/* Price Range */}
            <div className="flex gap-2">
              <input value={filters.min_price} onChange={e => updateFilter('min_price', e.target.value)} placeholder="Min ₹" className="input-field py-2 text-sm w-1/2" />
              <input value={filters.max_price} onChange={e => updateFilter('max_price', e.target.value)} placeholder="Max ₹" className="input-field py-2 text-sm w-1/2" />
            </div>
          </div>
          {/* Quick filters */}
          <div className="flex flex-wrap gap-2 mt-3">
            {[
              { label: '⭐ Featured', key: 'featured', val: 'true' },
              { label: '🔥 Bestsellers', key: 'bestseller', val: 'true' },
            ].map(f => (
              <button key={f.key} onClick={() => updateFilter(f.key, filters[f.key] === f.val ? '' : f.val)}
                className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-all ${filters[f.key] === f.val ? 'bg-orange-500 text-white border-orange-500' : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-orange-300'}`}>
                {f.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Products Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {[...Array(20)].map((_, i) => <LoadingSkeleton key={i} />)}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No products found</h3>
          <p className="text-gray-500 mb-4">Try adjusting your search or filters</p>
          <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
          {/* Pagination */}
          {pages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
                className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-medium disabled:opacity-50 hover:border-orange-500 transition-colors">Previous</button>
              {[...Array(Math.min(pages, 7))].map((_, i) => {
                const p = i + 1
                return (
                  <button key={p} onClick={() => setPage(p)}
                    className={`w-9 h-9 rounded-xl text-sm font-medium transition-colors ${page === p ? 'bg-orange-500 text-white' : 'border border-gray-200 dark:border-gray-700 hover:border-orange-500'}`}>
                    {p}
                  </button>
                )
              })}
              <button disabled={page === pages} onClick={() => setPage(p => p + 1)}
                className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-medium disabled:opacity-50 hover:border-orange-500 transition-colors">Next</button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
