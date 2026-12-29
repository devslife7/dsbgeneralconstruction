import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"
import ImageGallery from "@/components/work/image-gallery"

it("loads the active photo and both wraparound neighbors at display size", () => {
  const urlList = ["one", "two", "three", "four", "five"].map(name => "/projects/" + name + ".webp")
  const html = renderToStaticMarkup(createElement(ImageGallery, { title: "Bathroom", urlList }))
  const slides = (html.match(/<img\b[^>]+>/g) ?? []).filter(tag => tag.includes('loading="eager"'))
  expect(slides).toHaveLength(3)
  for (const [i, name] of ["one", "two", "five"].entries()) {
    expect(slides[i]).toContain(name + ".webp")
    expect(slides[i]).toMatch(new RegExp('fetchpriority="' + (i === 0 ? "high" : "low") + '"', "i"))
  }
})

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
