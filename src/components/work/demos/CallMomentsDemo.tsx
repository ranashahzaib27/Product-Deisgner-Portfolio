"use client";

import { Pause, Play } from "@phosphor-icons/react";
import { useEffect, useId, useState } from "react";
import { DemoFrame } from "./ui";

type Tone = "bad" | "ok" | "warn";
type Line = { at: number; who: "Agent" | "Customer"; before?: string; moment?: number; after?: string };
/** from and to are seconds. A moment starts with the exchange that explains the phrase, not at the phrase itself. */
type Moment = { n: number; phrase: string; why: string; tone: Tone; from: number; to: number; tells: string };

const LENGTH = 80;

const moments: Moment[] = [
  { n: 1, phrase: "charged twice", why: "Problem raised", tone: "bad", from: 7, to: 14, tells: "This is where the customer says what went wrong." },
  { n: 2, phrase: "see both charges", why: "Handled well", tone: "ok", from: 24, to: 40, tells: "The agent finds both payments, but the question was when the money comes back." },
  { n: 3, phrase: "sort itself out", why: "Vague answer", tone: "warn", from: 41, to: 55, tells: "The customer asks about the refund again and doesn’t get a date." },
  { n: 4, phrase: "Fine.", why: "Check this reply", tone: "warn", from: 56, to: 72, tells: "The call was closed with no refund date. “Fine” wasn’t a yes, it was giving up." },
];

const lines: Line[] = [
  { at: 2, who: "Agent", before: "Thanks for calling. How can I help?" },
  { at: 7, who: "Customer", before: "I was ", moment: 1, after: " for the same order." },
  { at: 15, who: "Agent", before: "I’m sorry about that. Let me find the payment." },
  { at: 24, who: "Customer", before: "It was on Monday. When do I get the money back?" },
  { at: 33, who: "Agent", before: "I can ", moment: 2, after: " on your account." },
  { at: 41, who: "Customer", before: "Okay, but when is the refund coming?" },
  { at: 48, who: "Agent", before: "It should ", moment: 3, after: " soon." },
  { at: 56, who: "Customer", before: "So I just wait?" },
  { at: 61, who: "Agent", before: "Yes. Is there anything else?" },
  { at: 67, who: "Customer", moment: 4 },
  { at: 73, who: "Agent", before: "Great. Have a good day." },
];

