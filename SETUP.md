# Hari Automobiles Billing — Simple Setup Guide

Follow these 5 short steps to connect your Supabase database and deploy to Netlify.

## 1. Create a Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Open **SQL Editor** in the left menu.
3. Copy everything from `supabase/schema.sql`, paste it in, and click **Run**.

## 2. Turn Off Public Sign-Up
1. Open **Authentication -> Providers -> Email**.
2. Turn **OFF** `Allow new users to sign up`.
3. Click **Save**.

## 3. Add Approved Staff Accounts
1. Open **Authentication -> Users -> Add user -> Create new user**.
2. Enter the staff member's email and password and create the user.
3. Copy that user's **User UID** from the table.
4. In **SQL Editor**, run:
   ```sql
   INSERT INTO public.staff_users (user_id, email, full_name, role)
   VALUES ('PASTE-USER-UID-HERE', 'staff@example.com', 'Staff Name', 'owner');
   ```
   Repeat for every billing desk staff member. Only users listed in `public.staff_users` can read or save bills.

## 4. Connect the App Keys (Never Use a Secret Key)
1. Open **Project Settings -> API**.
2. Copy the **Project URL** and the **Publishable / anon key** (never copy the `service_role` or secret key).
3. For local testing, copy `.env.example` to `.env` and fill in:
   ```
   VITE_SUPABASE_URL="https://your-project-ref.supabase.co"
   VITE_SUPABASE_PUBLISHABLE_KEY="your-publishable-key"
   ```

## 5. Deploy on Netlify
1. Push this project to GitHub and import it in Netlify.
2. Netlify reads `netlify.toml` automatically:
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Redirect rule: `/* -> /index.html (200)`
3. In Netlify **Site configuration -> Environment variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
4. Open **Deploys -> Trigger deploy -> Clear cache and deploy site** (Vite reads `VITE_*` variables only during build time).
5. Your staff can now sign in and manage bills, manual customer addresses, and PIN codes on the live site.
