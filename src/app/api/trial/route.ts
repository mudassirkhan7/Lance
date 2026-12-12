// POST /api/trial  { freelancerId: string, brief: string }
// Generates a trial task that tests the same skills as the client's project,
// but with a different subject, so the client can't use the trial as free work.
import { z } from "zod";
import { aiEnabled, askForJson } from "@/lib/ai";
import { getFreelancer } from "@/lib/freelancers";

const TrialSchema = z.object({
  trialTitle: z.string(),
  trialPrompt: z.string().describe("2-4 sentences addressed to the freelancer describing the task."),
  deliverable: z.string().describe("Exactly what to hand in, kept small (e.g. '3 edited photos')."),
  timeLimitHours: z.number(),
  skillsTested: z.array(z.string()),
  howItDiffers: z.string().describe("One sentence for the client on why this can't be reused as their real project."),
});

export type TrialResponse = z.infer<typeof TrialSchema> & { mode: "ai" | "basic" };

const SYSTEM = `You design paid trial tasks for Lance, a freelance marketplace.
A client describes their real project. Write a SMALL trial task for the freelancer that:
- tests the same skills, style, tone and difficulty as the real project;
- uses a clearly DIFFERENT subject, brand, product or audience, so the client cannot use the result as their actual deliverable;
- can be finished in a few hours;
- never mentions the client's business name or real product.`;

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { freelancerId?: string; brief?: string };
  const freelancer = body.freelancerId ? getFreelancer(body.freelancerId) : undefined;
  const brief = (body.brief ?? "").trim().slice(0, 1500);
  if (!freelancer) return Response.json({ error: "Freelancer not found." }, { status: 404 });
  if (brief.length < 10) return Response.json({ error: "Describe your project in a sentence or two." }, { status: 400 });

  if (aiEnabled()) {
    try {
      const trial = await askForJson({
        system: SYSTEM,
        prompt: `<freelancer>\nCategory: ${freelancer.category}\nHeadline: ${freelancer.headline}\nSkills: ${freelancer.skills.join(", ")}\n</freelancer>\n\n<client_project>\n${brief}\n</client_project>`,
        schema: TrialSchema,
      });
      return Response.json({ ...trial, mode: "ai" } satisfies TrialResponse);
    } catch (err) {
      console.error("[trial] AI generation failed, using template:", err);
    }
  }

  // Offline template so the demo still works without an API key.
  return Response.json({
    trialTitle: `${freelancer.category} skills sample`,
    trialPrompt: `Create a small ${freelancer.category.toLowerCase()} piece for a fictional brand of your choice, in the same style and tone the client described. Keep the subject unrelated to the client's own business.`,
    deliverable: "One small finished sample",
    timeLimitHours: 3,
    skillsTested: freelancer.skills.slice(0, 3),
    howItDiffers: "The trial uses a made-up brand, so it shows the freelancer's skill without being usable as your real project.",
    mode: "basic",
  } satisfies TrialResponse);
}
