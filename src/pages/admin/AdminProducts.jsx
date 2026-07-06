import { useState, useEffect, useRef } from 'react'
import API from '../../utils/api'
import toast from 'react-hot-toast'
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiX, FiPackage, FiFilter } from 'react-icons/fi'

const UNITS = ['kg', 'g', 'litre', 'ml', 'pcs', 'pack', 'dozen', 'bottle', 'box', 'sachet', 'pouch']

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [catFilter, setCatFilter] = useState('')
  const fileRef = useRef()

  const defaultForm = { name: '', category_id: '', brand: '', description: '', mrp: '', selling_price: '', gst_percent: '0', stock: '', unit: 'kg', weight: '', barcode: '', expiry_date: '', manufacture_date: '', is_featured: false, is_bestseller: false, is_available: true }
  const [form, setForm] = useState(defaultForm)
  const [imageFile, setImageFile] = useState(null)

  useEffect(() => { fetchCategories() }, [])
  useEffect(() => { fetchProducts() }, [page, search, catFilter])

  const fetchCategories = async () => {
    try { const res = await API.get('/categories'); setCategories(res.data.categories || []) } catch {}
  }

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page, limit: 15 })
      if (search) params.set('search', search)
      if (catFilter) params.set('category', catFilter)
      const res = await API.get(`/products?${params}`)
      setProducts(res.data.products || [])
      setTotal(res.data.total || 0)
      setPages(res.data.pages || 1)
    } catch {} finally { setLoading(false) }
  }

  const openAdd = () => { setEditing(null); setForm(defaultForm); setImageFile(null); setShowModal(true) }

  const openEdit = (p) => {
    setEditing(p)
    setForm({
      name: p.name || '', category_id: p.category_id || '', brand: p.brand || '',
      description: p.description || '', mrp: p.mrp || '', selling_price: p.selling_price || '',
      gst_percent: p.gst_percent || '0', stock: p.stock || '', unit: p.unit || 'kg',
      weight: p.weight || '', barcode: p.barcode || '',
      expiry_date: p.expiry_date ? p.expiry_date.split('T')[0] : '',
      manufacture_date: p.manufacture_date ? p.manufacture_date.split('T')[0] : '',
      is_featured: !!p.is_featured, is_bestseller: !!p.is_bestseller, is_available: p.is_available !== 0
    })
    setImageFile(null)
    setShowModal(true)
  }

  const saveProduct = async () => {
    if (!form.name || !form.category_id || !form.selling_price) { toast.error('Name, category and price required'); return }
    setSaving(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => fd.append(k, v))
      if (imageFile) fd.append('image', imageFile)
      if (editing) {
        await API.put(`/products/${editing.id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        toast.success('Product updated!')
      } else {
        await API.post('/products', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        toast.success('Product created!')
      }
      setShowModal(false)
      fetchProducts()
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed') }
    finally { setSaving(false) }
  }

  const toggleAvailable = async (id, current) => {
    try {
      await API.put(`/products/${id}`, { is_available: current ? 0 : 1 })
      fetchProducts()
      toast.success('Status updated')
    } catch { toast.error('Failed') }
  }

  const deleteProduct = async (id) => {
    if (!confirm('Disable this product?')) return
    try { await API.delete(`/products/${id}`); fetchProducts(); toast.success('Product disabled') } catch {}
  }

  const F = (k, v) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white">Products</h1>
          <p className="text-sm text-gray-500">{total} products total</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2"><FiPlus /> Add Product</button>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-[#1a1a2e] rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} placeholder="Search products..." className="input-field pl-9 py-2.5 text-sm" />
        </div>
        <select value={catFilter} onChange={e => { setCatFilter(e.target.value); setPage(1) }} className="input-field py-2.5 text-sm">
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[#1a1a2e] rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
              <tr>{['Image', 'Product', 'Category', 'MRP', 'Price', 'Stock', 'Status', 'Actions'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
              {loading ? [...Array(8)].map((_, i) => (
                <tr key={i}><td colSpan={8} className="px-4 py-3"><div className="h-4 shimmer-bg rounded w-full" /></td></tr>
              )) : products.map(p => (
                <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                  <td className="px-4 py-3">
                    <img src={`/uploads/${p.image}`} alt={p.name} className="w-10 h-10 rounded-lg object-cover bg-gray-100"
                      onError={e => { e.target.src = `https://ui-avatars.com/api/?name=${p.name[0]}&background=FED7AA&color=EA580C` }} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-gray-900 dark:text-white text-xs max-w-32 truncate">{p.name}</div>
                    <div className="text-[10px] text-orange-500">{p.brand}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">{p.category_name}</td>
                  <td className="px-4 py-3 text-xs text-gray-400 line-through">₹{p.mrp}</td>
                  <td className="px-4 py-3 font-bold text-green-600">₹{p.selling_price}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${p.stock < 10 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>{p.stock}</span>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleAvailable(p.id, p.is_available)}
                      className={`w-9 h-5 rounded-full transition-colors relative ${p.is_available ? 'bg-green-500' : 'bg-gray-300'}`}>
                      <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${p.is_available ? 'left-4' : 'left-0.5'}`} />
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(p)} className="w-7 h-7 bg-blue-50 dark:bg-blue-900/20 text-blue-500 rounded-lg flex items-center justify-center hover:bg-blue-100 transition-colors"><FiEdit2 className="text-xs" /></button>
                      <button onClick={() => deleteProduct(p.id)} className="w-7 h-7 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-lg flex items-center justify-center hover:bg-red-100 transition-colors"><FiTrash2 className="text-xs" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {products.length === 0 && !loading && (
            <div className="py-12 text-center text-gray-400"><FiPackage className="text-4xl mx-auto mb-2" /><p>No products found</p></div>
          )}
        </div>
        {/* Pagination */}
        {pages > 1 && (
          <div className="flex justify-center gap-2 p-4 border-t border-gray-100 dark:border-gray-800">
            {[...Array(Math.min(pages, 7))].map((_, i) => (
              <button key={i+1} onClick={() => setPage(i+1)} className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors ${page === i+1 ? 'bg-orange-500 text-white' : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200'}`}>{i+1}</button>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1a1a2e] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-bounce-in shadow-2xl">
            <div className="sticky top-0 bg-white dark:bg-[#1a1a2e] flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800 z-10">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">{editing ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={() => setShowModal(false)} className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center transition-colors"><FiX /></button>
            </div>
            <div className="p-6 space-y-4">
              {/* Image */}
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">Product Image</label>
                <input ref={fileRef} type="file" accept="image/*" onChange={e => setImageFile(e.target.files[0])} className="hidden" />
                <div onClick={() => fileRef.current.click()} className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl p-6 flex flex-col items-center gap-2 cursor-pointer hover:border-orange-400 transition-colors">
                  {imageFile ? (
                    <><img src={URL.createObjectURL(imageFile)} className="w-24 h-24 object-cover rounded-xl" /><span className="text-xs text-gray-400">{imageFile.name}</span></>
                  ) : editing?.image ? (
                    <><img src={`/uploads/${editing.image}`} className="w-24 h-24 object-cover rounded-xl" onError={e => { e.target.style.display='none' }} /><span className="text-xs text-orange-500 mt-1">Click to change image</span></>
                  ) : (
                    <><FiPackage className="text-3xl text-gray-300" /><span className="text-sm text-gray-400">Click to upload image</span></>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">Product Name *</label>
                  <input value={form.name} onChange={e => F('name', e.target.value)} placeholder="e.g. Aashirvaad Atta 5kg" className="input-field py-2.5 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">Category *</label>
                  <select value={form.category_id} onChange={e => F('category_id', e.target.value)} className="input-field py-2.5 text-sm">
                    <option value="">Select Category</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">Brand</label>
                  <input value={form.brand} onChange={e => F('brand', e.target.value)} placeholder="e.g. Aashirvaad" className="input-field py-2.5 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">MRP (₹)</label>
                  <input type="number" step="0.01" value={form.mrp} onChange={e => F('mrp', e.target.value)} placeholder="0.00" className="input-field py-2.5 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">Selling Price (₹) *</label>
                  <input type="number" step="0.01" value={form.selling_price} onChange={e => F('selling_price', e.target.value)} placeholder="0.00" className="input-field py-2.5 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">GST %</label>
                  <select value={form.gst_percent} onChange={e => F('gst_percent', e.target.value)} className="input-field py-2.5 text-sm">
                    {[0,5,12,18,28].map(g => <option key={g} value={g}>{g}%</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">Stock</label>
                  <input type="number" value={form.stock} onChange={e => F('stock', e.target.value)} placeholder="0" className="input-field py-2.5 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">Unit</label>
                  <select value={form.unit} onChange={e => F('unit', e.target.value)} className="input-field py-2.5 text-sm">
                    {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">Weight/Size</label>
                  <input value={form.weight} onChange={e => F('weight', e.target.value)} placeholder="e.g. 5kg, 500ml" className="input-field py-2.5 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">Barcode</label>
                  <input value={form.barcode} onChange={e => F('barcode', e.target.value)} placeholder="EAN/UPC code" className="input-field py-2.5 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">Manufacture Date</label>
                  <input type="date" value={form.manufacture_date} onChange={e => F('manufacture_date', e.target.value)} className="input-field py-2.5 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">Expiry Date</label>
                  <input type="date" value={form.expiry_date} onChange={e => F('expiry_date', e.target.value)} className="input-field py-2.5 text-sm" />
                </div>
                <div className="col-span-2">
                  <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">Description</label>
                  <textarea value={form.description} onChange={e => F('description', e.target.value)} rows={3} placeholder="Product description..." className="input-field py-2.5 text-sm resize-none" />
                </div>
              </div>
              {/* Checkboxes */}
              <div className="flex flex-wrap gap-5">
                {[
                  { k: 'is_featured', label: '⭐ Featured' },
                  { k: 'is_bestseller', label: '🔥 Bestseller' },
                  { k: 'is_available', label: '✅ Available' },
                ].map(({ k, label }) => (
                  <label key={k} className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form[k]} onChange={e => F(k, e.target.checked)} className="w-4 h-4 accent-orange-500 rounded" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{label}</span>
                  </label>
                ))}
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowModal(false)} className="btn-secondary flex-1 py-3">Cancel</button>
                <button onClick={saveProduct} disabled={saving} className="btn-primary flex-1 py-3">
                  {saving ? 'Saving...' : editing ? 'Update Product' : 'Add Product'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
