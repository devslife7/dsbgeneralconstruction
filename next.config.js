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
    remotePatterns: ["/uploads/**", "/samples/v1/**"].map(pathname => ({
      protocol: "https",
      hostname,
      pathname,
      search: ""
    }))
  }
}
