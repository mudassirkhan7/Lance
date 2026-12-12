# Vouch

The freelance marketplace for verified, human-made work. Built for the Destroy-athon.

## Run it

```bash
npm install
cp .env.example .env.local   # then paste your Claude API key into .env.local
npm run dev                  # open http://localhost:3000
```

Without an API key the app still works: search uses keyword matching and trial briefs use a template.

## Where things are

| What | File |
|---|---|
| Freelancer profiles (edit this!) | `src/data/freelancers.json` (field guide: `FREELANCER_DATA.md`) |
| Profile schema, verification rules, trust ranking | `src/lib/freelancers.ts` |
| Claude API helper | `src/lib/ai.ts` |
| AI search (backend) | `src/app/api/search/route.ts` |
| Trial-brief generator (backend) | `src/app/api/trial/route.ts` |
| Landing page | `src/app/page.tsx` |
| Search page | `src/app/search/` |
| Swipe discovery | `src/app/discover/` |
| Freelancer profile | `src/app/freelancer/[id]/page.tsx` |
| Trial Work flow | `src/app/trial/[id]/` |
| Badges, cards, header, payout panel | `src/components/` |
| Colors and fonts | `src/app/globals.css` |

## Deploy

Push to GitHub, import the repo on vercel.com, and add `ANTHROPIC_API_KEY` under Settings → Environment Variables.
