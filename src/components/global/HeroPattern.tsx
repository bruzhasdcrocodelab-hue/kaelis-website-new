import Image from "next/image";

export default function HeroPattern({ className }: { className: string }) {
  return (
    <Image
      src="/images/backgrounds/pattern-article.svg"
      alt=""
      width={1440}
      height={500}
      className={className}
      loading="eager"
      fetchPriority="high"
    />
  );
}
