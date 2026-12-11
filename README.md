# CARTEL Workforce Attendance & Payroll

A GitHub Pages frontend with a Supabase backend. GitHub Pages serves only the public website. Authentication, role checks, attendance locking, payroll records, audit history and integration secrets stay on Supabase.

## Architecture
- Frontend: `public/` (GitHub Pages).
- Backend/database: Supabase Auth + PostgreSQL + Edge Functions.
- Google Sheets: optional server-side sync through a Google Apps Script web app. The Apps Script secret is stored as a Supabase Edge Function secret, never in browser code.
- Timezone: `Africa/Kigali`.
- Payroll is calculated and reported; no money is transferred.

## Important security setup
The usernames/passwords supplied in the project brief are bootstrap credentials. They are temporary. Bootstrap users, then require each account to change its password immediately. Do not publish credentials in GitHub. The `bootstrap-users` function accepts the initial passwords only as server-side secrets and is intended to be run once by the project owner.

## 1. Create Supabase project
1. Create a project at https://supabase.com.
2. In Project Settings → API, copy the Project URL and anon/public key.
3. In Authentication settings, enable email/password. This starter maps usernames to internal email aliases (`username@cartel.local`) for Supabase Auth. These are login identifiers, not real email addresses.
4. Run the SQL in `supabase/migrations/001_schema.sql` in Supabase SQL Editor.
5. Deploy Edge Functions:
   - `supabase functions deploy bootstrap-users`
   - `supabase functions deploy attendance`
   - `supabase functions deploy admin-correction`
   - `supabase functions deploy change-password`
   - `supabase functions deploy reminders`
   - `supabase functions deploy sheets-sync`
6. Set secrets (never commit them):
   - `supabase secrets set SUPABASE_URL=... SUPABASE_ANON_KEY=... SUPABASE_SERVICE_ROLE_KEY=...`
   - `supabase secrets set BOOTSTRAP_TOKEN=... ADMIN_INITIAL_PASSWORD=... AIMABLE_INITIAL_PASSWORD=... SHEMA_INITIAL_PASSWORD=...`
   - Optional: `supabase secrets set SHEETS_WEB_APP_URL=... SHEETS_SHARED_SECRET=...`
7. Invoke `bootstrap-users` once with an authenticated project-owner/admin setup token, or use Supabase dashboard to create the three Auth users and add matching `profiles` rows. For a production rollout, use the Supabase dashboard's Edge Function invoke panel with an owner-only setup token. Never expose the service-role key.
8. After initial bootstrap, remove the three `*_INITIAL_PASSWORD` secrets and disable or delete the bootstrap function.

## 2. Publish on GitHub Pages
1. Create a private GitHub repository named `cartel-workforce`.
2. Upload the contents of this folder to the repository root.
3. In `public/app.js`, replace `YOUR_SUPABASE_PROJECT_URL` and `YOUR_SUPABASE_ANON_KEY`.
   - The anon key is designed to be public. Database RLS is the security boundary.
4. In GitHub → Settings → Pages, deploy from branch `main`, folder `/public`.
5. Your site will be available at `https://YOUR_GITHUB_USERNAME.github.io/cartel-workforce/`.

## 3. Google Sheets
Create an Apps Script project attached to the supplied spreadsheet. Paste `google-apps-script/Code.gs` (included in this repo), set `SHARED_SECRET` in Script Properties, and deploy as a Web App:
- Execute as: Me
- Who has access: Anyone
Copy the Web App URL into Supabase secret `SHEETS_WEB_APP_URL`; set the same shared secret as `SHEETS_SHARED_SECRET`.
The Apps Script endpoint accepts only signed shared-secret requests and writes to the four requested tabs. The secret is held server-side in Supabase and Script Properties. For stricter enterprise deployment, replace the shared-secret bridge with Google OAuth/service-account integration.

## 4. Reminders
The reminders Edge Function sends configured reminders only when an email provider is added. This starter records reminder events and exposes in-app pending indicators. To enable WhatsApp/email delivery, connect an approved provider (e.g. WhatsApp Business Cloud API or an email provider), add credentials as Supabase secrets, and implement its delivery call in `reminders/index.ts`. No messages are sent until configured.

Schedule the function twice daily using Supabase Cron/pg_cron or an external scheduler, with `Africa/Kigali` schedule times. Example schedule: 08:00 and 10:00 Kigali time.

## 5. Default accounts
- `admin` — Super Administrator
- `aimable` — IRADUHA HIMBAZWA AIMABLE, Technician, RWF 7,000/day
- `shema` — SHEMA SAMUEL, Helper, RWF 3,500/day

The brief specified `Admin2026` for all accounts. Set that value as the initial secret only during setup, then force password change. Do not leave shared default passwords active.

## 6. Current implementation scope
Included: login, role-specific views, daily YES/NO submission, mandatory absence reason, server-side one-per-day enforcement, locked worker submissions, admin corrections with audit trail, date-range payroll, worker history, responsive layout, CSV export, first-login password-change flag and Google Sheets sync bridge.
Not yet enabled until credentials/provider configuration and end-to-end testing: live WhatsApp/email reminders, PDF export library, automatic scheduled sync, and live Google Sheets writes. The initial release is a deployable implementation starter, not a verified production deployment. The backend endpoints are present; configure and test these integrations before operational use.
