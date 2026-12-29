import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import ImageGallery from "@/components/work/image-gallery"

it.each([{ photos: ["/projects/sage-kitchen-1.webp"] }, { photos: [] }])(
  "renders only stills before playback",
  ({ photos }) => {
    const video = "/projects/walkthrough.mp4"
    const html = renderToStaticMarkup(
      createElement(ImageGallery, { title: "Remodel", urlList: [video, ...photos] })
    )
    expect(html).toContain("Play Remodel, video 1")
    expect(html).toContain(photos.length ? "sage-kitchen-1.webp" : "house-elevation.svg")
    expect(html).not.toContain(video)
    expect(html).not.toContain("<video")
  }
)
