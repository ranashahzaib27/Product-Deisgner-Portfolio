"use client";

import { ArrowsLeftRight, CaretDown, ChatText, MicrophoneSlash, PaperPlaneRight, Play, Stop, Translate } from "@phosphor-icons/react";
import { useEffect, useId, useRef, useState } from "react";
import { withBase } from "@/lib/base";
import {
  WORD_LIMIT,
  countWords,
  isRtl,
  languages,
  listeners,
  outcomeOf,
  playMessage,
  samples,
  stopSound,
  translate,
  useBrowserVoices,
  useCanTranslate,
  welcome,
  type Lang,
  type Listener,
  type Mode,
  type Sample,
} from "@/lib/voicebridge";

type Result = { n: number; mode: Mode; text: string; from: Lang; sample?: Sample };
/** A translation of the visitor's own words: still coming, done or not possible */
type Translation = { state: "working" | "done" | "failed" | "ask"; text: string };

const keyOf = (text: string, from: Lang, to: Lang) => `${from}>${to}>${text}`;

/**
 * A small working copy of the Qordenate chat panel. The visitor writes one
 * message and picks how it reaches the room, and each person's tile shows what
 * they get, in a language the visitor can change. It stays dark in both themes,
 * like the product screens around it. Sound only plays from a play button.
 */
