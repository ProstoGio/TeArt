'use client'

export interface SignedUpload {
  cloud: string
  apiKey: string
  publicId: string
  timestamp: number
  overwrite: string
  signature: string
}

export interface UploadedImage {
  public_id: string
  version: number
  width: number
  height: number
}

export const isImageFile = (f: File) => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name)

/** Phone photos are often 5–12 MB: shrink to at most 2400 px before uploading. Small ones are drawn anew too, which
 *  leaves out the place and time the phone wrote into the file: anyone can fetch an uploaded original. HEIC that the
 *  browser can't show is sent as-is (Cloudinary converts it). */
export async function prepareImage(file: File, maxSide = 2400): Promise<Blob> {
  const url = URL.createObjectURL(file)
  try {
    // An <img> turns the photo the right way up in every browser; older phones refuse createImageBitmap's option for it.
    const img = new Image()
    img.src = url
    await img.decode()
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(img.naturalWidth * scale)
    canvas.height = Math.round(img.naturalHeight * scale)
    const ctx = canvas.getContext('2d')!
    // A see-through PNG would otherwise turn black: JPG has no transparency.
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('encode'))), 'image/jpeg', 0.92),
    )
  } catch {
    return file
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** Direct, signed upload to Cloudinary with progress (0–1). */
export function uploadToCloudinary(blob: Blob, signed: SignedUpload, onProgress: (p: number) => void): Promise<UploadedImage> {
  return new Promise((resolve, reject) => {
    const form = new FormData()
    form.append('file', blob)
    form.append('api_key', signed.apiKey)
    form.append('timestamp', String(signed.timestamp))
    form.append('public_id', signed.publicId)
    form.append('overwrite', signed.overwrite)
    form.append('signature', signed.signature)
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `https://api.cloudinary.com/v1_1/${signed.cloud}/image/upload`)
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total)
    xhr.onload = () => {
      if (xhr.status >= 300) return reject(new Error(`Cloudinary ${xhr.status}: ${xhr.responseText.slice(0, 200)}`))
      try {
        resolve(JSON.parse(xhr.responseText) as UploadedImage)
      } catch (error) {
        reject(error)
      }
    }
    xhr.onerror = xhr.ontimeout = () => reject(new Error('network'))
    xhr.timeout = 180_000
    xhr.send(form)
  })
}
