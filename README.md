# Back2You

Next.js (TypeScript) + Supabase. Students sign in with their university email, post found items, and owners claim them with a verification answer and contact details that only the finder can see.

## Setup

1. Install Node.js 18+ from nodejs.org.
2. Create a free project at supabase.com.
3. In Supabase, open **SQL Editor**, paste all of `supabase/schema.sql` and run it.
   First change `university.edu.ng` in that file to your school's email domain.
4. In Supabase, go to **Project Settings > API** and copy the Project URL and the anon public key.
5. Copy `.env.example` to `.env.local` and paste those two values in.
6. In a terminal, inside this folder:

       npm install
       npm run dev

   Open http://localhost:3000.

## Deploy (free)

Push the folder to GitHub, import it at vercel.com, and add the same two environment variables. In Supabase, go to **Authentication > URL Configuration** and add your Vercel URL as the Site URL.

## Notes

- Claims are protected by Row Level Security: only the claimer and the item's finder can read them.
- Photos are stored in a public bucket. Tell finders not to photograph ID cards.
- Next steps: in-app chat, "report post" button, auto-archive after 60 days, PWA install support.
