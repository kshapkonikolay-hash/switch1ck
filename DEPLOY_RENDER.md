Render deployment steps
-----------------------

1. Sign in to https://render.com and connect your GitHub account (authorize access to the repository `switch1ck`).

2. On Render dashboard click **New** → **Web Service** → **Import from Git** and select the repository `kshapkonikolay-hash/switch1ck`.

3. Render will detect `render.yaml` and propose a service named `burmaldavizuals-site`. Confirm the settings.

4. In Render service settings → **Environment** add the following environment variables (leave empty values if you don't use them yet):

- `ADMIN_SECRET` = a long random string (used to view tokens)
- `PUBLIC_BASE_URL` = (leave blank for now; after deploy set to the Render URL)
- `PAYPAL_MODE` = `sandbox` or `live`
- `PAYPAL_BUSINESS_EMAIL` = `kshapkonikolay@gmail.com` (or your PayPal email)
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` = (for email delivery, optional)

5. Create the service. Render will run `npm install` and `npm start` automatically.

6. After the first successful deploy, copy the service URL (e.g. `https://your-app.onrender.com`) and set `PUBLIC_BASE_URL` to that value in Render dashboard, then trigger a redeploy.

7. Verify:
- Visit the public URL — the site should load.
- Test `/ipn` webhook (for PayPal sandbox you can configure IPN or use PayPal sandbox settings).

If you want, I can generate a small README update and a GitHub Actions workflow to automatically deploy to Render via `render.yaml` on push. Reply "do it" and I'll add it.
