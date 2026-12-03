# NHIS — School Management Portal

A role-based school management system built with Next.js, TypeScript, Tailwind CSS and Supabase.

## Planned roles
- Exactly two configured super-admin accounts
- Teacher accounts requiring admin approval; admins can block access
- Parents linked to a student through a verified invitation/approval process
- Print operator restricted to the print queue

## Planned modules
Fees and unpaid-month tracking; four-copy A4 challans; teacher attendance and class reports; parent report history; salary, allowances and leave; complaints and teacher availability; restricted paper-print queue; optional Groq-powered FAQ assistant.

## Local development
1. Install Node.js 20.9+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and fill in Supabase values.
4. Run `npm run dev`.

## Security notes
- Never commit `.env.local`, API keys, service-role keys, student records or real credentials.
- Public repository contains source code only. Use hosting environment variables for secrets.
- Authorization must be enforced on the server and with Supabase Row Level Security (RLS), not only by hiding UI controls.
- Do not create the two super-admin accounts from public sign-up. Provision and verify them through a secure server-side setup process.

## Current status
Initial Next.js project scaffold and public landing page. Authentication, database schema, role policies, operational modules, automated tests and deployment are not yet complete.
