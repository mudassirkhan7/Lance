# Freelancer profile data

All profiles live in **`src/data/freelancers.json`**, which is a JSON array (`[ ... ]`) of profile objects.
When the app starts, it checks every profile. If a field is missing or wrong, the error says which profile and which field to fix.

> Tip: while `npm run dev` is running, saving the JSON file updates the site automatically.

## Fields

| Field | Type | Required | Example | Used for |
|---|---|---|---|---|
| `id` | text: lowercase letters, numbers and dashes | ✅ | `"maya-chen"` | The page URL (`/freelancer/maya-chen`). Must be unique. |
| `name` | text | ✅ | `"Maya Chen"` | Everywhere |
| `headline` | text (one line) | ✅ | `"Moody food & lifestyle photographer"` | Cards, swipe deck, profile |
| `category` | one of: `Photography`, `Videography`, `Design`, `Illustration`, `Music & Audio`, `Writing`, `Development`, `Marketing`, `Other` | ✅ | `"Photography"` | Search filters. Creative categories rank higher. |
| `skills` | list of text (at least 1) | ✅ | `["food photography", "Lightroom"]` | Search, profile tags, trial prompts |
| `styleTags` | list of text | optional (default `[]`) | `["moody", "natural light"]` | AI search ("moody", "minimal"…) |
| `location` | text | ✅ | `"Austin, TX"` | Profile, search |
| `languages` | list of text | optional (default `["English"]`) | `["English", "Spanish"]` | Profile |
| `avatarUrl` | image URL or path, or `""` | optional | `"/images/maya/avatar.jpg"` | Small profile photo. Leave it as `""` to show an initials badge instead. |
| `coverImageUrl` | image URL or path | ✅ | `"/images/maya/cover.jpg"` | Card image and the full swipe card, so use a strong portrait-friendly image |
| `bio` | text (a short paragraph; `\n` makes a new line) | ✅ | `"I shoot warm, natural-light…"` | Profile, AI search |
| `startingPrice` | number (USD) | ✅ | `250` | Cards, budget filtering |
| `trialPrice` | number (USD) | ✅ | `15` | "Request a $15 trial" button |
| `deliveryDays` | whole number | ✅ | `3` | Profile, AI search |
| `rating` | number 0–5 | ✅ | `4.9` | Stars |
| `reviewCount` | whole number | ✅ | `87` | Stars "(87)" |
| `completedJobs` | whole number | ✅ | `120` | Profile |
| `responseTime` | text | optional (default `"Within a day"`) | `"Within 1 hour"` | Profile |
| `available` | true / false | optional (default `true`) | `true` | Shows "Currently booked" when false |
| `verification.idVerified` | true / false | ✅ | `true` | Blue **Verified Human** badge |
| `verification.verifiedOn` | date `YYYY-MM-DD` | ✅ | `"2026-11-02"` | The badge lasts **180 days** from this date. Older dates show "Verification expired", which is useful for demoing accountability. |
| `humanMade` | true / false | ✅ | `true` | Green **Human-made** tag ("passed stock/AI scan") |
| `aiToolUse` | `"none"` or `"assistive"` | ✅ | `"none"` | Trust check panel. Fully-AI sellers aren't allowed, so there's no third option. |
| `portfolio` | list (at least 1) of `{ title, imageUrl, description? }` | ✅ | see below | Profile gallery; the first 3 appear on swipe cards |
| `riskFlags` | list of `{ signal, detail, detectedOn }` | optional (leave out for normal accounts) | see "Suspicious accounts" below | Any flag shows a red **Account under review** panel, pauses hiring and ranks the account last |

## Copy-paste template (one profile)

```json
[
  {
    "id": "",
    "name": "",
    "headline": "",
    "category": "Photography",
    "skills": [],
    "styleTags": [],
    "location": "",
    "languages": ["English"],
    "avatarUrl": "",
    "coverImageUrl": "",
    "bio": "",
    "startingPrice": 0,
    "trialPrice": 15,
    "deliveryDays": 3,
    "rating": 5.0,
    "reviewCount": 0,
    "completedJobs": 0,
    "responseTime": "Within 1 hour",
    "available": true,
    "verification": { "idVerified": true, "verifiedOn": "2026-12-01" },
    "humanMade": true,
    "aiToolUse": "none",
    "portfolio": [
      { "title": "", "imageUrl": "", "description": "" }
    ]
  }
]
```

Separate profiles with a comma: `[ {…}, {…}, {…} ]`.

## Images

- **Easiest:** put image files in `public/images/` (for example `public/images/maya/cover.jpg`) and write the path **without** `public`: `"/images/maya/cover.jpg"`.
- Full web URLs (`https://…`) work too.
- Only use photos you have permission to use, such as your team's own work or free-licence images with credit. For a platform about authentic, human-made work, that matters.

## Tips for a great demo

- Make **8–15 profiles** with plenty of variety in category, price and style so AI search has something to choose between. Lead with photographers and videographers.
- Write `styleTags` and `bio` with descriptive words ("moody", "cinematic", "playful"). AI search matches on them.
- Include one profile with an **old `verifiedOn` date** (more than 6 months ago) and one with `"humanMade": false` to show what the trust system does.

## Suspicious accounts (`riskFlags`)

To show the trust system catching a bad account, add `riskFlags` to a profile. `signal` must be one of:

| `signal` | Shown as |
|---|---|
| `unusual-login-location` | Unusual login location |
| `rapid-location-change` | Rapid location changes |
| `frequent-account-changes` | Frequent account changes |
| `suspicious-portfolio` | Suspicious portfolio uploads |
| `spam-messaging` | Unusual messaging patterns |
| `payment-changes` | Sudden payment changes |
| `multiple-complaints` | Multiple complaints |
| `unusual-account-access` | Unusual account access |

```json
"riskFlags": [
  { "signal": "unusual-login-location", "detail": "Signed in from Lagos; every login before was from Chicago.", "detectedOn": "2026-12-09" }
]
```

See `jordan-blake` and `ava-sterling` in `freelancers.json` for full examples.
