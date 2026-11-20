// 홈 화면에 추가한 앱이 쓰는 service worker.
//
// ⚠️ 데이터(/api/)는 절대 캐시하지 않는다.
//    이 사이트는 "언제 기준인지" 를 지켜왔다. 지난 환율·지표를 캐시해 두면
//    네트워크가 끊겼을 때 옛 값을 지금 값처럼 보여주게 된다. 차라리 비어 있는 게 낫다.
//
// 캐시하는 것은 화면 틀(HTML·JS·CSS)뿐이다.
//   페이지   네트워크 먼저 — 새로 배포하면 바로 새 화면. 끊겼을 때만 저장본
//   /assets/ 저장본 먼저 — Vite 가 파일 이름에 해시를 붙이므로 내용이 바뀌면 이름도 바뀐다
//   아이콘·manifest 는 캐시하지 않는다 — 이름이 그대로라 저장본을 먼저 쓰면 고쳐도 안 바뀐다
//
// 화면 틀을 바꾸는 배포가 아니라 이 파일의 캐시 규칙을 바꿀 때는 VERSION 을 올린다.
// 옛 캐시는 activate 때 지워진다.
const VERSION = 'v1'
const CACHE = `shell-${VERSION}`

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  const url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== location.origin) return
  if (url.pathname.startsWith('/api/')) return   // 데이터는 브라우저가 알아서 — 손대지 않는다

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone()
          caches.open(CACHE).then((c) => c.put('/', copy))
          return res
        })
        .catch(() => caches.match('/')),
    )
    return
  }

  if (url.pathname.startsWith('/assets/')) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone()
          caches.open(CACHE).then((c) => c.put(req, copy))
        }
        return res
      })),
    )
  }
})
