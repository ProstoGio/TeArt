# TeArt / თეart

Site for handmade silk-ribbon embroidery pictures, in Georgian and English, with an admin page for the owner.

- **Site:** `/`. Built from the saved works and texts, then served from Vercel's cache.
- **Admin:** `/admin`. Works, messages from the contact form, site info and texts, and admins. Saves are live within seconds.
- **Stack:** Next.js on Vercel, Firebase (Firestore and sign-in), Cloudinary for photos. Same as Mirabelle.
- **Setting up the accounts:** [docs/setup.md](docs/setup.md)

## Where things are

| | |
|---|---|
| `src/site/` | The public page: `page.html` (layout), `site.css`, `site.js`, and `render.ts`, which fills in the data |
| `src/data/seed.json` | Starting works and texts, used until the database is connected |
| `src/app/(admin)/`, `src/components/admin/` | The admin page |
| `src/app/api/` | Contact form and sign-in |
| `src/lib/` | Validation, formatting, admin texts; `server/` holds the database code and admin actions |
| `public/` | Photos, font, icons |
| `tests/` | Run on Vercel before every build; a failing test stops the deploy |

## Working on it

Every push to `main` goes live. Any other branch gets its own preview address. Previews have no database keys, so their
`/admin` opens without a password on made-up data, and nothing changed there is kept.

Locally (needs Node 24 and about 2 GB of free memory): `npm install`, `npm test`, `npm run dev`.
