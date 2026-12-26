"use client";

import { ArrowCounterClockwise, Coins, Play } from "@phosphor-icons/react";
import { useEffect, useId, useRef, useState } from "react";
import { DemoFrame, Switch, outlineButton } from "./ui";

type Mode = "with" | "without";
type Phase = "form" | "confirm" | "started";
type Last = { cost: number; seen: boolean } | null;

const START = 60;
/** Sample prices. Leaving out lip sync costs half, as on the Dubbix form. */
const PRICE = { sync: 34, plain: 17 };
const priceOf = (sync: boolean) => (sync ? PRICE.sync : PRICE.plain);

/** Dubbix on a phone: start a dub with the confirmation step, then without it, and see when the price turns up. */
export function DubCostDemo() {
  const id = useId();
  const [mode, setMode] = useState<Mode>("with");
  const [phase, setPhase] = useState<Phase>("form");
  const [sync, setSync] = useState(true);
  const [credits, setCredits] = useState(START);
  const [last, setLast] = useState<Last>(null);
  const [backedOut, setBackedOut] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  // Each press swaps the phone's content, so move focus along with it
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    panel.current?.focus({ preventScroll: true });
  }, [phase]);

  const go = (next: Phase) => {
    moved.current = true;
    setPhase(next);
  };
  const reset = (m: Mode = mode) => {
    setMode(m);
    setPhase("form");
    setSync(true);
    setCredits(START);
    setLast(null);
    setBackedOut(false);
  };
  const spend = (seen: boolean) => {
    const cost = priceOf(sync);
    setCredits(credits - cost);
    setLast({ cost, seen });
    go("started");
  };
  const generate = () => {
    setBackedOut(false);
    if (mode === "with") go("confirm");
    else spend(false);
  };

  const outcome = () => {
    if (phase === "confirm") return "The price is here, and nothing has been spent yet. You can still go back and pick the cheaper option.";
    if (phase === "started" && last)
      return last.seen
        ? `You knew it would cost ${last.cost} credits before you spent them. That’s what the extra tap is for.`
        : `${last.cost} credits are gone, and this is the first time you’ve seen the price.`;
    if (backedOut) return "You backed out and still have all your credits.";
    return mode === "with" ? "Press Generate dub to see what the extra tap adds." : "Press Generate dub. This time nothing asks you first.";
  };

  const other: Mode = mode === "with" ? "without" : "with";

  return (
    <DemoFrame
      id={id}
      title="Is one more tap worth it?"
      intro={`You have ${START} credits and a 58-second video to dub. Try it with the confirmation step, then without it.`}
      outcome={outcome()}
      action={
        phase === "started" ? (
          <button type="button" onClick={() => reset(other)} className={outlineButton}>
            <ArrowCounterClockwise size={16} aria-hidden />
            {other === "without" ? "Try it without the step" : "Try it with the step"}
          </button>
        ) : undefined
      }
      note="A simplified copy of the design, made for this page. The video, prices and credits are samples, and nothing is generated."
    >
      <div className="theme-dark rounded-3xl bg-[linear-gradient(145deg,#1a1233_20%,#3a1846_70%,#5b2350)] p-3 sm:p-6">
        <div className="flex justify-center">
          <Switch<Mode>
            label="Confirmation step"
            value={mode}
            onChange={(m) => reset(m)}
            on="bg-pure-white text-pure-black"
            options={[
              { value: "with", label: "With the step" },
              { value: "without", label: "Without it" },
            ]}
          />
        </div>

        <div className="mx-auto mt-5 w-full max-w-[340px] rounded-[36px] border border-pure-white/20 bg-pure-black p-2">
          <div
            ref={panel}
            tabIndex={-1}
            role="group"
            aria-label={{ form: "Dubbing form", confirm: "Confirm this dub", started: "Dub started" }[phase]}
            className="flex min-h-[452px] flex-col rounded-[28px] bg-[#15141c] p-4 focus-visible:outline-offset-[-4px]"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="title-2 text-pure-white">{phase === "confirm" ? "Confirm" : "Dubbing"}</p>
              <p className="caption-1 inline-flex items-center gap-1.5 rounded-full border border-pure-white/20 px-3 py-1.5 whitespace-nowrap text-pure-white tabular-nums">
                <Coins size={16} aria-hidden className="text-[#ffb35c]" />
                {credits} credits
              </p>
            </div>

            {phase === "form" && (
              <>
                <div className="mt-4 flex items-center gap-3 rounded-2xl bg-pure-white/10 p-3">
                  <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#c9497f,#5b5bf0)] text-pure-white">
                    <Play size={18} weight="fill" aria-hidden />
                  </span>
                  <p className="title-4 text-pure-white">
                    Canal walk
                    <span className="caption-2 block text-[#c9c4d8]">0:58, English to French</span>
                  </p>
                </div>
                <Options name={`${id}-form`} legend="Match the mouth movements?" sync={sync} onChange={setSync} />
                <span aria-hidden className="mt-auto" />
                <Primary onPress={generate}>Generate dub</Primary>
              </>
            )}

            {phase === "confirm" && (
              <>
                <div className="mt-5 flex flex-1 flex-col items-center justify-center rounded-2xl border border-pure-white/20 bg-pure-white/10 px-4 py-6 text-center">
                  <p className="caption-1 text-[#c9c4d8]">This dub will use</p>
                  <p className="heading-2 mt-2 text-pure-white tabular-nums">{priceOf(sync)}</p>
                  <p className="body-3 mt-1 text-pure-white">credits, {sync ? "with" : "without"} lip sync</p>
                </div>
                <p className="body-6 mt-4 text-[#c9c4d8]">
                  You’ll have <span className="title-4 text-pure-white">{credits - priceOf(sync)} credits</span> left.
                </p>
                <Primary onPress={() => spend(true)}>Yes, proceed</Primary>
                <button
                  type="button"
                  onClick={() => {
                    setBackedOut(true);
                    go("form");
                  }}
                  className="button-sm mt-1 min-h-11 rounded-xl text-pure-white hover:bg-pure-white/10"
                >
                  Go back
                </button>
              </>
            )}

            {phase === "started" && last && (
              <div className="flex flex-1 flex-col items-center justify-center text-center">
                <p className="caption-1 text-[#c9c4d8]">Your dub has started</p>
                <p className="heading-2 mt-2 text-pure-white tabular-nums">−{last.cost}</p>
                <p className="body-3 mt-1 text-pure-white">
                  credits, {sync ? "with" : "without"} lip sync
                </p>
                <p className="body-6 mt-4 text-[#c9c4d8]">{credits} credits left</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </DemoFrame>
  );
}

function Primary({ onPress, children }: { onPress: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onPress}
      className="button-md mt-4 min-h-12 shrink-0 rounded-xl bg-[linear-gradient(100deg,#b83a72,#5350e0)] px-4 text-pure-white hover:brightness-110"
    >
      {children}
    </button>
  );
}

function Options({
  name,
  legend,
  sync,
  onChange,
}: {
  name: string;
  legend: string;
  sync: boolean;
  onChange: (sync: boolean) => void;
}) {
  const rows = [
    { on: true, label: "Lip sync", hint: "Lips follow the new voice" },
    { on: false, label: "No lip sync", hint: "50% cheaper" },
  ];
  return (
    <fieldset className="mt-5">
      <legend className="caption-1 text-[#c9c4d8]">{legend}</legend>
      {rows.map((r) => (
        <label
          key={r.label}
          className={`mt-2 flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border px-3 py-2 ${
            sync === r.on ? "border-pure-white bg-pure-white/10" : "border-pure-white/20"
          }`}
        >
          <input
            type="radio"
            name={name}
            checked={sync === r.on}
            onChange={() => onChange(r.on)}
            className="size-5 shrink-0 accent-[#5fd694]"
          />
          <span className="title-4 min-w-0 flex-1 text-pure-white">
            {r.label}
            <span className="caption-2 block text-[#c9c4d8]">{r.hint}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
