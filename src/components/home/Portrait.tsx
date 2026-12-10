"use client";

import Image from "next/image";
import { useState } from "react";
import photo from "@/assets/images/portrait.webp";
import avatar from "@/assets/images/portrait-3d.webp";

const views = [
  { id: "photo", label: "Photo" },
  { id: "3d", label: "3D" },
] as const;

/** The real photo, with a switch to the 3D version. Hovering also previews it. */
export function Portrait() {
  const [view, setView] = useState<"photo" | "3d">("photo");
  const [peek, setPeek] = useState(false);
  const show3d = view === "3d" || peek;

  return (
    <div>
      <div
        className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-surface-1"
        onPointerEnter={(e) => e.pointerType === "mouse" && setPeek(true)}
        onPointerLeave={() => setPeek(false)}
      >
        <Image
          src={photo}
          alt="Portrait of Shahzaib in glasses and a padded jacket, in black and white"
          fill
          sizes="(min-width: 768px) 40vw, 100vw"
          className="object-cover"
          placeholder="blur"
        />
        <Image
          src={avatar}
          alt="Shahzaib as a 3D character, waving"
          aria-hidden={!show3d}
          fill
          sizes="(min-width: 768px) 40vw, 100vw"
          className={`object-cover transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            show3d ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"
          }`}
          placeholder="blur"
        />
      </div>
      <div role="group" aria-label="Portrait style" className="mt-3 inline-flex rounded-full border border-surface-3 p-1">
        {views.map((v) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={view === v.id}
            onClick={() => setView(v.id)}
            className={`button-sm min-h-11 rounded-full px-4 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              view === v.id ? "bg-white text-black" : "text-muted hover:text-fg"
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>
    </div>
  );
}
