import './(admin)/admin/admin.css'

/** Any address that doesn't exist. */
export default function GlobalNotFound() {
  return (
    <html lang="ka">
      <body className="admin">
        <main className="login">
          <div className="card">
            <h1>გვერდი ვერ მოიძებნა</h1>
            <p className="lead" lang="en">
              Page not found
            </p>
            <a className="b" href="/">
              მთავარი გვერდი · Home
            </a>
          </div>
        </main>
      </body>
    </html>
  )
}
