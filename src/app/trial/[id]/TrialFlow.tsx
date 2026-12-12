"use client";

import { ArrowRight, CheckCircle2, CreditCard, Loader2, Lock, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { TrialResponse } from "@/app/api/trial/route";
import { VerifiedBadge } from "@/components/Badges";
import { SafeImage } from "@/components/SafeImage";
import type { Freelancer } from "@/lib/freelancers";

type Step = "brief" | "pay" | "generating" | "done";

export function TrialFlow({ freelancer: f }: { freelancer: Freelancer }) {
  const [step, setStep] = useState<Step>("brief");
  const [brief, setBrief] = useState("");
  const [trial, setTrial] = useState<TrialResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function payAndGenerate() {
    setError(null);
    setStep("generating");
    try {
      const r = await fetch("/api/trial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ freelancerId: f.id, brief }),
      });
      const json = await r.json();
      if (!r.ok) throw new Error(json.error ?? "Something went wrong");
      setTrial(json);
      setStep("done");
    } catch (e) {
      setError((e as Error).message);
      setStep("pay");
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-10">
      <Link href={`/freelancer/${f.id}`} className="flex items-center gap-3">
        <SafeImage src={f.avatarUrl} label={f.name} alt="" className="h-12 w-12 rounded-xl object-cover" />
        <div>
          <div className="flex items-center gap-1.5 font-semibold">{f.name} <VerifiedBadge freelancer={f} /></div>
          <div className="text-sm text-muted">{f.headline}</div>
        </div>
      </Link>

      <h1 className="mt-8 font-display text-5xl">Try before you hire</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Pay ${f.trialPrice} for a small sample. Our AI turns your brief into a <em>similar</em> task with a different subject, so you
        see real skill and your actual project stays protected.
      </p>

      <ol className="mt-8 flex gap-2 text-sm">
        {["Your project", "Pay", "Trial brief"].map((label, i) => {
          const active = i <= ["brief", "pay", "done"].indexOf(step === "generating" ? "pay" : step);
          return (
            <li key={label} className={`flex-1 rounded-full py-1.5 text-center font-medium ${active ? "bg-ink text-paper" : "bg-line text-muted"}`}>
              {i + 1}. {label}
            </li>
          );
        })}
      </ol>

      {step === "brief" && (
        <div className="mt-8 rounded-2xl border border-line bg-white p-6">
          <label htmlFor="brief" className="font-semibold">What&apos;s your real project?</label>
          <p className="text-sm text-muted">Only you see this. The freelancer gets a different, similar task.</p>
          <textarea
            id="brief"
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
            rows={5}
            placeholder="e.g. Warm, moody photos of our new seasonal drinks for Instagram. Natural light, rustic wooden tables."
            className="mt-3 w-full rounded-xl border border-line p-4 outline-none focus:border-ink/40"
          />
          <button
            disabled={brief.trim().length < 10}
            onClick={() => setStep("pay")}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-ink px-6 py-3 font-semibold text-paper disabled:opacity-40"
          >
            Continue <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {(step === "pay" || step === "generating") && (
        <div className="mt-8 grid gap-6 rounded-2xl border border-line bg-white p-6 sm:grid-cols-2">
          <div>
            <div className="font-semibold">Order summary</div>
            <div className="mt-3 flex justify-between text-sm"><span>Trial task with {f.name}</span><span>${f.trialPrice}.00</span></div>
            <div className="mt-1 flex justify-between text-sm text-muted"><span>Service fee</span><span>$0.00</span></div>
            <div className="mt-3 flex justify-between border-t border-line pt-3 font-semibold"><span>Total</span><span>${f.trialPrice}.00</span></div>
            <p className="mt-4 text-xs text-muted">Held safely until you approve the trial. {f.name.split(" ")[0]} is paid within 24 hours of approval.</p>
          </div>
          <div>
            <div className="flex items-center gap-2 rounded-xl border border-line px-4 py-3 text-sm">
              <CreditCard className="h-4 w-4 text-muted" />
              <span className="flex-1">•••• •••• •••• 4242</span>
              <span className="text-muted">12/29</span>
            </div>
            <button
              onClick={payAndGenerate}
              disabled={step === "generating"}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-3 font-semibold text-white hover:bg-accent-dark disabled:opacity-70"
            >
              {step === "generating" ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Writing the trial brief…</>
              ) : (
                <><Lock className="h-4 w-4" /> Pay ${f.trialPrice}</>
              )}
            </button>
            <p className="mt-2 text-center text-xs text-muted">Demo checkout. No real payment is taken.</p>
            {error && <p className="mt-2 text-sm text-accent-dark">{error}</p>}
          </div>
        </div>
      )}

      {step === "done" && trial && (
        <div className="mt-8">
          <div className="flex items-center gap-2 font-semibold text-human">
            <CheckCircle2 className="h-5 w-5" /> Paid. {f.name.split(" ")[0]} has been sent this trial.
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-line bg-white p-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted">Your real project (private)</div>
              <p className="mt-3 whitespace-pre-line leading-relaxed">{brief}</p>
            </div>
            <div className="rounded-2xl border-2 border-accent bg-white p-6">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent-dark">
                <Sparkles className="h-3.5 w-3.5" /> What the freelancer receives
              </div>
              <h3 className="mt-3 text-lg font-semibold">{trial.trialTitle}</h3>
              <p className="mt-2 leading-relaxed">{trial.trialPrompt}</p>
              <dl className="mt-4 space-y-1 text-sm">
                <div><dt className="inline font-semibold">Deliverable: </dt><dd className="inline">{trial.deliverable}</dd></div>
                <div><dt className="inline font-semibold">Time limit: </dt><dd className="inline">{trial.timeLimitHours} hours</dd></div>
              </dl>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {trial.skillsTested.map((s) => (
                  <span key={s} className="rounded-full bg-ink/5 px-2.5 py-1 text-xs">{s}</span>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-4 rounded-2xl bg-ink p-5 text-paper">
            <div className="font-semibold">Why this protects the freelancer</div>
            <p className="mt-1 text-paper/80">{trial.howItDiffers}</p>
          </div>
          {trial.mode === "basic" && <p className="mt-3 text-sm text-muted">AI is off (no API key set), so this trial used a basic template.</p>}
        </div>
      )}
    </div>
  );
}
