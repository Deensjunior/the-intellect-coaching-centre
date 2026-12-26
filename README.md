# THE INTELLECT COACHING CENTRE

A responsive education-centre web application starter built with React, TypeScript, Tailwind CSS, Supabase and Vite.

## Included
- Public website pages: Home, About, Programmes, Admissions, Registration, Contact and FAQ.
- Supabase email/password sign-in and protected role-aware workspace.
- Student, teacher and administrator navigation foundations.
- Registration form that writes to Supabase and creates a unique registration reference.
- Data views for students, programmes, materials, payments, announcements, results and settings.
- PostgreSQL schema, indexes, role helpers and Row Level Security policies.
- Responsive layouts for desktop, tablet and mobile.

## Before you use it
This is a deployable project foundation, not a connected live institution system yet. You must configure Supabase, review security policies, create admin/teacher accounts, and complete the operational workflows (payment verification UI, PDF receipts, file upload UI, result-entry forms and reporting) before real-world use. The interface intentionally does not fake successful payments or fabricate records.

## 1. Install
Install Node.js LTS, then open this folder in VS Code or Cursor. In the terminal:

```bash
npm install
```

## 2. Create Supabase project
1. Create a project at https://supabase.com/.
2. Open the SQL Editor and run `supabase/migrations/0001_initial_schema.sql`.
3. In Project Settings -> API, copy the Project URL and anon/public key.
4. Copy `.env.example` to `.env` and fill in the values:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
VITE_WHATSAPP_NUMBER=2348000000000
```

The anon key is intended for browser use when Row Level Security is correctly configured. Never put the `service_role` key in `.env` or frontend code.

## 3. Run locally
```bash
npm run dev
```
Open the local URL printed in the terminal.

## 4. Create the first administrator
1. Register an account through Supabase Auth (or the app's future signup flow).
2. Verify the email if email confirmation is enabled.
3. In Supabase SQL Editor, run this using the email you registered:

```sql
update public.profiles
set role = 'admin'
where email = 'your-admin-email@example.com';
```

Only an existing trusted project owner should do this. Do not expose admin role assignment to public signup.

## 5. Deploy to Vercel
1. Push the project to a private/public GitHub repository.
2. Import the repository at https://vercel.com/.
3. Add the three `VITE_...` environment variables in Vercel Project Settings -> Environment Variables.
4. Deploy. Add SPA rewrite if needed (Vercel generally handles Vite fallback automatically).

## Important security and production checklist
- Review every RLS policy with test accounts for each role before real student data is entered.
- The included `students` table policy is intentionally staff-visible for basic teacher workflows; production deployments should restrict teacher access to students assigned to their programmes.
- Restrict teacher results to assigned programmes on the server/database before launch.
- Create a private Supabase Storage bucket named `learning-materials`, and write storage policies that allow only authorised teachers/admins to upload and only entitled users to download.
- Add server-side/admin functions for approval, payment verification and receipt issuance. Never let browser clients confirm their own payments.
- Add rate limiting / CAPTCHA for anonymous public registration.
- Add privacy notice, retention policy, consent and backup plan before collecting personal data.
- Configure Supabase Auth email templates and password reset flow.
- Set the real WhatsApp number in `.env`.
- PDF receipt generation and a full admin verification workflow are not yet implemented in this starter. Do not treat a pending registration or payment as confirmed.

## Project structure
```
src/
  components/       Shared visual components and application shell
  context/          Authentication state
  lib/              Supabase client
  pages/            Public pages, registration, login and portal views
  types.ts          Shared TypeScript types
  styles.css        Design system and responsive styles
supabase/
  migrations/       PostgreSQL schema and RLS policies
```

## Available scripts
- `npm run dev` — local development
- `npm run build` — TypeScript check and production build
- `npm run preview` — preview production build
