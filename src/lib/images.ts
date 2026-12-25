import type { WorkImage } from './schema'

export const isLocalImage = (img: WorkImage) => img.publicId.startsWith('/')

/** The `src` handed to next/image: a local path, or "v<version>/<publicId>" for Cloudinary. */
export const imageSrc = (img: WorkImage) =>
  isLocalImage(img) ? img.publicId : `${img.version ? `v${img.version}/` : ''}${img.publicId}`

/** A Cloudinary copy at most `size` pixels on its longer side. Photos that came with the site have ready-made thumbnails. */
export function sizedUrl(img: WorkImage, size: number): string {
  if (isLocalImage(img)) return size <= 760 ? img.publicId.replace('/img/', '/img/thumb/') : img.publicId
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
  return `https://res.cloudinary.com/${cloud}/image/upload/f_auto,q_auto,c_limit,w_${size},h_${size}/${imageSrc(img)}`
}
