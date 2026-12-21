import TarotCardImage from "./TarotCardImage";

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
    <TarotCardImage
      src={src}
      alt={alt}
      width={392}
      height={700}
      style={
        positionY == null ? undefined : { objectPosition: `50% ${positionY}%` }
      }
      preload={preload}
    />
  );
}
