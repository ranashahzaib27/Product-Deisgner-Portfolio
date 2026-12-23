import Image from "next/image";
import { ParallaxFrame } from "@/components/ui/Parallax";
import avatar from "@/assets/images/portrait-3d-color.webp";

/** Shahzaib as the colour 3D character, drifting a little inside its frame. */
export function Portrait() {
  return (
    <div className="m-zoom relative aspect-[4/5] overflow-hidden rounded-3xl bg-pure-black">
      <ParallaxFrame depth={8} className="absolute inset-0">
      <Image
        src={avatar}
        alt="Shahzaib as a 3D character in glasses and a black padded jacket, waving"
        fill
        sizes="(min-width: 768px) 40vw, 100vw"
        className="object-cover"
        placeholder="blur"
      />
      </ParallaxFrame>
    </div>
  );
}
