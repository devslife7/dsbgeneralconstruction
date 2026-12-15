import { execFileSync } from "node:child_process"
import { PrismaClient } from "@prisma/client"
import { head, list } from "@vercel/blob"
import { generateClientTokenFromReadWriteToken, put } from "@vercel/blob/client"
import { examples, drawing } from "./sample-art.mjs"
import store from "../lib/data/blob.json" with { type: "json" }

const url = new URL(process.env.DATABASE_URL)
url.searchParams.set("schema", "dsb_preview")
// Neon may retain the default search path for raw SQL even with Prisma's schema option.
if (process.argv[2] !== "init") url.searchParams.set("options", "-csearch_path=dsb_preview")
process.env.DATABASE_URL = url.href
const db = new PrismaClient({ datasources: { db: { url: url.href } } })

async function verifySchema(client) {
  const [row] = await client.$queryRaw`SELECT current_schema()::text AS name`
  if (row.name !== "dsb_preview") throw Error("Refusing to run outside dsb_preview")
}

async function seed() {
  if (
    !process.env.BLOB_READ_WRITE_TOKEN?.toLowerCase().startsWith(
      "vercel_blob_rw_" + store.hostname.split(".")[0] + "_"
    )
  )
    throw Error("Check the project's store token.")
  const inventory = await list({ prefix: "samples/v1/" })
  const projects = []
  for (const [key, title, description] of examples) {
    const files = []
    for (const variant of [1, 2]) {
      const pathname = "samples/v1/" + key + "-" + variant + ".webp"
      if (!inventory.blobs.some(b => b.pathname === pathname)) {
        const bytes = await drawing(key, title, variant)
        const token = await generateClientTokenFromReadWriteToken({
          pathname,
          allowedContentTypes: ["image/webp"],
          maximumSizeInBytes: bytes.length,
          addRandomSuffix: false,
          allowOverwrite: false,
          validUntil: Date.now() + 300000
        })
        await put(pathname, bytes, { access: "public", token, contentType: "image/webp" })
      }
      const media = await head(pathname)
      if (
        media.url !== "https://" + store.hostname + "/" + pathname ||
        media.contentType !== "image/webp" ||
        !media.size
      )
        throw Error("Unexpected media in test store")
      files.push(media.url)
    }
    projects.push({ slug: "sample-" + key, title: "Sample · " + title, description, files, published: true })
  }
  await db.$transaction(async tx => {
    await verifySchema(tx)
    for (const data of projects)
      await tx.work.upsert({ where: { slug: data.slug }, create: data, update: {} })
  })
  console.log("Verified four sample projects in dsb_preview and eight illustrations in Blob.")
}

try {
  switch (process.argv[2]) {
    case "init":
      execFileSync("npm", ["run", "db:deploy"], { stdio: "inherit" })
      break
    case "seed":
      await seed()
      break
    case "dev":
      await verifySchema(db)
      await db.$disconnect()
      execFileSync(
        process.execPath,
        ["node_modules/next/dist/bin/next", "dev", "--hostname", "127.0.0.1", ...process.argv.slice(3)],
        { stdio: "inherit" }
      )
      break
    default:
      throw Error("Choose init, seed or dev")
  }
} finally {
  await db.$disconnect()
}
