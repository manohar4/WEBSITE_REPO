# Portfolio migration and publishing

The site stores portfolio entries in `portfolio_records` and media in the public Storage bucket `portfolio-media`.

## One-time Supabase setup

1. Open the Supabase SQL editor for the portfolio project and run `supabase/portfolio.sql`. This creates the records table and public media bucket, enables read access, and limits record and media writes to the portfolio owner account.
2. In Supabase Authentication, enable Google under **Sign In / Providers**. Create OAuth credentials in Google Cloud, then add the client ID and secret to the Supabase Google provider. In Google Cloud, add the Supabase callback URL shown in the provider settings as an authorized redirect URI.
3. In Supabase Authentication → URL Configuration, allow these site redirect URLs:
   - `https://www.manoharmanu.in/AdminContentManagement?oauth_popup=1`
   - `http://localhost:3000/AdminContentManagement?oauth_popup=1` (local development)
4. Restrict publishing to the portfolio owner Google account, `manoharmanu4444@gmail.com`, through the SQL policies. Public sign-ups can remain disabled; the Google user must exist in Supabase Auth.
5. In a private local environment, set `AIRTABLE_TOKEN`, `AIRTABLE_BASE_ID`, `SUPABASE_URL` and `SUPABASE_SECRET_KEY`. The secret key is only for the import script and must never be placed in a browser environment.
6. Run `node scripts/migrate-portfolio.mjs` to import Airtable data and attachments. If using the prepared CSV/media package instead, run `node scripts/import-portfolio-files.mjs`.
7. Confirm there are records in `portfolio_records` and that the `portfolio-media` bucket exists.
8. Set these public build variables locally and in Netlify, then redeploy:
   - `REACT_APP_SUPABASE_URL`
   - `REACT_APP_SUPABASE_PUBLISHABLE_KEY`
   - `REACT_APP_CONTENT_SOURCE=supabase`

## Editing and publishing

Visit `/AdminContentManagement` and choose **Continue with Google**. The button opens the Google sign-in popup; the popup returns to the editor after authentication. Sign in with `manoharmanu4444@gmail.com`, edit a page or record, then choose **Publish changes**. The editor uploads newly selected images to Storage and writes the content to `portfolio_records`. Project and writing page sections are stored as JSON objects in the same table. Home and About page edits use the `Site Pages` records.

**Save draft** stores a browser-only preview. **Publish changes** requires the owner account and the SQL policies above. Visitors can read portfolio data with the publishable key. Keep Supabase secret keys out of frontend configuration.

After publishing, refresh the live site to see the updates. Netlify deploys from GitHub `main`; content edits do not require a new code deployment once the site has the Supabase environment variables.

The site also needs a one-time migration before it can show the existing full portfolio from Supabase. The editor can publish individual records, but the public site should keep its existing source until the imported record set is present.
