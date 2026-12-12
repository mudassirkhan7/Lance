import { notFound, redirect } from "next/navigation";
import { getFreelancer, isUnderReview } from "@/lib/freelancers";
import { TrialFlow } from "./TrialFlow";

export default async function TrialPage({ params }: PageProps<"/trial/[id]">) {
  const { id } = await params;
  const f = getFreelancer(id);
  if (!f) notFound();
  // Flagged accounts can't be hired; send people back to the warning on the profile.
  if (isUnderReview(f)) redirect(`/freelancer/${f.id}`);
  return <TrialFlow freelancer={f} />;
}
