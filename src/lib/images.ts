import photos from '../data/photos.json'
import type { WorkImage } from './schema'

/** Photos already cut down to the artwork's frame, by the Cloudinary ID of the photo they were made from (see
    public/img/works). The owner's own photo stays as it is; one uploaded later shows whole, as uploaded. */
export const photo = (img: WorkImage): WorkImage => (photos as Record<string, WorkImage>)[img.publicId] ?? img

export const isLocalImage = (img: WorkImage) => img.publicId.startsWith('/')

/** The `src` handed to next/image: a local path, or "v<version>/<publicId>" for Cloudinary. */
export const imageSrc = (img: WorkImage) =>
  isLocalImage(img) ? img.publicId : `${img.version ? `v${img.version}/` : ''}${img.publicId}`

/** Pixels on the longer side of the copies a browser can choose from. The cut photos exist as files in these sizes. */
export const SIZES = [720, 1200, 1800] as const
/** One more copy of each cut photo, for the small pictures in the admin's list. */
export const THUMB = 240

export const localUrl = (path: string, size: number) =>
  path.startsWith('/img/works/')
    ? path.replace(/-1800(?=\.webp$)/, `-${[THUMB, ...SIZES].find((s) => s >= size) ?? 1800}`)
    : size <= 760 ? path.replace('/img/', '/img/thumb/') : path

/** A copy at most `size` pixels on its longer side. */
export function sizedUrl(img: WorkImage, size: number): string {
  if (isLocalImage(img)) return localUrl(img.publicId, size)
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
  return `https://res.cloudinary.com/${cloud}/image/upload/f_auto,q_auto,c_limit,w_${size},h_${size}/${imageSrc(img)}`
}

/** Every useful size with its width, for `srcset`. */
export function srcSet(img: WorkImage): string {
  const long = Math.max(img.width, img.height)
  const enough = SIZES.findIndex((s) => s >= long)
  return SIZES.slice(0, enough < 0 ? undefined : enough + 1)
    .map((s) => `${sizedUrl(img, s)} ${Math.round(img.width * Math.min(1, s / long))}w`)
    .join(', ')
}