const tones: Record<Tone, { text: string; mark: string }> = {
  bad: { text: "text-[#ff9aa5] decoration-[#ff9aa5]", mark: "bg-[#ff9aa5]" },
  ok: { text: "text-[#5fd694] decoration-[#5fd694]", mark: "bg-[#5fd694]" },
  warn: { text: "text-[#ffc46b] decoration-[#ffc46b]", mark: "bg-[#ffc46b]" },
};

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, "0")}`;
const pct = (s: number) => `${(s / LENGTH) * 100}%`;
const lineAt = (s: number) => lines.reduce((found, l, i) => (l.at <= s ? i : found), -1);

/** QSAP: a flagged phrase and its marker on the recording are one control, whichever end you press. */
export function CallMomentsDemo() {
  const id = useId();
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const moment = moments.find((m) => m.n === open);
  const stopAt = moment ? moment.to : LENGTH;
  const now = lineAt(time);

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setTime((s) => Math.min(stopAt, s + 1)), 1000);
    return () => clearInterval(t);
  }, [playing, stopAt]);

  // The call, or the part being checked, has run its length
  const running = playing && time < stopAt;


  const jump = (m: Moment) => {
    setOpen(m.n);
    setTime(m.from);
    setPlaying(true);
  };
  const toggle = () => {
    if (running) return setPlaying(false);
    // Play carries on with the whole call, and starts again once it has ended
    setOpen(null);
    if (time >= LENGTH) setTime(0);
    setPlaying(true);
  };
  const seek = (s: number) => {
    if (!running) setPlaying(false);
    setOpen(null);
    setTime(s);
  };

  return (
    <DemoFrame
      id={id}
      title="Did “Fine” mean the problem was solved?"
      intro="Press the customer’s last word in the transcript. The recording jumps to the exchange that explains it."
      outcome={moment ? `${clock(moment.from)} to ${clock(moment.to)}. ${moment.tells}` : "Press an underlined phrase, or a numbered marker on the timeline."}
      note="A simplified copy of the design, made for this page. The call is a written sample with no sound, so the playhead moves in silence."
    >
      <div className="theme-dark rounded-3xl bg-[#323c6b] p-3 sm:p-5">
        <div className="rounded-2xl bg-[#151a33] p-3 sm:p-5">
          <p id={`${id}-log`} className="title-3 text-pure-white">
            Transcript
          </p>
          <ol aria-labelledby={`${id}-log`} className="mt-3 space-y-0.5">
            {lines.map((l, i) => {
              const m = moments.find((x) => x.n === l.moment);
              const inside = moment && l.at >= moment.from && l.at < moment.to;
              return (
                <li
                  key={l.at}
                  aria-current={i === now ? "true" : undefined}
                  className={`grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-2 rounded-xl border-l-4 px-2 py-1.5 ${
                    i === now ? "border-pure-white bg-pure-white/15" : inside ? "border-pure-white/40 bg-pure-white/5" : "border-transparent"
                  }`}
                >
                  <span className="caption-2 pt-0.5 text-[#b9c3ec] tabular-nums">{clock(l.at)}</span>
                  <p className="body-3 text-pure-white">
                    <span className="caption-1 mr-2 text-[#b9c3ec]">{l.who}</span>
                    {l.before}
                    {m && (
                      <button
                        type="button"
                        aria-pressed={open === m.n}
                        aria-label={`${m.phrase} Marker ${m.n}, ${m.why.toLowerCase()}. Go to ${clock(m.from)}`}
                        onClick={() => jump(m)}
                        className={`body-1 relative inline underline decoration-2 underline-offset-4 before:absolute before:-inset-x-2 before:-inset-y-2.5 before:content-[''] ${tones[m.tone].text}`}
                      >
                        {m.phrase}
                        <sup className="caption-3 ml-0.5">{m.n}</sup>
                      </button>
                    )}
                    {l.after}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mt-3 rounded-2xl bg-[#151a33] p-3 sm:p-5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggle}
              aria-label={running ? "Pause the sample call" : "Play the sample call"}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-pure-white text-pure-black"
            >
              {running ? <Pause size={18} weight="fill" aria-hidden /> : <Play size={18} weight="fill" aria-hidden />}
            </button>
            <div className="min-w-0 flex-1 pt-1">
              <div className="relative h-11">
                {moments.map((m) => (
                    <button
                      key={m.n}
                      type="button"
                      aria-pressed={open === m.n}
                      aria-label={`Marker ${m.n}, ${m.phrase} ${m.why}. Go to ${clock(m.from)}`}
                      onClick={() => jump(m)}
                      style={{ left: pct(m.from), width: pct(m.to - m.from) }}
                      className="absolute inset-y-0 flex min-w-7 items-center"
                    >
                      <span
                        className={`caption-3 flex h-6 w-full items-center justify-center rounded-full text-pure-black ${tones[m.tone].mark} ${
                          open === m.n ? "ring-2 ring-pure-white ring-offset-2 ring-offset-[#151a33]" : ""
                        }`}
                      >
                        {m.n}
                      </span>
                    </button>
                ))}
              </div>
              <input
                type="range"
                min={0}
                max={LENGTH}
                step={1}
                value={time}
                onChange={(e) => seek(Number(e.target.value))}
                aria-label="Position in the call"
                aria-valuetext={`${clock(time)} of ${clock(LENGTH)}`}
                className="m-0 block h-6 w-full cursor-pointer accent-pure-white"
              />
            </div>
          </div>
          <p className="caption-2 mt-1 flex justify-between pl-14 text-[#b9c3ec] tabular-nums">
            <span>{clock(time)}</span>
            <span>{clock(LENGTH)}</span>
          </p>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
            {moments.map((m) => (
              <li key={m.n} className="caption-2 inline-flex items-center gap-1.5 text-pure-white">
                <span aria-hidden className={`size-2.5 rounded-full ${tones[m.tone].mark}`} />
                {m.n}. {m.why}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </DemoFrame>
  );
}
