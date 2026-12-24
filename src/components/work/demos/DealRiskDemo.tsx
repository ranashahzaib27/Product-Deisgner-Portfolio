"use client";

import { ArrowsLeftRight } from "@phosphor-icons/react";
import { motion } from "framer-motion";
import { useId, useState } from "react";
import { useReduced } from "@/lib/hooks";
import { tLayout } from "@/lib/motion";
import { DemoFrame, Switch, outlineButton } from "./ui";

type Risk = "breached" | "risk" | "ok";
type Case = { id: string; name: string; first: string; visa: string; stage: string; allowed: number };

/** Every sample case has spent the same time in its stage. Only the time allowed differs. */
const USED = 3;
/** The share of the allowed time after which a sample case counts as at risk */
const AT_RISK = 0.75;

const cases: Case[] = [
  { id: "noah", name: "Noah Foster", first: "Noah", visa: "UAE Residence", stage: "Awaiting dispatch", allowed: 14 },
  { id: "evelyn", name: "Evelyn Harper", first: "Evelyn", visa: "Canada PR", stage: "Document collection", allowed: 4 },
  { id: "maya", name: "Maya Bennett", first: "Maya", visa: "US Visa H-1B", stage: "Form filling", allowed: 1 },
  { id: "lena", name: "Lena Carter", first: "Lena", visa: "UK Skilled Worker", stage: "Document collection", allowed: 10 },
];

const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;
const shareOf = (c: Case) => USED / c.allowed;
const riskOf = (c: Case): Risk => (USED > c.allowed ? "breached" : shareOf(c) >= AT_RISK ? "risk" : "ok");
const leftOf = (c: Case) => (USED > c.allowed ? `${days(USED - c.allowed)} over` : `${days(c.allowed - USED)} left`);
const byRisk = [...cases].sort((a, b) => shareOf(b) - shareOf(a));

const looks: Record<Risk, { label: string; tag: string; bar: string }> = {
  breached: { label: "Breached", tag: "bg-[#ff5c6c] text-pure-black", bar: "bg-[#ff5c6c]" },
  risk: { label: "At risk", tag: "bg-[#f7c948] text-pure-black", bar: "bg-[#f7c948]" },
  ok: { label: "On track", tag: "bg-[#5fd694] text-pure-black", bar: "bg-[#5fd694]" },
};

type View = "days" | "time";

/** HOF CRM: the same four cases, first with a day count alone, then with the time used against the time allowed. */
export function DealRiskDemo() {
  const id = useId();
  const reduced = useReduced();
  const [view, setView] = useState<View>("days");
  const [pick, setPick] = useState<string | null>(null);
  const picked = cases.find((c) => c.id === pick);
  const list = view === "days" ? cases : byRisk;

  const outcome = () => {
    if (view === "days")
      return picked
        ? `You picked ${picked.first}. All four say ${days(USED)}, so that was a guess. Switch the view to check it.`
        : "Pick the case you’d open first.";
    if (!picked) return "Maya’s case is 2 days past its limit, so it comes first. Evelyn has a day left.";
    if (picked.id === "maya") return "Maya’s is the right one to open. It’s 2 days past its limit, and now the screen says so.";
    return `${picked.first} still has ${days(picked.allowed - USED)}. Maya’s case is 2 days past its limit, so it moves to the top.`;
  };

  return (
    <DemoFrame
      id={id}
      title="Which case would you open first?"
      intro="You’re the manager. All four cases have been in their current stage for three days."
      outcome={outcome()}
      action={
        <button type="button" onClick={() => setView(view === "days" ? "time" : "days")} className={outlineButton}>
          <ArrowsLeftRight size={16} aria-hidden />
          {view === "days" ? "Show time used" : "Back to days only"}
        </button>
      }
      note="A simplified copy of the design, made for this page. The cases, time limits and the 75% mark for “at risk” are samples."
    >
      <div className="theme-dark rounded-3xl bg-[#1c1440] p-3 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="title-3 px-1 text-pure-white">Deal risk monitor</p>
          <Switch<View>
            label="What each case shows"
            value={view}
            onChange={setView}
            on="bg-[#6a48f0] text-pure-white"
            options={[
              { value: "days", label: "Days only" },
              { value: "time", label: "Time used" },
            ]}
          />
        </div>

        <ul aria-label="Cases" className="mt-4 space-y-2">
          {list.map((c) => {
            const risk = riskOf(c);
            const on = pick === c.id;
            return (
              <motion.li key={c.id} layout={reduced ? false : "position"} transition={tLayout}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => setPick(c.id)}
                  className={`grid w-full gap-x-4 gap-y-3 rounded-2xl border p-4 text-left transition-colors duration-200 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-center ${
                    on ? "border-pure-white bg-pure-white/15" : "border-pure-white/15 bg-pure-white/5 hover:bg-pure-white/10"
                  }`}
                >
                  <span className="min-w-0">
                    <span className="title-3 block text-pure-white">
                      {c.name}
                      {on && <span className="caption-4 ml-2 text-[#cfc4ff]">Your pick</span>}
                    </span>
                    <span className="caption-2 block text-[#cfc4ff]">
                      {c.visa}, {c.stage.toLowerCase()}
                    </span>
                  </span>

                  {view === "days" ? (
                    <span className="body-3 text-pure-white md:text-right">{days(USED)} in this stage</span>
                  ) : (
                    <span className="block min-w-0">
                      <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                        <span className="title-3 text-pure-white">{leftOf(c)}</span>
                        <span className={`caption-3 rounded-full px-2 py-0.5 ${looks[risk].tag}`}>{looks[risk].label}</span>
                      </span>
                      <span aria-hidden className="mt-2 block h-2 overflow-hidden rounded-full bg-pure-white/15">
                        <span
                          className={`block h-full rounded-full ${looks[risk].bar}`}
                          style={{ width: `${Math.min(100, Math.round(shareOf(c) * 100))}%` }}
                        />
                      </span>
                      <span className="caption-2 mt-1.5 block text-[#cfc4ff]">
                        {days(USED)} used, {c.allowed} allowed
                      </span>
                    </span>
                  )}
                </button>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </DemoFrame>
  );
}
