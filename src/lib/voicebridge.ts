"use client";

import { useSyncExternalStore } from "react";
import { withBase } from "@/lib/base";

/* ------------------------------------------------------------------ */
/* Content of the VoiceBridge demo in the Qordenate case study.        */
/* All of it is sample content, with translations written by hand.     */
/* ------------------------------------------------------------------ */

/** The languages on the Qordenate language list. */
export const languages = {
  en: "English",
  ar: "Arabic",
  fr: "French",
  hi: "Hindi",
  it: "Italian",
  ja: "Japanese",
  pt: "Portuguese",
  ru: "Russian",
  es: "Spanish",
} as const;

export type Lang = keyof typeof languages;
export type Mode = "chat" | "voice";
type Text = Record<Lang, string>;

export const isRtl = (lang: Lang) => lang === "ar";

export type Listener = { id: string; name: string; initials: string; lang: Lang; host?: boolean };

/** The other people in the meeting, with names from the Qordenate screens and the language each one starts in. */
export const listeners: Listener[] = [
  { id: "Aiko", name: "Aiko Tanaka", initials: "AT", lang: "en", host: true },
  { id: "Élise", name: "Élise Dupont", initials: "ÉD", lang: "fr" },
  { id: "Layla", name: "Layla Al-Hakim", initials: "LA", lang: "ar" },
];

/** The host's opening message, shown in the language the visitor picked. */
export const welcome: Text = {
  en: "Questions are welcome at any point.",
  ar: "يمكنكم طرح الأسئلة في أي وقت.",
  fr: "Vous pouvez poser vos questions à tout moment.",
  hi: "आप कभी भी सवाल पूछ सकते हैं।",
  it: "Potete fare domande in qualsiasi momento.",
  ja: "ご質問はいつでもどうぞ。",
  pt: "Vocês podem fazer perguntas a qualquer momento.",
  ru: "Вопросы можно задавать в любой момент.",
  es: "Pueden hacer preguntas en cualquier momento.",
};

export type Sample = { id: "question" | "link" | "slower"; label: string; text: Text };

/** Ready-made messages. Each has a recorded clip per language in public/audio/voicebridge. */
export const samples: Sample[] = [
  {
    id: "question",
    label: "A question",
    text: {
      en: "Can we go back to the previous slide?",
      ar: "هل يمكننا العودة إلى الشريحة السابقة؟",
      fr: "Pouvons-nous revenir à la diapositive précédente ?",
      hi: "क्या हम पिछली स्लाइड पर वापस जा सकते हैं?",
      it: "Possiamo tornare alla slide precedente?",
      ja: "前のスライドに戻ってもらえますか？",
      pt: "Podemos voltar ao slide anterior?",
      ru: "Можем вернуться к предыдущему слайду?",
      es: "¿Podemos volver a la diapositiva anterior?",
    },
  },
  {
    id: "link",
    label: "A link",
    text: {
      en: "Here’s the design file: example.com/launch",
      ar: "هذا ملف التصميم: example.com/launch",
      fr: "Voici le fichier de design : example.com/launch",
      hi: "यह रही डिज़ाइन फ़ाइल: example.com/launch",
      it: "Ecco il file di design: example.com/launch",
      ja: "デザインファイルはこちらです：example.com/launch",
      pt: "Aqui está o arquivo de design: example.com/launch",
      ru: "Вот файл с дизайном: example.com/launch",
      es: "Aquí está el archivo de diseño: example.com/launch",
    },
  },
  {
    id: "slower",
    label: "Slow down",
    text: {
      en: "Could you speak a little slower, please?",
      ar: "هل يمكنكم التحدث ببطء أكثر، من فضلكم؟",
      fr: "Pourriez-vous parler un peu plus lentement, s’il vous plaît ?",
      hi: "क्या आप कृपया थोड़ा धीरे बोल सकते हैं?",
      it: "Potrebbe parlare un po’ più lentamente, per favore?",
      ja: "もう少しゆっくり話していただけますか？",
      pt: "Você poderia falar um pouco mais devagar, por favor?",
      ru: "Не могли бы вы говорить чуть медленнее, пожалуйста?",
      es: "¿Podría hablar un poco más despacio, por favor?",
    },
  },
];

