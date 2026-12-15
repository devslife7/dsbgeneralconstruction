import { business } from "@/lib/site"
import { isAdmin } from "@/lib/auth"
import { signOut } from "@/actions/admin"
import AdminForm from "@/components/work/forms/AdminForm"
import Link from "next/link"

export const metadata = { title: "Project administration", robots: { index: false, follow: false } }
export default async function Admin() {
  const admin = await isAdmin()
  return (
    <section className="wrap section min-h-[64vh]">
      <div className="mx-auto max-w-md">
        <p className="eyebrow">{business.name}</p>
        <h1 className="heading mb-8">{admin ? "Manage projects" : "Admin sign-in"}</h1>
        {admin ? (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link className="cta" href="/work">
              Open portfolio
            </Link>
            <Link className="underline" href="/gallery">
              Manage gallery
            </Link>
            <form action={signOut}>
              <button className="underline">Sign out</button>
            </form>
          </div>
        ) : (
          <AdminForm />
        )}
      </div>
    </section>
  )
}
