import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const isVideo = (path: string) => /\.(mp4|mov|quicktime|webm)$/i.test(path)
