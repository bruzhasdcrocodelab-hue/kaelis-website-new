"use client";

import Image, { type ImageLoader, type ImageProps } from "next/image";
import { isLocalTarotCardImage } from "@/lib/tarotCards";

const sanityImageLoader: ImageLoader = ({ src, width, quality }) => {
  const url = new URL(src);
  url.searchParams.set("w", String(width));
  url.searchParams.set("fit", "max");
  url.searchParams.set("auto", "format");

  if (quality !== undefined) {
    url.searchParams.set("q", String(quality));
  }

  return url.href;
};

type TarotCardImageProps = Omit<ImageProps, "src" | "loader" | "unoptimized"> & {
  src: string;
};

export default function TarotCardImage({ alt, src, ...props }: TarotCardImageProps) {
  const isSanityImage = src.startsWith("https://cdn.sanity.io/images/");

  return (
    <Image
      {...props}
      alt={alt}
      src={src}
      loader={isSanityImage ? sanityImageLoader : undefined}
      unoptimized={isLocalTarotCardImage(src)}
    />
  );
}
