import type { Metadata } from 'next'
import './(admin)/admin/admin.css'

export const metadata: Metadata = { title: 'TeArt' }

/** Any address that doesn't exist. */
export default function GlobalNotFound() {
  return (
    <html lang="ka">
      <body className="admin" style={{ fontFamily: "system-ui, sans-serif" }}>
        <main className="login">
          <div className="card">
            <h1 style={{ fontFamily: "inherit" }}>გვერდი ვერ მოიძებნა</h1>
            <p className="lead" lang="en">
              Page not found
            </p>
            <a className="b" href="/" style={{ fontFamily: "inherit" }}>
              მთავარი გვერდი · Home
            </a>
          </div>
        </main>
      </body>
    </html>
  )
}
