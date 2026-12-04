"use client";

import Image from "next/image";
import { useState } from "react";
import { UtensilsCrossed } from "lucide-react";
import { cn } from "@/lib/format";

interface FoodImageProps {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}

/** Size is controlled via className (e.g. "aspect-[4/3] w-full"). */
export function FoodImage({
  src,
  alt,
  className,
  sizes,
  priority,
}: FoodImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={cn("relative overflow-hidden bg-red-50", className)}>
      {failed ? (
        <div className="flex h-full w-full items-center justify-center text-red-300">
          <UtensilsCrossed className="h-8 w-8" aria-hidden />
        </div>
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={
            sizes ?? "(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw"
          }
          priority={priority}
          onError={() => setFailed(true)}
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      )}
    </div>
  );
}
