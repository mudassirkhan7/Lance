import { notFound } from "next/navigation";
import { getFreelancer } from "@/lib/freelancers";
import { TrialFlow } from "./TrialFlow";

export default async function TrialPage({ params }: PageProps<"/trial/[id]">) {
  const { id } = await params;
  const f = getFreelancer(id);
  if (!f) notFound();
  return <TrialFlow freelancer={f} />;
}