export function VoiceBridgeDemo() {
  const id = useId();
  const [mine, setMine] = useState<Lang>("en");
  const [draft, setDraft] = useState(samples[0].text.en);
  const [sent, setSent] = useState<{ n: number; text: string }[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [playing, setPlaying] = useState<string | null>(null);
  const [heardIn, setHeardIn] = useState<Record<string, Lang>>(() => Object.fromEntries(listeners.map((l) => [l.id, l.lang])));
  const [translations, setTranslations] = useState<Record<string, Translation>>({});
  const field = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLOListElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const voices = useBrowserVoices();
  const canTranslate = useCanTranslate();

  const words = countWords(draft);
  const over = words > WORD_LIMIT;
  const blocked = words === 0 || over;

  useEffect(
    () => () => {
      clearTimeout(timer.current);
      stopSound();
    },
    [],
  );

  // Keep the newest message in view, inside the panel only
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [sent]);

  const silence = () => {
    stopSound();
    setPlaying(null);
  };

  const fetchTranslation = (text: string, from: Lang, to: Lang) => {
    const key = keyOf(text, from, to);
    const known = translations[key]?.state;
    if (!canTranslate || from === to || known === "done" || known === "working") return;
    const save = (t: Translation) => setTranslations((all) => ({ ...all, [key]: t }));
    save({ state: "working", text: "" });
    translate(text, from, to).then(
      (done) => save({ state: "done", text: done }),
      // The browser fetches one new language per press, so the next one needs a press of its own
      (e: unknown) => save({ state: (e as Error)?.name === "NotAllowedError" ? "ask" : "failed", text: "" }),
    );
  };

  const deliver = (mode: Mode, message: string, from: Lang) => {
    const text = message.trim();
    const n = (result?.n ?? 0) + 1;
    const sample = samples.find((s) => s.text[from] === text);
    silence();
    clearTimeout(timer.current);
    setResult({ n, mode, text, from, sample });
    if (!sample) new Set(Object.values(heardIn)).forEach((to) => fetchTranslation(text, from, to));
    setSpeaking(mode === "voice");
    if (mode === "chat") setSent((all) => [...all, { n, text }]);
    else timer.current = setTimeout(() => setSpeaking(false), Math.min(5000, 1800 + countWords(text) * 260));
  };

  const submit = (mode: Mode) => {
    if (blocked) return field.current?.focus();
    deliver(mode, draft, mine);
    setDraft("");
  };

  const pickMine = (to: Lang) => {
    // A ready-made message follows the visitor's language. Their own words stay as they are.
    const sample = samples.find((s) => s.text[mine] === draft.trim());
    if (sample) setDraft(sample.text[to]);
    setMine(to);
  };

  const pickFor = (listener: Listener, to: Lang) => {
    if (playing === listener.id) silence();
    setHeardIn((all) => ({ ...all, [listener.id]: to }));
    if (result && !result.sample) fetchTranslation(result.text, result.from, to);
  };

  const play = (listener: Listener, text: string, lang: Lang) => {
    if (playing === listener.id) return silence();
    playMessage(text, lang, result?.sample, () => setPlaying((now) => (now === listener.id ? null : now)));
    setPlaying(listener.id);
  };

  const other: Mode = result?.mode === "chat" ? "voice" : "chat";

  return (
    <section aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`} className="heading-6">
        Send it or say it?
      </h3>
      <p className="body-3 mt-2 max-w-[680px] text-muted">
        You’re a guest in this meeting and your mic is off. Write a message, then choose how it reaches the room. You can change anyone’s
        language.
      </p>

      <div className="theme-dark mt-6 overflow-hidden rounded-3xl bg-[linear-gradient(120deg,#0f1d3e_25%,#042b5d_70%,#074391)] p-3 sm:p-5">
        <div className="flex items-center gap-2.5 px-1 pb-3 sm:pb-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={withBase("/images/logos/qordenate.png")} alt="" width={24} height={24} className="size-6" />
          <p className="title-3 text-[#d9e9ff]">Product launch planning</p>
        </div>

        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_328px]">
          <div className="flex min-w-0 flex-col rounded-2xl border border-pure-white/10 bg-pure-white/5 p-3 sm:p-4">
            <div className="flex items-center justify-between gap-3">
              <p id={`${id}-chat`} className="title-3 min-w-0 text-[#d9e9ff]">
                Multilingual chat
              </p>
              <LanguagePicker label="The language you write in" value={mine} onPick={pickMine} />
            </div>
            <ol
              ref={log}
              tabIndex={0}
              aria-labelledby={`${id}-chat`}
              data-lenis-prevent
              className="mt-3 h-28 space-y-2 overflow-y-auto md:h-40"
            >
              <li className="mr-6 rounded-xl rounded-tl-none border border-pure-white/10 bg-pure-white/5 px-3 py-2">
                <p className="caption-3 text-[#5fd694]">Aiko Tanaka</p>
                <p lang={mine} dir={isRtl(mine) ? "rtl" : "ltr"} className="body-6 text-pure-white">
                  {welcome[mine]}
                </p>
              </li>
              {sent.map((m) => (
                <li key={m.n} className="ml-6 rounded-xl rounded-br-none bg-[#1b59f8] px-3 py-2">
                  <p className="caption-3 text-pure-white">You</p>
                  <p dir="auto" className="body-6 text-pure-white [overflow-wrap:anywhere]">
                    {m.text}
                  </p>
                </li>
              ))}
            </ol>

            <div role="group" aria-label="Ready-made messages" className="mt-3 flex flex-wrap gap-x-2">
              {samples.map((s) => {
                const on = draft.trim() === s.text[mine];
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setDraft(s.text[mine])}
                    className="group inline-flex min-h-11 items-center"
                  >
                    <span
                      className={`caption-4 rounded-full border px-3 py-1.5 transition-colors duration-200 ${
                        on
                          ? "border-[#bcd9ff] bg-[#bcd9ff] text-[#0f1d3e]"
                          : "border-pure-white/20 text-[#d9e9ff] group-hover:bg-pure-white/10"
                      }`}
                    >
                      {s.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <label htmlFor={`${id}-field`} className="sr-only">
              Your message to the meeting
            </label>
            <textarea
              id={`${id}-field`}
              ref={field}
              rows={3}
              dir="auto"
              maxLength={400}
              value={draft}
              placeholder="Send a message…"
              enterKeyHint="send"
              aria-describedby={`${id}-count`}
              aria-invalid={over || undefined}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                // Enter takes the quiet route. Speaking to the room is always a deliberate press.
                if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
                e.preventDefault();
                submit("chat");
              }}
              className="body-3 mt-1 w-full resize-none rounded-xl border border-[#7f9bc8] bg-pure-white/5 px-3 py-2.5 text-pure-white placeholder:text-[#a9c4ec]"
            />
            <p id={`${id}-count`} className={`caption-5 mt-1 tabular-nums ${over ? "text-[#ffb3bd]" : "text-[#bcd9ff]"}`}>
              {words}/{WORD_LIMIT} words{over && ". Shorten it to send it."}
            </p>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <ActionButton
                blocked={blocked}
                onPress={() => submit("chat")}
                icon={<PaperPlaneRight size={20} aria-hidden />}
                title="Send in chat"
                body="They read it"
                className="border-[#7f9bc8] bg-pure-white/10 hover:bg-pure-white/20"
              />
              <ActionButton
                blocked={blocked}
                onPress={() => submit("voice")}
                icon={<VoiceBridgeIcon />}
                title="Speak aloud"
                body="They hear it"
                className="border-transparent bg-[linear-gradient(100deg,#1b59f8,#0e7c7b)] hover:brightness-110"
              />
            </div>
          </div>

          {/* After the panel in reading order, so on a phone the effect appears right under the button that caused it */}
          <ul aria-label="People in the meeting" className="grid min-w-0 gap-2 md:order-first md:grid-rows-[auto_1fr_1fr_1fr]">
            <YouTile result={result} speaking={speaking} />
            {listeners.map((l) => {
              const lang = heardIn[l.id];
              const own = result && !result.sample;
              return (
                <ListenerTile
                  key={l.id}
                  listener={l}
                  lang={lang}
                  onPick={(to) => pickFor(l, to)}
                  result={result}
                  speaking={speaking}
                  translation={own ? translations[keyOf(result.text, result.from, lang)] : undefined}
                  canTranslate={canTranslate}
                  onTranslate={() => own && fetchTranslation(result.text, result.from, lang)}
                  canPlay={!own || voices.includes(lang)}
                  playing={playing === l.id}
                  onPlay={(text) => play(l, text, lang)}
                />
              );
            })}
          </ul>
        </div>
      </div>

      <div className="mt-4 flex min-h-24 flex-col items-start gap-3 sm:flex-row sm:justify-between sm:gap-6">
        <div aria-live="polite" className="max-w-[560px]">
          {result ? (
            <p key={result.n} className="body-3">
              <span className="sr-only">{result.mode === "chat" ? "Sent in chat. " : "Spoken with VoiceBridge. "}</span>
              {outcomeOf(result.mode, result.sample)}
              {!result.sample && !canTranslate && (
                <span className="text-muted">
                  {" "}
                  This browser can’t translate your own words. The ready-made messages work in every language.
                </span>
              )}
            </p>
          ) : (
            <p className="body-3 text-muted">Press either button and watch what each person gets.</p>
          )}
        </div>
        {result && (
          <button
            type="button"
            onClick={() => deliver(other, result.text, result.from)}
            className="button-sm m-press inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-surface-3 px-4 whitespace-nowrap hover:bg-surface-3"
          >
            <ArrowsLeftRight size={16} aria-hidden />
            {other === "voice" ? "Now have it spoken" : "Now send it in chat"}
          </button>
        )}
      </div>

      <p className="caption-2 mt-3 max-w-[680px] text-muted">
        This is a simplified copy of the design, made for this page. The ready-made messages are translated and recorded in advance, with a
        computer voice. Your own words are translated by your browser, if it can. Playing them uses your browser’s voice, and some browsers
        run that voice online.
      </p>
    </section>
  );
}

/* ------------------------------------------------------------------ */

const tileBox = "min-w-0 rounded-2xl border p-3 transition-colors duration-300 sm:px-4";

function YouTile({ result, speaking }: { result: Result | null; speaking: boolean }) {
  const status = !result
    ? "Mic off"
    : result.mode === "chat"
      ? "Mic off, and nobody heard you"
      : speaking
        ? "VoiceBridge is speaking for you"
        : "Mic still off, but the room heard you";
  return (
    <li className={`${tileBox} ${speaking ? "border-[#4cdd74] bg-[#1b59f8]/25" : "border-pure-white/10 bg-pure-white/5"}`}>
      <div className="flex items-center gap-2.5">
        <Avatar initials="You" />
        <p className="title-4 min-w-0 flex-1 text-pure-white">
          You <span className="caption-5 text-[#bcd9ff]">(Guest)</span>
          <span className="caption-5 block text-[#bcd9ff]">{status}</span>
        </p>
        {speaking && <Bars />}
        <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-md bg-[#c90a38] text-pure-white">
          <MicrophoneSlash size={16} aria-hidden />
        </span>
      </div>
    </li>
  );
}

function ListenerTile({
  listener: l,
  lang,
  onPick,
  result,
  speaking,
  translation,
  canTranslate,
  onTranslate,
  canPlay,
  playing,
  onPlay,
}: {
  listener: Listener;
  lang: Lang;
  onPick: (lang: Lang) => void;
  result: Result | null;
  speaking: boolean;
  translation?: Translation;
  canTranslate: boolean;
  onTranslate: () => void;
  canPlay: boolean;
  playing: boolean;
  onPlay: (text: string) => void;
}) {
  const language = languages[lang];
  const spoken = result?.mode === "voice";
  const words = !result ? "" : result.sample ? result.sample.text[lang] : lang === result.from ? result.text : (translation?.text ?? "");
  const status = !result ? "In the meeting" : !spoken ? "Can read it" : speaking ? "Hearing it now" : "Heard it";

  return (
    <li className={`${tileBox} min-h-[122px] ${spoken ? "border-[#4cdd74]/70 bg-[#1b59f8]/20" : "border-pure-white/10 bg-pure-white/5"}`}>
      <div className="flex items-center gap-2.5">
        <Avatar initials={l.initials} />
        <p className="title-4 min-w-0 flex-1 text-pure-white">
          {l.name}
          {l.host && <span className="caption-5 text-[#bcd9ff]"> (Host)</span>}
          <span className="caption-5 flex items-center gap-1.5 text-[#bcd9ff]">
            {result && (spoken ? <Bars small still={!speaking && !playing} /> : <ChatText size={14} aria-hidden className="shrink-0" />)}
            {status}
          </span>
        </p>
        <LanguagePicker label={`${l.id}’s language`} value={lang} onPick={onPick} />
      </div>

      {result && (
        <div className="mt-2 sm:pl-[46px]">
          {words ? (
            <div className="flex min-h-11 items-center gap-3">
              <p
                lang={lang}
                dir={result.sample || translation ? (isRtl(lang) ? "rtl" : "ltr") : "auto"}
                className="body-3 line-clamp-4 min-w-0 flex-1 text-pure-white [overflow-wrap:anywhere]"
              >
                {words}
              </p>
              {spoken && canPlay && (
                <button
                  type="button"
                  onClick={() => onPlay(words)}
                  aria-label={playing ? `Stop the ${language} voice` : `Play what ${l.id} hears, in ${language}`}
                  className="caption-4 inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-[#7f9bc8] px-3.5 whitespace-nowrap text-pure-white hover:bg-pure-white/10"
                >
                  {playing ? <Stop size={14} weight="fill" aria-hidden /> : <Play size={14} weight="fill" aria-hidden />}
                  {playing ? "Stop" : "Play"}
                </button>
              )}
            </div>
          ) : translation?.state === "working" ? (
            <p className="body-6 flex min-h-11 items-center text-[#d9e9ff]">Translating into {language}. The first time takes longer.</p>
          ) : canTranslate ? (
            <button
              type="button"
              onClick={onTranslate}
              className="caption-4 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#7f9bc8] px-3.5 text-pure-white hover:bg-pure-white/10"
            >
              <Translate size={14} aria-hidden />
              {translation?.state === "failed" ? `Try ${language} again` : `Translate into ${language}`}
            </button>
          ) : (
            <p className="caption-2 rounded-lg border border-dashed border-[#7f9bc8] px-3 py-2.5 text-[#d9e9ff]">Your words in {language}</p>
          )}
          {spoken && words && !canPlay && <p className="caption-5 mt-1 text-[#bcd9ff]">Your browser has no {language} voice</p>}
        </div>
      )}
    </li>
  );
}

/** A native select, so it opens the phone's own list and works from the keyboard. */
function LanguagePicker({ label, value, onPick }: { label: string; value: Lang; onPick: (lang: Lang) => void }) {
  return (
    <span className="relative inline-flex shrink-0 items-center">
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onPick(e.target.value as Lang)}
        className="min-h-11 appearance-none rounded-lg border border-[#7f9bc8] bg-pure-white/5 pr-7 pl-2.5 text-base font-medium text-pure-white hover:bg-pure-white/10 sm:text-sm"
      >
        {(Object.keys(languages) as Lang[]).map((l) => (
          <option key={l} value={l} className="bg-[#0f1d3e] text-pure-white">
            {languages[l]}
          </option>
        ))}
      </select>
      <CaretDown size={14} aria-hidden className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[#bcd9ff]" />
    </span>
  );
}

function ActionButton({
  blocked,
  onPress,
  icon,
  title,
  body,
  className,
}: {
  blocked: boolean;
  onPress: () => void;
  icon: React.ReactNode;
  title: string;
  body: string;
  className: string;
}) {
  return (
    <button
      type="button"
      // Stays focusable when the field is empty, so keyboard users keep their place
      aria-disabled={blocked}
      onClick={onPress}
      className={`flex min-h-14 items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-pure-white transition-[background-color,filter,opacity] duration-200 aria-disabled:opacity-50 ${className}`}
    >
      <span className="shrink-0">{icon}</span>
      <span className="min-w-0">
        <span className="button-sm block">{title}</span>
        <span className="caption-5 block">{body}</span>
      </span>
    </button>
  );
}

function Avatar({ initials }: { initials: string }) {
  return (
    <span
      aria-hidden
      className="caption-3 inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(160deg,#167a50,#1b59f8)] text-pure-white"
    >
      {initials}
    </span>
  );
}

/** Three sound bars, as on a speaking tile in the product. They hold still once the message has been heard. */
function Bars({ still = false, small = false }: { still?: boolean; small?: boolean }) {
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center bg-[#1b59f8] ${small ? "size-4 gap-0.5 rounded-sm" : "size-7 gap-[3px] rounded-md"}`}
    >
      {[0.5, 1, 0.7].map((h, i) => (
        <span
          key={i}
          className={`rounded-full bg-pure-white ${small ? "h-2.5 w-0.5" : "h-3.5 w-[3px]"} ${still ? "" : "voice-bar"}`}
          style={{ transform: `scaleY(${h})`, animationDelay: `${i * 0.12}s` }}
        />
      ))}
    </span>
  );
}

/** The VoiceBridge icon from the Qordenate toolbar */
function VoiceBridgeIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path strokeWidth="1.4" d="M11 3H7a4 4 0 0 0-4 4v10a4 4 0 0 0 4 4h10a4 4 0 0 0 4-4v-5M7 17h10M7 14h6" />
      <path d="M15 10.6a1.4 1.4 0 0 0 2.4-1c0-.63.37-1 .82-1.38M19.36 7.1c.26-.38.44-.85.44-1.5a2.6 2.6 0 0 0-4.08-2.14c-.3.18-1 .78-1.32 1.74M15.8 5.4c.64-.8 1.2-.87 1.4-.8a1 1 0 0 1 1 1c0 .2-.12.76-.6 1.4M20.6 3 13 10.6" />
    </svg>
  );
}
