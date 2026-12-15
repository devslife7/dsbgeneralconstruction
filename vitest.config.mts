import { defineConfig } from "vitest/config"
import { fileURLToPath } from "node:url"
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  test: {
    include: ["tests/*.test.ts"],
    env: {
      CONTACT_EMAIL: "owner@dsb.example",
      RESEND_API_KEY: "re_test",
      RESEND_FROM_EMAIL: "sender@dsb.example",
      BLOB_READ_WRITE_TOKEN: "vercel_blob_rw_abcdef1234567890_testonly"
    }
  }
})
