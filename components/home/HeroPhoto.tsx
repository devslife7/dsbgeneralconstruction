"use client"

import Image from "next/image"
import { useState } from "react"
import preview from "@/public/images/house-at-dusk.webp"

// Binyamin Mellish / Pexels, photo 186077. Use the 3352px original for responsive delivery.
const original = "https://images.pexels.com/photos/186077/pexels-photo-186077.jpeg?cs=srgb&dl=pexels-binyaminmellish-186077.jpg&fm=jpg"

export default function HeroPhoto() {
  const [useLocal, setUseLocal] = useState(false)
  return (
    <Image
      src={useLocal ? preview : original}
      alt=""
      fill
      preload
      sizes="100vw"
      placeholder="blur"
      blurDataURL={preview.blurDataURL}
      className="object-cover object-[60%_52%] sm:object-[center_50%]"
      onError={useLocal ? undefined : () => setUseLocal(true)}
    />
  )
}
