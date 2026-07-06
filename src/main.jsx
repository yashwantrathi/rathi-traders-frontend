import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { Toaster } from 'react-hot-toast'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3000,
        style: { borderRadius: '12px', background: '#1a1a2e', color: '#fff', border: '1px solid #2d2d4a' },
        success: { iconTheme: { primary: '#f97316', secondary: '#fff' } },
      }}
    />
  </React.StrictMode>
)
