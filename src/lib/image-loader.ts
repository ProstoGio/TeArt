'use client'

import { localUrl } from './images'

/* next/image loader: Cloudinary resizes and converts (WebP/AVIF via f_auto), so Vercel's
   image quota is never used. Local paths (demo mode, before Cloudinary is set up) pass through. */
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  // The cut photos and the ones that came with the site: a ready-made small copy for lists, a bigger one otherwise.
  if (src.startsWith('/')) return `${localUrl(src, width <= 384 ? 720 : width)}?w=${width}`
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
  return `https://res.cloudinary.com/${cloud}/image/upload/f_auto,q_${quality ?? 'auto'},c_limit,w_${width}/${src}`
}
