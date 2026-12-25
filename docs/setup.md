# Connecting the admin page

Until these steps are done, the site shows the starting works and texts from `src/data/seed.json`,
the contact form tells visitors to call instead, and `/admin` says "Setup needed".

You need two free accounts, about 20 minutes, and the Vercel project's settings open in another tab:
**Vercel → teart → Settings → Environment Variables**. Add every variable below for **Production only**.

## 1. Firebase (database and sign-in)

1. Open <https://console.firebase.google.com> and create a project, for example `teart`. The free Spark plan is enough.
2. **Firestore Database → Create database**: choose **production mode** and the location `europe-west3` (Frankfurt).
   Production mode blocks all browser access, which is the same as `firestore.rules` in this repository.
3. **Authentication → Get started → Sign-in method**: turn on **Email/Password**.
4. **Authentication → Users → Add user**: your email and a password you choose. This will be the first admin.
5. **Project settings → General → Your apps**: add a **Web app**. Copy three values into Vercel:

   | Vercel variable | From Firebase |
   |---|---|
   | `NEXT_PUBLIC_FIREBASE_API_KEY` | `apiKey` |
   | `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | `authDomain` |
   | `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | `projectId` |

6. **Project settings → Service accounts → Generate new private key**. A file downloads. Open it in a text editor and
   paste everything in it into `FIREBASE_SERVICE_ACCOUNT`. **It is a secret**: don't send it to anyone or put it in the
   project folder, and delete the file afterwards.
7. Add `FIRST_ADMIN_EMAIL` with the same email as in step 4.

## 2. Cloudinary (photos added in the admin page)

Sign up at <https://cloudinary.com> (free plan), open **Settings → API Keys**, and copy into Vercel:
`NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (secret).

## 3. Finish

1. Add `IP_HASH_SALT` with any long random text.
2. **Vercel → Deployments → ⋯ on the newest one → Redeploy**, so the site picks up the variables.
3. Open `/admin` on the site and sign in. The first sign-in copies the starting works and texts into the database.
4. In the **Admins** tab add the owner's email and send her the link that appears. She chooses her own password.

Optional: Firestore → TTL policies → collection `ratelimits`, field `expireAt` clears old spam-limit records by itself.
