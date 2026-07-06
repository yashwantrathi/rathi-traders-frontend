import { useState } from 'react'
import API from '../utils/api'
import toast from 'react-hot-toast'
import { FiPhone, FiMail, FiMapPin, FiClock, FiSend, FiMessageCircle } from 'react-icons/fi'

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await API.post('/contact', form)
      toast.success('Message sent! Rajaram Rathi will reply within 24 hours.')
      setForm({ name: '', email: '', phone: '', subject: '', message: '' })
    } catch { toast.error('Failed to send message. Please try again.') }
    finally { setLoading(false) }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <div className="text-center mb-10">
        <h1 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white mb-2">Get in Touch</h1>
        <p className="text-gray-500">We're here to help. Send us a message and we'll respond as soon as possible.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Contact Form */}
        <div className="card p-6">
          <h2 className="font-bold text-gray-900 dark:text-white mb-5 flex items-center gap-2">
            <FiMessageCircle className="text-orange-500" /> Send a Message
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">Your Name *</label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Rahul Sharma" required className="input-field py-3 text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">Email *</label>
                <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="rahul@gmail.com" required className="input-field py-3 text-sm" />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">Phone</label>
                <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+91 98765 43210" className="input-field py-3 text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">Subject</label>
                <input value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} placeholder="Order issue, feedback..." className="input-field py-3 text-sm" />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 block">Message *</label>
              <textarea value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} placeholder="Tell us how we can help..." rows={5} required className="input-field py-3 text-sm resize-none" />
            </div>
            <button type="submit" disabled={loading} className="w-full btn-primary py-3.5 flex items-center justify-center gap-2 text-sm">
              {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <FiSend />}
              {loading ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>

        {/* Info */}
        <div className="space-y-4">
          {[
            {
              icon: <FiMapPin className="text-2xl text-orange-500" />,
              title: 'Our Store',
              lines: ['Rathi Traders', 'Shorapur, Karnataka – 585224', 'Near Main Market, Shorapur']
            },
            {
              icon: <FiPhone className="text-2xl text-green-500" />,
              title: 'Contact Person',
              lines: ['Rajaram Rathi (Owner)', 'WhatsApp & Calls Welcome']
            },
            {
              icon: <FiMail className="text-2xl text-blue-500" />,
              title: 'Email Us',
              lines: ['rajurathi1981@gmail.com', 'We reply within 24 hours']
            },
            {
              icon: <FiClock className="text-2xl text-purple-500" />,
              title: 'Store Hours',
              lines: ['Monday – Saturday: 8 AM – 9 PM', 'Sunday: 9 AM – 7 PM']
            },
          ].map(info => (
            <div key={info.title} className="card p-5 flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-gray-50 dark:bg-gray-800 rounded-xl flex items-center justify-center">{info.icon}</div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{info.title}</h3>
                {info.lines.map(l => <p key={l} className="text-sm text-gray-500">{l}</p>)}
              </div>
            </div>
          ))}

          {/* UPI Payment Info */}
          <div className="card p-5 bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 border border-orange-100 dark:border-orange-800">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">📱 UPI Payment</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">Pay directly to:</p>
            <p className="text-base font-bold text-orange-600 dark:text-orange-400 mt-1">8123975900@ybl</p>
            <p className="text-xs text-gray-500 mt-1">Rajaram Rathi · BHIM / PhonePe / GPay</p>
          </div>

          {/* Map embed — Shorapur, Karnataka */}
          <div className="card p-1 overflow-hidden rounded-2xl h-52">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d30840.5!2d76.7538!3d16.5222!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bc8a8a0e8e3e3e3%3A0x0!2sShorapur%2C%20Karnataka%20585224!5e0!3m2!1sen!2sin!4v1234567890"
              width="100%" height="100%" style={{ border: 0, borderRadius: '12px' }} allowFullScreen loading="lazy"
              referrerPolicy="no-referrer-when-downgrade" title="Rathi Traders – Shorapur, Karnataka" />
          </div>
        </div>
      </div>
    </div>
  )
}
