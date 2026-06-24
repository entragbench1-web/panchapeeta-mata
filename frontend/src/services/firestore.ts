import { api } from './api'

/** Map collection names to Django API endpoints */
const ENDPOINT_MAP: Record<string, string> = {
  events: '/api/events/',
  sevas: '/api/seva/',
  sevaBookings: '/api/seva-bookings/',
  rooms: '/api/accommodation/rooms/',
  roomBookings: '/api/accommodation/room-bookings/',
  donations: '/api/donations/',
  announcements: '/api/announcements/',
  mediaPosts: '/api/media/',
  complaints: '/api/complaints/',
  volunteers: '/api/volunteers/',
  inventory: '/api/inventory/',
  poojas: '/api/poojas/',
  devotees: '/api/devotees/',
  users: '/api/auth/users/',
}

function getEndpoint(col: string): string {
  return ENDPOINT_MAP[col] || `/api/${col}/`
}

/** Special snake_case → camelCase overrides for acronyms */
const CAMEL_OVERRIDES: Record<string, string> = {
  image_urls: 'imageURLs',
  image_url: 'imageURL',
  photo_url: 'photoURL',
}

/** Convert snake_case keys to camelCase for the frontend */
function toCamelCase(data: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const key of Object.keys(data)) {
    const camelKey = CAMEL_OVERRIDES[key] ?? key.replace(/_([a-z])/g, (_, c) => c.toUpperCase())
    const value = data[key]
    if (Array.isArray(value)) {
      result[camelKey] = value.map(item =>
        item && typeof item === 'object' ? toCamelCase(item as Record<string, unknown>) : item
      )
    } else if (value && typeof value === 'object') {
      result[camelKey] = toCamelCase(value as Record<string, unknown>)
    } else {
      result[camelKey] = value
    }
  }
  return result
}

function normalizeList(data: unknown): Record<string, unknown>[] {
  const list = Array.isArray(data) ? data : ((data as Record<string, unknown>)?.results ?? [])
  return (list as Record<string, unknown>[]).map(toCamelCase)
}

/** Store all active subscribers per collection */
const subscribers = new Map<string, Set<(data: unknown[]) => void>>()

async function notifySubscribers(col: string) {
  const cbs = subscribers.get(col)
  if (!cbs || cbs.size === 0) return
  try {
    const res = await api.get(getEndpoint(col))
    const data = normalizeList(res.data)
    cbs.forEach(cb => cb(data))
  } catch { /* ignore */ }
}

/** Fetch a Django API collection and re-fetch on mutations. Returns cleanup function. */
export function subscribeCol<T extends { id: string }>(
  col: string,
  cb: (data: T[]) => void,
  _order = 'createdAt',
): () => void {
  if (!subscribers.has(col)) subscribers.set(col, new Set())
  subscribers.get(col)!.add(cb as (data: unknown[]) => void)

  const endpoint = getEndpoint(col)
  api.get(endpoint)
    .then(res => cb(normalizeList(res.data) as T[]))
    .catch(() => cb([]))

  return () => {
    subscribers.get(col)?.delete(cb as (data: unknown[]) => void)
  }
}

/** Fetch with a where filter once. Returns cleanup function (no-op). */
export function subscribeColWhere<T extends { id: string }>(
  col: string,
  field: string,
  value: string,
  cb: (data: T[]) => void,
): () => void {
  const endpoint = getEndpoint(col)
  api.get(endpoint, { params: { [field]: value } })
    .then(res => cb(normalizeList(res.data) as T[]))
    .catch(() => cb([]))
  return () => {}
}

/** Convert camelCase keys to snake_case for Django */
function toSnakeCase(data: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const key of Object.keys(data)) {
    const snakeKey = key.replace(/([A-Z])/g, '_$1').toLowerCase()
    const mapped: Record<string, string> = {
      seva_id: 'seva',
      seva_name: 'seva_name',
      devotee_id: 'devotee_id',
      devotee_name: 'devotee_name',
      is_active: 'is_active',
      image_ur_ls: 'image_urls',
      image_u_r_l: 'image_url',
    }
    const finalKey = mapped[snakeKey] ?? snakeKey
    result[finalKey] = data[key]
  }
  return result
}

export const fsAdd = async (col: string, data: Record<string, unknown>) => {
  const endpoint = getEndpoint(col)
  const res = await api.post(endpoint, toSnakeCase(data))
  notifySubscribers(col)
  return toCamelCase(res.data as Record<string, unknown>)
}

export const fsUpdate = async (col: string, id: string, data: Record<string, unknown>) => {
  const endpoint = getEndpoint(col)
  const res = await api.patch(`${endpoint}${id}/`, toSnakeCase(data))
  notifySubscribers(col)
  return toCamelCase(res.data as Record<string, unknown>)
}

export const fsDelete = async (col: string, id: string) => {
  const endpoint = getEndpoint(col)
  await api.delete(`${endpoint}${id}/`)
  notifySubscribers(col)
}
