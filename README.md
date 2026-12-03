# NHIS School Management Portal
Existing repository: https://github.com/Shamraiz213/NHIS

## Project stack
Next.js 15, React 19, TypeScript, Tailwind CSS, Supabase Auth/Postgres/RLS, optional Groq FAQ endpoint.

## Implemented in this repository
- Public NHIS landing page and Google OAuth login route.
- Auth callback, protected dashboard route and sign-out endpoint.
- New users default to pending teacher status; the two configured super-admin emails are activated by the Supabase auth trigger.
- Interactive role-based workspaces with student/class/fee/staff/report/attendance/leave/payroll/bank/complaint/print-queue forms and record views.\n- Teacher print-document uploads to a private storage bucket and signed downloads in the printer workspace.\n- Admin parent-to-student linking and staff role/status controls.
- Database schema for students/classes, fee records, bank accounts, challans with four copy labels, teacher assignments, historical student reports, attendance, leave, payroll, availability, complaints and print queue.
- RLS policies that restrict parent data to linked children, payroll to admins, and printer access to print jobs.
- Optional authenticated Groq FAQ API endpoint.

## One-time setup required before login works
1. Create a Supabase project and open SQL Editor.
2. Run the complete `supabase/schema.sql` file.
3. Set exactly two school-controlled admin email addresses:
   `update public.school_settings set super_admin_email_1='admin1@example.com', super_admin_email_2='admin2@example.com' where id=true;`
   Replace both placeholders with the two real admin Gmail addresses. Do this before their first Google sign-in.
4. In Supabase Authentication > Providers, enable Google and configure the Google OAuth client. Add the Supabase callback URL shown by Supabase to the Google Cloud OAuth redirect URI list.
5. In Supabase Authentication URL Configuration, set the Site URL to the Vercel domain and add `https://YOUR-DOMAIN/auth/callback` as an allowed redirect URL.
6. In Vercel Project > Settings > Environment Variables, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   Optional: `GROQ_API_KEY` for the FAQ API. Keep all secret keys server-side; never commit them.
7. Deploy the `main` branch in Vercel. After setting environment variables, redeploy.

## Account workflow
- The two configured email addresses become active super-admins at first login.
- Other new Google accounts are created as pending teachers. Admin must change their profile role to `teacher` and status to `active`.
- Admin can assign `parent` or `printer` roles in the profiles table. Parent-to-student linking is an admin-only operation through `students.parent_user_id`.
- Use test accounts and synthetic data first. Review RLS policies before importing real student records.

## Important scope notes
This repository now contains working role-based data workspaces for the listed records, but it is not yet a fully operational school ERP. Challan PDF generation and bank reconciliation, payroll slip printing, teacher availability routing, automated teacher-parent routing, and full AI-human handoff still require further implementation and school-specific configuration. Real operation also requires the SQL scripts and OAuth/environment setup above. The chat endpoint answers general FAQs only; it does not access private student records or dispatch complaints to teachers.

## Local development
```bash
npm install
cp .env.example .env.local
npm run dev
```
