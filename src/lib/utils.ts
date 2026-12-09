import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Applies Cloudinary delivery transforms to a Cloudinary URL, replacing any
 * transforms already in it, e.g. `cloudinary(url, "f_auto,q_auto,w_800")`.
 */
export function cloudinary(url: string, transforms: string) {
  return url.replace(
    /\/(image|video)\/upload\/(?:[^/]+\/)*?(v\d+\/)/,
    `/$1/upload/${transforms}/$2`,
  )
}

/** Still frame of a Cloudinary video, served as a lightweight image. */
export function cloudinaryPoster(videoUrl: string, width = 800) {
  return cloudinary(
    videoUrl,
    `so_1,w_${width},c_limit,q_auto,f_auto`,
  ).replace(/\.(mp4|mov|webm)$/i, ".jpg")
}
