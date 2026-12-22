import * as THREE from "three";

/* The few pictures drawn on the spot, in the site's own typeface: calendar pages, key lettering, the search bar. */

function sheet(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return { c, g: c.getContext("2d")! };
}

const face = () => (typeof document !== "undefined" && getComputedStyle(document.body).fontFamily) || "system-ui, sans-serif";

function texture(c: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  return t;
}

/** One page of the desk calendar: a big number, the project and its years. */
export function calendarPage(name: string, sub: string, n: number, color: string) {
  const { c, g } = sheet(640, 480);
  g.fillStyle = "#f4f3f0";
  g.fillRect(0, 0, 640, 480);
  const font = face();
  g.textBaseline = "alphabetic";
  g.fillStyle = "#141414";
  g.font = `600 236px ${font}`;
  g.fillText(String(n), 38, 262);
  // The project's colour, as one round mark
  g.fillStyle = color;
  g.beginPath();
  g.arc(572, 84, 26, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#141414";
  let size = 62;
  do {
    g.font = `600 ${size}px ${font}`;
    size -= 3;
  } while (g.measureText(name).width > 556 && size > 28);
  g.fillText(name, 44, 362);
  g.fillStyle = "#6a6a68";
  size = 32;
  do {
    g.font = `400 ${size}px ${font}`;
    size -= 2;
  } while (g.measureText(sub).width > 556 && size > 18);
  g.fillText(sub, 46, 416);
  return texture(c);
}

const words: Record<string, string> = {
  Backquote: "`", Minus: "-", Equal: "=", Backspace: "delete", Tab: "tab", BracketLeft: "[", BracketRight: "]", Backslash: "\\",
  CapsLock: "caps", Semicolon: ";", Quote: "'", Enter: "return", ShiftLeft: "shift", ShiftRight: "shift", Comma: ",", Period: ".",
  Slash: "/", ControlLeft: "ctrl", ControlRight: "ctrl", AltLeft: "alt", AltRight: "alt", MetaLeft: "cmd", MetaRight: "cmd", ContextMenu: "fn", Space: "",
};

/** The letter a key types, or nothing for the ones that only press. */
export const letterOf = (code: string) =>
  code.startsWith("Key") ? code[3] : code.startsWith("Digit") ? code[5] : code === "Space" ? " " : "";

/** Lettering for every cap, eight to a row. A cell is two key widths across, so the long words fit. */
export function keyLetters(codes: string[]) {
  const cw = 256;
  const ch = 128;
  const { c, g } = sheet(cw * 8, ch * 8);
  g.fillStyle = "#000";
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  const font = face();
  codes.forEach((code, i) => {
    const text = words[code] ?? letterOf(code);
    g.font = `500 ${text.length > 1 ? 27 : 46}px ${font}`;
    g.fillText(text, (i % 8) * cw + cw / 2, Math.floor(i / 8) * ch + ch / 2 + 2);
  });
  return texture(c, false);
}

/** The search bar that opens on the monitor when someone types. */
export class SearchBar {
  readonly texture: THREE.CanvasTexture;
  private g: CanvasRenderingContext2D;
  constructor() {
    const { c, g } = sheet(1280, 220);
    this.g = g;
    this.texture = texture(c);
  }
  /** `rest` finishes the word that was started, in grey; `note` says what happens next. */
  draw(typed: string, rest: string, note: string) {
    const g = this.g;
    const font = face();
    g.clearRect(0, 0, 1280, 220);
    g.save();
    g.shadowColor = "rgba(0,0,0,0.4)";
    g.shadowBlur = 34;
    g.shadowOffsetY = 12;
    g.fillStyle = "rgba(250,250,250,0.98)";
    g.beginPath();
    g.roundRect(44, 30, 1192, 140, 40);
    g.fill();
    g.restore();
    g.strokeStyle = "#555";
    g.lineWidth = 7;
    g.lineCap = "round";
    g.beginPath();
    g.arc(110, 96, 22, 0, Math.PI * 2);
    g.moveTo(127, 113);
    g.lineTo(142, 128);
    g.stroke();
    g.textBaseline = "middle";
    g.font = `500 60px ${font}`;
    g.fillStyle = "#0a0a0a";
    g.fillText(typed, 180, 102);
    const w = g.measureText(typed).width;
    g.fillStyle = "#a0a0a0";
    g.fillText(rest, 180 + w, 102);
    g.fillStyle = "#0a0a0a";
    g.fillRect(182 + w, 68, 4, 64);
    g.font = `400 34px ${font}`;
    g.fillStyle = "#6b6b6b";
    g.textAlign = "right";
    g.fillText(note, 1196, 102);
    g.textAlign = "left";
    this.texture.needsUpdate = true;
  }
}
