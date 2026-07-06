import { useState, useEffect, useRef } from 'react'
import API from '../../utils/api'
import toast from 'react-hot-toast'
import { FiPlus, FiEdit2, FiTrash2, FiX } from 'react-icons/fi'

const ICONS = ['🛒','🌾','🍚','🫘','🧄','🌶️','🫙','🧂','🍬','🧀','🥛','🛁','🧴','🧼','📦','🍫','🥤','🫖','🍃','🥚','🫒','🍯','🧻','💊','🪥']
const COLORS = ['#f97316','#22c55e','#3b82f6','#a855f7','#ef4444','#f59e0b','#06b6d4','#ec4899','#14b8a6','#6366f1']

export default function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', icon: '📦', color: '#f97316', sort_order: 0, is_active: true })
  const [imageFile, setImageFile] = useState(null)
  const fileRef = useRef()

  useEffect(() => { fetchCategories() }, [])

  const fetchCategories = async () => {
    setLoading(true)
    try { const res = await API.get('/categories'); setCategories(res.data.categories || []) }
    catch {} finally { setLoading(false) }
  }

  const openAdd = () => { setEditing(null); setForm({ name:'', description:'', icon:'📦', color:'#f97316', sort_order:0, is_active:true }); setImageFile(null); setShowModal(true) }
  const openEdit = (c) => { setEditing(c); setForm({ name:c.name, description:c.description||'', icon:c.icon||'📦', color:c.color||'#f97316', sort_order:c.sort_order||0, is_active:c.is_active!==0 }); setImageFile(null); setShowModal(true) }

  const save = async () => {
    if (!form.name) { toast.error('Name required'); return }
    setSaving(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k,v]) => fd.append(k, v))
      if (imageFile) fd.append('image', imageFile)
      if (editing) {
        await API.put(`/categories/${editing.id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        toast.success('Category updated!')
      } else {
        await API.post('/categories', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
        toast.success('Category created!')
      }
      setShowModal(false)
      fetchCategories()
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed') }
    finally { setSaving(false) }
  }

  const deleteCategory = async (id) => {
    if (!confirm('Disable this category?')) return
    try { await API.delete(`/categories/${id}`); fetchCategories(); toast.success('Category disabled') } catch {}
  }

  const F = (k,v) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-black text-gray-900 dark:text-white">Categories</h1><p className="text-sm text-gray-500">{categories.length} categories</p></div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2"><FiPlus /> Add Category</button>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => <div key={i} className="h-32 shimmer-bg rounded-2xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {categories.map(cat => (
            <div key={cat.id} className={`bg-white dark:bg-[#1a1a2e] rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow relative ${!cat.is_active ? 'opacity-50' : ''}`}>
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mb-3 shadow-sm" style={{ background: `${cat.color}20` }}>
                {cat.icon || '📦'}
              </div>
              <div className="font-bold text-gray-900 dark:text-white text-sm mb-0.5">{cat.name}</div>
              <div className="text-xs text-gray-500">{cat.product_count || 0} products</div>
              <div className="absolute top-3 right-3 flex gap-1">
                <button onClick={() => openEdit(cat)} className="w-6 h-6 bg-blue-50 dark:bg-blue-900/20 text-blue-500 rounded-lg flex items-center justify-center hover:bg-blue-100 transition-colors text-xs"><FiEdit2 /></button>
                <button onClick={() => deleteCategory(cat.id)} className="w-6 h-6 bg-red-50 dark:bg-red-900/20 text-red-400 rounded-lg flex items-center justify-center hover:bg-red-100 transition-colors text-xs"><FiTrash2 /></button>
              </div>
              <div className="absolute bottom-3 right-3 w-2.5 h-2.5 rounded-full" style={{ background: cat.color }} />
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1a1a2e] rounded-2xl w-full max-w-md animate-bounce-in shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
              <h2 className="font-bold text-gray-900 dark:text-white">{editing ? 'Edit Category' : 'Add Category'}</h2>
              <button onClick={() => setShowModal(false)} className="w-8 h-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center"><FiX /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5 block">Name *</label>
                <input value={form.name} onChange={e => F('name', e.target.value)} placeholder="e.g. Atta & Flour" className="input-field py-2.5 text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5 block">Description</label>
                <textarea value={form.description} onChange={e => F('description', e.target.value)} rows={2} className="input-field py-2.5 text-sm resize-none" />
              </div>
              {/* Icon Picker */}
              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5 block">Icon</label>
                <div className="flex flex-wrap gap-2">
                  {ICONS.map(icon => (
                    <button key={icon} onClick={() => F('icon', icon)} className={`w-9 h-9 rounded-lg text-lg flex items-center justify-center transition-all ${form.icon === icon ? 'bg-orange-100 dark:bg-orange-900/30 ring-2 ring-orange-500 scale-110' : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200'}`}>{icon}</button>
                  ))}
                </div>
              </div>
              {/* Color Picker */}
              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5 block">Color</label>
                <div className="flex gap-2 flex-wrap">
                  {COLORS.map(c => (
                    <button key={c} onClick={() => F('color', c)} className={`w-8 h-8 rounded-full transition-all ${form.color === c ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : 'hover:scale-110'}`} style={{ background: c }} />
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5 block">Sort Order</label>
                  <input type="number" value={form.sort_order} onChange={e => F('sort_order', e.target.value)} className="input-field py-2.5 text-sm" />
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.is_active} onChange={e => F('is_active', e.target.checked)} className="w-4 h-4 accent-orange-500" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Active</span>
                  </label>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5 block">Category Image (optional)</label>
                <input ref={fileRef} type="file" accept="image/*" onChange={e => setImageFile(e.target.files[0])} className="hidden" />
                <button onClick={() => fileRef.current.click()} className="w-full border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl p-3 text-sm text-gray-400 hover:border-orange-400 transition-colors">
                  {imageFile ? imageFile.name : 'Click to upload image'}
                </button>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowModal(false)} className="btn-secondary flex-1 py-3">Cancel</button>
                <button onClick={save} disabled={saving} className="btn-primary flex-1 py-3">{saving ? 'Saving...' : editing ? 'Update' : 'Create'}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
