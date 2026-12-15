import { defineConfig } from "@playwright/test"
const db = process.env.TEST_DATABASE_URL
if (db) {
  const url = new URL(db)
  if (!["localhost", "127.0.0.1"].includes(url.hostname) || url.pathname !== "/dsb_test" || url.search)
    throw Error("Use only a local dsb_test database")
}
export default defineConfig({
  testDir: "./tests",
  testMatch: "browser.spec.ts",
  use: { baseURL: "http://127.0.0.1:4510", channel: "chrome" },
  workers: 1,
  outputDir: "./test-results",
  webServer: db
    ? {
        command: "npm run start -- -H 127.0.0.1 -p 4510",
        url: "http://127.0.0.1:4510",
        reuseExistingServer: false,
        env: {
          DATABASE_URL: db,
          CONTACT_EMAIL: "browser@dsb.example",
          RESEND_FROM_EMAIL: "sender@dsb.example",
          RESEND_API_KEY: "re_fake",
          RESEND_BASE_URL: "http://127.0.0.1:54983",
          VERCEL_BLOB_API_URL: "http://127.0.0.1:54983/blob",
          BLOB_READ_WRITE_TOKEN: "vercel_blob_rw_abcdef1234567890_testonly"
        }
      }
    : undefined
})
