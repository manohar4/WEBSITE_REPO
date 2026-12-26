# Portfolio migration

The website can read the same record fields from Supabase. Existing page URLs and Airtable record IDs are preserved.

## Set up

1. Create a Supabase project.
2. Run `supabase/portfolio.sql` in the SQL editor.
3. Create a public Storage bucket named `portfolio-media` for the portfolio images, videos and JSON attachments.
4. In a local terminal, set `AIRTABLE_TOKEN`, `AIRTABLE_BASE_ID`, `SUPABASE_URL` and `SUPABASE_SECRET_KEY` for the migration process. The secret key is for the local migration script only.
5. Run `node scripts/migrate-portfolio.mjs` with Node 18 or newer.
6. Set `REACT_APP_SUPABASE_URL`, `REACT_APP_SUPABASE_PUBLISHABLE_KEY` and `REACT_APP_CONTENT_SOURCE=supabase` in the website's local environment. Restart the development server.

The script copies Projects List, Writing List, DesignLibraryData, Little Details, All-Attachments and Tools. It uploads each attachment and replaces its temporary Airtable URL. It leaves visitor records in Airtable. Rerunning updates records with the same IDs and replaces copied files. Deleted source records are not removed from Supabase.

Check project and writing detail pages, the homepage wheel and the media galleries after switching. URLs embedded inside JSON attachment contents are copied as written and may need updating separately if they point to temporary Airtable attachments.

When the content source is set to Supabase and the URL and publishable key are present, content reads use Supabase and Airtable visitor logging is skipped. The default source remains Airtable.

The current schema stores each Airtable record as JSON in `portfolio_records`. The Supabase table editor can edit those records, but it does not recreate Airtable's views or JSON template editing interface. A dedicated content editor or separate tables can be built for that workflow.
