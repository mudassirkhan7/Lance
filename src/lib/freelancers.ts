// ─────────────────────────────────────────────────────────────
// Freelancer data layer
//
// All freelancer profiles live in src/data/freelancers.json.
// This file describes the shape every profile must have (the "schema"),
// checks the JSON against it when the app starts, and exports helpers
// the rest of the app uses. See FREELANCER_DATA.md for a field guide.
// ─────────────────────────────────────────────────────────────
import { z } from "zod";
import rawData from "@/data/freelancers.json";

export const CATEGORIES = [
  "Photography",
  "Videography",
  "Design",
  "Illustration",
  "Music & Audio",
  "Writing",
  "Development",
  "Marketing",
  "Other",
] as const;

/** Creative categories get a boost in rankings (human-made creative work first). */
export const CREATIVE_CATEGORIES: readonly string[] = [
  "Photography",
  "Videography",
  "Design",
  "Illustration",
  "Music & Audio",
];

const dateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "must be a date written as YYYY-MM-DD");

export const PortfolioItemSchema = z.object({
  title: z.string().min(1),
  imageUrl: z.string().min(1),
  description: z.string().optional(),
});

/**
 * The 8 warning signs Lance watches for. Each key below is what you write in
 * freelancers.json; the label/description is what the profile page shows.
 */
export const RISK_SIGNALS = {
  "unusual-login-location": {
    label: "Unusual login location",
    description: "Logged in from a location very different from the usual one.",
  },
  "rapid-location-change": {
    label: "Rapid location changes",
    description: "Logins from far-apart places within an impossibly short time.",
  },
  "frequent-account-changes": {
    label: "Frequent account changes",
    description: "Name, photo or identity details changed repeatedly.",
  },
  "suspicious-portfolio": {
    label: "Suspicious portfolio uploads",
    description: "Work appears copied from another creator or falsely attributed.",
  },
  "spam-messaging": {
    label: "Unusual messaging patterns",
    description: "Large volumes of identical or spam-like messages sent to clients.",
  },
  "payment-changes": {
    label: "Sudden payment changes",
    description: "Payment details changed repeatedly or unusual payment arrangements requested.",
  },
  "multiple-complaints": {
    label: "Multiple complaints",
    description: "Several independent clients reported scams, impersonation or misleading work.",
  },
  "unusual-account-access": {
    label: "Unusual account access",
    description: "Login behaviour suggests someone other than the verified owner is using the account.",
  },
} as const;

export type RiskSignal = keyof typeof RISK_SIGNALS;

const RiskFlagSchema = z.object({
  signal: z.enum(Object.keys(RISK_SIGNALS) as [RiskSignal, ...RiskSignal[]]),
  detail: z.string().min(1),
  detectedOn: dateString,
});

export type RiskFlag = z.infer<typeof RiskFlagSchema>;

export const FreelancerSchema = z.object({
  id: z
    .string()
    .regex(/^[a-z0-9-]+$/, "use lowercase letters, numbers and dashes only (e.g. maya-chen)"),
  name: z.string().min(1),
  headline: z.string().min(1),
  category: z.enum(CATEGORIES),
  skills: z.array(z.string()).min(1),
  styleTags: z.array(z.string()).default([]),
  location: z.string().min(1),
  languages: z.array(z.string()).default(["English"]),
  // Leave avatarUrl as "" to show a coloured initials badge instead of a photo.
  avatarUrl: z.string().default(""),
  coverImageUrl: z.string().min(1),
  bio: z.string().min(1),
  startingPrice: z.number().nonnegative(),
  trialPrice: z.number().nonnegative(),
  deliveryDays: z.number().int().positive(),
  rating: z.number().min(0).max(5),
  reviewCount: z.number().int().nonnegative(),
  completedJobs: z.number().int().nonnegative(),
  responseTime: z.string().default("Within a day"),
  available: z.boolean().default(true),
  verification: z.object({
    idVerified: z.boolean(),
    verifiedOn: dateString,
  }),
  humanMade: z.boolean(),
  aiToolUse: z.enum(["none", "assistive"]),
  portfolio: z.array(PortfolioItemSchema).min(1),
  /** Leave out (or []) for normal accounts. Any flag puts the account "under review". */
  riskFlags: z.array(RiskFlagSchema).default([]),
});

export type Freelancer = z.infer<typeof FreelancerSchema>;

/** ID verification has to be renewed every 6 months. */
export const VERIFICATION_VALID_DAYS = 180;

function loadFreelancers(): Freelancer[] {
  const result = z.array(FreelancerSchema).safeParse(rawData);
  if (!result.success) {
    // Turn zod's error into a message a beginner can act on.
    const problems = result.error.issues
      .map((issue) => {
        const [index, ...field] = issue.path;
        return `  • profile #${Number(index) + 1}, field "${field.join(".") || "(whole profile)"}": ${issue.message}`;
      })
      .join("\n");
    throw new Error(
      `src/data/freelancers.json has problems. Fix these and save:\n${problems}\n(See FREELANCER_DATA.md for every field.)`,
    );
  }
  const ids = new Set<string>();
  for (const f of result.data) {
    if (ids.has(f.id)) {
      throw new Error(`src/data/freelancers.json: two profiles share the id "${f.id}". Each id must be unique.`);
    }
    ids.add(f.id);
  }
  return result.data;
}

export const freelancers: Freelancer[] = loadFreelancers();

export function getFreelancer(id: string): Freelancer | undefined {
  return freelancers.find((f) => f.id === id);
}

export type VerificationStatus =
  | { state: "verified"; renewsOn: Date; daysLeft: number }
  | { state: "expired"; expiredOn: Date }
  | { state: "unverified" };

export function getVerificationStatus(f: Freelancer, now = new Date()): VerificationStatus {
  if (!f.verification.idVerified) return { state: "unverified" };
  const verifiedOn = new Date(f.verification.verifiedOn + "T00:00:00");
  const renewsOn = new Date(verifiedOn.getTime() + VERIFICATION_VALID_DAYS * 86_400_000);
  const daysLeft = Math.ceil((renewsOn.getTime() - now.getTime()) / 86_400_000);
  if (daysLeft <= 0) return { state: "expired", expiredOn: renewsOn };
  return { state: "verified", renewsOn, daysLeft };
}

/**
 * Trust-first default ordering: currently-verified + human-made first,
 * creative categories next, then rating.
 */
export function isUnderReview(f: Freelancer): boolean {
  return f.riskFlags.length > 0;
}

export function trustScore(f: Freelancer): number {
  const v = getVerificationStatus(f);
  let score = 0;
  if (isUnderReview(f)) score -= 100; // flagged accounts always rank last
  if (v.state === "verified") score += 40;
  if (f.humanMade) score += 25;
  if (f.aiToolUse === "none") score += 5;
  if (CREATIVE_CATEGORIES.includes(f.category)) score += 15;
  score += f.rating * 3;
  return score;
}

export function sortedByTrust(list: Freelancer[] = freelancers): Freelancer[] {
  return [...list].sort((a, b) => trustScore(b) - trustScore(a));
}
