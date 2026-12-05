# MalikUzairMk — Professional Links Portal

Black + gold responsive website: animated welcome screen, registration/login, member dashboard with 10 link cards, and admin panel for link and user management.

## Technology
- React + Vite
- Supabase Auth + Postgres + Row Level Security
- Vercel hosting

## Setup (mobile-friendly)

### 1. Supabase project
1. Supabase par free project create karein.
2. Project Settings → API mein Project URL aur publishable/anon key copy karein.
3. Is project ke `.env.example` ko `.env` naam dein.
4. `.env` mein values paste karein:
   - `VITE_SUPABASE_URL=...`
   - `VITE_SUPABASE_ANON_KEY=...`
   Publishable/anon key frontend mein use ho sakti hai; **service_role/secret key kabhi `.env` ya frontend mein mat paste karein.**

### 2. Database
1. Supabase → SQL Editor → New query.
2. `supabase/schema.sql` ka poora content paste karke Run karein.
3. Authentication → Providers → Email mein Email provider enabled rakhein.
4. Testing ke liye email confirmation off kar sakte hain; public website ke liye email confirmation on rakhna behtar hai.

### 3. Install and run
Terminal mein:
```bash
npm install
npm run dev
```
Production build check:
```bash
npm run build
```

### 4. Apna account Admin banayein
1. Website par pehle apne email se Register karein.
2. Supabase → Table Editor → `profiles` table kholein.
3. Apne email wali row mein `role` ko `admin` kar dein.
   Ya SQL Editor mein:
```sql
update public.profiles set role = 'admin' where email = 'YOUR_EMAIL_ADDRESS';
```
4. Website se sign out karke dobara login karein. Dashboard par Admin Panel button aa jayega.

### 5. Admin delete-user function deploy karein
Admin panel mein user delete karne ke liye Supabase Edge Function deploy karna zaroori hai. Supabase CLI use karein:
```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy admin-delete-user
```
Function ko Supabase ke default `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` environment secrets chahiye. Supabase Edge Functions mein ye platform secrets aam tor par available hote hain. Agar project mein missing hon to Dashboard → Edge Functions → Secrets mein set karein. **Service role key sirf server-side Edge Function secret mein rakhein, browser code mein kabhi nahi.**

### 6. Vercel deployment
1. Project GitHub repository mein upload karein.
2. Vercel → Add New → Project → GitHub repository import karein.
3. Framework preset Vite select/auto-detect karein.
4. Environment Variables mein `.env` wali dono values add karein:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy press karein.

## Admin panel features
- Add, edit, delete and activate/deactivate dashboard links.
- View registered users.
- Block/unblock users.
- Permanently delete a user through the protected Supabase Edge Function.

## Important security notes
- Passwords are handled by Supabase Auth; this project does not store plaintext passwords.
- Database tables use Row Level Security policies.
- Admin role is assigned manually in Supabase by the project owner.
- Never expose Supabase `service_role` or secret keys in frontend files, GitHub, or Vercel `VITE_` variables.
- Use HTTPS and enable email confirmation for a public launch.
- The ten initial links are placeholders (`https://example.com`). Replace them in Admin Panel with your real video/file/website URLs.
- Anyone can register unless you turn off public signups in Supabase Auth settings. If you want invite-only registration, disable public signups and add an invitation workflow.
