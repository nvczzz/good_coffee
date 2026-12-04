import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/typography.css'
import './styles/index.css'
import App from './App.jsx'

// Khôi phục theme (sáng/tối) đã lưu trong localStorage trước khi render
const savedTheme = localStorage.getItem('goodcoffee_theme') === 'light' ? 'light' : 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);

// Điểm khởi chạy React, gắn App vào phần tử #root
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
