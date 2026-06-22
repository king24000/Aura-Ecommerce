import { Link } from "react-router-dom";
import { Heart, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/lib/types";
import { cn, formatPrice, discountPercent } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Rating } from "./Rating";
import { useCart } from "@/context/CartContext";
import { SafeImage } from "@/components/ui/SafeImage";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const discount = discountPercent(product.price, product.sale_price);
  const image = product.images[0]?.url;

  async function handleAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    try {
      await addItem(product.id, 1, product.sizes[0], product.colors[0]);
      toast.success("Added to cart", { description: product.name });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add");
    }
  }

  return (
    <Link
      to={`/product/${product.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-xl border bg-card transition-all hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-muted">
        <SafeImage
          src={image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          fallbackName={product.name}
        />

        {/* badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {discount > 0 && <Badge variant="destructive">-{discount}%</Badge>}
          {product.is_featured && <Badge variant="default">Featured</Badge>}
          {product.stock === 0 && <Badge variant="secondary">Sold out</Badge>}
        </div>

        {/* wishlist */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toast("Added to wishlist 💖");
          }}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-foreground opacity-0 backdrop-blur transition-all hover:bg-white group-hover:opacity-100"
          aria-label="Add to wishlist"
        >
          <Heart className="h-4 w-4" />
        </button>

        {/* quick add (desktop hover) */}
        <div className="absolute inset-x-3 bottom-3 hidden translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:block">
          <button
            type="button"
            onClick={handleAdd}
            disabled={product.stock === 0}
            className="btn-shimmer flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg disabled:opacity-60"
          >
            <ShoppingBag className="h-4 w-4" />
            Quick Add
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3.5">
        {product.brand && (
          <span className="text-[11px] font-semibold uppercase tracking-wide text-primary">
            {product.brand.name}
          </span>
        )}
        <h3 className="line-clamp-1 text-sm font-medium text-foreground">
          {product.name}
        </h3>
        <Rating value={product.rating} showValue count={product.review_count} />

        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-base font-bold text-foreground">
            {formatPrice(product.effective_price)}
          </span>
          {product.sale_price && (
            <span className="text-sm text-muted-foreground line-through">
              {formatPrice(product.price)}
            </span>
          )}
        </div>

        {/* mobile add button */}
        <button
          type="button"
          onClick={handleAdd}
          disabled={product.stock === 0}
          className="mt-2 flex items-center justify-center gap-2 rounded-lg border border-primary/30 bg-primary/5 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground disabled:opacity-60 sm:hidden"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          Add to cart
        </button>
      </div>
    </Link>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border">
      <div className="aspect-[3/4] animate-pulse bg-muted" />
      <div className="space-y-2 p-3.5">
        <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
        <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}
