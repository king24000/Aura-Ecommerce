import React, { useState } from "react";
import { Sparkles, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackName?: string;
  fallbackIcon?: React.ComponentType<{ className?: string }>;
}

export function SafeImage({
  src,
  alt,
  className,
  fallbackName,
  fallbackIcon: FallbackIcon = ShoppingBag,
  onError,
  ...props
}: SafeImageProps) {
  const [error, setError] = useState(false);

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    setError(true);
    if (onError) {
      onError(e);
    }
  };

  if (error || !src) {
    return (
      <div
        className={cn(
          "flex h-full w-full flex-col items-center justify-center bg-gradient-to-tr from-rose-50 via-pink-50 to-amber-50 text-muted-foreground p-4 text-center select-none border border-pink-100/50 rounded-xl",
          className
        )}
      >
        <div className="relative mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-primary shadow-sm border border-pink-100/30">
          <FallbackIcon className="h-5 w-5 text-pink-600" />
          <Sparkles className="absolute -right-1 -top-1 h-3 w-3 text-amber-500 animate-pulse" />
        </div>
        <span className="font-display text-[10px] font-bold tracking-widest text-pink-900/80 line-clamp-1 uppercase max-w-full px-1">
          {fallbackName || alt || "AURA Collection"}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={handleImageError}
      {...props}
    />
  );
}
export default SafeImage;
