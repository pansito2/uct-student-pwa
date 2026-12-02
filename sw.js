// Network only: never retain authenticated responses, personal data or writes.
self.addEventListener('install', () => {})
self.addEventListener('fetch', (event) => {
  event.respondWith(fetch(event.request, { cache: 'no-store' }))
})
self.addEventListener('message', (event) => {
  if (event.data?.type === 'ACTIVATE_UPDATE') void self.skipWaiting()
})
self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim())
})

self.addEventListener('push', (event) => {
  let payload
  try {
    payload = event.data?.json()
  } catch {
    return
  }
  if (!Number.isSafeInteger(payload?.communication_id) || payload.communication_id < 1) return
  event.waitUntil(
    Promise.all([
      self.registration.showNotification('Tienes una nueva comunicación', {
        body: 'Ingresa a Mi espacio para consultarla.',
        icon: new URL('icons/icon-192.png', self.registration.scope).href,
        tag: 'communication-' + payload.communication_id,
        data: { communicationId: payload.communication_id },
      }),
      self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windows) => {
        windows.forEach((client) => client.postMessage({ type: 'UCT_COMMUNICATION_AVAILABLE' }))
      }),
    ]),
  )
})
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const id = event.notification.data?.communicationId
  if (!Number.isSafeInteger(id) || id < 1) return
  const destination = new URL('#/communications/' + id, self.registration.scope)
  event.waitUntil(clients.openWindow(destination.href))
})
