import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// 배포본에서만 등록한다. 개발 서버(npm run dev)에서 등록하면 옛 화면이 캐시에
// 남아 고친 게 안 보이는 것처럼 헷갈린다. 규칙은 public/sw.js 에 있다.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}
