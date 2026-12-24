import Image, { type StaticImageData } from "next/image";

/**
 * Fills a fixed frame. A landscape image covers it; a portrait image, such
 * as a phone, is shown whole over a soft blurred copy of itself, so the
 * device is never cropped by a wide frame. `inset` does the same for a
 * landscape picture, with room around it for the frame's drift.
 */
export function FitImage({
  src,
  alt,
  sizes,
  priority,
  focus,
  inset = false,
  className = "",
}: {
  src: StaticImageData;
  alt: string;
  sizes: string;
  priority?: boolean;
  /** CSS object-position for a cropped landscape image */
  focus?: string;
  inset?: boolean;
  className?: string;
}) {
  if (inset)
    return (
      <>
        <Image src={src} alt="" aria-hidden fill sizes="200px" className="scale-125 object-cover blur-2xl" />
        <div className="absolute top-[8%] left-1/2 h-[84%] -translate-x-1/2 overflow-hidden rounded-lg" style={{ aspectRatio: src.width / src.height }}>
          <Image src={src} alt={alt} fill priority={priority} placeholder="blur" sizes={sizes} className={`object-cover ${className}`} />
        </div>
      </>
    );
  if (src.height <= src.width)
    return <Image src={src} alt={alt} fill priority={priority} placeholder="blur" sizes={sizes} style={focus ? { objectPosition: focus } : undefined} className={`object-cover ${className}`} />;
  return (
    <>
      <Image src={src} alt="" aria-hidden fill sizes="200px" className="scale-125 object-cover opacity-60 blur-2xl" />
      <Image src={src} alt={alt} fill priority={priority} placeholder="blur" sizes={sizes} className={`object-contain ${className}`} />
    </>
  );
}
