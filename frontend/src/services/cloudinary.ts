import { api } from './api'

export interface CloudinaryResult {
  url: string
  secureUrl: string
  publicId: string
  format: string
  resourceType: string
  width?: number
  height?: number
  bytes: number
}

/**
 * Upload a file to Django backend media storage.
 */
export async function uploadToCloudinary(
  file: File,
  _folder = 'panchapeeta'
): Promise<CloudinaryResult> {
  const formData = new FormData()
  formData.append('file', file)

  const res = await api.post('/api/media/upload/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

  const data = res.data
  return {
    url: data.url,
    secureUrl: data.url,
    publicId: data.url,
    format: file.name.split('.').pop() || '',
    resourceType: file.type.startsWith('video') ? 'video' : 'image',
    bytes: file.size,
  }
}

/** Return URL as-is (no Cloudinary transforms needed) */
export function cloudinaryUrl(publicId: string, _transforms?: string): string {
  return publicId
}
