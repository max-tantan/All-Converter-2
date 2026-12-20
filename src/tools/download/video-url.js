// Bentuk ulang URL dari ID agar parameter berbagi dan playlist tidak ikut dikirim.
export function videoUrl(input) {
  let url
  try {
    url = new URL(input)
  } catch {
    return null
  }
  if (!['http:', 'https:'].includes(url.protocol) || url.port || url.username || url.password) return null
  const host = url.hostname
  const path = url.pathname.replace(/\/$/, '')
  let id
  if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(host)) {
    id = path === '/watch' ? url.searchParams.get('v') : path.match(/^\/(?:shorts|live|embed)\/([^/]+)$/)?.[1]
  } else if (host === 'youtu.be') {
    id = path.slice(1)
  }
  if (id && /^[\w-]{11}$/.test(id)) return 'https://www.youtube.com/watch?v=' + id
  if (['tiktok.com', 'www.tiktok.com', 'm.tiktok.com'].includes(host)) {
    if (/^\/@[\w.]+\/video\/\d+$/.test(path) || /^\/t\/[a-zA-Z0-9]+$/.test(path)) return 'https://www.tiktok.com' + path + '/'
  }
  if (['vm.tiktok.com', 'vt.tiktok.com'].includes(host) && /^\/[a-zA-Z0-9]+$/.test(path)) return 'https://' + host + path + '/'
  return null
}
