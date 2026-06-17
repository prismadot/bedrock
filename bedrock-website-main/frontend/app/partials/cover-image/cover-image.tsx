import { stegaClean } from "@sanity/client/stega";
import { Image } from "next-sanity/image";
import React from "react";

interface CoverImageProps {
  image: any;
  priority?: boolean;
}

export const CoverImage: React.FC<CoverImageProps> = (props: CoverImageProps) => {
  const { image: source, priority } = props;

  // Handle direct URL structure (current development format)
  const image = source?.asset?.url ? (
    <Image
      className="object-cover"
      width={800}
      height={600}
      alt={stegaClean(source?.alt) || ""}
      src={source.asset.url}
      priority={priority}
    />
  ) : null;

  return <div className="relative">{image}</div>;
}