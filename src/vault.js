// Local-only protection. The password and recovery code are never stored.
const bytes = (n) => crypto.getRandomValues(new Uint8Array(n))
const utf = new TextEncoder()
const aes = (raw) =>
  crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt'])
async function derive(password, salt) {
  const base = await crypto.subtle.importKey(
    'raw',
    utf.encode(password),
    'PBKDF2',
    false,
    ['deriveKey'],
  )
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}
async function seal(key, data) {
  const iv = bytes(12)
  return {
    iv,
    body: await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data),
  }
}
function open(key, part) {
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: part.iv }, key, part.body)
}
async function wrap(password, raw) {
  const salt = bytes(16)
  return { salt, ...(await seal(await derive(password, salt), raw)) }
}
export async function createVault(password) {
  const raw = bytes(32)
  const code = Array.from(bytes(20), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('')
  const header = {
    locked: true,
    password: await wrap(password, raw),
    recovery: await wrap(code, raw),
  }
  return { code, session: { header, key: await aes(raw) } }
}
export async function pack(session, data) {
  return session
    ? {
        ...session.header,
        payload: await seal(session.key, utf.encode(JSON.stringify(data))),
      }
    : data
}
export async function unlock(record, secret, newPassword) {
  const { payload, ...header } = record
  const part = newPassword ? header.recovery : header.password
  const raw = await open(await derive(secret, part.salt), part)
  const key = await aes(raw)
  const data = JSON.parse(new TextDecoder().decode(await open(key, payload)))
  if (newPassword) header.password = await wrap(newPassword, raw)
  return { session: { key, header }, data }
}
