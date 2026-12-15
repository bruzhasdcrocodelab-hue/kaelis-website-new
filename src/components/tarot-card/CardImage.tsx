import Image from "next/image";
import { isLocalTarotCardImage } from "@/lib/tarotCards";

export default function CardImage({
  src,
  alt = "",
  preload = false,
}: {
  src: string;
  alt?: string;
  preload?: boolean;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      width={392}
      height={700}
      preload={preload}
      unoptimized={isLocalTarotCardImage(src)}
    />
  );
}
