const { hostname } = require("./lib/data/blob.json")

/** @type {import('next').NextConfig} */
module.exports = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }
        ]
      }
    ]
  },
  images: {
    qualities: [75, 90],
    remotePatterns: ["/uploads/**", "/samples/v1/**"].map(pathname => ({
      protocol: "https",
      hostname,
      pathname,
      search: ""
    })).concat({
      protocol: "https",
      hostname: "images.pexels.com",
      pathname: "/photos/186077/pexels-photo-186077.jpeg",
      search: "?cs=srgb&dl=pexels-binyaminmellish-186077.jpg&fm=jpg"
    })
  }
}
