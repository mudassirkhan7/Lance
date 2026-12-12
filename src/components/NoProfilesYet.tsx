import { FileJson } from "lucide-react";

/** Shown wherever freelancers would appear while src/data/freelancers.json is still empty. */
export function NoProfilesYet() {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-line bg-white p-8 text-center">
      <FileJson className="mx-auto h-8 w-8 text-muted" />
      <h3 className="mt-3 font-semibold">No freelancer profiles yet</h3>
      <p className="mt-1 text-sm text-muted">
        Add profiles to <code className="rounded bg-paper px-1.5 py-0.5">src/data/freelancers.json</code>. The field guide is
        in <code className="rounded bg-paper px-1.5 py-0.5">FREELANCER_DATA.md</code>.
      </p>
    </div>
  );
}