/** The limit shown on the VoiceBridge panel in the product design. */
export const WORD_LIMIT = 40;

export const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

/** What the visitor should notice after each choice. */
export function outcomeOf(mode: Mode, sample?: Sample): string {
  if (sample?.id === "link")
    return mode === "chat"
      ? "The link is waiting in the chat and nobody was interrupted."
      : "Everyone just heard a web address read aloud, with nothing to open. This one belongs in the chat.";
  return mode === "chat"
    ? "It’s in the chat, in each person’s language. Nobody was interrupted, but they’ll only see it if they look."
    : "The room heard it, each person in their own language. Nobody had to look at the chat.";
}

/* ------------------------------------------------------------------ */
/* Translating the visitor's own words, with the browser's translator  */
/* It runs on the device in Chrome and Edge. Others don't have one.    */
/* ------------------------------------------------------------------ */

type BrowserTranslator = { translate: (text: string) => Promise<string> };
type TranslatorFactory = { create: (o: { sourceLanguage: string; targetLanguage: string }) => Promise<BrowserTranslator> };

const factory = () => (typeof window === "undefined" ? undefined : (window as Window & { Translator?: TranslatorFactory }).Translator);

const never = () => () => {};
export const useCanTranslate = () =>
  useSyncExternalStore(
    never,
    () => !!factory(),
    () => false,
  );

const ready = new Map<string, Promise<BrowserTranslator>>();

/** Call straight from a press: the browser only fetches a language after one. */
export function translate(text: string, from: Lang, to: Lang): Promise<string> {
  const maker = factory();
  if (!maker) return Promise.reject(new Error("No translator in this browser"));
  const pair = `${from}-${to}`;
  let translator = ready.get(pair);
  if (!translator) {
    translator = maker.create({ sourceLanguage: from, targetLanguage: to });
    ready.set(pair, translator);
    translator.catch(() => ready.delete(pair));
  }
  const words = translator.then((t) => t.translate(text));
  // Some browsers have the translator but never manage to fetch the language
  const tooLong = new Promise<never>((_, reject) => setTimeout(() => reject(new Error("The translation took too long")), 60_000));
  return Promise.race([words, tooLong]);
}

/* ------------------------------------------------------------------ */
/* Sound                                                               */
/* ------------------------------------------------------------------ */

const synth = () => (typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : undefined);

/** A browser voice for the language, one that runs on the device if there is a choice. */
function voiceFor(lang: Lang) {
  const all = synth()
    ?.getVoices()
    .filter((v) => v.lang.toLowerCase().split(/[-_]/)[0] === lang);
  return all?.find((v) => v.localService) ?? all?.[0];
}

function onVoices(change: () => void) {
  const s = synth();
  s?.addEventListener?.("voiceschanged", change);
  return () => s?.removeEventListener?.("voiceschanged", change);
}
const voiced = () => (Object.keys(languages) as Lang[]).filter(voiceFor).join(" ");

/** The demo languages this browser has a voice for. Only the visitor's own words need one. */
export const useBrowserVoices = () => useSyncExternalStore(onVoices, voiced, () => "").split(" ");

let clip: HTMLAudioElement | undefined;

export function stopSound() {
  clip?.pause();
  clip = undefined;
  synth()?.cancel();
}

/** Plays the recorded clip of a ready-made message, or reads other words with the browser's voice. */
export function playMessage(text: string, lang: Lang, sample: Sample | undefined, onDone: () => void) {
  stopSound();
  if (sample) {
    const audio = new Audio(withBase(`/audio/voicebridge/${sample.id}-${lang}.mp3`));
    clip = audio;
    audio.onended = onDone;
    audio.onerror = onDone;
    audio.play().catch(onDone);
    return;
  }
  const voice = voiceFor(lang);
  if (!voice) return onDone();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.onend = onDone;
  u.onerror = onDone;
  synth()?.speak(u);
}
