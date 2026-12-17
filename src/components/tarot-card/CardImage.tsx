import Image from "next/image";
import { isLocalTarotCardImage } from "@/lib/tarotCards";

export default function CardImage({
  src,
  alt = "",
  preload = false,
  positionY,
}: {
  src: string;
  alt?: string;
  preload?: boolean;
  positionY?: number;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      width={392}
      height={700}
      style={
        positionY == null ? undefined : { objectPosition: `50% ${positionY}%` }
      }
      preload={preload}
      unoptimized={isLocalTarotCardImage(src)}
    />
  );
}
