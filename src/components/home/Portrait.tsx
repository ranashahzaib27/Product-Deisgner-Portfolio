import Image from "next/image";
import avatar from "@/assets/images/portrait-3d-color.webp";

/** Shahzaib as the colour 3D character. */
export function Portrait() {
  return (
    <div className="m-zoom relative aspect-[4/5] overflow-hidden rounded-3xl bg-pure-black">
      <Image
        src={avatar}
        alt="Shahzaib as a 3D character in glasses and a black padded jacket, waving"
        fill
        sizes="(min-width: 768px) 40vw, 100vw"
        className="object-cover"
        placeholder="blur"
      />
    </div>
  );
}
