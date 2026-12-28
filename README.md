# IdeaHub

IdeaHub is a community platform for sharing proposals, discovering approved
ideas, and voting on ideas that matter.

## Supabase setup

In PowerShell, copy the example environment file:

```powershell
Copy-Item .env.example .env.local
```

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in
`.env.local` using the values from your Supabase project's API settings, then
restart the development server. Use only the publishable key in browser-visible
configuration; never put a service-role key in a `NEXT_PUBLIC_` variable or
commit `.env.local`.

## Public ideas and vote privacy

By default, logged-out visitors can only see ideas whose status is `approved`.
To configure the required table grants, row-level security policies, and
privacy-preserving vote-count function:

1. Open your Supabase project's **SQL Editor**.
2. Paste the contents of [`supabase/public-ideas.sql`](./supabase/public-ideas.sql)
   and run it.

The SQL grants anonymous visitors access only to public idea columns and
approved rows. Vote totals and the current user's own vote state are returned
by an aggregate function; anonymous visitors do not receive individual voter
IDs. Authenticated users can add or remove only their own votes. Pending and
rejected ideas are not exposed to anonymous visitors.

## Run locally

```powershell
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The homepage is implemented in [`src/app/page.tsx`](./src/app/page.tsx).

## Learn more

- [Next.js documentation](https://nextjs.org/docs)
- [Supabase documentation](https://supabase.com/docs)
- [Deploying Next.js](https://nextjs.org/docs/app/building-your-application/deploying)
